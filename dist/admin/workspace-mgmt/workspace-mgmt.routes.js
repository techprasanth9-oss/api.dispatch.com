import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { handleListAll, handleGetDetails, handleSuspend, handleUnsuspend, handleForceDelete, } from './workspace-mgmt.controller.js';
import { listWorkspacesQuerySchema, AdminWorkspaceItemData, AdminWorkspaceDetailData, AdminWorkspaceActionData, } from './workspace-mgmt.schema.js';
import { successSchema, paginatedSchema } from '../../openapi/schemas.js';
import { commonErrors } from '../../openapi/helpers.js';
const workspaceMgmtRoutes = new OpenAPIHono();
const listAllRoute = createRoute({
    method: 'get',
    path: '/',
    tags: ['Admin - Workspaces'],
    summary: 'List all workspaces (admin)',
    security: [{ AdminBearerAuth: [] }],
    request: { query: listWorkspacesQuerySchema },
    responses: {
        200: { description: 'Workspaces retrieved', content: { 'application/json': { schema: paginatedSchema(AdminWorkspaceItemData, 'AdminWorkspaceListResponse') } } },
        ...commonErrors,
    },
});
workspaceMgmtRoutes.openapi(listAllRoute, handleListAll);
const getDetailsRoute = createRoute({
    method: 'get',
    path: '/{wsId}',
    tags: ['Admin - Workspaces'],
    summary: 'Get workspace details (admin)',
    security: [{ AdminBearerAuth: [] }],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Workspace details retrieved', content: { 'application/json': { schema: successSchema(AdminWorkspaceDetailData, 'AdminWorkspaceDetailResponse') } } },
        ...commonErrors,
    },
});
workspaceMgmtRoutes.openapi(getDetailsRoute, handleGetDetails);
const suspendRoute = createRoute({
    method: 'patch',
    path: '/{wsId}/suspend',
    tags: ['Admin - Workspaces'],
    summary: 'Suspend a workspace',
    security: [{ AdminBearerAuth: [] }],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Workspace suspended', content: { 'application/json': { schema: successSchema(AdminWorkspaceActionData, 'AdminWorkspaceSuspendResponse') } } },
        ...commonErrors,
    },
});
workspaceMgmtRoutes.openapi(suspendRoute, handleSuspend);
const unsuspendRoute = createRoute({
    method: 'patch',
    path: '/{wsId}/unsuspend',
    tags: ['Admin - Workspaces'],
    summary: 'Unsuspend a workspace',
    security: [{ AdminBearerAuth: [] }],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Workspace unsuspended', content: { 'application/json': { schema: successSchema(AdminWorkspaceActionData, 'AdminWorkspaceUnsuspendResponse') } } },
        ...commonErrors,
    },
});
workspaceMgmtRoutes.openapi(unsuspendRoute, handleUnsuspend);
const forceDeleteRoute = createRoute({
    method: 'delete',
    path: '/{wsId}',
    tags: ['Admin - Workspaces'],
    summary: 'Force-delete a workspace',
    security: [{ AdminBearerAuth: [] }],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Workspace deleted', content: { 'application/json': { schema: successSchema(AdminWorkspaceActionData, 'AdminWorkspaceDeleteResponse') } } },
        ...commonErrors,
    },
});
workspaceMgmtRoutes.openapi(forceDeleteRoute, handleForceDelete);
export default workspaceMgmtRoutes;
