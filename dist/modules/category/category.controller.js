import * as categoryService from './category.service.js';
import { success } from '../../utils/response.js';
import { MSG } from '../../constants/messages.js';
export async function handleList(c) {
    const wsId = c.req.param('wsId');
    const categories = await categoryService.list(wsId);
    return c.json(success(categories, MSG.CATEGORY.LIST_FETCHED), 200);
}
export async function handleCreate(c) {
    const wsId = c.req.param('wsId');
    const userId = c.get('userId');
    const { name } = c.req.valid('json');
    const category = await categoryService.create(wsId, name, userId);
    return c.json(success(category, MSG.CATEGORY.CREATED), 201);
}
export async function handleUpdate(c) {
    const wsId = c.req.param('wsId');
    const catId = c.req.param('catId');
    const data = c.req.valid('json');
    const category = await categoryService.update(wsId, catId, data);
    return c.json(success(category, MSG.CATEGORY.UPDATED), 200);
}
export async function handleDelete(c) {
    const wsId = c.req.param('wsId');
    const catId = c.req.param('catId');
    const userId = c.get('userId');
    const result = await categoryService.remove(wsId, catId, userId);
    return c.json(success(result, MSG.CATEGORY.DELETED), 200);
}
export async function handleReorder(c) {
    const wsId = c.req.param('wsId');
    const { orderedIds } = c.req.valid('json');
    const categories = await categoryService.reorder(wsId, orderedIds);
    return c.json(success(categories, MSG.CATEGORY.REORDERED), 200);
}
