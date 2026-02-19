import { redis } from '../../config/redis.js';
import { Workspace } from '../../modules/workspace/workspace.model.js';
import { User } from '../../modules/auth/auth.model.js';
import { Template } from '../../modules/template/template.model.js';
import { Subscription } from '../../modules/billing/billing.model.js';
import { PaymentEvent } from '../../modules/billing/billing.model.js';
import { ActivityLog } from '../../modules/log/log.model.js';
const CACHE_TTL = 300; // 5 minutes
// ── Redis cache helpers ─────────────────────────────────────────
async function getCache(key) {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
}
async function setCache(key, data) {
    await redis.set(key, JSON.stringify(data), 'EX', CACHE_TTL);
}
// ── getOverview ─────────────────────────────────────────────────
export async function getOverview() {
    const cacheKey = 'platform:overview';
    const cached = await getCache(cacheKey);
    if (cached)
        return cached;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [totalWorkspaces, activeWorkspaces, suspendedWorkspaces, deletedWorkspaces, totalUsers, activeUsers, totalTemplates, exportsThisMonth, subscriptionsByPlan,] = await Promise.all([
        Workspace.countDocuments({}),
        Workspace.countDocuments({ status: 'active', deletedAt: null }),
        Workspace.countDocuments({ status: 'suspended', deletedAt: null }),
        Workspace.countDocuments({ deletedAt: { $ne: null } }),
        User.countDocuments({}),
        User.countDocuments({ status: 'active' }),
        Template.countDocuments({ deletedAt: null }),
        // Sum of all workspace exportsUsed where reset is within this month
        Workspace.aggregate([
            { $match: { deletedAt: null } },
            { $group: { _id: null, total: { $sum: '$exportsUsed' } } },
        ]),
        Subscription.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$plan', count: { $sum: 1 } } },
        ]),
    ]);
    const planMap = {};
    for (const s of subscriptionsByPlan) {
        planMap[s._id] = s.count;
    }
    const result = {
        workspaces: {
            total: totalWorkspaces,
            active: activeWorkspaces,
            suspended: suspendedWorkspaces,
            deleted: deletedWorkspaces,
        },
        users: {
            total: totalUsers,
            active: activeUsers,
        },
        templates: { total: totalTemplates },
        exportsThisMonth: exportsThisMonth[0]?.total ?? 0,
        subscriptions: planMap,
    };
    await setCache(cacheKey, result);
    return result;
}
// ── getRevenue ──────────────────────────────────────────────────
export async function getRevenue(period = '30d') {
    const cacheKey = `platform:revenue:${period}`;
    const cached = await getCache(cacheKey);
    if (cached)
        return cached;
    // Parse period into a date range
    const now = new Date();
    let startDate;
    let groupFormat;
    switch (period) {
        case '90d':
            startDate = new Date(now.getTime() - 90 * 86400000);
            groupFormat = '%Y-%m-%d';
            break;
        case '12m':
            startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1);
            groupFormat = '%Y-%m';
            break;
        default: // 30d
            startDate = new Date(now.getTime() - 30 * 86400000);
            groupFormat = '%Y-%m-%d';
            break;
    }
    const [totalRevenueAgg, byPlanAgg, trendAgg, recentPayments, failedPayments, mrrAgg,] = await Promise.all([
        // Total revenue all-time
        PaymentEvent.aggregate([
            { $match: { eventType: 'payment.captured' } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        // Revenue by plan (join with subscription to get plan)
        PaymentEvent.aggregate([
            { $match: { eventType: 'payment.captured', createdAt: { $gte: startDate } } },
            {
                $lookup: {
                    from: 'subscriptions',
                    localField: 'workspaceId',
                    foreignField: 'workspaceId',
                    as: 'sub',
                },
            },
            { $unwind: { path: '$sub', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: { $ifNull: ['$sub.plan', 'unknown'] },
                    total: { $sum: '$amount' },
                },
            },
        ]),
        // Trend over period
        PaymentEvent.aggregate([
            { $match: { eventType: 'payment.captured', createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
                    amount: { $sum: '$amount' },
                },
            },
            { $sort: { _id: 1 } },
        ]),
        // Recent successful payments (last 10)
        PaymentEvent.find({ eventType: 'payment.captured' })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('workspaceId', 'name plan')
            .lean(),
        // Recent failed payments (last 10)
        PaymentEvent.find({ eventType: 'payment.failed' })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('workspaceId', 'name plan')
            .lean(),
        // MRR: sum of amounts in current month where eventType = payment.captured
        PaymentEvent.aggregate([
            {
                $match: {
                    eventType: 'payment.captured',
                    createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) },
                },
            },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
    ]);
    const planRevenueMap = {};
    for (const p of byPlanAgg) {
        planRevenueMap[p._id] = p.total;
    }
    const result = {
        mrr: mrrAgg[0]?.total ?? 0,
        totalRevenue: totalRevenueAgg[0]?.total ?? 0,
        recentPayments,
        failedPayments,
        byPlan: planRevenueMap,
        trend: trendAgg.map((t) => ({
            date: t._id,
            amount: t.amount,
        })),
    };
    await setCache(cacheKey, result);
    return result;
}
// ── getUsage ────────────────────────────────────────────────────
export async function getUsage() {
    const cacheKey = 'platform:usage';
    const cached = await getCache(cacheKey);
    if (cached)
        return cached;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [topByTemplates, approachingLimits, allWorkspaceIds, recentActiveWsIds] = await Promise.all([
        // Top workspaces by template count + exports
        Workspace.aggregate([
            { $match: { deletedAt: null, status: 'active' } },
            {
                $lookup: {
                    from: 'templates',
                    let: { wsId: '$_id' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$workspaceId', '$$wsId'] }, deletedAt: null } },
                        { $count: 'count' },
                    ],
                    as: 'tplCount',
                },
            },
            {
                $lookup: {
                    from: 'workspacemembers',
                    let: { wsId: '$_id' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$workspaceId', '$$wsId'] }, status: 'active' } },
                        { $count: 'count' },
                    ],
                    as: 'memCount',
                },
            },
            {
                $project: {
                    name: 1,
                    plan: 1,
                    templates: { $ifNull: [{ $arrayElemAt: ['$tplCount.count', 0] }, 0] },
                    exports: '$exportsUsed',
                    members: { $ifNull: [{ $arrayElemAt: ['$memCount.count', 0] }, 0] },
                },
            },
            { $sort: { templates: -1 } },
            { $limit: 10 },
        ]),
        // Workspaces approaching limits (>=80% of maxTemplates or maxExportsMo)
        Workspace.aggregate([
            { $match: { deletedAt: null, status: 'active' } },
            {
                $lookup: {
                    from: 'templates',
                    let: { wsId: '$_id' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$workspaceId', '$$wsId'] }, deletedAt: null } },
                        { $count: 'count' },
                    ],
                    as: 'tplCount',
                },
            },
            {
                $addFields: {
                    templateCount: { $ifNull: [{ $arrayElemAt: ['$tplCount.count', 0] }, 0] },
                },
            },
            {
                $match: {
                    $or: [
                        { $expr: { $gte: ['$templateCount', { $multiply: ['$maxTemplates', 0.8] }] } },
                        { $expr: { $gte: ['$exportsUsed', { $multiply: ['$maxExportsMo', 0.8] }] } },
                    ],
                },
            },
            {
                $project: {
                    name: 1,
                    plan: 1,
                    templates: '$templateCount',
                    templateLimit: '$maxTemplates',
                    exportsUsed: 1,
                    exportLimit: '$maxExportsMo',
                },
            },
            { $limit: 20 },
        ]),
        // All active workspace IDs (for inactive detection)
        Workspace.find({ deletedAt: null, status: 'active' })
            .select('_id name plan')
            .lean(),
        // Workspace IDs that had activity in last 30 days
        ActivityLog.distinct('workspaceId', { createdAt: { $gte: thirtyDaysAgo } }),
    ]);
    // Inactive: workspaces with no activity in 30 days
    const activeSet = new Set(recentActiveWsIds.map((id) => String(id)));
    const inactive30Days = allWorkspaceIds
        .filter((ws) => !activeSet.has(String(ws._id)))
        .slice(0, 20)
        .map((ws) => ({
        _id: ws._id,
        name: ws.name,
        plan: ws.plan,
    }));
    // Find last activity date for each inactive workspace
    const inactiveWithLastActivity = await Promise.all(inactive30Days.map(async (ws) => {
        const lastLog = await ActivityLog.findOne({ workspaceId: ws._id })
            .sort({ createdAt: -1 })
            .select('createdAt')
            .lean();
        return {
            name: ws.name,
            plan: ws.plan,
            lastActivity: lastLog?.createdAt ?? null,
        };
    }));
    const result = {
        topWorkspaces: topByTemplates,
        approachingLimits,
        inactive30Days: inactiveWithLastActivity,
    };
    await setCache(cacheKey, result);
    return result;
}
