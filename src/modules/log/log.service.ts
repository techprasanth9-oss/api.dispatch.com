import { ActivityLog } from './log.model.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import logger from '@/utils/logger.js';
import type { FilterQuery } from 'mongoose';
import type { IActivityLogDoc } from './log.model.js';

// ── logActivity (fire-and-forget) ───────────────────────────────────

export async function logActivity(params: {
  workspaceId?: string;
  userId: string;
  action: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await ActivityLog.create(params);
  } catch (err) {
    // NEVER throw — logging failure must not break the business operation
    logger.error(err, 'Failed to write activity log');
  }
}

// ── list ─────────────────────────────────────────────────────────────

export async function list(
  workspaceId: string,
  filters: { action?: string; page?: number; limit?: number },
) {
  const query: FilterQuery<IActivityLogDoc> = { workspaceId };

  if (filters.action) {
    query.action = { $regex: `^${filters.action}` };
  }

  const { skip, limit } = paginate({ page: filters.page, limit: filters.limit });

  const [logs, total] = await Promise.all([
    ActivityLog.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ActivityLog.countDocuments(query),
  ]);

  return {
    logs,
    meta: paginationMeta(total, { page: filters.page, limit: filters.limit }),
  };
}
