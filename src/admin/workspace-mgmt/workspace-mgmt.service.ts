import mongoose from 'mongoose';
import { Workspace } from '@/modules/workspace/workspace.model.js';
import { WorkspaceMember } from '@/modules/workspace/member.model.js';
import { Template } from '@/modules/template/template.model.js';
import { Category } from '@/modules/category/category.model.js';
import { Block } from '@/modules/block/block.model.js';
import { Asset } from '@/modules/asset/asset.model.js';
import { ActivityLog } from '@/modules/log/log.model.js';
import { Subscription, PaymentEvent } from '@/modules/billing/billing.model.js';
import { s3Service } from '@/infrastructure/storage/s3.service.js';
import { logActivity } from '@/modules/log/log.service.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import { AppError } from '@/utils/appError.js';
import logger from '@/utils/logger.js';
import type { FilterQuery } from 'mongoose';
import type { IWorkspaceDocument } from '@/modules/workspace/workspace.model.js';
import type { PaginationMeta } from '@/utils/pagination.js';

// ── listAll ──────────────────────────────────────────────────────

export async function listAll(filters: {
  status?: string;
  plan?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{ workspaces: Record<string, unknown>[]; meta: PaginationMeta }> {
  const query: FilterQuery<IWorkspaceDocument> = { deletedAt: null };

  if (filters.status) query.status = filters.status;
  if (filters.plan) query.plan = filters.plan;
  if (filters.search) {
    query.name = { $regex: filters.search, $options: 'i' };
  }

  const { skip, limit } = paginate({ page: filters.page, limit: filters.limit });

  const [workspaces, total] = await Promise.all([
    Workspace.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Workspace.countDocuments(query),
  ]);

  // Fetch member counts for each workspace in one aggregate
  const wsIds = workspaces.map((w) => w._id);
  const memberCounts = await WorkspaceMember.aggregate([
    { $match: { workspaceId: { $in: wsIds }, status: 'active' } },
    { $group: { _id: '$workspaceId', count: { $sum: 1 } } },
  ]);

  const memberMap = new Map<string, number>();
  for (const m of memberCounts) {
    memberMap.set(String(m._id), m.count as number);
  }

  const data = workspaces.map((ws) => ({
    ...ws,
    memberCount: memberMap.get(String(ws._id)) ?? 0,
  })) as unknown as Record<string, unknown>[];

  return {
    workspaces: data,
    meta: paginationMeta(total, { page: filters.page, limit: filters.limit }),
  };
}

// ── getDetails ───────────────────────────────────────────────────

export async function getDetails(wsId: string): Promise<Record<string, unknown>> {
  const wsObjectId = new mongoose.Types.ObjectId(wsId);

  const workspace = await Workspace.findById(wsId)
    .populate('ownerId', 'name email')
    .lean();

  if (!workspace) throw AppError.notFound('Workspace');

  const [membersByRole, templateCount, subscription] = await Promise.all([
    WorkspaceMember.aggregate([
      { $match: { workspaceId: wsObjectId, status: 'active' } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),

    Template.countDocuments({ workspaceId: wsObjectId, deletedAt: null }),

    Subscription.findOne({ workspaceId: wsObjectId }).lean(),
  ]);

  const roleMap: Record<string, number> = {};
  let memberTotal = 0;
  for (const m of membersByRole) {
    roleMap[m._id as string] = m.count as number;
    memberTotal += m.count as number;
  }

  return {
    ...workspace,
    members: { total: memberTotal, byRole: roleMap },
    templateCount,
    subscription: subscription ?? null,
    exports: {
      usedThisMonth: workspace.exportsUsed,
      limit: workspace.maxExportsMo,
    },
  } as unknown as Record<string, unknown>;
}

// ── suspend ──────────────────────────────────────────────────────

export async function suspend(wsId: string, adminId: string) {
  const workspace = await Workspace.findById(wsId);
  if (!workspace) throw AppError.notFound('Workspace');

  workspace.status = 'suspended';
  await workspace.save();

  await logActivity({
    userId: adminId,
    action: 'workspace.suspended',
    targetId: wsId,
    metadata: { workspaceName: workspace.name },
  });

  return { message: 'Workspace suspended' };
}

// ── unsuspend ────────────────────────────────────────────────────

export async function unsuspend(wsId: string, adminId: string) {
  const workspace = await Workspace.findById(wsId);
  if (!workspace) throw AppError.notFound('Workspace');

  workspace.status = 'active';
  await workspace.save();

  await logActivity({
    userId: adminId,
    action: 'workspace.unsuspended',
    targetId: wsId,
    metadata: { workspaceName: workspace.name },
  });

  return { message: 'Workspace unsuspended' };
}

// ── forceDelete ──────────────────────────────────────────────────

export async function forceDelete(wsId: string, adminId: string) {
  const wsObjectId = new mongoose.Types.ObjectId(wsId);

  const workspace = await Workspace.findById(wsId).lean();
  if (!workspace) throw AppError.notFound('Workspace');

  // Delete S3 assets
  const assets = await Asset.find({ workspaceId: wsObjectId }).select('s3Key').lean();
  for (const asset of assets) {
    try {
      await s3Service.delete(asset.s3Key);
    } catch (err) {
      logger.error({ err, key: asset.s3Key }, 'Failed to delete S3 asset during forceDelete');
    }
  }

  // Cascade delete all related data
  await Promise.all([
    WorkspaceMember.deleteMany({ workspaceId: wsObjectId }),
    Template.deleteMany({ workspaceId: wsObjectId }),
    Category.deleteMany({ workspaceId: wsObjectId }),
    Block.deleteMany({ workspaceId: wsObjectId }),
    Asset.deleteMany({ workspaceId: wsObjectId }),
    ActivityLog.deleteMany({ workspaceId: wsObjectId }),
    Subscription.deleteMany({ workspaceId: wsObjectId }),
    PaymentEvent.deleteMany({ workspaceId: wsObjectId }),
    Workspace.deleteOne({ _id: wsObjectId }),
  ]);

  await logActivity({
    userId: adminId,
    action: 'workspace.force_deleted',
    targetId: wsId,
    metadata: { workspaceName: workspace.name, assetsDeleted: assets.length },
  });

  return { message: 'Workspace and all related data permanently deleted' };
}
