import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { env } from '@/config/env.js';
import { AppError } from '@/utils/appError.js';
import { SuperAdmin } from './admin-auth.model.js';
import { RefreshToken } from '@/modules/auth/auth.model.js';

// ── Constants ────────────────────────────────────────────────────

const ACCESS_EXPIRY = '15m';
const REFRESH_TTL_MS = 7 * 24 * 3600 * 1000; // 7 days

// ── Types ────────────────────────────────────────────────────────

interface AdminTokenPayload {
  sub: string;
  role: 'super_admin';
}

// ── Helpers ──────────────────────────────────────────────────────

function signAdminAccessToken(adminId: string): string {
  return jwt.sign(
    { sub: adminId, role: 'super_admin' } satisfies AdminTokenPayload,
    env.ADMIN_JWT_SECRET,
    { expiresIn: ACCESS_EXPIRY },
  );
}

async function signAdminRefreshToken(adminId: string): Promise<string> {
  const token = nanoid(48);
  await RefreshToken.create({
    token,
    subjectId: adminId,
    kind: 'admin',
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });
  return token;
}

// ── login ────────────────────────────────────────────────────────

export async function login(email: string, password: string) {
  const admin = await SuperAdmin.findOne({ email: email.toLowerCase() });

  if (!admin || admin.status !== 'active') {
    throw AppError.unauthorized('Invalid credentials');
  }

  const valid = await bcrypt.compare(password, admin.password);
  if (!valid) {
    throw AppError.unauthorized('Invalid credentials');
  }

  const adminId = admin._id.toString();
  const accessToken = signAdminAccessToken(adminId);
  const refreshToken = await signAdminRefreshToken(adminId);

  return {
    accessToken,
    refreshToken,
    admin: { id: adminId, name: admin.name, email: admin.email },
  };
}

// ── refresh ──────────────────────────────────────────────────────

export async function refresh(refreshToken: string) {
  // Atomic: find + delete in one op (rotation — token is single-use)
  const tokenDoc = await RefreshToken.findOneAndDelete({
    token: refreshToken,
    kind: 'admin',
  });

  if (!tokenDoc || tokenDoc.expiresAt.getTime() < Date.now()) {
    throw AppError.badRequest('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or expired');
  }

  const adminId = tokenDoc.subjectId;

  // Verify admin still exists and is active
  const admin = await SuperAdmin.findById(adminId);
  if (!admin || admin.status !== 'active') {
    throw AppError.unauthorized('Admin account not found or disabled');
  }

  const accessToken = signAdminAccessToken(adminId);
  const newRefreshToken = await signAdminRefreshToken(adminId);

  return { accessToken, refreshToken: newRefreshToken };
}

// ── getMe ────────────────────────────────────────────────────────

export async function getMe(adminId: string) {
  const admin = await SuperAdmin.findById(adminId).select('name email status createdAt');
  if (!admin) {
    throw AppError.notFound('Admin');
  }

  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    status: admin.status,
    createdAt: admin.createdAt,
  };
}

// ── verifyAdminToken (used by middleware) ─────────────────────────

export function verifyAdminToken(token: string): AdminTokenPayload {
  try {
    const decoded = jwt.verify(token, env.ADMIN_JWT_SECRET) as AdminTokenPayload & {
      iat: number;
      exp: number;
    };

    if (decoded.role !== 'super_admin') {
      throw AppError.unauthorized('Invalid admin token');
    }

    return { sub: decoded.sub, role: decoded.role };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof jwt.TokenExpiredError) {
      throw AppError.tokenExpired();
    }
    throw AppError.tokenInvalid();
  }
}
