import { z } from '@hono/zod-openapi';

// ── Request schemas ──────────────────────────────────────────────────

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const reorderCategoriesSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ReorderCategoriesInput = z.infer<typeof reorderCategoriesSchema>;

// ── Response data schemas ────────────────────────────────────────────

export const CategoryItemData = z
  .object({
    _id: z.string(),
    workspaceId: z.string(),
    name: z.string(),
    slug: z.string(),
    sortOrder: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('CategoryItemData');

export const CategoryDeleteData = z
  .object({})
  .openapi('CategoryDeleteData');
