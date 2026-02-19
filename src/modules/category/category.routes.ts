import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import {
  createCategorySchema,
  updateCategorySchema,
  reorderCategoriesSchema,
  CategoryItemData,
  CategoryDeleteData,
} from './category.schema.js';
import { handleList, handleCreate, handleUpdate, handleDelete, handleReorder } from './category.controller.js';
import { authMiddleware } from '@/middleware/auth.middleware.js';
import { workspaceMiddleware } from '@/middleware/workspace.middleware.js';
import { rbac } from '@/middleware/rbac.middleware.js';
import { successSchema } from '@/openapi/schemas.js';
import { commonErrors } from '@/openapi/helpers.js';
import type { AppEnv } from '@/types/context.js';

const categoryRoutes = new OpenAPIHono<AppEnv>();

categoryRoutes.use('*', authMiddleware, workspaceMiddleware);

const listRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Categories'],
  summary: 'List workspace categories',
  security: [{ BearerAuth: [] }],
  responses: {
    200: { description: 'Categories retrieved', content: { 'application/json': { schema: successSchema(z.array(CategoryItemData), 'CategoryListResponse') } } },
    ...commonErrors,
  },
});
categoryRoutes.openapi(listRoute, handleList as any);

const createCatRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Categories'],
  summary: 'Create a category',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: { body: { content: { 'application/json': { schema: createCategorySchema } } } },
  responses: {
    201: { description: 'Category created', content: { 'application/json': { schema: successSchema(CategoryItemData, 'CategoryCreateResponse') } } },
    ...commonErrors,
  },
});
categoryRoutes.openapi(createCatRoute, handleCreate as any);

const reorderRoute = createRoute({
  method: 'patch',
  path: '/reorder',
  tags: ['Categories'],
  summary: 'Reorder categories',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: { body: { content: { 'application/json': { schema: reorderCategoriesSchema } } } },
  responses: {
    200: { description: 'Categories reordered', content: { 'application/json': { schema: successSchema(z.array(CategoryItemData), 'CategoryReorderResponse') } } },
    ...commonErrors,
  },
});
categoryRoutes.openapi(reorderRoute, handleReorder as any);

const updateRoute = createRoute({
  method: 'patch',
  path: '/{catId}',
  tags: ['Categories'],
  summary: 'Update a category',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('manager')] as const,
  request: {
    params: z.object({ catId: z.string() }),
    body: { content: { 'application/json': { schema: updateCategorySchema } } },
  },
  responses: {
    200: { description: 'Category updated', content: { 'application/json': { schema: successSchema(CategoryItemData, 'CategoryUpdateResponse') } } },
    ...commonErrors,
  },
});
categoryRoutes.openapi(updateRoute, handleUpdate as any);

const deleteRoute = createRoute({
  method: 'delete',
  path: '/{catId}',
  tags: ['Categories'],
  summary: 'Delete a category',
  security: [{ BearerAuth: [] }],
  middleware: [rbac('admin')] as const,
  request: {
    params: z.object({ catId: z.string() }),
  },
  responses: {
    200: { description: 'Category deleted', content: { 'application/json': { schema: successSchema(CategoryDeleteData, 'CategoryDeleteResponse') } } },
    ...commonErrors,
  },
});
categoryRoutes.openapi(deleteRoute, handleDelete as any);

export default categoryRoutes;
