import { Category } from './category.model.js';
import { logActivity } from '@/modules/log/log.service.js';
import { uniqueSlug } from '@/utils/slug.js';
import { AppError } from '@/utils/appError.js';

// ── Default categories seeded on workspace creation ─────────────────

const DEFAULT_CATEGORIES = [
  { name: 'Transactional', slug: 'transactional', sortOrder: 0 },
  { name: 'Marketing', slug: 'marketing', sortOrder: 1 },
  { name: 'Onboarding', slug: 'onboarding', sortOrder: 2 },
  { name: 'Notification', slug: 'notification', sortOrder: 3 },
];

// ── list ─────────────────────────────────────────────────────────────

export async function list(workspaceId: string) {
  return Category.find({ workspaceId }).sort({ sortOrder: 1 }).lean();
}

// ── create ──────────────────────────────────────────────────────────

export async function create(workspaceId: string, name: string, userId?: string) {
  const slug = await uniqueSlug(name, async (s) =>
    !!(await Category.findOne({ workspaceId, slug: s })),
  );

  // Auto-set sortOrder to max + 1
  const maxDoc = await Category.findOne({ workspaceId }).sort({ sortOrder: -1 }).lean();
  const sortOrder = maxDoc ? maxDoc.sortOrder + 1 : 0;

  const category = await Category.create({ workspaceId, name, slug, sortOrder });

  if (userId) {
    await logActivity({
      workspaceId,
      userId,
      action: 'category.created',
      targetId: category._id.toString(),
    });
  }

  return category.toObject();
}

// ── update ──────────────────────────────────────────────────────────

export async function update(
  workspaceId: string,
  categoryId: string,
  data: { name?: string; sortOrder?: number },
) {
  const update: Record<string, unknown> = {};

  if (data.name !== undefined) {
    update.name = data.name;
    update.slug = await uniqueSlug(data.name, async (s) =>
      !!(await Category.findOne({ workspaceId, slug: s, _id: { $ne: categoryId } })),
    );
  }

  if (data.sortOrder !== undefined) {
    update.sortOrder = data.sortOrder;
  }

  const category = await Category.findOneAndUpdate(
    { _id: categoryId, workspaceId },
    { $set: update },
    { new: true, runValidators: true },
  ).lean();

  if (!category) throw AppError.notFound('Category');
  return category;
}

// ── delete ──────────────────────────────────────────────────────────

export async function remove(workspaceId: string, categoryId: string, userId?: string) {
  const category = await Category.findOne({ _id: categoryId, workspaceId });
  if (!category) throw AppError.notFound('Category');

  // Nullify categoryId on templates referencing this category
  // Import dynamically to avoid circular dependency (template module may not exist yet)
  try {
    const { default: mongoose } = await import('mongoose');
    const Template = mongoose.models['Template'];
    if (Template) {
      await Template.updateMany(
        { workspaceId, categoryId, deletedAt: null },
        { $set: { categoryId: null } },
      );
    }
  } catch {
    // Template model may not be registered yet — safe to skip
  }

  await category.deleteOne();

  if (userId) {
    await logActivity({
      workspaceId,
      userId,
      action: 'category.deleted',
      targetId: categoryId,
    });
  }

  return { message: 'Category deleted' };
}

// ── reorder ─────────────────────────────────────────────────────────

export async function reorder(workspaceId: string, orderedIds: string[]) {
  const ops = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id, workspaceId },
      update: { $set: { sortOrder: index } },
    },
  }));

  await Category.bulkWrite(ops);
  return Category.find({ workspaceId }).sort({ sortOrder: 1 }).lean();
}

// ── seedDefaults ────────────────────────────────────────────────────

export async function seedDefaults(workspaceId: string) {
  await Category.insertMany(
    DEFAULT_CATEGORIES.map((cat) => ({ ...cat, workspaceId })),
  );
}
