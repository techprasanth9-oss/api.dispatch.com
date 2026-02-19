import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { sendOtpSchema, verifyOtpSchema, registerSchema, refreshSchema, updateMeSchema, AuthSendOtpData, AuthVerifyOtpData, AuthRegisterData, AuthTokensData, AuthLogoutData, AuthProfileData, } from './auth.schema.js';
import { handleSendOtp, handleVerifyOtp, handleRegister, handleRefresh, handleLogout, handleGetMe, handleUpdateMe, } from './auth.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { successSchema } from '../../openapi/schemas.js';
import { commonErrors, publicErrors } from '../../openapi/helpers.js';
const authRoutes = new OpenAPIHono();
// ── Public routes ────────────────────────────────────────────────────
const sendOtpRoute = createRoute({
    method: 'post',
    path: '/otp/send',
    tags: ['Auth'],
    summary: 'Send OTP to email',
    request: { body: { content: { 'application/json': { schema: sendOtpSchema } } } },
    responses: {
        200: { description: 'OTP sent successfully', content: { 'application/json': { schema: successSchema(AuthSendOtpData, 'AuthSendOtpResponse') } } },
        ...publicErrors,
    },
});
authRoutes.openapi(sendOtpRoute, handleSendOtp);
const verifyOtpRoute = createRoute({
    method: 'post',
    path: '/otp/verify',
    tags: ['Auth'],
    summary: 'Verify OTP code',
    request: { body: { content: { 'application/json': { schema: verifyOtpSchema } } } },
    responses: {
        200: { description: 'OTP verified', content: { 'application/json': { schema: successSchema(AuthVerifyOtpData, 'AuthVerifyOtpResponse') } } },
        ...publicErrors,
    },
});
authRoutes.openapi(verifyOtpRoute, handleVerifyOtp);
const registerRoute = createRoute({
    method: 'post',
    path: '/register',
    tags: ['Auth'],
    summary: 'Register new user and workspace',
    request: { body: { content: { 'application/json': { schema: registerSchema } } } },
    responses: {
        201: { description: 'User registered', content: { 'application/json': { schema: successSchema(AuthRegisterData, 'AuthRegisterResponse') } } },
        ...publicErrors,
    },
});
authRoutes.openapi(registerRoute, handleRegister);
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
authRoutes.openapi(refreshRoute, handleRefresh);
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
authRoutes.openapi(logoutRoute, handleLogout);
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
authRoutes.openapi(getMeRoute, handleGetMe);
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
authRoutes.openapi(updateMeRoute, handleUpdateMe);
export default authRoutes;
