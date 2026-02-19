import { z } from '@hono/zod-openapi';
export declare const sendOtpSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
export declare const verifyOtpSchema: z.ZodObject<{
    email: z.ZodString;
    code: z.ZodString;
}, "strip", z.ZodTypeAny, {
    code: string;
    email: string;
}, {
    code: string;
    email: string;
}>;
export declare const registerSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    workspaceName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    name: string;
    workspaceName: string;
}, {
    email: string;
    name: string;
    workspaceName: string;
}>;
export declare const refreshSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
}, {
    refreshToken: string;
}>;
export declare const updateMeSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    avatar: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    phone?: string | undefined;
    avatar?: string | undefined;
}, {
    name?: string | undefined;
    phone?: string | undefined;
    avatar?: string | undefined;
}>;
export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type UpdateMeInput = z.infer<typeof updateMeSchema>;
export declare const AuthSendOtpData: z.ZodObject<{
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
}, {
    message: string;
}>;
export declare const AuthTokensData: z.ZodObject<{
    accessToken: z.ZodString;
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
    accessToken: string;
}, {
    refreshToken: string;
    accessToken: string;
}>;
export declare const AuthVerifyOtpData: z.ZodObject<{
    isNewUser: z.ZodBoolean;
    registrationToken: z.ZodOptional<z.ZodString>;
    accessToken: z.ZodOptional<z.ZodString>;
    refreshToken: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    isNewUser: boolean;
    refreshToken?: string | undefined;
    accessToken?: string | undefined;
    registrationToken?: string | undefined;
}, {
    isNewUser: boolean;
    refreshToken?: string | undefined;
    accessToken?: string | undefined;
    registrationToken?: string | undefined;
}>;
export declare const AuthRegisterData: z.ZodObject<{
    user: z.ZodObject<{
        _id: z.ZodString;
        name: z.ZodString;
        email: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        email: string;
        name: string;
        _id: string;
    }, {
        email: string;
        name: string;
        _id: string;
    }>;
    workspace: z.ZodObject<{
        _id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        _id: string;
        slug: string;
    }, {
        name: string;
        _id: string;
        slug: string;
    }>;
    accessToken: z.ZodString;
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
    accessToken: string;
    user: {
        email: string;
        name: string;
        _id: string;
    };
    workspace: {
        name: string;
        _id: string;
        slug: string;
    };
}, {
    refreshToken: string;
    accessToken: string;
    user: {
        email: string;
        name: string;
        _id: string;
    };
    workspace: {
        name: string;
        _id: string;
        slug: string;
    };
}>;
export declare const AuthProfileData: z.ZodObject<{
    _id: z.ZodString;
    name: z.ZodString;
    email: z.ZodString;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    avatar: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodString;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    email: string;
    name: string;
    _id: string;
    createdAt: string;
    phone?: string | null | undefined;
    avatar?: string | null | undefined;
}, {
    status: string;
    email: string;
    name: string;
    _id: string;
    createdAt: string;
    phone?: string | null | undefined;
    avatar?: string | null | undefined;
}>;
export declare const AuthLogoutData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
