import { z } from '@hono/zod-openapi';
// ── Response data schemas ────────────────────────────────────────────
export const AnalyticsDashboardData = z
    .object({
    totalTemplates: z.number(),
    totalExports: z.number(),
    totalMembers: z.number(),
    recentActivity: z.array(z.record(z.unknown())),
})
    .openapi('AnalyticsDashboardData');
export const AnalyticsExportStatsData = z
    .object({
    totalExports: z.number(),
    byFormat: z.record(z.number()),
    byDay: z.array(z.object({ date: z.string(), count: z.number() })),
})
    .openapi('AnalyticsExportStatsData');
export const AnalyticsActivityStatsData = z
    .object({
    byAction: z.record(z.number()),
    byDay: z.array(z.object({ date: z.string(), count: z.number() })),
})
    .openapi('AnalyticsActivityStatsData');
