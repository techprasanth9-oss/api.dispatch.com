import { z } from '@hono/zod-openapi';
import { BLOCK_CATEGORIES } from './block.model.js';
import { editorDataSchema } from '@/modules/template/template.schema.js';

// ── Request schemas ──────────────────────────────────────────────────

export const createBlockSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(BLOCK_CATEGORIES),
  editorData: editorDataSchema,
  sortOrder: z.number().int().min(0).optional(),
});

export const updateBlockSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  category: z.enum(BLOCK_CATEGORIES).optional(),
  editorData: editorDataSchema.optional(),
  sortOrder: z.number().int().min(0).optional(),
  status: z.enum(['active', 'archived']).optional(),
});

export type CreateBlockInput = z.infer<typeof createBlockSchema>;
export type UpdateBlockInput = z.infer<typeof updateBlockSchema>;

// ── Query schema ─────────────────────────────────────────────────────

export const blockCategoryQuerySchema = z.object({
  category: z.string().optional(),
});

// ── Response data schemas ────────────────────────────────────────────

export const BlockItemData = z
  .object({
    _id: z.string(),
    scope: z.enum(['global', 'workspace']),
    workspaceId: z.string().nullable(),
    createdBy: z.string().nullable(),
    name: z.string(),
    slug: z.string(),
    category: z.string(),
    editorData: z.record(z.unknown()),
    compiledHtml: z.string().nullable(),
    sortOrder: z.number(),
    status: z.enum(['active', 'archived']),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('BlockItemData');

export const BlockDeleteData = z
  .object({})
  .openapi('BlockDeleteData');
