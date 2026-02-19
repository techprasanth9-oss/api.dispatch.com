import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { eq } from 'drizzle-orm';
import { db, superAdmins } from '@/config/drizzle.js';
import { redis } from '@/config/redis.js';
import { env } from '@/config/env.js';
import { AppError } from '@/utils/appError.js';

// ── Constants ────────────────────────────────────────────────────

const ADMIN_REFRESH_PREFIX = 'admin_refresh:';
const ACCESS_EXPIRY = '15m';
const REFRESH_TTL = 7 * 24 * 3600; // 7 days in seconds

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
  await redis.set(`${ADMIN_REFRESH_PREFIX}${token}`, adminId, 'EX', REFRESH_TTL);
  return token;
}

// ── login ────────────────────────────────────────────────────────

export async function login(email: string, password: string) {
  const [admin] = await db
    .select()
    .from(superAdmins)
    .where(eq(superAdmins.email, email))
    .limit(1);

  if (!admin || admin.status !== 'active') {
    throw AppError.unauthorized('Invalid credentials');
  }

  const valid = await bcrypt.compare(password, admin.password);
  if (!valid) {
    throw AppError.unauthorized('Invalid credentials');
  }

  const accessToken = signAdminAccessToken(admin.id);
  const refreshToken = await signAdminRefreshToken(admin.id);

  return {
    accessToken,
    refreshToken,
    admin: { id: admin.id, name: admin.name, email: admin.email },
  };
}

// ── refresh ──────────────────────────────────────────────────────

export async function refresh(refreshToken: string) {
  const key = `${ADMIN_REFRESH_PREFIX}${refreshToken}`;
  const adminId = await redis.get(key);

  if (!adminId) {
    throw AppError.badRequest('REFRESH_TOKEN_INVALID', 'Refresh token is invalid or expired');
  }

  // Rotate: delete old, issue new
  await redis.del(key);

  // Verify admin still exists and is active
  const [admin] = await db
    .select()
    .from(superAdmins)
    .where(eq(superAdmins.id, adminId))
    .limit(1);

  if (!admin || admin.status !== 'active') {
    throw AppError.unauthorized('Admin account not found or disabled');
  }

  const accessToken = signAdminAccessToken(admin.id);
  const newRefreshToken = await signAdminRefreshToken(admin.id);

  return { accessToken, refreshToken: newRefreshToken };
}

// ── getMe ────────────────────────────────────────────────────────

export async function getMe(adminId: string) {
  const [admin] = await db
    .select({
      id: superAdmins.id,
      name: superAdmins.name,
      email: superAdmins.email,
      status: superAdmins.status,
      createdAt: superAdmins.createdAt,
    })
    .from(superAdmins)
    .where(eq(superAdmins.id, adminId))
    .limit(1);

  if (!admin) {
    throw AppError.notFound('Admin');
  }

  return admin;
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
