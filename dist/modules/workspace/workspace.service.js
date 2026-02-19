import { nanoid } from 'nanoid';
import { Workspace } from './workspace.model.js';
import { WorkspaceMember } from './member.model.js';
import { Subscription } from '../../modules/billing/billing.model.js';
import { seedDefaults as seedDefaultCategories } from '../../modules/category/category.service.js';
import { User } from '../../modules/auth/auth.model.js';
import { getChannel } from '../../config/rabbitmq.js';
import { logActivity } from '../../modules/log/log.service.js';
import { uniqueSlug } from '../../utils/slug.js';
import { AppError } from '../../utils/appError.js';
import { QUEUES } from '../../constants/queues.js';
import { PLANS } from '../../constants/plans.js';
import { ROLES } from '../../constants/roles.js';
// ── createWorkspace ─────────────────────────────────────────────────
export async function createWorkspace(userId, name) {
    // 1. Generate unique slug
    const slug = await uniqueSlug(name, async (s) => !!(await Workspace.findOne({ slug: s })));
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
export async function listMyWorkspaces(userId) {
    const memberships = await WorkspaceMember.find({
        userId,
        status: 'active',
    }).lean();
    if (memberships.length === 0)
        return [];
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
        workspace: workspaceMap.get(m.workspaceId.toString()),
        role: m.role,
    }));
}
// ── getWorkspace ────────────────────────────────────────────────────
export async function getWorkspace(workspaceId) {
    const workspace = await Workspace.findOne({ _id: workspaceId, deletedAt: null }).lean();
    if (!workspace)
        throw AppError.notFound('Workspace');
    return workspace;
}
// ── updateWorkspace ─────────────────────────────────────────────────
export async function updateWorkspace(workspaceId, data) {
    const update = {};
    if (data.name !== undefined) {
        update.name = data.name;
        update.slug = await uniqueSlug(data.name, async (s) => !!(await Workspace.findOne({ slug: s, _id: { $ne: workspaceId } })));
    }
    if (data.logo !== undefined)
        update.logo = data.logo;
    if (data.brandColor !== undefined)
        update.brandColor = data.brandColor;
    if (data.brandFont !== undefined)
        update.brandFont = data.brandFont;
    const workspace = await Workspace.findByIdAndUpdate(workspaceId, { $set: update }, { new: true, runValidators: true }).lean();
    if (!workspace)
        throw AppError.notFound('Workspace');
    return workspace;
}
// ── deleteWorkspace (soft) ──────────────────────────────────────────
export async function deleteWorkspace(workspaceId, userId) {
    const workspace = await Workspace.findByIdAndUpdate(workspaceId, { $set: { deletedAt: new Date() } }, { new: true }).lean();
    if (!workspace)
        throw AppError.notFound('Workspace');
    await logActivity({
        workspaceId,
        userId,
        action: 'workspace.deleted',
        targetId: workspaceId,
    });
    return { message: 'Workspace deleted' };
}
// ── listMembers ─────────────────────────────────────────────────────
export async function listMembers(workspaceId) {
    const members = await WorkspaceMember.find({ workspaceId })
        .populate('userId', 'name email avatar')
        .lean();
    return members;
}
// ── inviteMember ────────────────────────────────────────────────────
export async function inviteMember(workspaceId, email, role, workspace, invitedByUserId) {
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
            // Re-send invite — reset token
            existing.inviteToken = nanoid(32);
            existing.role = role;
            await existing.save();
            queueInviteEmail(email, existing.inviteToken, workspace.name, role);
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
    });
    // 5. Queue invite email
    queueInviteEmail(email, inviteToken, workspace.name, role);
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
function queueInviteEmail(email, token, workspaceName, role) {
    try {
        const channel = getChannel();
        channel.sendToQueue(QUEUES.EMAIL_SEND, Buffer.from(JSON.stringify({
            to: email,
            subject: `You've been invited to ${workspaceName}`,
            html: `<p>You've been invited to join <strong>${workspaceName}</strong> as <strong>${role}</strong>.</p>
                 <p>Accept your invite: <a href="${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/invite/${token}">Click here</a></p>`,
        })), { persistent: true });
    }
    catch {
        // Non-critical — don't fail the invite if email queue is down
    }
}
// ── acceptInvite ────────────────────────────────────────────────────
export async function acceptInvite(inviteToken, userId) {
    const member = await WorkspaceMember.findOne({ inviteToken });
    if (!member) {
        throw AppError.notFound('Invite');
    }
    if (member.status !== 'invited') {
        throw AppError.badRequest('INVITE_ALREADY_ACCEPTED', 'This invite has already been accepted');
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
export async function removeMember(workspaceId, targetUserId, actorRole, actorUserId) {
    const target = await WorkspaceMember.findOne({ workspaceId, userId: targetUserId });
    if (!target)
        throw AppError.notFound('Member');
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
export async function changeRole(workspaceId, targetUserId, newRole, currentUserId) {
    if (targetUserId === currentUserId) {
        throw AppError.badRequest('CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role');
    }
    const target = await WorkspaceMember.findOne({ workspaceId, userId: targetUserId });
    if (!target)
        throw AppError.notFound('Member');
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
export async function transferOwnership(workspaceId, newOwnerId, currentOwnerId) {
    // 1. Verify new owner is an active admin
    const newOwnerMember = await WorkspaceMember.findOne({
        workspaceId,
        userId: newOwnerId,
        status: 'active',
    });
    if (!newOwnerMember)
        throw AppError.notFound('Member');
    if (newOwnerMember.role !== ROLES.ADMIN) {
        throw AppError.badRequest('OWNER_TRANSFER_FAILED', 'Ownership can only be transferred to an admin');
    }
    // 2. Swap roles
    const currentOwnerMember = await WorkspaceMember.findOne({
        workspaceId,
        userId: currentOwnerId,
    });
    if (!currentOwnerMember)
        throw AppError.notFound('Member');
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
