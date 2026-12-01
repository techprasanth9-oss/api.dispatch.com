import { param } from '@/utils/params.js';
import type { Context } from 'hono';
import * as logService from './log.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AppEnv } from '@/types/context.js';

export async function handleList(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const action = c.req.query('action');
  const page = Number(c.req.query('page') || 1);
  const limit = Number(c.req.query('limit') || 20);

  const result = await logService.list(wsId, { action, page, limit });
  return c.json(
    success(result.logs, MSG.LOG.LIST_FETCHED, result.meta as unknown as Record<string, unknown>),
    200,
  );
}
