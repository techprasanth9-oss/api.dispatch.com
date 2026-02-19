import type { MiddlewareHandler } from 'hono';
import mongoose from 'mongoose';
import { Workspace } from '@/modules/workspace/workspace.model.js';
import { WorkspaceMember } from '@/modules/workspace/member.model.js';
import { AppError } from '@/utils/appError.js';
import type { AppEnv } from '@/types/context.js';

/**
 * Workspace middleware.
 *
 * Resolves `:wsId` from URL params, loads the workspace and the
 * current user's membership, and attaches both to the Hono context.
 *
 * Must run AFTER authMiddleware (needs `c.get('userId')`).
 *
 * Usage:
 *   router.get('/:wsId', workspaceMiddleware, handler);
 */
export const workspaceMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const wsId = c.req.param('wsId');

  // 1. Validate ObjectId format
  if (!wsId || !mongoose.Types.ObjectId.isValid(wsId)) {
    throw AppError.badRequest('INVALID_WORKSPACE_ID', 'Invalid workspace ID format');
  }

  // 2. Find workspace (not deleted)
  const workspace = await Workspace.findOne({ _id: wsId, deletedAt: null }).lean();

  if (!workspace) {
    throw AppError.notFound('Workspace');
  }

  // 3. Check workspace status
  if (workspace.status === 'suspended') {
    throw AppError.badRequest('WORKSPACE_SUSPENDED', 'This workspace has been suspended');
  }

  // 4. Find active membership for current user
  const userId = c.get('userId');
  const membership = await WorkspaceMember.findOne({
    workspaceId: wsId,
    userId,
    status: 'active',
  }).lean();

  if (!membership) {
    throw AppError.forbidden('You are not a member of this workspace');
  }

  // 5. Set context
  c.set('workspace', {
    _id: workspace._id.toString(),
    slug: workspace.slug,
    name: workspace.name,
    plan: workspace.plan,
    status: workspace.status,
  });
  c.set('role', membership.role);
  c.set('membership', {
    _id: membership._id.toString(),
    role: membership.role,
    status: membership.status,
  });

  await next();
};
