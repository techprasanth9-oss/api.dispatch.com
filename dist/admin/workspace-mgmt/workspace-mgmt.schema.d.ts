import { z } from '@hono/zod-openapi';
export declare const listWorkspacesQuerySchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodString>;
    plan: z.ZodOptional<z.ZodString>;
    search: z.ZodOptional<z.ZodString>;
    page: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    limit: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    status?: string | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    plan?: string | undefined;
    page?: number | undefined;
}, {
    status?: string | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    plan?: string | undefined;
    page?: number | undefined;
}>;
export declare const AdminWorkspaceItemData: z.ZodObject<{
    _id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    plan: z.ZodString;
    status: z.ZodString;
    memberCount: z.ZodOptional<z.ZodNumber>;
    templateCount: z.ZodOptional<z.ZodNumber>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    plan: string;
    templateCount?: number | undefined;
    memberCount?: number | undefined;
}, {
    status: string;
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    plan: string;
    templateCount?: number | undefined;
    memberCount?: number | undefined;
}>;
export declare const AdminWorkspaceDetailData: z.ZodObject<{
    _id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    plan: z.ZodString;
    status: z.ZodString;
    logo: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    brandColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    owner: z.ZodOptional<z.ZodObject<{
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
    }>>;
    memberCount: z.ZodOptional<z.ZodNumber>;
    templateCount: z.ZodOptional<z.ZodNumber>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    plan: string;
    owner?: {
        email: string;
        name: string;
        _id: string;
    } | undefined;
    logo?: string | null | undefined;
    brandColor?: string | null | undefined;
    templateCount?: number | undefined;
    memberCount?: number | undefined;
}, {
    status: string;
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    plan: string;
    owner?: {
        email: string;
        name: string;
        _id: string;
    } | undefined;
    logo?: string | null | undefined;
    brandColor?: string | null | undefined;
    templateCount?: number | undefined;
    memberCount?: number | undefined;
}>;
export declare const AdminWorkspaceActionData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
