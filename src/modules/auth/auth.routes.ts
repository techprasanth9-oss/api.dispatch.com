import { rateLimiter } from '@/middleware/rateLimiter.middleware.js';
import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import {
  sendOtpSchema,
  verifyOtpSchema,
  registerSchema,
  refreshSchema,
  updateMeSchema,
  AuthSendOtpData,
  AuthVerifyOtpData,
  AuthRegisterData,
  AuthTokensData,
  AuthLogoutData,
  AuthProfileData,
} from './auth.schema.js';
import {
  handleSendOtp,
  handleVerifyOtp,
  handleRegister,
  handleRefresh,
  handleLogout,
  handleGetMe,
  handleUpdateMe,
} from './auth.controller.js';
import { authMiddleware } from '@/middleware/auth.middleware.js';
import { successSchema } from '@/openapi/schemas.js';
import { commonErrors, publicErrors } from '@/openapi/helpers.js';
import type { AppEnv } from '@/types/context.js';

const authRoutes = new OpenAPIHono<AppEnv>();

// ── Public routes ────────────────────────────────────────────────────

const sendOtpRoute = createRoute({
  method: 'post',
  path: '/otp/send',
  middleware: [rateLimiter({ keyPrefix: 'otp-send', windowMs: 10 * 60_000, max: 5 })] as const,
  tags: ['Auth'],
  summary: 'Send OTP to email',
  request: { body: { content: { 'application/json': { schema: sendOtpSchema } } } },
  responses: {
    200: { description: 'OTP sent successfully', content: { 'application/json': { schema: successSchema(AuthSendOtpData, 'AuthSendOtpResponse') } } },
    ...publicErrors,
  },
});
authRoutes.openapi(sendOtpRoute, handleSendOtp as any);

const verifyOtpRoute = createRoute({
  method: 'post',
  path: '/otp/verify',
  middleware: [rateLimiter({ keyPrefix: 'otp-verify', windowMs: 10 * 60_000, max: 10 })] as const,
  tags: ['Auth'],
  summary: 'Verify OTP code',
  request: { body: { content: { 'application/json': { schema: verifyOtpSchema } } } },
  responses: {
    200: { description: 'OTP verified', content: { 'application/json': { schema: successSchema(AuthVerifyOtpData, 'AuthVerifyOtpResponse') } } },
    ...publicErrors,
  },
});
authRoutes.openapi(verifyOtpRoute, handleVerifyOtp as any);

const registerRoute = createRoute({
  method: 'post',
  path: '/register',
  middleware: [rateLimiter({ keyPrefix: 'register', windowMs: 60 * 60_000, max: 10 })] as const,
  tags: ['Auth'],
  summary: 'Register new user and workspace',
  request: { body: { content: { 'application/json': { schema: registerSchema } } } },
  responses: {
    201: { description: 'User registered', content: { 'application/json': { schema: successSchema(AuthRegisterData, 'AuthRegisterResponse') } } },
    ...publicErrors,
  },
});
authRoutes.openapi(registerRoute, handleRegister as any);

const refreshRoute = createRoute({
  method: 'post',
  path: '/refresh',
  tags: ['Auth'],
  summary: 'Refresh access token',
  request: { body: { content: { 'application/json': { schema: refreshSchema } } } },
  responses: {
    200: { description: 'Tokens refreshed', content: { 'application/json': { schema: successSchema(AuthTokensData, 'AuthRefreshResponse') } } },
    ...publicErrors,
  },
});
authRoutes.openapi(refreshRoute, handleRefresh as any);

const logoutRoute = createRoute({
  method: 'post',
  path: '/logout',
  tags: ['Auth'],
  summary: 'Logout (invalidate refresh token)',
  request: { body: { content: { 'application/json': { schema: refreshSchema } } } },
  responses: {
    200: { description: 'Logged out', content: { 'application/json': { schema: successSchema(AuthLogoutData, 'AuthLogoutResponse') } } },
    ...publicErrors,
  },
});
authRoutes.openapi(logoutRoute, handleLogout as any);

// ── Authenticated routes ─────────────────────────────────────────────

authRoutes.use('/me', authMiddleware);

const getMeRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Auth'],
  summary: 'Get current user profile',
  security: [{ BearerAuth: [] }],
  responses: {
    200: { description: 'Profile retrieved', content: { 'application/json': { schema: successSchema(AuthProfileData, 'AuthGetMeResponse') } } },
    ...commonErrors,
  },
});
authRoutes.openapi(getMeRoute, handleGetMe as any);

const updateMeRoute = createRoute({
  method: 'patch',
  path: '/me',
  tags: ['Auth'],
  summary: 'Update current user profile',
  security: [{ BearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: updateMeSchema } } } },
  responses: {
    200: { description: 'Profile updated', content: { 'application/json': { schema: successSchema(AuthProfileData, 'AuthUpdateMeResponse') } } },
    ...commonErrors,
  },
});
authRoutes.openapi(updateMeRoute, handleUpdateMe as any);

export default authRoutes;
