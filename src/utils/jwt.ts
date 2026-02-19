import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { env } from '@/config/env.js';
import { redis } from '@/config/redis.js';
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

// ── Redis key prefix for refresh tokens ──────────────────────────────

const REFRESH_PREFIX = 'refresh:';

// ── Access token ─────────────────────────────────────────────────────

/**
 * Sign a short-lived JWT access token.
 *
 *   const token = signAccessToken(user._id.toString());
 */
export function signAccessToken(userId: string): string {
  return jwt.sign({ userId } satisfies AccessTokenPayload, env.JWT_SECRET, {
    expiresIn: durationToSeconds(env.JWT_ACCESS_EXPIRY),
  });
}

/**
 * Verify and decode an access token.
 * Throws AppError on expiry or invalid signature.
 */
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

/**
 * Generate an opaque refresh token, store it in Redis with TTL.
 * Returns the raw token string (sent to client).
 */
export async function signRefreshToken(userId: string): Promise<string> {
  const token = nanoid(48);
  const ttl = durationToSeconds(env.JWT_REFRESH_EXPIRY);

  await redis.set(`${REFRESH_PREFIX}${token}`, userId, 'EX', ttl);
  return token;
}

/**
 * Validate a refresh token against Redis.
 * Returns the userId if valid, throws otherwise.
 * The consumed token is deleted (one-time use / rotation).
 */
export async function verifyRefreshToken(token: string): Promise<string> {
  const key = `${REFRESH_PREFIX}${token}`;
  const userId = await redis.get(key);

  if (!userId) {
    throw AppError.badRequest('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or expired');
  }

  // Delete after use — forces rotation
  await redis.del(key);
  return userId;
}

/**
 * Revoke a specific refresh token (e.g. on logout).
 */
export async function revokeRefreshToken(token: string): Promise<void> {
  await redis.del(`${REFRESH_PREFIX}${token}`);
}
