import { param } from '@/utils/params.js';
import type { Context } from 'hono';
import * as predefinedService from './predefined.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AdminEnv } from '@/types/context.js';

// ── Templates ───────────────────────────────────────────────────

export async function handleListTemplates(c: Context<AdminEnv>) {
  const data = await predefinedService.listTemplates();
  return c.json(success(data, MSG.ADMIN.TEMPLATES_FETCHED), 200);
}

export async function handleCreateTemplate(c: Context<AdminEnv>) {
  const adminId = c.get('adminId');
  const body = await c.req.json();
  const data = await predefinedService.createTemplate(adminId, body);
  return c.json(success(data, MSG.ADMIN.TEMPLATE_CREATED), 201);
}

export async function handleUpdateTemplate(c: Context<AdminEnv>) {
  const tplId = param(c, 'tplId');
  const body = await c.req.json();
  const data = await predefinedService.updateTemplate(tplId, body);
  return c.json(success(data, MSG.ADMIN.TEMPLATE_UPDATED), 200);
}

export async function handleDeleteTemplate(c: Context<AdminEnv>) {
  const tplId = param(c, 'tplId');
  const data = await predefinedService.deleteTemplate(tplId);
  return c.json(success(data, MSG.ADMIN.TEMPLATE_DELETED), 200);
}

// ── Blocks ──────────────────────────────────────────────────────

export async function handleListBlocks(c: Context<AdminEnv>) {
  const data = await predefinedService.listBlocks();
  return c.json(success(data, MSG.ADMIN.BLOCKS_FETCHED), 200);
}

export async function handleCreateBlock(c: Context<AdminEnv>) {
  const adminId = c.get('adminId');
  const body = await c.req.json();
  const data = await predefinedService.createBlock(adminId, body);
  return c.json(success(data, MSG.ADMIN.BLOCK_CREATED), 201);
}

export async function handleUpdateBlock(c: Context<AdminEnv>) {
  const blockId = param(c, 'blockId');
  const body = await c.req.json();
  const data = await predefinedService.updateBlock(blockId, body);
  return c.json(success(data, MSG.ADMIN.BLOCK_UPDATED), 200);
}

export async function handleDeleteBlock(c: Context<AdminEnv>) {
  const blockId = param(c, 'blockId');
  const data = await predefinedService.deleteBlock(blockId);
  return c.json(success(data, MSG.ADMIN.BLOCK_DELETED), 200);
}
