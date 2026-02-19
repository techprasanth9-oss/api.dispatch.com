import type { Context } from 'hono';
import type { AdminEnv } from '../../types/context.js';
export declare function handleGetOverview(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | {
        workspaces: {
            total: number;
            active: number;
            suspended: number;
            deleted: number;
        };
        users: {
            total: number;
            active: number;
        };
        templates: {
            total: number;
        };
        exportsThisMonth: number;
        subscriptions: {
            [x: string]: number;
        };
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetRevenue(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | {
        mrr: number;
        totalRevenue: number;
        recentPayments: {
            _id: string;
            __v: number;
        }[];
        failedPayments: {
            _id: string;
            __v: number;
        }[];
        byPlan: {
            [x: string]: number;
        };
        trend: {
            date: string;
            amount: number;
        }[];
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetUsage(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | {
        topWorkspaces: any[];
        approachingLimits: any[];
        inactive30Days: {
            name: string;
            plan: "free" | "pro" | "business";
            lastActivity: string | null;
        }[];
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
