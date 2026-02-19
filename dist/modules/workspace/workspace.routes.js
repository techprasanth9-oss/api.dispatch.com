import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { createWorkspaceSchema, updateWorkspaceSchema, inviteMemberSchema, changeRoleSchema, transferOwnershipSchema, WorkspaceItemData, WorkspaceMemberData, WorkspaceDeleteData, WorkspaceTransferData, } from './workspace.schema.js';
import { handleCreateWorkspace, handleListMyWorkspaces, handleGetWorkspace, handleUpdateWorkspace, handleDeleteWorkspace, handleListMembers, handleInviteMember, handleAcceptInvite, handleRemoveMember, handleChangeRole, handleTransferOwnership, } from './workspace.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { workspaceMiddleware } from '../../middleware/workspace.middleware.js';
import { rbac } from '../../middleware/rbac.middleware.js';
import { successSchema } from '../../openapi/schemas.js';
import { commonErrors } from '../../openapi/helpers.js';
// ── Workspace CRUD routes (/api/v1/workspaces) ──────────────────────
const workspaceRoutes = new OpenAPIHono();
workspaceRoutes.use('*', authMiddleware);
const listRoute = createRoute({
    method: 'get',
    path: '/',
    tags: ['Workspace'],
    summary: 'List my workspaces',
    security: [{ BearerAuth: [] }],
    responses: {
        200: { description: 'Workspaces retrieved', content: { 'application/json': { schema: successSchema(z.array(WorkspaceItemData), 'WorkspaceListResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(listRoute, handleListMyWorkspaces);
const createWsRoute = createRoute({
    method: 'post',
    path: '/',
    tags: ['Workspace'],
    summary: 'Create a new workspace',
    security: [{ BearerAuth: [] }],
    request: { body: { content: { 'application/json': { schema: createWorkspaceSchema } } } },
    responses: {
        201: { description: 'Workspace created', content: { 'application/json': { schema: successSchema(WorkspaceItemData, 'WorkspaceCreateResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(createWsRoute, handleCreateWorkspace);
const getWsRoute = createRoute({
    method: 'get',
    path: '/{wsId}',
    tags: ['Workspace'],
    summary: 'Get workspace details',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Workspace retrieved', content: { 'application/json': { schema: successSchema(WorkspaceItemData, 'WorkspaceGetResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(getWsRoute, handleGetWorkspace);
const updateWsRoute = createRoute({
    method: 'patch',
    path: '/{wsId}',
    tags: ['Workspace'],
    summary: 'Update workspace settings',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware, rbac('admin')],
    request: {
        params: z.object({ wsId: z.string() }),
        body: { content: { 'application/json': { schema: updateWorkspaceSchema } } },
    },
    responses: {
        200: { description: 'Workspace updated', content: { 'application/json': { schema: successSchema(WorkspaceItemData, 'WorkspaceUpdateResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(updateWsRoute, handleUpdateWorkspace);
const deleteWsRoute = createRoute({
    method: 'delete',
    path: '/{wsId}',
    tags: ['Workspace'],
    summary: 'Delete a workspace',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware, rbac('owner')],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Workspace deleted', content: { 'application/json': { schema: successSchema(WorkspaceDeleteData, 'WorkspaceDeleteResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(deleteWsRoute, handleDeleteWorkspace);
// ── Member routes ────────────────────────────────────────────────────
const listMembersRoute = createRoute({
    method: 'get',
    path: '/{wsId}/members',
    tags: ['Workspace'],
    summary: 'List workspace members',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware],
    request: { params: z.object({ wsId: z.string() }) },
    responses: {
        200: { description: 'Members retrieved', content: { 'application/json': { schema: successSchema(z.array(WorkspaceMemberData), 'WorkspaceMembersResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(listMembersRoute, handleListMembers);
const inviteRoute = createRoute({
    method: 'post',
    path: '/{wsId}/members/invite',
    tags: ['Workspace'],
    summary: 'Invite a member to workspace',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware, rbac('admin')],
    request: {
        params: z.object({ wsId: z.string() }),
        body: { content: { 'application/json': { schema: inviteMemberSchema } } },
    },
    responses: {
        201: { description: 'Member invited', content: { 'application/json': { schema: successSchema(WorkspaceMemberData, 'WorkspaceInviteResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(inviteRoute, handleInviteMember);
const removeMemberRoute = createRoute({
    method: 'delete',
    path: '/{wsId}/members/{userId}',
    tags: ['Workspace'],
    summary: 'Remove a member from workspace',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware, rbac('admin')],
    request: { params: z.object({ wsId: z.string(), userId: z.string() }) },
    responses: {
        200: { description: 'Member removed', content: { 'application/json': { schema: successSchema(WorkspaceDeleteData, 'WorkspaceRemoveMemberResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(removeMemberRoute, handleRemoveMember);
const changeRoleRoute = createRoute({
    method: 'patch',
    path: '/{wsId}/members/{userId}/role',
    tags: ['Workspace'],
    summary: 'Change a member\'s role',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware, rbac('owner')],
    request: {
        params: z.object({ wsId: z.string(), userId: z.string() }),
        body: { content: { 'application/json': { schema: changeRoleSchema } } },
    },
    responses: {
        200: { description: 'Role changed', content: { 'application/json': { schema: successSchema(WorkspaceMemberData, 'WorkspaceChangeRoleResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(changeRoleRoute, handleChangeRole);
const transferRoute = createRoute({
    method: 'post',
    path: '/{wsId}/transfer',
    tags: ['Workspace'],
    summary: 'Transfer workspace ownership',
    security: [{ BearerAuth: [] }],
    middleware: [workspaceMiddleware, rbac('owner')],
    request: {
        params: z.object({ wsId: z.string() }),
        body: { content: { 'application/json': { schema: transferOwnershipSchema } } },
    },
    responses: {
        200: { description: 'Ownership transferred', content: { 'application/json': { schema: successSchema(WorkspaceTransferData, 'WorkspaceTransferResponse') } } },
        ...commonErrors,
    },
});
workspaceRoutes.openapi(transferRoute, handleTransferOwnership);
export default workspaceRoutes;
// ── Public invite acceptance route (separate, mounted at /api/v1/invites) ──
export const inviteRoutes = new OpenAPIHono();
inviteRoutes.use('*', authMiddleware);
const acceptInviteRoute = createRoute({
    method: 'post',
    path: '/{token}/accept',
    tags: ['Workspace'],
    summary: 'Accept a workspace invitation',
    security: [{ BearerAuth: [] }],
    request: { params: z.object({ token: z.string() }) },
    responses: {
        200: { description: 'Invite accepted', content: { 'application/json': { schema: successSchema(WorkspaceMemberData, 'WorkspaceAcceptInviteResponse') } } },
        ...commonErrors,
    },
});
inviteRoutes.openapi(acceptInviteRoute, handleAcceptInvite);
