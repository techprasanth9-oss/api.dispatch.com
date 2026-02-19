import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { handleListTemplates, handleCreateTemplate, handleUpdateTemplate, handleDeleteTemplate, handleListBlocks, handleCreateBlock, handleUpdateBlock, handleDeleteBlock, } from './predefined.controller.js';
import { createPredefinedTemplateSchema, updatePredefinedTemplateSchema, createPredefinedBlockSchema, updatePredefinedBlockSchema, PredefinedTemplateData, PredefinedBlockData, PredefinedDeleteData, } from './predefined.schema.js';
import { successSchema } from '../../openapi/schemas.js';
import { commonErrors } from '../../openapi/helpers.js';
const predefinedRoutes = new OpenAPIHono();
// ── Predefined Templates ────────────────────────────────────────
const listTemplatesRoute = createRoute({
    method: 'get',
    path: '/templates',
    tags: ['Admin - Predefined'],
    summary: 'List predefined templates',
    security: [{ AdminBearerAuth: [] }],
    responses: {
        200: { description: 'Templates retrieved', content: { 'application/json': { schema: successSchema(z.array(PredefinedTemplateData), 'PredefinedTemplateListResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(listTemplatesRoute, handleListTemplates);
const createTemplateRoute = createRoute({
    method: 'post',
    path: '/templates',
    tags: ['Admin - Predefined'],
    summary: 'Create a predefined template',
    security: [{ AdminBearerAuth: [] }],
    request: { body: { content: { 'application/json': { schema: createPredefinedTemplateSchema } } } },
    responses: {
        201: { description: 'Template created', content: { 'application/json': { schema: successSchema(PredefinedTemplateData, 'PredefinedTemplateCreateResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(createTemplateRoute, handleCreateTemplate);
const updateTemplateRoute = createRoute({
    method: 'patch',
    path: '/templates/{tplId}',
    tags: ['Admin - Predefined'],
    summary: 'Update a predefined template',
    security: [{ AdminBearerAuth: [] }],
    request: {
        params: z.object({ tplId: z.string() }),
        body: { content: { 'application/json': { schema: updatePredefinedTemplateSchema } } },
    },
    responses: {
        200: { description: 'Template updated', content: { 'application/json': { schema: successSchema(PredefinedTemplateData, 'PredefinedTemplateUpdateResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(updateTemplateRoute, handleUpdateTemplate);
const deleteTemplateRoute = createRoute({
    method: 'delete',
    path: '/templates/{tplId}',
    tags: ['Admin - Predefined'],
    summary: 'Delete a predefined template',
    security: [{ AdminBearerAuth: [] }],
    request: { params: z.object({ tplId: z.string() }) },
    responses: {
        200: { description: 'Template deleted', content: { 'application/json': { schema: successSchema(PredefinedDeleteData, 'PredefinedTemplateDeleteResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(deleteTemplateRoute, handleDeleteTemplate);
// ── Predefined Blocks ───────────────────────────────────────────
const listBlocksRoute = createRoute({
    method: 'get',
    path: '/blocks',
    tags: ['Admin - Predefined'],
    summary: 'List predefined blocks',
    security: [{ AdminBearerAuth: [] }],
    responses: {
        200: { description: 'Blocks retrieved', content: { 'application/json': { schema: successSchema(z.array(PredefinedBlockData), 'PredefinedBlockListResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(listBlocksRoute, handleListBlocks);
const createBlockRoute = createRoute({
    method: 'post',
    path: '/blocks',
    tags: ['Admin - Predefined'],
    summary: 'Create a predefined block',
    security: [{ AdminBearerAuth: [] }],
    request: { body: { content: { 'application/json': { schema: createPredefinedBlockSchema } } } },
    responses: {
        201: { description: 'Block created', content: { 'application/json': { schema: successSchema(PredefinedBlockData, 'PredefinedBlockCreateResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(createBlockRoute, handleCreateBlock);
const updateBlockRoute = createRoute({
    method: 'patch',
    path: '/blocks/{blockId}',
    tags: ['Admin - Predefined'],
    summary: 'Update a predefined block',
    security: [{ AdminBearerAuth: [] }],
    request: {
        params: z.object({ blockId: z.string() }),
        body: { content: { 'application/json': { schema: updatePredefinedBlockSchema } } },
    },
    responses: {
        200: { description: 'Block updated', content: { 'application/json': { schema: successSchema(PredefinedBlockData, 'PredefinedBlockUpdateResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(updateBlockRoute, handleUpdateBlock);
const deleteBlockRoute = createRoute({
    method: 'delete',
    path: '/blocks/{blockId}',
    tags: ['Admin - Predefined'],
    summary: 'Delete a predefined block',
    security: [{ AdminBearerAuth: [] }],
    request: { params: z.object({ blockId: z.string() }) },
    responses: {
        200: { description: 'Block deleted', content: { 'application/json': { schema: successSchema(PredefinedDeleteData, 'PredefinedBlockDeleteResponse') } } },
        ...commonErrors,
    },
});
predefinedRoutes.openapi(deleteBlockRoute, handleDeleteBlock);
export default predefinedRoutes;
