import { z } from '@hono/zod-openapi';
export declare const listLogsQuerySchema: z.ZodObject<{
    action: z.ZodOptional<z.ZodString>;
    page: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    limit: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    limit?: number | undefined;
    action?: string | undefined;
    page?: number | undefined;
}, {
    limit?: number | undefined;
    action?: string | undefined;
    page?: number | undefined;
}>;
export declare const LogItemData: z.ZodObject<{
    _id: z.ZodString;
    workspaceId: z.ZodString;
    userId: z.ZodString;
    action: z.ZodString;
    resource: z.ZodString;
    resourceId: z.ZodOptional<z.ZodString>;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    resource: string;
    _id: string;
    createdAt: string;
    userId: string;
    workspaceId: string;
    action: string;
    details?: Record<string, unknown> | undefined;
    resourceId?: string | undefined;
}, {
    resource: string;
    _id: string;
    createdAt: string;
    userId: string;
    workspaceId: string;
    action: string;
    details?: Record<string, unknown> | undefined;
    resourceId?: string | undefined;
}>;
