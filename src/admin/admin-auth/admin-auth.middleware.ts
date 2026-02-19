import type { MiddlewareHandler } from 'hono';
import { eq } from 'drizzle-orm';
import { db, superAdmins } from '@/config/drizzle.js';
import { verifyAdminToken } from './admin-auth.service.js';
import { AppError } from '@/utils/appError.js';
import type { AdminEnv } from '@/types/context.js';

export const adminAuthMiddleware: MiddlewareHandler<AdminEnv> = async (c, next) => {
  const header = c.req.header('Authorization');

  if (!header || !header.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing or malformed Authorization header');
  }

  const token = header.slice(7);
  const payload = verifyAdminToken(token);

  // Verify admin exists and is active in Postgres
  const [admin] = await db
    .select({ id: superAdmins.id, status: superAdmins.status })
    .from(superAdmins)
    .where(eq(superAdmins.id, payload.sub))
    .limit(1);

  if (!admin) {
    throw AppError.unauthorized('Admin not found');
  }

  if (admin.status !== 'active') {
    throw AppError.unauthorized('Admin account is disabled');
  }

  c.set('adminId', admin.id);
  c.set('isAdmin', true);

  await next();
};
