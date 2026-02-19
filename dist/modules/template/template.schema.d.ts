import { z } from '@hono/zod-openapi';
export declare const createTemplateSchema: z.ZodObject<{
    name: z.ZodString;
    categoryId: z.ZodOptional<z.ZodString>;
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
    categoryId?: string | undefined;
    subjectLine?: string | undefined;
}, {
    name: string;
    editorData: {
        blocks: any[];
    };
    description?: string | undefined;
    status?: "draft" | "published" | undefined;
    categoryId?: string | undefined;
    subjectLine?: string | undefined;
}>;
export declare const updateTemplateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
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
    categoryId?: string | null | undefined;
    subjectLine?: string | undefined;
    editorData?: {
        blocks: any[];
    } | undefined;
}, {
    description?: string | undefined;
    status?: "draft" | "published" | undefined;
    name?: string | undefined;
    categoryId?: string | null | undefined;
    subjectLine?: string | undefined;
    editorData?: {
        blocks: any[];
    } | undefined;
}>;
export declare const exportTemplateSchema: z.ZodObject<{
    format: z.ZodEnum<["ejs", "mjml", "html"]>;
    variables: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    format: "ejs" | "mjml" | "html";
    variables?: Record<string, string> | undefined;
}, {
    format: "ejs" | "mjml" | "html";
    variables?: Record<string, string> | undefined;
}>;
export declare const previewTemplateSchema: z.ZodObject<{
    variables: z.ZodRecord<z.ZodString, z.ZodString>;
}, "strip", z.ZodTypeAny, {
    variables: Record<string, string>;
}, {
    variables: Record<string, string>;
}>;
export declare const listTemplatesSchema: z.ZodObject<{
    category: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["draft", "published"]>>;
    search: z.ZodOptional<z.ZodString>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    status?: "draft" | "published" | undefined;
    search?: string | undefined;
    category?: string | undefined;
}, {
    status?: "draft" | "published" | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    page?: number | undefined;
    category?: string | undefined;
}>;
export declare const galleryQuerySchema: z.ZodObject<{
    category: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    category?: string | undefined;
}, {
    category?: string | undefined;
}>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type ExportTemplateInput = z.infer<typeof exportTemplateSchema>;
export type PreviewTemplateInput = z.infer<typeof previewTemplateSchema>;
export type ListTemplatesInput = z.infer<typeof listTemplatesSchema>;
export declare const TemplateItemData: z.ZodObject<{
    _id: z.ZodString;
    workspaceId: z.ZodOptional<z.ZodString>;
    createdBy: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    slug: z.ZodString;
    categoryId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    description: z.ZodOptional<z.ZodString>;
    subjectLine: z.ZodOptional<z.ZodString>;
    editorData: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    compiledHtml: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodEnum<["draft", "published"]>;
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
    workspaceId?: string | undefined;
    categoryId?: string | null | undefined;
    subjectLine?: string | undefined;
    createdBy?: string | undefined;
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
    workspaceId?: string | undefined;
    categoryId?: string | null | undefined;
    subjectLine?: string | undefined;
    createdBy?: string | undefined;
    compiledHtml?: string | null | undefined;
}>;
export declare const TemplateExportData: z.ZodObject<{
    format: z.ZodString;
    content: z.ZodString;
}, "strip", z.ZodTypeAny, {
    format: string;
    content: string;
}, {
    format: string;
    content: string;
}>;
export declare const TemplatePreviewData: z.ZodObject<{
    html: z.ZodString;
}, "strip", z.ZodTypeAny, {
    html: string;
}, {
    html: string;
}>;
export declare const TemplateDeleteData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
