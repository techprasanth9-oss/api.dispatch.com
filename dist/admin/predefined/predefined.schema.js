import { z } from '@hono/zod-openapi';
import { BLOCK_CATEGORIES } from '../../modules/block/block.model.js';
// ── Predefined Template schemas ─────────────────────────────────
export const createPredefinedTemplateSchema = z.object({
    name: z.string().min(1).max(200),
    description: z.string().max(500).optional(),
    subjectLine: z.string().max(200).optional(),
    editorData: z.object({ blocks: z.array(z.any()) }),
    status: z.enum(['draft', 'published']).optional(),
});
export const updatePredefinedTemplateSchema = z.object({
    name: z.string().min(1).max(200).optional(),
    description: z.string().max(500).optional(),
    subjectLine: z.string().max(200).optional(),
    editorData: z.object({ blocks: z.array(z.any()) }).optional(),
    status: z.enum(['draft', 'published']).optional(),
});
// ── Predefined Block schemas ────────────────────────────────────
export const createPredefinedBlockSchema = z.object({
    name: z.string().min(1).max(200),
    category: z.enum(BLOCK_CATEGORIES),
    editorData: z.object({ blocks: z.array(z.any()) }),
    sortOrder: z.number().int().min(0).optional(),
});
export const updatePredefinedBlockSchema = z.object({
    name: z.string().min(1).max(200).optional(),
    category: z.enum(BLOCK_CATEGORIES).optional(),
    editorData: z.object({ blocks: z.array(z.any()) }).optional(),
    sortOrder: z.number().int().min(0).optional(),
    status: z.enum(['active', 'archived']).optional(),
});
// ── Response data schemas ────────────────────────────────────────
export const PredefinedTemplateData = z
    .object({
    _id: z.string(),
    name: z.string(),
    slug: z.string(),
    description: z.string().optional(),
    subjectLine: z.string().optional(),
    editorData: z.record(z.unknown()),
    compiledHtml: z.string().nullable().optional(),
    status: z.enum(['draft', 'published']),
    createdBy: z.string().nullable().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
})
    .openapi('PredefinedTemplateData');
export const PredefinedBlockData = z
    .object({
    _id: z.string(),
    name: z.string(),
    slug: z.string(),
    category: z.string(),
    editorData: z.record(z.unknown()),
    compiledHtml: z.string().nullable().optional(),
    sortOrder: z.number(),
    status: z.enum(['active', 'archived']),
    createdBy: z.string().nullable().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
})
    .openapi('PredefinedBlockData');
export const PredefinedDeleteData = z
    .object({})
    .openapi('PredefinedDeleteData');
