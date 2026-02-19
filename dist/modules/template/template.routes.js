import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { createTemplateSchema, updateTemplateSchema, exportTemplateSchema, previewTemplateSchema, listTemplatesSchema, galleryQuerySchema, TemplateItemData, TemplateExportData, TemplatePreviewData, TemplateDeleteData, } from './template.schema.js';
import { handleCreate, handleUpdate, handleList, handleGetOne, handleDelete, handleExport, handlePreview, handleDuplicate, handleListPredefined, handleCopyFromGallery, } from './template.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { workspaceMiddleware } from '../../middleware/workspace.middleware.js';
import { rbac } from '../../middleware/rbac.middleware.js';
import { successSchema, paginatedSchema } from '../../openapi/schemas.js';
import { commonErrors } from '../../openapi/helpers.js';
// ── Workspace-scoped template routes ────────────────────────────────
const templateRoutes = new OpenAPIHono();
templateRoutes.use('*', authMiddleware, workspaceMiddleware);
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
templateRoutes.openapi(listRoute, handleList);
const createTplRoute = createRoute({
    method: 'post',
    path: '/',
    tags: ['Templates'],
    summary: 'Create a template',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('manager')],
    request: { body: { content: { 'application/json': { schema: createTemplateSchema } } } },
    responses: {
        201: { description: 'Template created', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateCreateResponse') } } },
        ...commonErrors,
    },
});
templateRoutes.openapi(createTplRoute, handleCreate);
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
templateRoutes.openapi(getOneRoute, handleGetOne);
const updateTplRoute = createRoute({
    method: 'patch',
    path: '/{tplId}',
    tags: ['Templates'],
    summary: 'Update a template',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('manager')],
    request: {
        params: z.object({ tplId: z.string() }),
        body: { content: { 'application/json': { schema: updateTemplateSchema } } },
    },
    responses: {
        200: { description: 'Template updated', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateUpdateResponse') } } },
        ...commonErrors,
    },
});
templateRoutes.openapi(updateTplRoute, handleUpdate);
const deleteTplRoute = createRoute({
    method: 'delete',
    path: '/{tplId}',
    tags: ['Templates'],
    summary: 'Delete a template',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('admin')],
    request: { params: z.object({ tplId: z.string() }) },
    responses: {
        200: { description: 'Template deleted', content: { 'application/json': { schema: successSchema(TemplateDeleteData, 'TemplateDeleteResponse') } } },
        ...commonErrors,
    },
});
templateRoutes.openapi(deleteTplRoute, handleDelete);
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
templateRoutes.openapi(exportRoute, handleExport);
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
templateRoutes.openapi(previewRoute, handlePreview);
const duplicateRoute = createRoute({
    method: 'post',
    path: '/{tplId}/duplicate',
    tags: ['Templates'],
    summary: 'Duplicate a template',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('manager')],
    request: { params: z.object({ tplId: z.string() }) },
    responses: {
        201: { description: 'Template duplicated', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateDuplicateResponse') } } },
        ...commonErrors,
    },
});
templateRoutes.openapi(duplicateRoute, handleDuplicate);
const copyFromGalleryRoute = createRoute({
    method: 'post',
    path: '/from-gallery/{tplId}',
    tags: ['Templates'],
    summary: 'Copy a gallery template into workspace',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('manager')],
    request: { params: z.object({ tplId: z.string() }) },
    responses: {
        201: { description: 'Template copied from gallery', content: { 'application/json': { schema: successSchema(TemplateItemData, 'TemplateCopyFromGalleryResponse') } } },
        ...commonErrors,
    },
});
templateRoutes.openapi(copyFromGalleryRoute, handleCopyFromGallery);
export default templateRoutes;
// ── Gallery routes (auth required, no workspace middleware) ─────────
export const galleryRoutes = new OpenAPIHono();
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
galleryRoutes.openapi(galleryListRoute, handleListPredefined);
