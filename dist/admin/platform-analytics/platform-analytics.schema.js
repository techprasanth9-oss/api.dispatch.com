import { z } from '@hono/zod-openapi';
// ── Query schema ─────────────────────────────────────────────────────
export const revenueQuerySchema = z.object({
    period: z.string().default('30d').optional(),
});
// ── Response data schemas ────────────────────────────────────────────
export const PlatformOverviewData = z
    .object({
    totalWorkspaces: z.number(),
    totalUsers: z.number(),
    totalTemplates: z.number(),
    activeSubscriptions: z.number(),
})
    .openapi('PlatformOverviewData');
export const PlatformRevenueData = z
    .object({
    totalRevenue: z.number(),
    period: z.string(),
    byDay: z.array(z.object({ date: z.string(), amount: z.number() })),
})
    .openapi('PlatformRevenueData');
export const PlatformUsageData = z
    .object({
    totalExports: z.number(),
    totalAssets: z.number(),
    storageUsed: z.number(),
    byPlan: z.record(z.number()),
})
    .openapi('PlatformUsageData');
