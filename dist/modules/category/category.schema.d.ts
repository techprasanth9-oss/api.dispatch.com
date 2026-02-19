import { z } from '@hono/zod-openapi';
export declare const createCategorySchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export declare const updateCategorySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    sortOrder?: number | undefined;
}, {
    name?: string | undefined;
    sortOrder?: number | undefined;
}>;
export declare const reorderCategoriesSchema: z.ZodObject<{
    orderedIds: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    orderedIds: string[];
}, {
    orderedIds: string[];
}>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ReorderCategoriesInput = z.infer<typeof reorderCategoriesSchema>;
export declare const CategoryItemData: z.ZodObject<{
    _id: z.ZodString;
    workspaceId: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    sortOrder: z.ZodNumber;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    workspaceId: string;
    sortOrder: number;
}, {
    name: string;
    _id: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    workspaceId: string;
    sortOrder: number;
}>;
export declare const CategoryDeleteData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
