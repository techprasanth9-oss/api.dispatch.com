import { z } from '@hono/zod-openapi';
// ── Query schema ─────────────────────────────────────────────────────
export const listAssetsQuerySchema = z.object({
    page: z.coerce.number().min(1).default(1).optional(),
    limit: z.coerce.number().min(1).max(100).default(20).optional(),
});
// ── Response data schemas ────────────────────────────────────────────
export const AssetItemData = z
    .object({
    _id: z.string(),
    workspaceId: z.string(),
    uploadedBy: z.string(),
    fileName: z.string(),
    mimeType: z.string(),
    size: z.number(),
    url: z.string(),
    createdAt: z.string(),
})
    .openapi('AssetItemData');
export const AssetDeleteData = z
    .object({})
    .openapi('AssetDeleteData');
