import { nanoid } from 'nanoid';
import { Workspace } from './workspace.model.js';
import { WorkspaceMember } from './member.model.js';
import { Subscription } from '@/modules/billing/billing.model.js';
import { seedDefaults as seedDefaultCategories } from '@/modules/category/category.service.js';
import { User } from '@/modules/auth/auth.model.js';
import { resolveEmailProvider } from '@/infrastructure/email/index.js';
import { logActivity } from '@/modules/log/log.service.js';
import { uniqueSlug } from '@/utils/slug.js';
import { AppError } from '@/utils/appError.js';
import { PLANS } from '@/constants/plans.js';
import { ROLES, ROLE_HIERARCHY, type Role } from '@/constants/roles.js';
import logger from '@/utils/logger.js';
import { escapeHtml } from '@/modules/template/renderer/sanitize.js';

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
import type { IWorkspace, WorkspaceWithRole } from './workspace.types.js';
import type { UpdateWorkspaceInput } from './workspace.schema.js';

// ── createWorkspace ─────────────────────────────────────────────────

export async function createWorkspace(userId: string, name: string) {
  // 1. Generate unique slug
  const slug = await uniqueSlug(name, async (s) =>
    !!(await Workspace.findOne({ slug: s })),
  );

  // 2. Create workspace with free plan limits
  const { limits } = PLANS.free;
  const workspace = await Workspace.create({
    name,
    slug,
    ownerId: userId,
    plan: 'free',
    maxTemplates: limits.maxTemplates,
    maxMembers: limits.maxMembers,
    maxExportsMo: limits.maxExportsMo,
  });

  // 3. Create owner membership
  await WorkspaceMember.create({
    workspaceId: workspace._id,
    userId,
    role: ROLES.OWNER,
    status: 'active',
    joinedAt: new Date(),
  });

  // 4. Create free subscription
  await Subscription.create({
    workspaceId: workspace._id,
    plan: 'free',
    status: 'active',
  });

  // 5. Seed default categories (cross-domain service call)
  await seedDefaultCategories(workspace._id.toString());

  // 6. Log activity
  await logActivity({
    workspaceId: workspace._id.toString(),
    userId,
    action: 'workspace.created',
    targetId: workspace._id.toString(),
  });

  return workspace.toObject();
}

// ── listMyWorkspaces ────────────────────────────────────────────────

export async function listMyWorkspaces(userId: string): Promise<WorkspaceWithRole[]> {
  const memberships = await WorkspaceMember.find({
    userId,
    status: 'active',
  }).lean();

  if (memberships.length === 0) return [];

  const workspaceIds = memberships.map((m) => m.workspaceId);

  const workspaces = await Workspace.find({
    _id: { $in: workspaceIds },
    deletedAt: null,
    status: { $ne: 'suspended' },
  }).lean();

  const workspaceMap = new Map(workspaces.map((w) => [w._id.toString(), w]));

  return memberships
    .filter((m) => workspaceMap.has(m.workspaceId.toString()))
    .map((m) => ({
      workspace: workspaceMap.get(m.workspaceId.toString())! as unknown as IWorkspace,
      role: m.role,
    }));
}

// ── getWorkspace ────────────────────────────────────────────────────

export async function getWorkspace(workspaceId: string) {
  const workspace = await Workspace.findOne({ _id: workspaceId, deletedAt: null }).lean();
  if (!workspace) throw AppError.notFound('Workspace');
  return workspace;
}

// ── updateWorkspace ─────────────────────────────────────────────────

// Fields the client is allowed to set via PATCH /workspaces/:id.
// Everything else on the schema (plan, limits, exportsUsed, deletedAt, ownerId)
// is server-controlled and must not be touched here.
const UPDATABLE_FIELDS = [
  'logo',
  'website',
  'description',
  'industry',
  'companySize',
  'useCases',
  'timezone',
  'brandColor',
  'brandFont',
  'brandKit',
] as const satisfies readonly (keyof UpdateWorkspaceInput)[];

export async function updateWorkspace(workspaceId: string, data: UpdateWorkspaceInput) {
  const update: Record<string, unknown> = {};

  // Name change also regenerates the slug (uniqueness enforced against other workspaces)
  if (data.name !== undefined) {
    update.name = data.name;
    update.slug = await uniqueSlug(data.name, async (s) =>
      !!(await Workspace.findOne({ slug: s, _id: { $ne: workspaceId } })),
    );
  }

  for (const key of UPDATABLE_FIELDS) {
    if (data[key] !== undefined) update[key] = data[key];
  }

  const workspace = await Workspace.findByIdAndUpdate(
    workspaceId,
    { $set: update },
    { new: true, runValidators: true },
  ).lean();

  if (!workspace) throw AppError.notFound('Workspace');
  return workspace;
}

// ── deleteWorkspace (soft) ──────────────────────────────────────────

export async function deleteWorkspace(workspaceId: string, userId: string) {
  const workspace = await Workspace.findByIdAndUpdate(
    workspaceId,
    { $set: { deletedAt: new Date() } },
    { new: true },
  ).lean();

  if (!workspace) throw AppError.notFound('Workspace');

  await logActivity({
    workspaceId,
    userId,
    action: 'workspace.deleted',
    targetId: workspaceId,
  });

  return { message: 'Workspace deleted' };
}

// ── listMembers ─────────────────────────────────────────────────────

export async function listMembers(workspaceId: string) {
  const members = await WorkspaceMember.find({ workspaceId })
    .populate('userId', 'name email avatar')
    .lean();
  return members;
}

// ── inviteMember ────────────────────────────────────────────────────

export async function inviteMember(
  workspaceId: string,
  email: string,
  role: 'admin' | 'manager',
  workspace: { maxMembers: number; name: string },
  invitedByUserId: string,
) {
  // 1. Check plan limit
  const activeCount = await WorkspaceMember.countDocuments({ workspaceId, status: 'active' });
  if (activeCount >= workspace.maxMembers && workspace.maxMembers !== -1) {
    throw AppError.planLimit('members', workspace.maxMembers);
  }

  // 2. Look up user by email
  const user = await User.findOne({ email }).lean();

  // 3. Check if already a member
  if (user) {
    const existing = await WorkspaceMember.findOne({ workspaceId, userId: user._id });

    if (existing) {
      if (existing.status === 'active') {
        throw AppError.conflict('MEMBER_ALREADY_EXISTS', 'This user is already a member of the workspace');
      }
      // Re-send invite — reset token and expiry
      existing.inviteToken = nanoid(32);
      existing.invitedEmail = email.toLowerCase();
      existing.inviteExpiresAt = new Date(Date.now() + INVITE_TTL_MS);
      existing.role = role;
      await existing.save();

      queueInviteEmail(workspaceId, email, existing.inviteToken, workspace.name, role);
      return existing.toObject();
    }
  }

  // 4. Create new membership
  const inviteToken = nanoid(32);
  const member = await WorkspaceMember.create({
    workspaceId,
    userId: user?._id ?? new (await import('mongoose')).default.Types.ObjectId(),
    role,
    status: 'invited',
    inviteToken,
    invitedEmail: email.toLowerCase(),
    inviteExpiresAt: new Date(Date.now() + INVITE_TTL_MS),
  });

  // 5. Queue invite email (routes through workspace's active ESP if any)
  queueInviteEmail(workspaceId, email, inviteToken, workspace.name, role);

  // 6. Log activity
  await logActivity({
    workspaceId,
    userId: invitedByUserId,
    action: 'member.invited',
    targetId: member._id.toString(),
    metadata: { email, role },
  });

  return member.toObject();
}

function queueInviteEmail(
  workspaceId: string,
  email: string,
  token: string,
  workspaceName: string,
  role: string,
) {
  // Fire-and-forget inline send. Non-critical: if delivery fails, we log
  // and let the invite record stand (user can request a resend).
  const appUrl = process.env.APP_URL ?? process.env.FRONTEND_URL ?? 'http://localhost:3000';
  resolveEmailProvider(workspaceId)
    .then((provider) =>
      provider.send({
        to: email,
        subject: `You've been invited to ${workspaceName}`,
        html: `<p>You've been invited to join <strong>${escapeHtml(workspaceName)}</strong> as <strong>${escapeHtml(role)}</strong>.</p>
               <p><a href="${appUrl}/invite/${encodeURIComponent(token)}">Accept your invite</a>. This link expires in 7 days.</p>`,
      }),
    )
    .catch((err) => logger.error({ err, email, workspaceName }, '[workspace] invite email failed'));
}

// ── acceptInvite ────────────────────────────────────────────────────

export async function acceptInvite(inviteToken: string, userId: string) {
  const member = await WorkspaceMember.findOne({ inviteToken });

  if (!member) {
    throw AppError.notFound('Invite');
  }

  if (member.status !== 'invited') {
    throw AppError.badRequest('INVITE_ALREADY_ACCEPTED', 'This invite has already been accepted');
  }

  // Invites created before expiry/email binding existed have neither field:
  // treat them as expired so a leaked old link can't be used.
  if (!member.inviteExpiresAt || member.inviteExpiresAt < new Date()) {
    throw AppError.badRequest('INVITE_EXPIRED', 'This invite has expired. Ask a workspace admin to send a new one.');
  }

  const user = await User.findById(userId).select('email').lean();
  if (!user || !member.invitedEmail || user.email.toLowerCase() !== member.invitedEmail) {
    throw AppError.forbidden('This invite was sent to a different email address. Sign in with that address to accept it.');
  }

  member.userId = new (await import('mongoose')).default.Types.ObjectId(userId);
  member.status = 'active';
  member.joinedAt = new Date();
  member.inviteToken = null;
  await member.save();

  await logActivity({
    workspaceId: member.workspaceId.toString(),
    userId,
    action: 'member.joined',
    targetId: member._id.toString(),
  });

  return member.toObject();
}

// ── removeMember ────────────────────────────────────────────────────

export async function removeMember(
  workspaceId: string,
  targetUserId: string,
  actorRole: Role,
  actorUserId: string,
) {
  const target = await WorkspaceMember.findOne({ workspaceId, userId: targetUserId });

  if (!target) throw AppError.notFound('Member');

  if (target.role === ROLES.OWNER) {
    throw AppError.badRequest('CANNOT_REMOVE_OWNER', 'The workspace owner cannot be removed');
  }

  if (actorRole === ROLES.ADMIN && target.role === ROLES.ADMIN) {
    throw AppError.forbidden('Admins cannot remove other admins. Only the owner can.');
  }

  await target.deleteOne();

  await logActivity({
    workspaceId,
    userId: actorUserId,
    action: 'member.removed',
    metadata: { removedUserId: targetUserId, removedRole: target.role },
  });

  return { message: 'Member removed' };
}

// ── changeRole ──────────────────────────────────────────────────────

export async function changeRole(
  workspaceId: string,
  targetUserId: string,
  newRole: 'admin' | 'manager',
  currentUserId: string,
) {
  if (targetUserId === currentUserId) {
    throw AppError.badRequest('CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role');
  }

  const target = await WorkspaceMember.findOne({ workspaceId, userId: targetUserId });
  if (!target) throw AppError.notFound('Member');

  if (target.role === ROLES.OWNER) {
    throw AppError.badRequest('CANNOT_CHANGE_OWNER_ROLE', 'Cannot change the owner role. Use transfer ownership instead.');
  }

  const oldRole = target.role;
  target.role = newRole;
  await target.save();

  await logActivity({
    workspaceId,
    userId: currentUserId,
    action: 'member.role_changed',
    targetId: targetUserId,
    metadata: { oldRole, newRole },
  });

  return target.toObject();
}

// ── transferOwnership ───────────────────────────────────────────────

export async function transferOwnership(
  workspaceId: string,
  newOwnerId: string,
  currentOwnerId: string,
) {
  // 1. Verify new owner is an active admin
  const newOwnerMember = await WorkspaceMember.findOne({
    workspaceId,
    userId: newOwnerId,
    status: 'active',
  });

  if (!newOwnerMember) throw AppError.notFound('Member');

  if (newOwnerMember.role !== ROLES.ADMIN) {
    throw AppError.badRequest('OWNER_TRANSFER_FAILED', 'Ownership can only be transferred to an admin');
  }

  // 2. Swap roles
  const currentOwnerMember = await WorkspaceMember.findOne({
    workspaceId,
    userId: currentOwnerId,
  });

  if (!currentOwnerMember) throw AppError.notFound('Member');

  newOwnerMember.role = ROLES.OWNER;
  currentOwnerMember.role = ROLES.ADMIN;

  await Promise.all([
    newOwnerMember.save(),
    currentOwnerMember.save(),
    Workspace.findByIdAndUpdate(workspaceId, { ownerId: newOwnerId }),
  ]);

  await logActivity({
    workspaceId,
    userId: currentOwnerId,
    action: 'workspace.ownership_transferred',
    targetId: newOwnerId,
  });

  return { message: 'Ownership transferred' };
}
