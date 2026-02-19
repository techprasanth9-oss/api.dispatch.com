import mongoose from 'mongoose';
import { redis } from '@/config/redis.js';
import { Template } from '@/modules/template/template.model.js';
import { WorkspaceMember } from '@/modules/workspace/member.model.js';
import { Workspace } from '@/modules/workspace/workspace.model.js';
import { ActivityLog } from '@/modules/log/log.model.js';
import type { DashboardData, ExportStats, ActivityStats } from './analytics.types.js';

const CACHE_TTL = 300; // 5 minutes

// ── Redis cache helpers ─────────────────────────────────────────────

async function getCache<T>(key: string): Promise<T | null> {
  const data = await redis.get(key);
  return data ? (JSON.parse(data) as T) : null;
}

async function setCache(key: string, data: unknown): Promise<void> {
  await redis.set(key, JSON.stringify(data), 'EX', CACHE_TTL);
}

// ── getDashboard ────────────────────────────────────────────────────

export async function getDashboard(workspaceId: string): Promise<DashboardData> {
  const cacheKey = `analytics:${workspaceId}:dashboard`;
  const cached = await getCache<DashboardData>(cacheKey);
  if (cached) return cached;

  const wsObjectId = new mongoose.Types.ObjectId(workspaceId);

  const [
    workspace,
    totalTemplates,
    statusAgg,
    categoryAgg,
    memberAgg,
    recentLogs,
    lifetimeExports,
  ] = await Promise.all([
    // Workspace for limits
    Workspace.findById(workspaceId).lean(),

    // Template total count
    Template.countDocuments({ workspaceId: wsObjectId, deletedAt: null }),

    // Templates by status
    Template.aggregate([
      { $match: { workspaceId: wsObjectId, deletedAt: null } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Templates by category with category name lookup
    Template.aggregate([
      { $match: { workspaceId: wsObjectId, deletedAt: null, categoryId: { $ne: null } } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          categoryId: '$_id',
          categoryName: { $ifNull: ['$category.name', 'Uncategorized'] },
          count: 1,
        },
      },
    ]),

    // Members by role
    WorkspaceMember.aggregate([
      { $match: { workspaceId: wsObjectId, status: 'active' } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),

    // Recent activity (last 10)
    ActivityLog.find({ workspaceId: wsObjectId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'name email')
      .lean(),

    // Lifetime export total
    Template.aggregate([
      { $match: { workspaceId: wsObjectId, deletedAt: null } },
      { $group: { _id: null, total: { $sum: '$exportCount' } } },
    ]),
  ]);

  const statusMap: Record<string, number> = {};
  for (const s of statusAgg) {
    statusMap[s._id as string] = s.count as number;
  }

  const roleMap: Record<string, number> = {};
  let memberTotal = 0;
  for (const m of memberAgg) {
    roleMap[m._id as string] = m.count as number;
    memberTotal += m.count as number;
  }

  const result: DashboardData = {
    templates: {
      total: totalTemplates,
      limit: workspace?.maxTemplates ?? 10,
      draft: statusMap['draft'] ?? 0,
      published: statusMap['published'] ?? 0,
      byCategory: categoryAgg.map((c) => ({
        categoryId: String(c.categoryId),
        categoryName: c.categoryName as string,
        count: c.count as number,
      })),
    },
    exports: {
      usedThisMonth: workspace?.exportsUsed ?? 0,
      limit: workspace?.maxExportsMo ?? 50,
      totalLifetime: (lifetimeExports[0]?.total as number) ?? 0,
    },
    members: {
      total: memberTotal,
      limit: workspace?.maxMembers ?? 2,
      byRole: roleMap,
    },
    recentActivity: recentLogs.map((log) => {
      const user = log.userId as unknown as { name?: string } | null;
      return {
        action: log.action,
        userName: user?.name ?? 'Unknown',
        metadata: log.metadata,
        createdAt: log.createdAt,
      };
    }),
  };

  await setCache(cacheKey, result);
  return result;
}

// ── getExportStats ──────────────────────────────────────────────────

export async function getExportStats(workspaceId: string): Promise<ExportStats> {
  const cacheKey = `analytics:${workspaceId}:exports`;
  const cached = await getCache<ExportStats>(cacheKey);
  if (cached) return cached;

  const wsObjectId = new mongoose.Types.ObjectId(workspaceId);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [dailyAgg, topTemplates] = await Promise.all([
    // Daily export counts with format breakdown
    ActivityLog.aggregate([
      {
        $match: {
          workspaceId: wsObjectId,
          action: 'template.exported',
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            format: '$metadata.format',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]),

    // Top exported templates
    Template.find({ workspaceId: wsObjectId, deletedAt: null, exportCount: { $gt: 0 } })
      .sort({ exportCount: -1 })
      .limit(10)
      .select('name exportCount')
      .lean(),
  ]);

  // Reshape daily aggregation into { date, count, byFormat }
  const dailyMap = new Map<string, { count: number; byFormat: Record<string, number> }>();
  for (const entry of dailyAgg) {
    const date = entry._id.date as string;
    const format = (entry._id.format as string) ?? 'unknown';
    const count = entry.count as number;

    if (!dailyMap.has(date)) {
      dailyMap.set(date, { count: 0, byFormat: {} });
    }
    const day = dailyMap.get(date)!;
    day.count += count;
    day.byFormat[format] = (day.byFormat[format] ?? 0) + count;
  }

  const result: ExportStats = {
    daily: Array.from(dailyMap.entries()).map(([date, data]) => ({
      date,
      count: data.count,
      byFormat: data.byFormat,
    })),
    topTemplates: topTemplates.map((t) => ({
      templateId: t._id.toString(),
      templateName: t.name,
      exportCount: t.exportCount,
    })),
  };

  await setCache(cacheKey, result);
  return result;
}

// ── getActivityStats ────────────────────────────────────────────────

export async function getActivityStats(workspaceId: string): Promise<ActivityStats> {
  const cacheKey = `analytics:${workspaceId}:activity`;
  const cached = await getCache<ActivityStats>(cacheKey);
  if (cached) return cached;

  const wsObjectId = new mongoose.Types.ObjectId(workspaceId);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [byMemberAgg, byActionAgg] = await Promise.all([
    // Activity per member
    ActivityLog.aggregate([
      { $match: { workspaceId: wsObjectId, createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$userId', actionCount: { $sum: 1 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          userId: '$_id',
          userName: { $ifNull: ['$user.name', 'Unknown'] },
          actionCount: 1,
        },
      },
      { $sort: { actionCount: -1 } },
    ]),

    // Activity by action type
    ActivityLog.aggregate([
      { $match: { workspaceId: wsObjectId, createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const result: ActivityStats = {
    byMember: byMemberAgg.map((m) => ({
      userId: String(m.userId),
      userName: m.userName as string,
      actionCount: m.actionCount as number,
    })),
    byAction: byActionAgg.map((a) => ({
      action: a._id as string,
      count: a.count as number,
    })),
  };

  await setCache(cacheKey, result);
  return result;
}
