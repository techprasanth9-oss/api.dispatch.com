import type { Context } from 'hono';
import type { AppEnv } from '../../types/context.js';
export declare function handleSendOtp(c: Context): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleVerifyOtp(c: Context): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        isNewUser: true;
        registrationToken: string;
    } | {
        isNewUser: false;
        accessToken: string;
        refreshToken: string;
        user: {
            _id: string;
            name: string;
            email: string;
            phone: string | null;
            avatar: string | null;
            isVerified: boolean;
            status: "active" | "suspended";
            lastLoginAt: string | null;
            createdAt: string;
            updatedAt: string;
        };
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleRegister(c: Context): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
        user: {
            _id: string;
            name: string;
            email: string;
            phone: string | null;
            avatar: string | null;
            isVerified: boolean;
            status: "active" | "suspended";
            lastLoginAt: string | null;
            createdAt: string;
            updatedAt: string;
        };
        workspace: {
            _id: string;
            name: string;
            slug: string;
        };
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 201, "json">>;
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
export declare function handleLogout(c: Context): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetMe(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        _id: string;
        name: string;
        email: string;
        phone: string | null;
        avatar: string | null;
        isVerified: boolean;
        status: "active" | "suspended";
        lastLoginAt: string | null;
        createdAt: string;
        updatedAt: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleUpdateMe(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        _id: string;
        name: string;
        email: string;
        phone: string | null;
        avatar: string | null;
        isVerified: boolean;
        status: "active" | "suspended";
        lastLoginAt: string | null;
        createdAt: string;
        updatedAt: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
