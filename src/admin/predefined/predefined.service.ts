import { Template } from '@/modules/template/template.model.js';
import { Block } from '@/modules/block/block.model.js';
import { compileTemplate } from '@/modules/template/renderer/index.js';
import { toEjs } from '@/modules/template/renderer/toEjs.js';
import { extractVariables } from '@/modules/template/renderer/variables.js';
import { uniqueSlug } from '@/utils/slug.js';
import { AppError } from '@/utils/appError.js';
import type { BlockCategory } from '@/modules/block/block.model.js';

// ── Predefined Templates ────────────────────────────────────────

export async function listTemplates() {
  return Template.find({ isPredefined: true, deletedAt: null })
    .select('-editorData -compiledEjs -compiledMjml -compiledHtml')
    .sort({ createdAt: -1 })
    .lean();
}

export async function createTemplate(
  adminId: string,
  data: {
    name: string;
    description?: string;
    subjectLine?: string;
    editorData: Record<string, unknown>;
    status?: 'draft' | 'published';
  },
) {
  const slug = await uniqueSlug(data.name, async (s) =>
    !!(await Template.findOne({ workspaceId: null, slug: s, isPredefined: true })),
  );

  const compiled = compileTemplate(data.editorData);

  const template = await Template.create({
    workspaceId: null,
    categoryId: null,
    createdBy: adminId,
    name: data.name,
    slug,
    description: data.description ?? null,
    subjectLine: data.subjectLine ?? null,
    editorData: data.editorData,
    compiledEjs: compiled.compiledEjs,
    compiledMjml: compiled.compiledMjml,
    compiledHtml: compiled.compiledHtml,
    variables: compiled.variables,
    status: data.status ?? 'draft',
    isPredefined: true,
  });

  return template.toObject();
}

export async function updateTemplate(
  tplId: string,
  data: {
    name?: string;
    description?: string;
    subjectLine?: string;
    editorData?: Record<string, unknown>;
    status?: 'draft' | 'published';
  },
) {
  const template = await Template.findOne({ _id: tplId, isPredefined: true, deletedAt: null });
  if (!template) throw AppError.notFound('Predefined template');

  if (data.name !== undefined) template.name = data.name;
  if (data.description !== undefined) template.description = data.description;
  if (data.subjectLine !== undefined) template.subjectLine = data.subjectLine;
  if (data.status !== undefined) template.status = data.status;

  if (data.editorData) {
    const compiled = compileTemplate(data.editorData);
    template.editorData = data.editorData;
    template.compiledEjs = compiled.compiledEjs;
    template.compiledMjml = compiled.compiledMjml;
    template.compiledHtml = compiled.compiledHtml;
    template.variables = compiled.variables;
    template.version += 1;
  }

  await template.save();
  return template.toObject();
}

export async function deleteTemplate(tplId: string) {
  const result = await Template.deleteOne({ _id: tplId, isPredefined: true });
  if (result.deletedCount === 0) throw AppError.notFound('Predefined template');
  return { message: 'Predefined template deleted' };
}

// ── Predefined Blocks ───────────────────────────────────────────

export async function listBlocks() {
  return Block.find({ scope: 'global', workspaceId: null })
    .sort({ category: 1, sortOrder: 1 })
    .lean();
}

export async function createBlock(
  adminId: string,
  data: {
    name: string;
    category: BlockCategory;
    editorData: Record<string, unknown>;
    sortOrder?: number;
  },
) {
  const slug = await uniqueSlug(data.name, async (s) =>
    !!(await Block.findOne({ scope: 'global', workspaceId: null, slug: s })),
  );

  const compiledHtml = toEjs(data.editorData);
  const variables = extractVariables(data.editorData);

  const block = await Block.create({
    scope: 'global',
    workspaceId: null,
    createdBy: adminId,
    name: data.name,
    slug,
    category: data.category,
    editorData: data.editorData,
    compiledHtml,
    variables,
    sortOrder: data.sortOrder ?? 0,
  });

  return block.toObject();
}

export async function updateBlock(
  blockId: string,
  data: {
    name?: string;
    category?: BlockCategory;
    editorData?: Record<string, unknown>;
    sortOrder?: number;
    status?: 'active' | 'archived';
  },
) {
  const block = await Block.findOne({ _id: blockId, scope: 'global', workspaceId: null });
  if (!block) throw AppError.notFound('Predefined block');

  if (data.name !== undefined) block.name = data.name;
  if (data.category !== undefined) block.category = data.category;
  if (data.sortOrder !== undefined) block.sortOrder = data.sortOrder;
  if (data.status !== undefined) block.status = data.status;

  if (data.editorData) {
    block.editorData = data.editorData;
    block.compiledHtml = toEjs(data.editorData);
    block.variables = extractVariables(data.editorData);
  }

  await block.save();
  return block.toObject();
}

export async function deleteBlock(blockId: string) {
  const result = await Block.deleteOne({ _id: blockId, scope: 'global', workspaceId: null });
  if (result.deletedCount === 0) throw AppError.notFound('Predefined block');
  return { message: 'Predefined block deleted' };
}
