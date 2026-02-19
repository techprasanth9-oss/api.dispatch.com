import type { Context } from 'hono';
import * as platformAnalyticsService from './platform-analytics.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AdminEnv } from '@/types/context.js';

export async function handleGetOverview(c: Context<AdminEnv>) {
  const data = await platformAnalyticsService.getOverview();
  return c.json(success(data, MSG.ADMIN.OVERVIEW_FETCHED), 200);
}

export async function handleGetRevenue(c: Context<AdminEnv>) {
  const period = c.req.query('period') ?? '30d';
  const data = await platformAnalyticsService.getRevenue(period);
  return c.json(success(data, MSG.ADMIN.REVENUE_FETCHED), 200);
}

export async function handleGetUsage(c: Context<AdminEnv>) {
  const data = await platformAnalyticsService.getUsage();
  return c.json(success(data, MSG.ADMIN.USAGE_FETCHED), 200);
}
