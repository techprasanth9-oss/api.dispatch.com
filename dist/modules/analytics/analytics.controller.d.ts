import type { Context } from 'hono';
import type { AppEnv } from '../../types/context.js';
export declare function handleDashboard(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        templates: {
            total: number;
            limit: number;
            draft: number;
            published: number;
            byCategory: {
                categoryId: string;
                categoryName: string;
                count: number;
            }[];
        };
        exports: {
            usedThisMonth: number;
            limit: number;
            totalLifetime: number;
        };
        members: {
            total: number;
            limit: number;
            byRole: {
                [x: string]: number;
            };
        };
        recentActivity: {
            action: string;
            userName: string;
            metadata: {
                [x: string]: import("hono/utils/types").JSONValue;
            };
            createdAt: string;
        }[];
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleExportStats(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        daily: {
            date: string;
            count: number;
            byFormat: {
                [x: string]: number;
            };
        }[];
        topTemplates: {
            templateId: string;
            templateName: string;
            exportCount: number;
        }[];
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleActivityStats(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        byMember: {
            userId: string;
            userName: string;
            actionCount: number;
        }[];
        byAction: {
            action: string;
            count: number;
        }[];
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
