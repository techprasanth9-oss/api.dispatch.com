import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import {
  handleGetOverview,
  handleGetRevenue,
  handleGetUsage,
} from './platform-analytics.controller.js';
import {
  revenueQuerySchema,
  PlatformOverviewData,
  PlatformRevenueData,
  PlatformUsageData,
} from './platform-analytics.schema.js';
import { successSchema } from '@/openapi/schemas.js';
import { commonErrors } from '@/openapi/helpers.js';
import type { AdminEnv } from '@/types/context.js';

const platformAnalyticsRoutes = new OpenAPIHono<AdminEnv>();

const overviewRoute = createRoute({
  method: 'get',
  path: '/overview',
  tags: ['Admin - Analytics'],
  summary: 'Get platform overview statistics',
  security: [{ AdminBearerAuth: [] }],
  responses: {
    200: { description: 'Overview retrieved', content: { 'application/json': { schema: successSchema(PlatformOverviewData, 'PlatformOverviewResponse') } } },
    ...commonErrors,
  },
});
platformAnalyticsRoutes.openapi(overviewRoute, handleGetOverview as any);

const revenueRoute = createRoute({
  method: 'get',
  path: '/revenue',
  tags: ['Admin - Analytics'],
  summary: 'Get platform revenue data',
  security: [{ AdminBearerAuth: [] }],
  request: { query: revenueQuerySchema },
  responses: {
    200: { description: 'Revenue data retrieved', content: { 'application/json': { schema: successSchema(PlatformRevenueData, 'PlatformRevenueResponse') } } },
    ...commonErrors,
  },
});
platformAnalyticsRoutes.openapi(revenueRoute, handleGetRevenue as any);

const usageRoute = createRoute({
  method: 'get',
  path: '/usage',
  tags: ['Admin - Analytics'],
  summary: 'Get platform usage data',
  security: [{ AdminBearerAuth: [] }],
  responses: {
    200: { description: 'Usage data retrieved', content: { 'application/json': { schema: successSchema(PlatformUsageData, 'PlatformUsageResponse') } } },
    ...commonErrors,
  },
});
platformAnalyticsRoutes.openapi(usageRoute, handleGetUsage as any);

export default platformAnalyticsRoutes;
