import { Block } from './block.model.js';
import { toEjs } from '../../modules/template/renderer/toEjs.js';
import { extractVariables } from '../../modules/template/renderer/variables.js';
import { logActivity } from '../../modules/log/log.service.js';
import { uniqueSlug } from '../../utils/slug.js';
import { AppError } from '../../utils/appError.js';
// ── listGlobal ──────────────────────────────────────────────────────
export async function listGlobal(category) {
    const query = { scope: 'global', status: 'active' };
    if (category)
        query.category = category;
    return Block.find(query).sort({ sortOrder: 1 }).lean();
}
// ── listWorkspace ───────────────────────────────────────────────────
export async function listWorkspace(workspaceId, category) {
    const wsQuery = { workspaceId, scope: 'workspace', status: 'active' };
    const globalQuery = { scope: 'global', status: 'active' };
    if (category) {
        wsQuery.category = category;
        globalQuery.category = category;
    }
    const [workspace, global] = await Promise.all([
        Block.find(wsQuery).sort({ sortOrder: 1 }).lean(),
        Block.find(globalQuery).sort({ sortOrder: 1 }).lean(),
    ]);
    return { global, workspace };
}
// ── create ──────────────────────────────────────────────────────────
export async function create(workspaceId, userId, data) {
    const slug = await uniqueSlug(data.name, async (s) => !!(await Block.findOne({ workspaceId, slug: s })));
    const compiledHtml = toEjs(data.editorData);
    const variables = extractVariables(data.editorData);
    const block = await Block.create({
        scope: 'workspace',
        workspaceId,
        createdBy: userId,
        name: data.name,
        slug,
        category: data.category,
        editorData: data.editorData,
        compiledHtml,
        variables,
        sortOrder: data.sortOrder ?? 0,
    });
    await logActivity({
        workspaceId,
        userId,
        action: 'block.created',
        targetId: block._id.toString(),
    });
    return block.toObject();
}
// ── update ──────────────────────────────────────────────────────────
export async function update(workspaceId, blockId, data) {
    const block = await Block.findOne({ _id: blockId, workspaceId });
    if (!block)
        throw AppError.notFound('Block');
    if (data.name !== undefined) {
        block.name = data.name;
        block.slug = await uniqueSlug(data.name, async (s) => !!(await Block.findOne({ workspaceId, slug: s, _id: { $ne: blockId } })));
    }
    if (data.category !== undefined)
        block.category = data.category;
    if (data.sortOrder !== undefined)
        block.sortOrder = data.sortOrder;
    if (data.status !== undefined)
        block.status = data.status;
    if (data.editorData !== undefined) {
        block.editorData = data.editorData;
        block.compiledHtml = toEjs(data.editorData);
        block.variables = extractVariables(data.editorData);
    }
    await block.save();
    return block.toObject();
}
// ── delete (hard) ───────────────────────────────────────────────────
export async function remove(workspaceId, blockId, userId) {
    const block = await Block.findOne({ _id: blockId, workspaceId });
    if (!block)
        throw AppError.notFound('Block');
    await block.deleteOne();
    await logActivity({
        workspaceId,
        userId,
        action: 'block.deleted',
        targetId: blockId,
    });
    return { message: 'Block deleted' };
}
