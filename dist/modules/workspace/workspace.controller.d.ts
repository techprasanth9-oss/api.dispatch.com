import type { Context } from 'hono';
import type { AppEnv } from '../../types/context.js';
export declare function handleCreateWorkspace(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleListMyWorkspaces(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        workspace: {
            _id: string;
            name: string;
            slug: string;
            logo: string | null;
            ownerId: string;
            brandColor: string | null;
            brandFont: string | null;
            plan: "free" | "pro" | "business";
            maxTemplates: number;
            maxMembers: number;
            maxExportsMo: number;
            exportsUsed: number;
            exportsResetAt: string | null;
            status: "active" | "suspended";
            deletedAt: string | null;
            createdAt: string;
            updatedAt: string;
        };
        role: import("../../constants/roles.js").Role;
    }[];
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetWorkspace(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleUpdateWorkspace(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleDeleteWorkspace(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleListMembers(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleInviteMember(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleAcceptInvite(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleRemoveMember(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleChangeRole(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleTransferOwnership(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
