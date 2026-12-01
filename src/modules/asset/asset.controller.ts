import { param } from '@/utils/params.js';
import type { Context } from 'hono';
import * as assetService from './asset.service.js';
import { success } from '@/utils/response.js';
import { AppError } from '@/utils/appError.js';
import { ERR } from '@/constants/errors.js';
import { MSG } from '@/constants/messages.js';
import type { AppEnv } from '@/types/context.js';

export async function handleUpload(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const userId = c.get('userId');

  const body = await c.req.parseBody();
  const file = body['file'];

  if (!file || !(file instanceof File)) {
    throw AppError.badRequest(ERR.FILE_REQUIRED, 'A file field is required');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const result = await assetService.upload(wsId, userId, {
    name: file.name,
    type: file.type,
    size: file.size,
    buffer,
  });

  return c.json(success(result, MSG.ASSET.UPLOADED), 201);
}

export async function handleList(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const page = Number(c.req.query('page') || 1);
  const limit = Number(c.req.query('limit') || 20);
  const result = await assetService.list(wsId, { page, limit });
  return c.json(
    success(result.assets, MSG.ASSET.LIST_FETCHED, result.meta as unknown as Record<string, unknown>),
    200,
  );
}

export async function handleDelete(c: Context<AppEnv>) {
  const wsId = param(c, 'wsId');
  const assetId = param(c, 'assetId');
  const result = await assetService.remove(wsId, assetId);
  return c.json(success(result, MSG.ASSET.DELETED), 200);
}
