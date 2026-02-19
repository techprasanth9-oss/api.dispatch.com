import * as templateService from './template.service.js';
import { success } from '../../utils/response.js';
import { MSG } from '../../constants/messages.js';
export async function handleCreate(c) {
    const wsId = c.req.param('wsId');
    const userId = c.get('userId');
    const data = c.req.valid('json');
    const template = await templateService.create(wsId, userId, data);
    return c.json(success(template, MSG.TEMPLATE.CREATED), 201);
}
export async function handleUpdate(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const userId = c.get('userId');
    const data = c.req.valid('json');
    const template = await templateService.update(wsId, tplId, userId, data);
    return c.json(success(template, MSG.TEMPLATE.UPDATED), 200);
}
export async function handleList(c) {
    const wsId = c.req.param('wsId');
    const filters = c.req.valid('query');
    const result = await templateService.list(wsId, filters);
    return c.json(success(result.templates, MSG.TEMPLATE.LIST_FETCHED, result.meta), 200);
}
export async function handleGetOne(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const template = await templateService.getOne(wsId, tplId);
    return c.json(success(template, MSG.TEMPLATE.FETCHED), 200);
}
export async function handleDelete(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const userId = c.get('userId');
    const result = await templateService.remove(wsId, tplId, userId);
    return c.json(success(result, MSG.TEMPLATE.DELETED), 200);
}
export async function handleExport(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const { format, variables } = c.req.valid('json');
    const userId = c.get('userId');
    const result = await templateService.exportTemplate(wsId, tplId, userId, format, variables);
    return c.json(success(result, MSG.TEMPLATE.EXPORTED), 200);
}
export async function handlePreview(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const { variables } = c.req.valid('json');
    const result = await templateService.preview(wsId, tplId, variables);
    return c.json(success(result, MSG.TEMPLATE.PREVIEWED), 200);
}
export async function handleDuplicate(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const userId = c.get('userId');
    const template = await templateService.duplicate(wsId, tplId, userId);
    return c.json(success(template, MSG.TEMPLATE.DUPLICATED), 201);
}
export async function handleListPredefined(c) {
    const category = c.req.query('category');
    const templates = await templateService.listPredefined(category);
    return c.json(success(templates, MSG.TEMPLATE.GALLERY_FETCHED), 200);
}
export async function handleCopyFromGallery(c) {
    const wsId = c.req.param('wsId');
    const tplId = c.req.param('tplId');
    const userId = c.get('userId');
    const template = await templateService.copyFromGallery(wsId, tplId, userId);
    return c.json(success(template, MSG.TEMPLATE.COPIED_FROM_GALLERY), 201);
}
