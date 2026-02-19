import { z } from '@hono/zod-openapi';
// ── Query schema ─────────────────────────────────────────────────────
export const listWorkspacesQuerySchema = z.object({
    status: z.string().optional(),
    plan: z.string().optional(),
    search: z.string().optional(),
    page: z.coerce.number().min(1).default(1).optional(),
    limit: z.coerce.number().min(1).max(100).default(20).optional(),
});
// ── Response data schemas ────────────────────────────────────────────
export const AdminWorkspaceItemData = z
    .object({
    _id: z.string(),
    name: z.string(),
    slug: z.string(),
    plan: z.string(),
    status: z.string(),
    memberCount: z.number().optional(),
    templateCount: z.number().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
})
    .openapi('AdminWorkspaceItemData');
export const AdminWorkspaceDetailData = z
    .object({
    _id: z.string(),
    name: z.string(),
    slug: z.string(),
    plan: z.string(),
    status: z.string(),
    logo: z.string().nullable().optional(),
    brandColor: z.string().nullable().optional(),
    owner: z.object({
        _id: z.string(),
        name: z.string(),
        email: z.string(),
    }).optional(),
    memberCount: z.number().optional(),
    templateCount: z.number().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
})
    .openapi('AdminWorkspaceDetailData');
export const AdminWorkspaceActionData = z
    .object({})
    .openapi('AdminWorkspaceActionData');
