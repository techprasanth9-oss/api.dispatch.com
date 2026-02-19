import type { Context } from 'hono';
import type { AdminEnv } from '../../types/context.js';
export declare function handleLogin(c: Context): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
        admin: {
            id: string;
            name: string;
            email: string;
        };
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleRefresh(c: Context): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetMe(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        id: string;
        name: string;
        email: string;
        status: string;
        createdAt: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
