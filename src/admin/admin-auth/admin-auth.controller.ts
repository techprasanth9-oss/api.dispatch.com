import type { Context } from 'hono';
import * as adminAuthService from './admin-auth.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AdminEnv } from '@/types/context.js';

export async function handleLogin(c: Context) {
  const { email, password } = await c.req.json();
  const data = await adminAuthService.login(email, password);
  return c.json(success(data, MSG.ADMIN.LOGGED_IN), 200);
}

export async function handleRefresh(c: Context) {
  const { refreshToken } = await c.req.json();
  const data = await adminAuthService.refresh(refreshToken);
  return c.json(success(data, MSG.ADMIN.TOKENS_REFRESHED), 200);
}

export async function handleGetMe(c: Context<AdminEnv>) {
  const adminId = c.get('adminId');
  const data = await adminAuthService.getMe(adminId);
  return c.json(success(data, MSG.ADMIN.PROFILE_FETCHED), 200);
}
