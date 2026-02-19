import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import {
  createBlockSchema,
  updateBlockSchema,
  blockCategoryQuerySchema,
  BlockItemData,
  BlockDeleteData,
} from './block.schema.js';
import {
  handleListGlobal,
  handleListWorkspace,
  handleCreate,
  handleUpdate,
  handleDelete,
} from './block.controller.js';
import { authMiddleware } from '@/middleware/auth.middleware.js';
import { workspaceMiddleware } from '@/middleware/workspace.middleware.js';
import { rbac } from '@/middleware/rbac.middleware.js';
import { successSchema } from '@/openapi/schemas.js';
import { commonErrors } from '@/openapi/helpers.js';
import type { AppEnv } from '@/types/context.js';

// ── Global block routes (auth only, no workspace middleware) ────────
export const globalBlockRoutes = new OpenAPIHono<AppEnv>();

globalBlockRoutes.use('*', authMiddleware);

const listGlobalRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Blocks'],
  summary: 'List global (predefined) blocks',
  security: [{ BearerAuth: [] }],
  request: { query: blockCategoryQuerySchema },
  responses: {
    200: { description: 'Global blocks retrieved', content: { 'application/json': { schema: successSchema(z.array(BlockItemData), 'BlockGlobalListResponse') } } },
    ...commonErrors,
  },
});
globalBlockRoutes.openapi(listGlobalRoute, handleListGlobal as any);

// ── Workspace block routes ──────────────────────────────────────────
const blockRoutes = new OpenAPIHono<AppEnv>();

blockRoutes.use('*', authMiddleware, workspaceMiddleware);

const listWorkspaceRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Blocks'],
  summary: 'List workspace blocks',
  security: [{ BearerAuth: [] }],
  request: { query: blockCategoryQuerySchema },
  responses: {
    200: { description: 'Workspace blocks retrieved', content: { 'application/json': { schema: successSchema(z.array(BlockItemData), 'BlockWorkspaceListResponse') } } },
    ...commonErrors,
  },
});
blockRoutes.openapi(listWorkspaceRoute, handleListWorkspace as any);

const createBlockRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Blocks'],
  summary: 'Create a workspace block',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: { body: { content: { 'application/json': { schema: createBlockSchema } } } },
  responses: {
    201: { description: 'Block created', content: { 'application/json': { schema: successSchema(BlockItemData, 'BlockCreateResponse') } } },
    ...commonErrors,
  },
});
blockRoutes.openapi(createBlockRoute, handleCreate as any);

const updateBlockRoute = createRoute({
  method: 'patch',
  path: '/{blockId}',
  tags: ['Blocks'],
  summary: 'Update a workspace block',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: {
    params: z.object({ blockId: z.string() }),
    body: { content: { 'application/json': { schema: updateBlockSchema } } },
  },
  responses: {
    200: { description: 'Block updated', content: { 'application/json': { schema: successSchema(BlockItemData, 'BlockUpdateResponse') } } },
    ...commonErrors,
  },
});
blockRoutes.openapi(updateBlockRoute, handleUpdate as any);

const deleteBlockRoute = createRoute({
  method: 'delete',
  path: '/{blockId}',
  tags: ['Blocks'],
  summary: 'Delete a workspace block',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('admin')] as const,
  request: {
    params: z.object({ blockId: z.string() }),
  },
  responses: {
    200: { description: 'Block deleted', content: { 'application/json': { schema: successSchema(BlockDeleteData, 'BlockDeleteResponse') } } },
    ...commonErrors,
  },
});
blockRoutes.openapi(deleteBlockRoute, handleDelete as any);

export default blockRoutes;
