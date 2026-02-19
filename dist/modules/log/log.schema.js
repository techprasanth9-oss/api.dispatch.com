import { z } from '@hono/zod-openapi';
// ── Query schema ─────────────────────────────────────────────────────
export const listLogsQuerySchema = z.object({
    action: z.string().optional(),
    page: z.coerce.number().min(1).default(1).optional(),
    limit: z.coerce.number().min(1).max(100).default(20).optional(),
});
// ── Response data schemas ────────────────────────────────────────────
export const LogItemData = z
    .object({
    _id: z.string(),
    workspaceId: z.string(),
    userId: z.string(),
    action: z.string(),
    resource: z.string(),
    resourceId: z.string().optional(),
    details: z.record(z.unknown()).optional(),
    createdAt: z.string(),
})
    .openapi('LogItemData');
