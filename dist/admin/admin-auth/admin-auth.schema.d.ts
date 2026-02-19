import { z } from '@hono/zod-openapi';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    email: string;
}, {
    password: string;
    email: string;
}>;
export declare const refreshSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
}, {
    refreshToken: string;
}>;
export declare const AdminLoginData: z.ZodObject<{
    admin: z.ZodObject<{
        id: z.ZodString;
        email: z.ZodString;
        name: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        email: string;
        name: string;
        id: string;
    }, {
        email: string;
        name: string;
        id: string;
    }>;
    accessToken: z.ZodString;
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    admin: {
        email: string;
        name: string;
        id: string;
    };
    refreshToken: string;
    accessToken: string;
}, {
    admin: {
        email: string;
        name: string;
        id: string;
    };
    refreshToken: string;
    accessToken: string;
}>;
export declare const AdminTokensData: z.ZodObject<{
    accessToken: z.ZodString;
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
    accessToken: string;
}, {
    refreshToken: string;
    accessToken: string;
}>;
export declare const AdminProfileData: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    name: z.ZodString;
    status: z.ZodString;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    email: string;
    name: string;
    createdAt: string;
    id: string;
}, {
    status: string;
    email: string;
    name: string;
    createdAt: string;
    id: string;
}>;
