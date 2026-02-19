import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { handleUpload, handleList, handleDelete } from './asset.controller.js';
import { listAssetsQuerySchema, AssetItemData, AssetDeleteData } from './asset.schema.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { workspaceMiddleware } from '../../middleware/workspace.middleware.js';
import { rbac } from '../../middleware/rbac.middleware.js';
import { successSchema, paginatedSchema } from '../../openapi/schemas.js';
import { commonErrors } from '../../openapi/helpers.js';
const assetRoutes = new OpenAPIHono();
assetRoutes.use('*', authMiddleware, workspaceMiddleware);
const uploadRoute = createRoute({
    method: 'post',
    path: '/upload',
    tags: ['Assets'],
    summary: 'Upload a file asset',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('manager')],
    request: {
        body: {
            content: {
                'multipart/form-data': {
                    schema: z.object({ file: z.any() }),
                },
            },
        },
    },
    responses: {
        201: { description: 'Asset uploaded', content: { 'application/json': { schema: successSchema(AssetItemData, 'AssetUploadResponse') } } },
        ...commonErrors,
    },
});
assetRoutes.openapi(uploadRoute, handleUpload);
const listRoute = createRoute({
    method: 'get',
    path: '/',
    tags: ['Assets'],
    summary: 'List workspace assets',
    security: [{ BearerAuth: [] }],
    request: { query: listAssetsQuerySchema },
    responses: {
        200: { description: 'Assets retrieved', content: { 'application/json': { schema: paginatedSchema(AssetItemData, 'AssetListResponse') } } },
        ...commonErrors,
    },
});
assetRoutes.openapi(listRoute, handleList);
const deleteRoute = createRoute({
    method: 'delete',
    path: '/{assetId}',
    tags: ['Assets'],
    summary: 'Delete an asset',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('manager')],
    request: {
        params: z.object({ assetId: z.string() }),
    },
    responses: {
        200: { description: 'Asset deleted', content: { 'application/json': { schema: successSchema(AssetDeleteData, 'AssetDeleteResponse') } } },
        ...commonErrors,
    },
});
assetRoutes.openapi(deleteRoute, handleDelete);
export default assetRoutes;
