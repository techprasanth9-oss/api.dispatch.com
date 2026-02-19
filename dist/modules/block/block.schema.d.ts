import { z } from '@hono/zod-openapi';
export declare const createBlockSchema: z.ZodObject<{
    name: z.ZodString;
    category: z.ZodEnum<["header", "footer", "hero", "cta", "content", "social", "divider"]>;
    editorData: z.ZodObject<{
        blocks: z.ZodArray<z.ZodAny, "many">;
    }, "strip", z.ZodTypeAny, {
        blocks: any[];
    }, {
        blocks: any[];
    }>;
    sortOrder: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name: string;
    editorData: {
        blocks: any[];
    };
    category: "content" | "header" | "footer" | "hero" | "cta" | "social" | "divider";
    sortOrder?: number | undefined;
}, {
    name: string;
    editorData: {
        blocks: any[];
    };
    category: "content" | "header" | "footer" | "hero" | "cta" | "social" | "divider";
    sortOrder?: number | undefined;
}>;
export declare const updateBlockSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodEnum<["header", "footer", "hero", "cta", "content", "social", "divider"]>>;
    editorData: z.ZodOptional<z.ZodObject<{
        blocks: z.ZodArray<z.ZodAny, "many">;
    }, "strip", z.ZodTypeAny, {
        blocks: any[];
    }, {
        blocks: any[];
    }>>;
    sortOrder: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["active", "archived"]>>;
}, "strip", z.ZodTypeAny, {
    status?: "active" | "archived" | undefined;
    name?: string | undefined;
    sortOrder?: number | undefined;
    editorData?: {
        blocks: any[];
    } | undefined;
    category?: "content" | "header" | "footer" | "hero" | "cta" | "social" | "divider" | undefined;
}, {
    status?: "active" | "archived" | undefined;
    name?: string | undefined;
    sortOrder?: number | undefined;
    editorData?: {
        blocks: any[];
    } | undefined;
    category?: "content" | "header" | "footer" | "hero" | "cta" | "social" | "divider" | undefined;
}>;
export type CreateBlockInput = z.infer<typeof createBlockSchema>;
export type UpdateBlockInput = z.infer<typeof updateBlockSchema>;
export declare const blockCategoryQuerySchema: z.ZodObject<{
    category: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    category?: string | undefined;
}, {
    category?: string | undefined;
}>;
export declare const BlockItemData: z.ZodObject<{
    _id: z.ZodString;
    scope: z.ZodEnum<["global", "workspace"]>;
    workspaceId: z.ZodNullable<z.ZodString>;
    createdBy: z.ZodNullable<z.ZodString>;
    name: z.ZodString;
    slug: z.ZodString;
    category: z.ZodString;
    editorData: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    compiledHtml: z.ZodNullable<z.ZodString>;
    sortOrder: z.ZodNumber;
    status: z.ZodEnum<["active", "archived"]>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "active" | "archived";
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    workspaceId: string | null;
    sortOrder: number;
    editorData: Record<string, unknown>;
    category: string;
    createdBy: string | null;
    compiledHtml: string | null;
    scope: "workspace" | "global";
}, {
    status: "active" | "archived";
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    workspaceId: string | null;
    sortOrder: number;
    editorData: Record<string, unknown>;
    category: string;
    createdBy: string | null;
    compiledHtml: string | null;
    scope: "workspace" | "global";
}>;
export declare const BlockDeleteData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
