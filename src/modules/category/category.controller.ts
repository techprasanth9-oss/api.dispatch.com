import { param } from '@/utils/params.js';
import type { Context } from 'hono';
import * as categoryService from './category.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AppEnv } from '@/types/context.js';
import type { CreateCategoryInput, UpdateCategoryInput, ReorderCategoriesInput } from './category.schema.js';

export async function handleList(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const categories = await categoryService.list(wsId);
  return c.json(success(categories, MSG.CATEGORY.LIST_FETCHED), 200);
}

export async function handleCreate(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const userId = c.get('userId');
  const { name } = c.req.valid('json' as never) as CreateCategoryInput;
  const category = await categoryService.create(wsId, name, userId);
  return c.json(success(category, MSG.CATEGORY.CREATED), 201);
}

export async function handleUpdate(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const catId = param(c, 'catId');
  const data = c.req.valid('json' as never) as UpdateCategoryInput;
  const category = await categoryService.update(wsId, catId, data);
  return c.json(success(category, MSG.CATEGORY.UPDATED), 200);
}

export async function handleDelete(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const catId = param(c, 'catId');
  const userId = c.get('userId');
  const result = await categoryService.remove(wsId, catId, userId);
  return c.json(success(result, MSG.CATEGORY.DELETED), 200);
}

export async function handleReorder(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const { orderedIds } = c.req.valid('json' as never) as ReorderCategoriesInput;
  const categories = await categoryService.reorder(wsId, orderedIds);
  return c.json(success(categories, MSG.CATEGORY.REORDERED), 200);
}
