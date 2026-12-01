import { rateLimiter } from '@/middleware/rateLimiter.middleware.js';
import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import {
  createTemplateSchema,
  updateTemplateSchema,
  exportTemplateSchema,
  previewTemplateSchema,
  renderDocumentSchema,
  TemplateRenderData,
  listTemplatesSchema,
  galleryQuerySchema,
  testSendTemplateSchema,
  listVersionsQuerySchema,
  TemplateItemData,
  TemplateExportData,
  TemplatePreviewData,
  TemplateDeleteData,
  TemplateTestSendData,
  TemplateVersionItemData,
} from './template.schema.js';
import {
  handleCreate,
  handleUpdate,
  handleList,
  handleGetOne,
  handleDelete,
  handleExport,
  handlePreview,
  handleRender,
  handleDuplicate,
  handleListPredefined,
  handleCopyFromGallery,
  handleTestSend,
  handleListVersions,
  handleRestoreVersion,
} from './template.controller.js';
import { authMiddleware } from '@/middleware/auth.middleware.js';
import { workspaceMiddleware } from '@/middleware/workspace.middleware.js';
import { rbac } from '@/middleware/rbac.middleware.js';
import { successSchema, paginatedSchema } from '@/openapi/schemas.js';
import { commonErrors } from '@/openapi/helpers.js';
import type { AppEnv } from '@/types/context.js';

// ── Workspace-scoped template routes ────────────────────────────────
const templateRoutes = new OpenAPIHono<AppEnv>();

templateRoutes.use('*', authMiddleware, workspaceMiddleware);

// Registered before /{tplId} routes so "render" is never read as an id
const renderRoute = createRoute({
  method: 'post',
  path: '/render',
  tags: ['Templates'],
  summary: 'Compile an unsaved builder document to email HTML (live preview)',
  security: [{ BearerAuth: [] }],
  request: {
    body: { content: { 'application/json': { schema: renderDocumentSchema } } },
  },
  responses: {
    200: { description: 'Document rendered', content: { 'application/json': { schema: successSchema(TemplateRenderData, 'TemplateRenderResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(renderRoute, handleRender as any);

// CRUD
const listRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Templates'],
  summary: 'List workspace templates',
  security: [{ BearerAuth: [] }],
  request: { query: listTemplatesSchema },
  responses: {
    200: { description: 'Templates retrieved', content: { 'application/json': { schema: paginatedSchema(TemplateItemData, 'TemplateListResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(listRoute, handleList as any);

const createTplRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Templates'],
  summary: 'Create a template',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: { body: { content: { 'application/json': { schema: createTemplateSchema } } } },
  responses: {
    201: { description: 'Template created', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateCreateResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(createTplRoute, handleCreate as any);

const getOneRoute = createRoute({
  method: 'get',
  path: '/{tplId}',
  tags: ['Templates'],
  summary: 'Get a single template',
  security: [{ BearerAuth: [] }],
  request: { params: z.object({ tplId: z.string() }) },
  responses: {
    200: { description: 'Template retrieved', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateGetOneResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(getOneRoute, handleGetOne as any);

const updateTplRoute = createRoute({
  method: 'patch',
  path: '/{tplId}',
  tags: ['Templates'],
  summary: 'Update a template',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: {
    params: z.object({ tplId: z.string() }),
    body: { content: { 'application/json': { schema: updateTemplateSchema } } },
  },
  responses: {
    200: { description: 'Template updated', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateUpdateResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(updateTplRoute, handleUpdate as any);

const deleteTplRoute = createRoute({
  method: 'delete',
  path: '/{tplId}',
  tags: ['Templates'],
  summary: 'Delete a template',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('admin')] as const,
  request: { params: z.object({ tplId: z.string() }) },
  responses: {
    200: { description: 'Template deleted', content: { 'application/json': { schema: successSchema(TemplateDeleteData, 'TemplateDeleteResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(deleteTplRoute, handleDelete as any);

// Actions
const exportRoute = createRoute({
  method: 'post',
  path: '/{tplId}/export',
  tags: ['Templates'],
  summary: 'Export a template (EJS, MJML, or HTML)',
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({ tplId: z.string() }),
    body: { content: { 'application/json': { schema: exportTemplateSchema } } },
  },
  responses: {
    200: { description: 'Template exported', content: { 'application/json': { schema: successSchema(TemplateExportData, 'TemplateExportResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(exportRoute, handleExport as any);

const previewRoute = createRoute({
  method: 'post',
  path: '/{tplId}/preview',
  tags: ['Templates'],
  summary: 'Preview a template with variables',
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({ tplId: z.string() }),
    body: { content: { 'application/json': { schema: previewTemplateSchema } } },
  },
  responses: {
    200: { description: 'Preview generated', content: { 'application/json': { schema: successSchema(TemplatePreviewData, 'TemplatePreviewResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(previewRoute, handlePreview as any);

const duplicateRoute = createRoute({
  method: 'post',
  path: '/{tplId}/duplicate',
  tags: ['Templates'],
  summary: 'Duplicate a template',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: { params: z.object({ tplId: z.string() }) },
  responses: {
    201: { description: 'Template duplicated', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateDuplicateResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(duplicateRoute, handleDuplicate as any);

const copyFromGalleryRoute = createRoute({
  method: 'post',
  path: '/from-gallery/{tplId}',
  tags: ['Templates'],
  summary: 'Copy a gallery template into workspace',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: { params: z.object({ tplId: z.string() }) },
  responses: {
    201: { description: 'Template copied from gallery', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateCopyFromGalleryResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(copyFromGalleryRoute, handleCopyFromGallery as any);

// POST /workspaces/{wsId}/templates/test-send
// Renders the builder document and sends it to a small recipient list.
// No tplId in path — drafts can be tested before save. Rate-limited per
// workspace to stop the endpoint being used for bulk sending.
const testSendRoute = createRoute({
  method: 'post',
  path: '/test-send',
  tags: ['Templates'],
  summary: 'Send a test email of a builder document',
  security: [{ BearerAuth: [] }],
  middleware: [
    rbac('manager'),
    rateLimiter({ keyPrefix: 'test-send', windowMs: 60 * 60_000, max: 20, key: (c) => c.req.param('wsId') }),
  ] as const,
  request: {
    body: { content: { 'application/json': { schema: testSendTemplateSchema } } },
  },
  responses: {
    200: { description: 'Test email delivered', content: { 'application/json': { schema: successSchema(TemplateTestSendData, 'TemplateTestSendResponse') } } },
    ...commonErrors,
  },
});
templateRoutes.openapi(testSendRoute, handleTestSend as any);

// GET /workspaces/{wsId}/templates/{tplId}/versions
const listVersionsRoute = createRoute({
  method: 'get',
  path: '/{tplId}/versions',
  tags: ['Templates'],
  summary: 'List template version history (newest first)',
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({ tplId: z.string() }),
    query: listVersionsQuerySchema,
  },
  responses: {
    200: {
      description: 'Versions retrieved',
      content: {
        'application/json': {
          schema: paginatedSchema(TemplateVersionItemData, 'TemplateVersionListResponse'),
        },
      },
    },
    ...commonErrors,
  },
});
templateRoutes.openapi(listVersionsRoute, handleListVersions as any);

// POST /workspaces/{wsId}/templates/{tplId}/versions/{versionId}/restore
const restoreVersionRoute = createRoute({
  method: 'post',
  path: '/{tplId}/versions/{versionId}/restore',
  tags: ['Templates'],
  summary: 'Restore a historical version as current template',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: {
    params: z.object({ tplId: z.string(), versionId: z.string() }),
  },
  responses: {
    200: {
      description: 'Version restored',
      content: {
        'application/json': {
          schema: successSchema(TemplateItemData, 'TemplateRestoreVersionResponse'),
        },
      },
    },
    ...commonErrors,
  },
});
templateRoutes.openapi(restoreVersionRoute, handleRestoreVersion as any);

export default templateRoutes;

// ── Gallery routes (auth required, no workspace middleware) ─────────
export const galleryRoutes = new OpenAPIHono<AppEnv>();

galleryRoutes.use('*', authMiddleware);

const galleryListRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Template Gallery'],
  summary: 'Browse predefined template gallery',
  security: [{ BearerAuth: [] }],
  request: { query: galleryQuerySchema },
  responses: {
    200: { description: 'Gallery templates retrieved', content: { 'application/json': { schema: successSchema(z.array(TemplateItemData), 'TemplateGalleryResponse') } } },
    ...commonErrors,
  },
});
galleryRoutes.openapi(galleryListRoute, handleListPredefined as any);
