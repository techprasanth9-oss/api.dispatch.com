import type { MiddlewareHandler } from 'hono';
import { verifyAdminToken } from './admin-auth.service.js';
import { SuperAdmin } from './admin-auth.model.js';
import { AppError } from '@/utils/appError.js';
import type { AdminEnv } from '@/types/context.js';

export const adminAuthMiddleware: MiddlewareHandler<AdminEnv> = async (c, next) => {
  const header = c.req.header('Authorization');

  if (!header || !header.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing or malformed Authorization header');
  }

  const token = header.slice(7);
  const payload = verifyAdminToken(token);

  // Verify admin exists and is active
  const admin = await SuperAdmin.findById(payload.sub).select('status');

  if (!admin) {
    throw AppError.unauthorized('Admin not found');
  }

  if (admin.status !== 'active') {
    throw AppError.unauthorized('Admin account is disabled');
  }

  c.set('adminId', admin._id.toString());
  c.set('isAdmin', true);

  await next();
};
