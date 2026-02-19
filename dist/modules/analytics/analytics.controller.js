import * as analyticsService from './analytics.service.js';
import { success } from '../../utils/response.js';
import { MSG } from '../../constants/messages.js';
export async function handleDashboard(c) {
    const wsId = c.req.param('wsId');
    const data = await analyticsService.getDashboard(wsId);
    return c.json(success(data, MSG.ANALYTICS.DASHBOARD_FETCHED), 200);
}
export async function handleExportStats(c) {
    const wsId = c.req.param('wsId');
    const data = await analyticsService.getExportStats(wsId);
    return c.json(success(data, MSG.ANALYTICS.EXPORT_STATS_FETCHED), 200);
}
export async function handleActivityStats(c) {
    const wsId = c.req.param('wsId');
    const data = await analyticsService.getActivityStats(wsId);
    return c.json(success(data, MSG.ANALYTICS.ACTIVITY_STATS_FETCHED), 200);
}
