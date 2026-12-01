import { OpenAPIHono } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { env } from '@/config/env.js';
import { errorMiddleware } from '@/middleware/error.middleware.js';
import { success } from '@/utils/response.js';
import logger from '@/utils/logger.js';
import { openApiConfig } from '@/openapi/index.js';
import type { AppEnv } from '@/types/context.js';
import authRoutes from '@/modules/auth/auth.routes.js';
import workspaceRoutes, { inviteRoutes } from '@/modules/workspace/workspace.routes.js';
import categoryRoutes from '@/modules/category/category.routes.js';
import templateRoutes, { galleryRoutes } from '@/modules/template/template.routes.js';
import blockRoutes, { globalBlockRoutes } from '@/modules/block/block.routes.js';
import assetRoutes from '@/modules/asset/asset.routes.js';
import logRoutes from '@/modules/log/log.routes.js';
import billingRoutes, { planRoutes, webhookRoutes } from '@/modules/billing/billing.routes.js';
import analyticsRoutes from '@/modules/analytics/analytics.routes.js';
import espRoutes from '@/modules/esp/esp.routes.js';
import adminAuthRoutes from '@/admin/admin-auth/admin-auth.routes.js';
import { adminAuthMiddleware } from '@/admin/admin-auth/admin-auth.middleware.js';
import workspaceMgmtRoutes from '@/admin/workspace-mgmt/workspace-mgmt.routes.js';
import predefinedRoutes from '@/admin/predefined/predefined.routes.js';
import platformAnalyticsRoutes from '@/admin/platform-analytics/platform-analytics.routes.js';
import { publicRoutes } from '@/modules/public/public.routes.js';

const app = new OpenAPIHono<AppEnv>();

// ── OpenAPI security schemes ─────────────────────────────────────────
app.openAPIRegistry.registerComponent('securitySchemes', 'BearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'User JWT access token',
});

app.openAPIRegistry.registerComponent('securitySchemes', 'AdminBearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'Admin JWT access token',
});

// ── 1. CORS ──────────────────────────────────────────────────────────
app.use(
  '*',
  cors({
    origin: env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// ── 2. Secure headers ───────────────────────────────────────────────
app.use('*', secureHeaders());

// ── 3. Request logger (Pino) ────────────────────────────────────────
app.use('*', async (c, next) => {
  const start = Date.now();
  await next();
  const duration = Date.now() - start;

  logger.info(
    {
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      duration: `${duration}ms`,
    },
    `${c.req.method} ${c.req.path}`,
  );
});

// ── Health check ─────────────────────────────────────────────────────
app.get('/', (c) =>
  c.json(success({ service: 'mailix-api', version: '1.0.0' }, 'Service is healthy')),
);

// ── OpenAPI spec + Scalar docs ───────────────────────────────────────
app.doc('/openapi.json', openApiConfig);

app.get(
  '/docs',
  Scalar({
    theme: 'kepler',
    url: '/openapi.json',
  }),
);

// ── Routes ───────────────────────────────────────────────────────────
// Unauthenticated images/files fetched by email clients (timers, QR codes, .ics)
app.route('/api/v1/public', publicRoutes);
app.route('/api/v1/auth', authRoutes);
app.route('/api/v1/workspaces', workspaceRoutes);
app.route('/api/v1/invites', inviteRoutes);
app.route('/api/v1/workspaces/:wsId/categories', categoryRoutes);
app.route('/api/v1/workspaces/:wsId/templates', templateRoutes);
app.route('/api/v1/templates/gallery', galleryRoutes);
app.route('/api/v1/blocks', globalBlockRoutes);
app.route('/api/v1/workspaces/:wsId/blocks', blockRoutes);
app.route('/api/v1/workspaces/:wsId/assets', assetRoutes);
app.route('/api/v1/workspaces/:wsId/logs', logRoutes);
app.route('/api/v1/plans', planRoutes);
app.route('/api/v1/workspaces/:wsId/billing', billingRoutes);
app.route('/api/v1/webhooks', webhookRoutes);
app.route('/api/v1/workspaces/:wsId/analytics', analyticsRoutes);
app.route('/api/v1/workspaces/:wsId/esp', espRoutes);

// ── Admin Routes ──────────────────────────────────────────────────────
app.route('/api/v1/admin/auth', adminAuthRoutes);

// Admin auth middleware for all /admin/* routes EXCEPT /admin/auth/*
app.use('/api/v1/admin/workspaces/*', adminAuthMiddleware);
app.use('/api/v1/admin/predefined/*', adminAuthMiddleware);
app.use('/api/v1/admin/analytics/*', adminAuthMiddleware);

app.route('/api/v1/admin/workspaces', workspaceMgmtRoutes);
app.route('/api/v1/admin/predefined', predefinedRoutes);
app.route('/api/v1/admin/analytics', platformAnalyticsRoutes);

// ── Error handler (global catch-all) ─────────────────────────────────
app.onError(errorMiddleware);

export default app;
