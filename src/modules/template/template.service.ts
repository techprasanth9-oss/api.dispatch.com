import { Template, TemplateVersion } from './template.model.js';
import { Workspace } from '@/modules/workspace/workspace.model.js';
import { Category } from '@/modules/category/category.model.js';
import { isValidObjectId } from 'mongoose';
import { compileTemplate, substituteVariables } from './renderer/index.js';
import { logActivity } from '@/modules/log/log.service.js';
import { uniqueSlug } from '@/utils/slug.js';
import { AppError } from '@/utils/appError.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import { resolveEmailProvider } from '@/infrastructure/email/index.js';
import logger from '@/utils/logger.js';
import { escapeRegex } from '@/utils/regex.js';
import type { FilterQuery } from 'mongoose';
import type { ITemplateDoc } from './template.model.js';

// ── Heavy fields excluded from list queries ──────────────────────────
const LIST_EXCLUDE = '-editorData -compiledEjs -compiledMjml -compiledHtml -compiledText';

// ── Variable merge helper ────────────────────────────────────────────
// Auto-detected variables (from compileTemplate) + user overrides.
// Same slug: user override wins. Auto-detected variables not overridden
// are preserved. User-only variables (not yet used in content) are kept.

type TemplateVariable = {
  slug: string;
  name: string;
  type?: string;
  defaultValue?: string | null;
};

function mergeVariables(
  detected: TemplateVariable[] | undefined,
  overrides: TemplateVariable[] | undefined,
): TemplateVariable[] {
  const map = new Map<string, TemplateVariable>();
  for (const v of detected ?? []) map.set(v.slug, v);
  for (const v of overrides ?? []) {
    const existing = map.get(v.slug);
    map.set(v.slug, {
      slug: v.slug,
      name: v.name || existing?.name || v.slug,
      type: v.type || existing?.type || 'string',
      defaultValue: v.defaultValue ?? existing?.defaultValue ?? null,
    });
  }
  return Array.from(map.values());
}

/** A template may only be filed under a category from its own workspace. */
async function assertCategoryInWorkspace(workspaceId: string, categoryId: string | null | undefined) {
  if (!categoryId) return;
  const ok = isValidObjectId(categoryId) && (await Category.exists({ _id: categoryId, workspaceId }));
  if (!ok) throw AppError.badRequest('INVALID_CATEGORY', 'Category not found in this workspace');
}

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
    variables?: Array<{ slug: string; name: string; type?: string; defaultValue?: string | null }>;
  },
) {
  await assertCategoryInWorkspace(workspaceId, data.categoryId);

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
  //    Variables: user-provided overrides win over auto-detected ones for the
  //    same slug. Auto-detected variables not in the override list are kept.
  const variables = mergeVariables(compiled.variables, data.variables);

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
    compiledText: compiled.compiledText,
    variables,
    status: data.status ?? 'draft',
  });

  // Snapshot v1 so the history list is never empty
  await snapshotVersion(template, userId, 'Initial version');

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
    variables?: Array<{ slug: string; name: string; type?: string; defaultValue?: string | null }>;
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
  if (data.categoryId !== undefined) {
    await assertCategoryInWorkspace(workspaceId, data.categoryId);
    template.categoryId = data.categoryId as any;
  }
  if (data.description !== undefined) template.description = data.description;
  if (data.subjectLine !== undefined) template.subjectLine = data.subjectLine;
  if (data.status !== undefined) template.status = data.status;

  // If editorData changed → recompile + bump version + snapshot for history
  const editorDataChanged = data.editorData !== undefined;
  if (editorDataChanged) {
    const compiled = compileTemplate(data.editorData!);
    template.editorData = data.editorData!;
    template.compiledEjs = compiled.compiledEjs;
    template.compiledMjml = compiled.compiledMjml;
    template.compiledHtml = compiled.compiledHtml;
    template.compiledText = compiled.compiledText;
    // Merge: recompiled auto-detected variables + user-provided overrides (if any)
    template.variables = mergeVariables(compiled.variables, data.variables) as any;
    template.version += 1;
  } else if (data.variables !== undefined) {
    // Variables-only update — apply overrides on top of existing template.variables
    template.variables = mergeVariables(template.variables as any, data.variables) as any;
  }

  await template.save();

  if (editorDataChanged) {
    await snapshotVersion(template, userId);
  }

  await logActivity({
    workspaceId,
    userId,
    action: 'template.updated',
    targetId: templateId,
  });

  return template.toObject();
}

// ── snapshotVersion (internal helper) ───────────────────────────────
// Persists a copy of the current template state as a TemplateVersion.
// Called from create() + update() so users can browse and restore.

async function snapshotVersion(
  template: any,
  userId: string,
  changeNote: string | null = null,
) {
  try {
    await TemplateVersion.create({
      templateId: template._id,
      workspaceId: template.workspaceId,
      version: template.version,
      name: template.name,
      editorData: template.editorData,
      compiledHtml: template.compiledHtml,
      variables: template.variables,
      changeNote,
      createdBy: userId,
    });
  } catch (err) {
    // Non-critical — snapshot failure shouldn't fail the save.
    // Log it if a real logger is around; silently swallow otherwise.
    // eslint-disable-next-line no-console
    console.warn('[templates] version snapshot failed', err);
  }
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
    const regex = new RegExp(escapeRegex(filters.search.slice(0, 100)), 'i');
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

  // Always recompile from the source document so exports never ship
  // stale output produced by an older renderer.
  const compiled = compileTemplate(template.editorData);
  const output = {
    ejs: compiled.compiledEjs,
    mjml: compiled.compiledMjml,
    html: compiled.compiledHtml,
  }[format];

  const result: { output: string; format: string; rendered?: string; text?: string } = { output, format };

  // If variables provided → substitute them (values are HTML-escaped)
  if (variables) {
    result.rendered = substituteVariables(compiled.compiledHtml, variables, template.variables);
    result.text = substituteVariables(compiled.compiledText, variables, template.variables);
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

  const compiled = compileTemplate(template.editorData);
  return {
    html: substituteVariables(compiled.compiledHtml, variables, template.variables),
    text: substituteVariables(compiled.compiledText, variables, template.variables),
    stats: compiled.stats,
  };
}

// ── render (stateless) ──────────────────────────────────────────────
// Live preview for the builder: compiles an unsaved document without
// touching the database. Validation happens in the route schema.

export function renderDocument(editorData: Record<string, unknown>, variables: Record<string, string> = {}) {
  const compiled = compileTemplate(editorData);
  return {
    html: substituteVariables(compiled.compiledHtml, variables, compiled.variables),
    text: substituteVariables(compiled.compiledText, variables, compiled.variables),
    mjml: compiled.compiledMjml,
    variables: compiled.variables,
    stats: compiled.stats,
  };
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
    compiledText: source.compiledText,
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
    compiledText: source.compiledText,
    variables: source.variables,
    status: 'draft',
    version: 1,
    exportCount: 0,
    isPredefined: false,
  });

  return copy.toObject();
}

// ── testSend ────────────────────────────────────────────────────────
// Renders the builder document server-side and sends it to a small
// recipient list via the workspace's configured ESP (falls back to
// platform Resend). No template save required.

export async function testSend(
  workspaceId: string,
  userId: string,
  input: { to: string[]; subject: string; editorData: Record<string, unknown>; variables?: Record<string, string> },
) {
  // Verify workspace exists + not deleted. Membership + role already
  // enforced upstream by workspaceMiddleware + rbac('manager').
  const workspace = await Workspace.findOne({
    _id: workspaceId,
    deletedAt: null,
  }).lean();
  if (!workspace) throw AppError.notFound('Workspace');

  const compiled = compileTemplate(input.editorData);
  const html = substituteVariables(compiled.compiledHtml, input.variables, compiled.variables);

  // Route through workspace's active BYO-ESP if one is set up, else platform default
  const provider = await resolveEmailProvider(workspaceId);

  const results = await Promise.allSettled(
    input.to.map((to) =>
      provider.send({
        to,
        subject: `[Test] ${input.subject}`,
        html,
      }),
    ),
  );

  const delivered = results.filter((r) => r.status === 'fulfilled').length;
  const failed = results.length - delivered;

  const messageId =
    results.find((r) => r.status === 'fulfilled')?.status === 'fulfilled'
      ? (results.find((r) => r.status === 'fulfilled') as PromiseFulfilledResult<{
          messageId: string
        }>).value.messageId
      : '';

  if (delivered === 0) {
    // Grab a representative error to surface
    const firstFail = results.find((r) => r.status === 'rejected') as
      | PromiseRejectedResult
      | undefined;
    logger.error({ err: firstFail?.reason, workspaceId }, '[templates] test send failed');
    throw AppError.badRequest(
      'TEST_SEND_FAILED',
      firstFail?.reason?.message ?? 'Failed to deliver test email.',
    );
  }

  await logActivity({
    workspaceId,
    userId,
    action: 'template.test_sent',
    metadata: { recipients: input.to.length, delivered, failed },
  });

  return { messageId, delivered };
}

// ── listVersions ────────────────────────────────────────────────────
// Newest first. Paginated (default 20/page) so a busy template doesn't
// blow up the response.

export async function listVersions(
  workspaceId: string,
  templateId: string,
  query: { page?: number; limit?: number },
) {
  // Verify template ownership before exposing history
  const template = await Template.findOne({
    _id: templateId,
    workspaceId,
    deletedAt: null,
  }).select('_id').lean();
  if (!template) throw AppError.notFound('Template');

  const { skip, limit } = paginate(query);
  const [versions, total] = await Promise.all([
    TemplateVersion.find({ templateId })
      .select('-editorData -compiledHtml') // heavy fields excluded from list
      .sort({ version: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TemplateVersion.countDocuments({ templateId }),
  ]);

  return { versions, meta: paginationMeta(total, query) };
}

// ── restoreVersion ──────────────────────────────────────────────────
// Applies a historical version as the current template state. This is
// itself an update — the current pre-restore state gets snapshotted so
// you can undo the restore by restoring the newer version.

export async function restoreVersion(
  workspaceId: string,
  templateId: string,
  versionId: string,
  userId: string,
) {
  const template = await Template.findOne({
    _id: templateId,
    workspaceId,
    deletedAt: null,
  });
  if (!template) throw AppError.notFound('Template');

  const version = await TemplateVersion.findOne({
    _id: versionId,
    templateId,
  }).lean();
  if (!version) throw AppError.notFound('TemplateVersion');

  // Recompile from the historical editorData so ejs/mjml/html stay in sync.
  const compiled = compileTemplate(version.editorData);
  template.editorData = version.editorData;
  template.compiledEjs = compiled.compiledEjs;
  template.compiledMjml = compiled.compiledMjml;
  template.compiledHtml = compiled.compiledHtml;
  template.compiledText = compiled.compiledText;
  template.variables = compiled.variables;
  template.version += 1;
  await template.save();

  await snapshotVersion(template, userId, `Restored from v${version.version}`);

  await logActivity({
    workspaceId,
    userId,
    action: 'template.version_restored',
    targetId: templateId,
    metadata: { restoredFromVersion: version.version },
  });

  return template.toObject();
}
