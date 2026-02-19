import ejs from 'ejs';
import { Template } from './template.model.js';
import { Workspace } from '@/modules/workspace/workspace.model.js';
import { compileTemplate } from './renderer/index.js';
import { logActivity } from '@/modules/log/log.service.js';
import { uniqueSlug } from '@/utils/slug.js';
import { AppError } from '@/utils/appError.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import type { FilterQuery } from 'mongoose';
import type { ITemplateDoc } from './template.model.js';

// ── Heavy fields excluded from list queries ──────────────────────────
const LIST_EXCLUDE = '-editorData -compiledEjs -compiledMjml -compiledHtml';

// ── create ──────────────────────────────────────────────────────────

export async function create(
  workspaceId: string,
  userId: string,
  data: {
    name: string;
    categoryId?: string;
    description?: string;
    subjectLine?: string;
    editorData: Record<string, unknown>;
    status?: 'draft' | 'published';
  },
) {
  // 1. Check plan limit
  const workspace = await Workspace.findById(workspaceId).lean();
  if (!workspace) throw AppError.notFound('Workspace');

  const count = await Template.countDocuments({ workspaceId, deletedAt: null });
  if (count >= workspace.maxTemplates && workspace.maxTemplates !== -1) {
    throw AppError.planLimit('templates', workspace.maxTemplates);
  }

  // 2. Generate unique slug
  const slug = await uniqueSlug(data.name, async (s) =>
    !!(await Template.findOne({ workspaceId, slug: s })),
  );

  // 3. Compile editorData
  const compiled = compileTemplate(data.editorData);

  // 4. Create template
  const template = await Template.create({
    workspaceId,
    createdBy: userId,
    name: data.name,
    slug,
    categoryId: data.categoryId ?? null,
    description: data.description ?? null,
    subjectLine: data.subjectLine ?? null,
    editorData: data.editorData,
    compiledEjs: compiled.compiledEjs,
    compiledMjml: compiled.compiledMjml,
    compiledHtml: compiled.compiledHtml,
    variables: compiled.variables,
    status: data.status ?? 'draft',
  });

  await logActivity({
    workspaceId,
    userId,
    action: 'template.created',
    targetId: template._id.toString(),
  });

  return template.toObject();
}

// ── update ──────────────────────────────────────────────────────────

export async function update(
  workspaceId: string,
  templateId: string,
  userId: string,
  data: {
    name?: string;
    categoryId?: string | null;
    description?: string;
    subjectLine?: string;
    editorData?: Record<string, unknown>;
    status?: 'draft' | 'published';
  },
) {
  const template = await Template.findOne({ _id: templateId, workspaceId, deletedAt: null });
  if (!template) throw AppError.notFound('Template');

  // Metadata updates
  if (data.name !== undefined) {
    template.name = data.name;
    template.slug = await uniqueSlug(data.name, async (s) =>
      !!(await Template.findOne({ workspaceId, slug: s, _id: { $ne: templateId } })),
    );
  }
  if (data.categoryId !== undefined) template.categoryId = data.categoryId as any;
  if (data.description !== undefined) template.description = data.description;
  if (data.subjectLine !== undefined) template.subjectLine = data.subjectLine;
  if (data.status !== undefined) template.status = data.status;

  // If editorData changed → recompile + bump version
  if (data.editorData !== undefined) {
    const compiled = compileTemplate(data.editorData);
    template.editorData = data.editorData;
    template.compiledEjs = compiled.compiledEjs;
    template.compiledMjml = compiled.compiledMjml;
    template.compiledHtml = compiled.compiledHtml;
    template.variables = compiled.variables;
    template.version += 1;
  }

  await template.save();

  await logActivity({
    workspaceId,
    userId,
    action: 'template.updated',
    targetId: templateId,
  });

  return template.toObject();
}

// ── list ─────────────────────────────────────────────────────────────

export async function list(
  workspaceId: string,
  filters: {
    category?: string;
    status?: 'draft' | 'published';
    search?: string;
    page?: number;
    limit?: number;
  },
) {
  const query: FilterQuery<ITemplateDoc> = { workspaceId, deletedAt: null };

  if (filters.category) query.categoryId = filters.category;
  if (filters.status) query.status = filters.status;
  if (filters.search) {
    const regex = new RegExp(filters.search, 'i');
    query.$or = [{ name: regex }, { description: regex }];
  }

  const { skip, limit } = paginate({ page: filters.page, limit: filters.limit });

  const [templates, total] = await Promise.all([
    Template.find(query)
      .select(LIST_EXCLUDE)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Template.countDocuments(query),
  ]);

  return {
    templates,
    meta: paginationMeta(total, { page: filters.page, limit: filters.limit }),
  };
}

// ── getOne ───────────────────────────────────────────────────────────

export async function getOne(workspaceId: string, templateId: string) {
  const template = await Template.findOne({
    _id: templateId,
    workspaceId,
    deletedAt: null,
  }).lean();

  if (!template) throw AppError.notFound('Template');
  return template;
}

// ── delete (soft) ───────────────────────────────────────────────────

export async function remove(workspaceId: string, templateId: string, userId: string) {
  const template = await Template.findOneAndUpdate(
    { _id: templateId, workspaceId, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { new: true },
  ).lean();

  if (!template) throw AppError.notFound('Template');

  await logActivity({
    workspaceId,
    userId,
    action: 'template.deleted',
    targetId: templateId,
  });

  return { message: 'Template deleted' };
}

// ── export ──────────────────────────────────────────────────────────

export async function exportTemplate(
  workspaceId: string,
  templateId: string,
  userId: string,
  format: 'ejs' | 'mjml' | 'html',
  variables?: Record<string, string>,
) {
  const template = await Template.findOne({ _id: templateId, workspaceId, deletedAt: null });
  if (!template) throw AppError.notFound('Template');

  // Check export limit
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw AppError.notFound('Workspace');

  if (workspace.maxExportsMo !== -1) {
    // Check monthly reset
    if (workspace.exportsResetAt && new Date() > workspace.exportsResetAt) {
      workspace.exportsUsed = 0;
      workspace.exportsResetAt = getNextMonthReset();
      await workspace.save();
    }

    if (workspace.exportsUsed >= workspace.maxExportsMo) {
      throw AppError.planLimit('exports per month', workspace.maxExportsMo);
    }
  }

  // Build result based on format
  let output: string;
  switch (format) {
    case 'ejs':
      output = template.compiledEjs ?? '';
      break;
    case 'mjml':
      output = template.compiledMjml ?? '';
      break;
    case 'html':
      output = template.compiledHtml ?? '';
      break;
  }

  const result: { output: string; format: string; rendered?: string } = { output, format };

  // If variables provided → render EJS with them
  if (variables && template.compiledEjs) {
    result.rendered = ejs.render(template.compiledEjs, variables);
  }

  // Increment counters
  template.exportCount += 1;
  await template.save();

  workspace.exportsUsed += 1;
  if (!workspace.exportsResetAt) {
    workspace.exportsResetAt = getNextMonthReset();
  }
  await workspace.save();

  await logActivity({
    workspaceId,
    userId,
    action: 'template.exported',
    targetId: templateId,
    metadata: { format },
  });

  return result;
}

function getNextMonthReset(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

// ── preview ─────────────────────────────────────────────────────────

export async function preview(
  workspaceId: string,
  templateId: string,
  variables: Record<string, string>,
) {
  const template = await Template.findOne({
    _id: templateId,
    workspaceId,
    deletedAt: null,
  }).lean();

  if (!template) throw AppError.notFound('Template');
  if (!template.compiledEjs) {
    throw AppError.badRequest('TEMPLATE_NOT_COMPILED', 'Template has not been compiled yet');
  }

  const html = ejs.render(template.compiledEjs, variables);
  return { html };
}

// ── duplicate ───────────────────────────────────────────────────────

export async function duplicate(
  workspaceId: string,
  templateId: string,
  userId: string,
) {
  const source = await Template.findOne({
    _id: templateId,
    workspaceId,
    deletedAt: null,
  }).lean();

  if (!source) throw AppError.notFound('Template');

  const newName = `${source.name} (Copy)`;
  const slug = await uniqueSlug(newName, async (s) =>
    !!(await Template.findOne({ workspaceId, slug: s })),
  );

  const copy = await Template.create({
    workspaceId,
    categoryId: source.categoryId,
    createdBy: userId,
    name: newName,
    slug,
    description: source.description,
    subjectLine: source.subjectLine,
    editorData: source.editorData,
    compiledEjs: source.compiledEjs,
    compiledMjml: source.compiledMjml,
    compiledHtml: source.compiledHtml,
    variables: source.variables,
    status: 'draft',
    version: 1,
    exportCount: 0,
  });

  await logActivity({
    workspaceId,
    userId,
    action: 'template.duplicated',
    targetId: copy._id.toString(),
    metadata: { sourceTemplateId: templateId },
  });

  return copy.toObject();
}

// ── listPredefined ──────────────────────────────────────────────────

export async function listPredefined(categoryId?: string) {
  const query: FilterQuery<ITemplateDoc> = {
    isPredefined: true,
    status: 'published',
    deletedAt: null,
  };

  if (categoryId) query.categoryId = categoryId;

  return Template.find(query).select(LIST_EXCLUDE).sort({ updatedAt: -1 }).lean();
}

// ── copyFromGallery ─────────────────────────────────────────────────

export async function copyFromGallery(
  workspaceId: string,
  predefinedTemplateId: string,
  userId: string,
) {
  const source = await Template.findOne({
    _id: predefinedTemplateId,
    isPredefined: true,
    deletedAt: null,
  }).lean();

  if (!source) throw AppError.notFound('Template');

  const slug = await uniqueSlug(source.name, async (s) =>
    !!(await Template.findOne({ workspaceId, slug: s })),
  );

  const copy = await Template.create({
    workspaceId,
    categoryId: source.categoryId,
    createdBy: userId,
    name: source.name,
    slug,
    description: source.description,
    subjectLine: source.subjectLine,
    editorData: source.editorData,
    compiledEjs: source.compiledEjs,
    compiledMjml: source.compiledMjml,
    compiledHtml: source.compiledHtml,
    variables: source.variables,
    status: 'draft',
    version: 1,
    exportCount: 0,
    isPredefined: false,
  });

  return copy.toObject();
}
