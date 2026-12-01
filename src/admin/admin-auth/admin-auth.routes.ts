import { rateLimiter } from '@/middleware/rateLimiter.middleware.js';
import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { handleLogin, handleRefresh, handleGetMe } from './admin-auth.controller.js';
import { adminAuthMiddleware } from './admin-auth.middleware.js';
import { loginSchema, refreshSchema, AdminLoginData, AdminTokensData, AdminProfileData } from './admin-auth.schema.js';
import { successSchema } from '@/openapi/schemas.js';
import { commonErrors, publicErrors } from '@/openapi/helpers.js';
import type { AdminEnv } from '@/types/context.js';

const adminAuthRoutes = new OpenAPIHono<AdminEnv>();

// Public routes (no auth needed)
const loginRoute = createRoute({
  method: 'post',
  path: '/login',
  middleware: [rateLimiter({ keyPrefix: 'admin-login', windowMs: 15 * 60_000, max: 5 })] as const,
  tags: ['Admin - Auth'],
  summary: 'Admin login with email and password',
  request: { body: { content: { 'application/json': { schema: loginSchema } } } },
  responses: {
    200: { description: 'Admin logged in', content: { 'application/json': { schema: successSchema(AdminLoginData, 'AdminLoginResponse') } } },
    ...publicErrors,
  },
});
adminAuthRoutes.openapi(loginRoute, handleLogin as any);

const refreshRoute = createRoute({
  method: 'post',
  path: '/refresh',
  tags: ['Admin - Auth'],
  summary: 'Refresh admin tokens',
  request: { body: { content: { 'application/json': { schema: refreshSchema } } } },
  responses: {
    200: { description: 'Tokens refreshed', content: { 'application/json': { schema: successSchema(AdminTokensData, 'AdminRefreshResponse') } } },
    ...publicErrors,
  },
});
adminAuthRoutes.openapi(refreshRoute, handleRefresh as any);

// Protected route
const getMeRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Admin - Auth'],
  summary: 'Get current admin profile',
  security: [{ AdminBearerAuth: [] }],
  middleware: [adminAuthMiddleware] as const,
  responses: {
    200: { description: 'Admin profile retrieved', content: { 'application/json': { schema: successSchema(AdminProfileData, 'AdminGetMeResponse') } } },
    ...commonErrors,
  },
});
adminAuthRoutes.openapi(getMeRoute, handleGetMe as any);

export default adminAuthRoutes;
