import type { MiddlewareHandler } from 'hono';
import { verifyAccessToken } from '@/utils/jwt.js';
import { User } from '@/modules/auth/auth.model.js';
import { AppError } from '@/utils/appError.js';
import type { AppEnv } from '@/types/context.js';

/**
 * JWT authentication middleware.
 *
 * Extracts the Bearer token, verifies it, loads the user from MongoDB,
 * and sets `c.user` + `c.userId` on the Hono context.
 *
 * Usage in routes:
 *
 *   app.use('/api/v1/auth/me', authMiddleware);
 */
export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const header = c.req.header('Authorization');

  if (!header || !header.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing or malformed Authorization header');
  }

  const token = header.slice(7);
  const { userId } = verifyAccessToken(token);

  const user = await User.findById(userId).lean();

  if (!user) {
    throw AppError.unauthorized('User not found');
  }

  if (user.status !== 'active') {
    throw AppError.badRequest('ACCOUNT_SUSPENDED', 'Your account has been suspended');
  }

  c.set('userId', user._id.toString());
  c.set('user', {
    _id: user._id.toString(),
    email: user.email,
    name: user.name,
    status: user.status,
  });

  await next();
};
