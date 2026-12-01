import { z } from '@hono/zod-openapi';
import { emailDocumentSchema } from './renderer/document.js';

// ── Request schemas ──────────────────────────────────────────────────

// Builder document (format: 'mailix') or legacy Editor.js data.
export const editorDataSchema = z.union([
  emailDocumentSchema,
  z.object({ blocks: z.array(z.any()) }).passthrough(),
]);

// Merge-variable definition — used to override auto-detected defaults
// or pre-declare a variable that isn't yet referenced in content.
export const templateVariableSchema = z.object({
  slug: z.string().min(1).max(60),
  name: z.string().min(1).max(120),
  type: z.string().max(30).default('string'),
  defaultValue: z.string().max(500).nullable().optional(),
});

export const createTemplateSchema = z.object({
  name: z.string().min(1).max(200),
  categoryId: z.string().optional(),
  description: z.string().max(500).optional(),
  subjectLine: z.string().max(200).optional(),
  editorData: editorDataSchema,
  status: z.enum(['draft', 'published']).optional(),
  variables: z.array(templateVariableSchema).optional(),
});

export const updateTemplateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  categoryId: z.string().nullable().optional(),
  description: z.string().max(500).optional(),
  subjectLine: z.string().max(200).optional(),
  editorData: editorDataSchema.optional(),
  status: z.enum(['draft', 'published']).optional(),
  variables: z.array(templateVariableSchema).optional(),
});

export const exportTemplateSchema = z.object({
  format: z.enum(['ejs', 'mjml', 'html']),
  variables: z.record(z.string()).optional(),
});

export const previewTemplateSchema = z.object({
  variables: z.record(z.string()),
});

export const renderDocumentSchema = z.object({
  editorData: editorDataSchema,
  variables: z.record(z.string()).optional(),
});
export type RenderDocumentInput = z.infer<typeof renderDocumentSchema>;

export const TemplateRenderData = z
  .object({
    html: z.string(),
    text: z.string(),
    mjml: z.string(),
    variables: z.array(z.record(z.unknown())),
    stats: z.object({ htmlBytes: z.number(), gmailClipped: z.boolean() }),
  })
  .openapi('TemplateRenderData');

/**
 * Test-send takes the builder document, not HTML: the server renders it
 * itself, so the endpoint can't be used to relay arbitrary HTML through
 * the platform's sending domain. Drafts can be tested before saving.
 */
export const testSendTemplateSchema = z.object({
  to: z.array(z.string().email()).min(1).max(5),
  subject: z.string().min(1).max(200),
  editorData: editorDataSchema,
  variables: z.record(z.string()).optional(),
});
export type TestSendTemplateInput = z.infer<typeof testSendTemplateSchema>;

export const TemplateTestSendData = z
  .object({
    messageId: z.string(),
    delivered: z.number(),
  })
  .openapi('TemplateTestSendData');

// ── Version history ─────────────────────────────────────────────────

export const listVersionsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});
export type ListVersionsInput = z.infer<typeof listVersionsQuerySchema>;

export const TemplateVersionItemData = z
  .object({
    _id: z.string(),
    templateId: z.string(),
    version: z.number(),
    name: z.string(),
    variables: z.array(z.record(z.unknown())).optional(),
    changeNote: z.string().nullable().optional(),
    createdBy: z.string(),
    createdAt: z.string(),
  })
  .openapi('TemplateVersionItemData');

export const listTemplatesSchema = z.object({
  category: z.string().optional(),
  status: z.enum(['draft', 'published']).optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});

export const galleryQuerySchema = z.object({
  category: z.string().optional(),
});

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type ExportTemplateInput = z.infer<typeof exportTemplateSchema>;
export type PreviewTemplateInput = z.infer<typeof previewTemplateSchema>;
export type ListTemplatesInput = z.infer<typeof listTemplatesSchema>;

// ── Response data schemas ────────────────────────────────────────────

export const TemplateItemData = z
  .object({
    _id: z.string(),
    workspaceId: z.string().optional(),
    createdBy: z.string().optional(),
    name: z.string(),
    slug: z.string(),
    categoryId: z.string().nullable().optional(),
    description: z.string().optional(),
    subjectLine: z.string().optional(),
    editorData: z.record(z.unknown()),
    compiledHtml: z.string().nullable().optional(),
    status: z.enum(['draft', 'published']),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('TemplateItemData');

export const TemplateExportData = z
  .object({
    format: z.string(),
    content: z.string(),
  })
  .openapi('TemplateExportData');

export const TemplatePreviewData = z
  .object({
    html: z.string(),
  })
  .openapi('TemplatePreviewData');

export const TemplateDeleteData = z
  .object({})
  .openapi('TemplateDeleteData');
