import { z } from '@hono/zod-openapi';
export declare const createWorkspaceSchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export declare const updateWorkspaceSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    logo: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    brandColor: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    brandFont: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    logo?: string | null | undefined;
    brandColor?: string | null | undefined;
    brandFont?: string | null | undefined;
}, {
    name?: string | undefined;
    logo?: string | null | undefined;
    brandColor?: string | null | undefined;
    brandFont?: string | null | undefined;
}>;
export declare const inviteMemberSchema: z.ZodObject<{
    email: z.ZodString;
    role: z.ZodEnum<["admin", "manager"]>;
}, "strip", z.ZodTypeAny, {
    email: string;
    role: "admin" | "manager";
}, {
    email: string;
    role: "admin" | "manager";
}>;
export declare const changeRoleSchema: z.ZodObject<{
    role: z.ZodEnum<["admin", "manager"]>;
}, "strip", z.ZodTypeAny, {
    role: "admin" | "manager";
}, {
    role: "admin" | "manager";
}>;
export declare const transferOwnershipSchema: z.ZodObject<{
    newOwnerId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    newOwnerId: string;
}, {
    newOwnerId: string;
}>;
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;
export type TransferOwnershipInput = z.infer<typeof transferOwnershipSchema>;
export declare const WorkspaceItemData: z.ZodObject<{
    _id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    logo: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    brandColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    brandFont: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    plan: z.ZodString;
    status: z.ZodString;
    maxMembers: z.ZodOptional<z.ZodNumber>;
    maxTemplates: z.ZodOptional<z.ZodNumber>;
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
    logo?: string | null | undefined;
    brandColor?: string | null | undefined;
    brandFont?: string | null | undefined;
    maxTemplates?: number | undefined;
    maxMembers?: number | undefined;
}, {
    status: string;
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    plan: string;
    logo?: string | null | undefined;
    brandColor?: string | null | undefined;
    brandFont?: string | null | undefined;
    maxTemplates?: number | undefined;
    maxMembers?: number | undefined;
}>;
export declare const WorkspaceMemberData: z.ZodObject<{
    _id: z.ZodString;
    userId: z.ZodString;
    workspaceId: z.ZodString;
    role: z.ZodEnum<["owner", "admin", "manager"]>;
    status: z.ZodString;
    user: z.ZodOptional<z.ZodObject<{
        _id: z.ZodString;
        name: z.ZodString;
        email: z.ZodString;
        avatar: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        email: string;
        name: string;
        _id: string;
        avatar?: string | null | undefined;
    }, {
        email: string;
        name: string;
        _id: string;
        avatar?: string | null | undefined;
    }>>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    _id: string;
    createdAt: string;
    userId: string;
    workspaceId: string;
    role: "owner" | "admin" | "manager";
    user?: {
        email: string;
        name: string;
        _id: string;
        avatar?: string | null | undefined;
    } | undefined;
}, {
    status: string;
    _id: string;
    createdAt: string;
    userId: string;
    workspaceId: string;
    role: "owner" | "admin" | "manager";
    user?: {
        email: string;
        name: string;
        _id: string;
        avatar?: string | null | undefined;
    } | undefined;
}>;
export declare const WorkspaceDeleteData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
export declare const WorkspaceTransferData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
