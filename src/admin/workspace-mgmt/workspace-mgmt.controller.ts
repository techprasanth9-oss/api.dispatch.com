import { param } from '@/utils/params.js';
import type { Context } from 'hono';
import * as workspaceMgmtService from './workspace-mgmt.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AdminEnv } from '@/types/context.js';

export async function handleListAll(c: Context<AdminEnv>) {
  const { status, plan, search, page, limit } = c.req.query();
  const result = await workspaceMgmtService.listAll({
    status,
    plan,
    search,
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  return c.json(
    success(result.workspaces, MSG.ADMIN.WORKSPACES_FETCHED, result.meta as unknown as Record<string, unknown>),
    200,
  );
}

export async function handleGetDetails(c: Context<AdminEnv>) {
  const wsId = param(c, 'wsId');
  const data = await workspaceMgmtService.getDetails(wsId);
  return c.json(success(data, MSG.ADMIN.WORKSPACE_FETCHED), 200);
}

export async function handleSuspend(c: Context<AdminEnv>) {
  const wsId = param(c, 'wsId');
  const adminId = c.get('adminId');
  const data = await workspaceMgmtService.suspend(wsId, adminId);
  return c.json(success(data, MSG.ADMIN.WORKSPACE_SUSPENDED), 200);
}

export async function handleUnsuspend(c: Context<AdminEnv>) {
  const wsId = param(c, 'wsId');
  const adminId = c.get('adminId');
  const data = await workspaceMgmtService.unsuspend(wsId, adminId);
  return c.json(success(data, MSG.ADMIN.WORKSPACE_UNSUSPENDED), 200);
}

export async function handleForceDelete(c: Context<AdminEnv>) {
  const wsId = param(c, 'wsId');
  const adminId = c.get('adminId');
  const data = await workspaceMgmtService.forceDelete(wsId, adminId);
  return c.json(success(data, MSG.ADMIN.WORKSPACE_DELETED), 200);
}
