import { z } from '@hono/zod-openapi';

// ── Error response schema ──────────────────────────────────────────

export const ErrorResponseSchema = z
  .object({
    success: z.literal(false),
    error: z.object({
      code: z.string(),
      message: z.string(),
      details: z.record(z.unknown()).optional(),
    }),
  })
  .openapi('ErrorResponse');

// ── Success envelope helper ────────────────────────────────────────

/**
 * Wraps a data schema in the standard success envelope:
 * `{ success: true, message: string, data: T }`
 */
export function successSchema<T extends z.ZodTypeAny>(dataSchema: T, name: string) {
  return z
    .object({
      success: z.literal(true),
      message: z.string(),
      data: dataSchema,
    })
    .openapi(name);
}

// ── Pagination meta schema ─────────────────────────────────────────

export const PaginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  pages: z.number(),
});

/**
 * Wraps an item schema in a paginated success envelope:
 * `{ success: true, message: string, data: T[], meta: PaginationMeta }`
 */
export function paginatedSchema<T extends z.ZodTypeAny>(itemSchema: T, name: string) {
  return z
    .object({
      success: z.literal(true),
      message: z.string(),
      data: z.array(itemSchema),
      meta: PaginationMetaSchema,
    })
    .openapi(name);
}

// ── Message-only success (for delete / logout) ─────────────────────

export const MessageResponseSchema = successSchema(
  z.object({}),
  'MessageResponse',
);
