import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { env } from '@/config/env.js';
import { RefreshToken } from '@/modules/auth/auth.model.js';
import { AppError } from './appError.js';

// ── Types ────────────────────────────────────────────────────────────

export interface AccessTokenPayload {
  userId: string;
}

interface JwtDecoded extends AccessTokenPayload {
  iat: number;
  exp: number;
}

// ── Helpers ──────────────────────────────────────────────────────────

/** Parse a human-readable duration ('15m', '7d') into seconds. */
function durationToSeconds(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) throw new Error(`Invalid duration format: '${duration}'`);

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 's': return value;
    case 'm': return value * 60;
    case 'h': return value * 3600;
    case 'd': return value * 86400;
    default:  return value;
  }
}

// ── Access token ─────────────────────────────────────────────────────

export function signAccessToken(userId: string): string {
  return jwt.sign({ userId } satisfies AccessTokenPayload, env.JWT_SECRET, {
    expiresIn: durationToSeconds(env.JWT_ACCESS_EXPIRY),
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtDecoded;
    return { userId: decoded.userId };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw AppError.tokenExpired();
    }
    throw AppError.tokenInvalid();
  }
}

// ── Refresh token ────────────────────────────────────────────────────
// Persisted in MongoDB with a TTL index (expiresAt auto-purges the doc).

/** Mint an opaque refresh token and persist it. */
export async function signRefreshToken(userId: string): Promise<string> {
  const token = nanoid(48);
  const ttlSec = durationToSeconds(env.JWT_REFRESH_EXPIRY);
  const expiresAt = new Date(Date.now() + ttlSec * 1000);
  await RefreshToken.create({ token, subjectId: userId, kind: 'user', expiresAt });
  return token;
}

/**
 * Validate a refresh token. Deletes it on success (rotation — one-time use).
 * Throws AppError if invalid or already consumed.
 */
export async function verifyRefreshToken(token: string): Promise<string> {
  const doc = await RefreshToken.findOneAndDelete({ token, kind: 'user' });
  if (!doc) {
    throw AppError.badRequest('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or expired');
  }
  // Guard against a race where the doc was picked up post-TTL by our query
  if (doc.expiresAt.getTime() < Date.now()) {
    throw AppError.badRequest('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or expired');
  }
  return doc.subjectId;
}

/** Revoke a specific refresh token (e.g. on logout). Silently no-ops if unknown. */
export async function revokeRefreshToken(token: string): Promise<void> {
  await RefreshToken.deleteOne({ token, kind: 'user' });
}
