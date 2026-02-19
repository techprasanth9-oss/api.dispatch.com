import type { DashboardData, ExportStats, ActivityStats } from './analytics.types.js';
export declare function getDashboard(workspaceId: string): Promise<DashboardData>;
export declare function getExportStats(workspaceId: string): Promise<ExportStats>;
export declare function getActivityStats(workspaceId: string): Promise<ActivityStats>;
