import type { Context } from 'hono';
import type { AppEnv } from '../../types/context.js';
export declare function handleListPlans(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        readonly free: {
            readonly name: "Free";
            readonly price: {
                readonly monthly: 0;
                readonly yearly: 0;
                readonly currency: "INR";
            };
            readonly limits: {
                readonly maxTemplates: 10;
                readonly maxMembers: 2;
                readonly maxExportsMo: 50;
            };
        };
        readonly pro: {
            readonly name: "Pro";
            readonly price: {
                readonly monthly: 99900;
                readonly yearly: 999900;
                readonly currency: "INR";
            };
            readonly limits: {
                readonly maxTemplates: 100;
                readonly maxMembers: 5;
                readonly maxExportsMo: 500;
            };
        };
        readonly business: {
            readonly name: "Business";
            readonly price: {
                readonly monthly: 299900;
                readonly yearly: 2999900;
                readonly currency: "INR";
            };
            readonly limits: {
                readonly maxTemplates: -1;
                readonly maxMembers: 15;
                readonly maxExportsMo: -1;
            };
        };
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleGetSubscription(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        [x: string]: import("hono/utils/types").JSONValue;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleCreateCheckout(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        orderId: string;
        amount: string | number;
        currency: string;
        key: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleVerifyPayment(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleCancelSubscription(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
export declare function handleListPayments(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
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
export declare function handleWebhook(c: Context<AppEnv>): Promise<Response & import("hono").TypedResponse<{
    success: true;
    message: string;
    data: {
        message: string;
    };
    meta?: {
        [x: string]: import("hono/utils/types").JSONValue;
    } | undefined;
}, 200, "json">>;
