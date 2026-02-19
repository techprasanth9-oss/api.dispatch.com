import * as blockService from './block.service.js';
import { success } from '../../utils/response.js';
import { MSG } from '../../constants/messages.js';
export async function handleListGlobal(c) {
    const category = c.req.query('category');
    const blocks = await blockService.listGlobal(category);
    return c.json(success(blocks, MSG.BLOCK.GLOBAL_FETCHED), 200);
}
export async function handleListWorkspace(c) {
    const wsId = c.req.param('wsId');
    const category = c.req.query('category');
    const result = await blockService.listWorkspace(wsId, category);
    return c.json(success(result, MSG.BLOCK.WORKSPACE_FETCHED), 200);
}
export async function handleCreate(c) {
    const wsId = c.req.param('wsId');
    const userId = c.get('userId');
    const data = c.req.valid('json');
    const block = await blockService.create(wsId, userId, data);
    return c.json(success(block, MSG.BLOCK.CREATED), 201);
}
export async function handleUpdate(c) {
    const wsId = c.req.param('wsId');
    const blockId = c.req.param('blockId');
    const data = c.req.valid('json');
    const block = await blockService.update(wsId, blockId, data);
    return c.json(success(block, MSG.BLOCK.UPDATED), 200);
}
export async function handleDelete(c) {
    const wsId = c.req.param('wsId');
    const blockId = c.req.param('blockId');
    const userId = c.get('userId');
    const result = await blockService.remove(wsId, blockId, userId);
    return c.json(success(result, MSG.BLOCK.DELETED), 200);
}
