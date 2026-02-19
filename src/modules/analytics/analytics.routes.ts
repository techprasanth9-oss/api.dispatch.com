import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { handleDashboard, handleExportStats, handleActivityStats } from './analytics.controller.js';
import { AnalyticsDashboardData, AnalyticsExportStatsData, AnalyticsActivityStatsData } from './analytics.schema.js';
import { authMiddleware } from '@/middleware/auth.middleware.js';
import { workspaceMiddleware } from '@/middleware/workspace.middleware.js';
import { rbac } from '@/middleware/rbac.middleware.js';
import { successSchema } from '@/openapi/schemas.js';
import { commonErrors } from '@/openapi/helpers.js';
import type { AppEnv } from '@/types/context.js';

const analyticsRoutes = new OpenAPIHono<AppEnv>();

analyticsRoutes.use('*', authMiddleware, workspaceMiddleware);

const dashboardRoute = createRoute({
  method: 'get',
  path: '/dashboard',
  tags: ['Analytics'],
  summary: 'Get workspace dashboard analytics',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('admin')] as const,
  responses: {
    200: { description: 'Dashboard data retrieved', content: { 'application/json': { schema: successSchema(AnalyticsDashboardData, 'AnalyticsDashboardResponse') } } },
    ...commonErrors,
  },
});
analyticsRoutes.openapi(dashboardRoute, handleDashboard as any);

const exportStatsRoute = createRoute({
  method: 'get',
  path: '/exports',
  tags: ['Analytics'],
  summary: 'Get template export statistics',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('admin')] as const,
  responses: {
    200: { description: 'Export stats retrieved', content: { 'application/json': { schema: successSchema(AnalyticsExportStatsData, 'AnalyticsExportStatsResponse') } } },
    ...commonErrors,
  },
});
analyticsRoutes.openapi(exportStatsRoute, handleExportStats as any);

const activityStatsRoute = createRoute({
  method: 'get',
  path: '/activity',
  tags: ['Analytics'],
  summary: 'Get workspace activity statistics',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('admin')] as const,
  responses: {
    200: { description: 'Activity stats retrieved', content: { 'application/json': { schema: successSchema(AnalyticsActivityStatsData, 'AnalyticsActivityStatsResponse') } } },
    ...commonErrors,
  },
});
analyticsRoutes.openapi(activityStatsRoute, handleActivityStats as any);

export default analyticsRoutes;
