import { param } from '@/utils/params.js';
import type { Context } from 'hono';
import * as workspaceService from './workspace.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AppEnv } from '@/types/context.js';
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  InviteMemberInput,
  ChangeRoleInput,
  TransferOwnershipInput,
} from './workspace.schema.js';

export async function handleCreateWorkspace(c: Context<AppEnv>) {
  const userId = c.get('userId');
  const { name } = c.req.valid('json' as never) as CreateWorkspaceInput;
  const workspace = await workspaceService.createWorkspace(userId, name);
  return c.json(success(workspace, MSG.WORKSPACE.CREATED), 201);
}

export async function handleListMyWorkspaces(c: Context<AppEnv>) {
  const userId = c.get('userId');
  const workspaces = await workspaceService.listMyWorkspaces(userId);
  return c.json(success(workspaces, MSG.WORKSPACE.LIST_FETCHED), 200);
}

export async function handleGetWorkspace(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const workspace = await workspaceService.getWorkspace(wsId);
  // Caller's role lets the UI hide actions they aren't allowed to take
  return c.json(success({ ...workspace, role: c.get('role') }, MSG.WORKSPACE.FETCHED), 200);
}

export async function handleUpdateWorkspace(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const data = c.req.valid('json' as never) as UpdateWorkspaceInput;
  const workspace = await workspaceService.updateWorkspace(wsId, data);
  return c.json(success(workspace, MSG.WORKSPACE.UPDATED), 200);
}

export async function handleDeleteWorkspace(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const userId = c.get('userId');
  const result = await workspaceService.deleteWorkspace(wsId, userId);
  return c.json(success(result, MSG.WORKSPACE.DELETED), 200);
}

export async function handleListMembers(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const members = await workspaceService.listMembers(wsId);
  return c.json(success(members, MSG.WORKSPACE.MEMBERS_FETCHED), 200);
}

export async function handleInviteMember(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const { email, role } = c.req.valid('json' as never) as InviteMemberInput;
  const ws = c.get('workspace');

  // Fetch full workspace for maxMembers limit
  const fullWs = await workspaceService.getWorkspace(wsId) as { maxMembers: number };

  const userId = c.get('userId');
  const member = await workspaceService.inviteMember(wsId, email, role, {
    maxMembers: fullWs.maxMembers,
    name: ws.name,
  }, userId);
  return c.json(success(member, MSG.WORKSPACE.MEMBER_INVITED), 201);
}

export async function handleAcceptInvite(c: Context<AppEnv>) {
  const token = param(c, 'token');
  const userId = c.get('userId');
  const member = await workspaceService.acceptInvite(token, userId);
  return c.json(success(member, MSG.WORKSPACE.INVITE_ACCEPTED), 200);
}

export async function handleRemoveMember(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const targetUserId = param(c, 'userId');
  const actorRole = c.get('role');
  const actorUserId = c.get('userId');
  const result = await workspaceService.removeMember(wsId, targetUserId, actorRole, actorUserId);
  return c.json(success(result, MSG.WORKSPACE.MEMBER_REMOVED), 200);
}

export async function handleChangeRole(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const targetUserId = param(c, 'userId');
  const { role } = c.req.valid('json' as never) as ChangeRoleInput;
  const currentUserId = c.get('userId');
  const member = await workspaceService.changeRole(wsId, targetUserId, role, currentUserId);
  return c.json(success(member, MSG.WORKSPACE.ROLE_CHANGED), 200);
}

export async function handleTransferOwnership(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const { newOwnerId } = c.req.valid('json' as never) as TransferOwnershipInput;
  const currentOwnerId = c.get('userId');
  const result = await workspaceService.transferOwnership(wsId, newOwnerId, currentOwnerId);
  return c.json(success(result, MSG.WORKSPACE.OWNERSHIP_TRANSFERRED), 200);
}
