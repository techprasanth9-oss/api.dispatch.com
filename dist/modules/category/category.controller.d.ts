import type { Context } from 'hono';
import type { AppEnv } from '../../types/context.js';
export declare function handleList(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        _id: string;
        __v: number;
    }[];
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleCreate(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        _id: string;
        __v: number;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 201, "json">>;
export declare function handleUpdate(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        _id: string;
        __v: number;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleDelete(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleReorder(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        _id: string;
        __v: number;
    }[];
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
