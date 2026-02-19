import { z } from '@hono/zod-openapi';
export declare const listAssetsQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    limit: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    limit?: number | undefined;
    page?: number | undefined;
}, {
    limit?: number | undefined;
    page?: number | undefined;
}>;
export declare const AssetItemData: z.ZodObject<{
    _id: z.ZodString;
    workspaceId: z.ZodString;
    uploadedBy: z.ZodString;
    fileName: z.ZodString;
    mimeType: z.ZodString;
    size: z.ZodNumber;
    url: z.ZodString;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    url: string;
    _id: string;
    createdAt: string;
    workspaceId: string;
    uploadedBy: string;
    mimeType: string;
    fileName: string;
    size: number;
}, {
    url: string;
    _id: string;
    createdAt: string;
    workspaceId: string;
    uploadedBy: string;
    mimeType: string;
    fileName: string;
    size: number;
}>;
export declare const AssetDeleteData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
