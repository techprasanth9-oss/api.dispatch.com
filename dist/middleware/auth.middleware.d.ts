import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../types/context.js';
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
export declare const authMiddleware: MiddlewareHandler<AppEnv>;
