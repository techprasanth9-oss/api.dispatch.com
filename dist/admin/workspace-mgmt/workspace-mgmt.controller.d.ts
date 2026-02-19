import type { Context } from 'hono';
import type { AdminEnv } from '../../types/context.js';
export declare function handleListAll(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        [x: string]: import("hono/utils/types").JSONValue;
    }[];
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetDetails(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        [x: string]: import("hono/utils/types").JSONValue;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleSuspend(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleUnsuspend(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleForceDelete(c: Context<AdminEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
