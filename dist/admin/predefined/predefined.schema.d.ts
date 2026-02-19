import { z } from '@hono/zod-openapi';
export declare const createPredefinedTemplateSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    subjectLine: z.ZodOptional<z.ZodString>;
    editorData: z.ZodObject<{
        blocks: z.ZodArray<z.ZodAny, "many">;
    }, "strip", z.ZodTypeAny, {
        blocks: any[];
    }, {
        blocks: any[];
    }>;
    status: z.ZodOptional<z.ZodEnum<["draft", "published"]>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    editorData: {
        blocks: any[];
    };
    description?: string | undefined;
    status?: "draft" | "published" | undefined;
    subjectLine?: string | undefined;
}, {
    name: string;
    editorData: {
        blocks: any[];
    };
    description?: string | undefined;
    status?: "draft" | "published" | undefined;
    subjectLine?: string | undefined;
}>;
export declare const updatePredefinedTemplateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    subjectLine: z.ZodOptional<z.ZodString>;
    editorData: z.ZodOptional<z.ZodObject<{
        blocks: z.ZodArray<z.ZodAny, "many">;
    }, "strip", z.ZodTypeAny, {
        blocks: any[];
    }, {
        blocks: any[];
    }>>;
    status: z.ZodOptional<z.ZodEnum<["draft", "published"]>>;
}, "strip", z.ZodTypeAny, {
    description?: string | undefined;
    status?: "draft" | "published" | undefined;
    name?: string | undefined;
    subjectLine?: string | undefined;
    editorData?: {
        blocks: any[];
    } | undefined;
}, {
    description?: string | undefined;
    status?: "draft" | "published" | undefined;
    name?: string | undefined;
    subjectLine?: string | undefined;
    editorData?: {
        blocks: any[];
    } | undefined;
}>;
export declare const createPredefinedBlockSchema: z.ZodObject<{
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
export declare const updatePredefinedBlockSchema: z.ZodObject<{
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
export declare const PredefinedTemplateData: z.ZodObject<{
    _id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    subjectLine: z.ZodOptional<z.ZodString>;
    editorData: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    compiledHtml: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodEnum<["draft", "published"]>;
    createdBy: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "published";
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    editorData: Record<string, unknown>;
    description?: string | undefined;
    subjectLine?: string | undefined;
    createdBy?: string | null | undefined;
    compiledHtml?: string | null | undefined;
}, {
    status: "draft" | "published";
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    editorData: Record<string, unknown>;
    description?: string | undefined;
    subjectLine?: string | undefined;
    createdBy?: string | null | undefined;
    compiledHtml?: string | null | undefined;
}>;
export declare const PredefinedBlockData: z.ZodObject<{
    _id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    category: z.ZodString;
    editorData: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    compiledHtml: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sortOrder: z.ZodNumber;
    status: z.ZodEnum<["active", "archived"]>;
    createdBy: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "active" | "archived";
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    sortOrder: number;
    editorData: Record<string, unknown>;
    category: string;
    createdBy?: string | null | undefined;
    compiledHtml?: string | null | undefined;
}, {
    status: "active" | "archived";
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    sortOrder: number;
    editorData: Record<string, unknown>;
    category: string;
    createdBy?: string | null | undefined;
    compiledHtml?: string | null | undefined;
}>;
export declare const PredefinedDeleteData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
