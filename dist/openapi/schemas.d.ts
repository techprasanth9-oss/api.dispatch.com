import { z } from '@hono/zod-openapi';
export declare const ErrorResponseSchema: z.ZodObject<{
    success: z.ZodLiteral<false>;
    error: z.ZodObject<{
        code: z.ZodString;
        message: z.ZodString;
        details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        code: string;
        message: string;
        details?: Record<string, unknown> | undefined;
    }, {
        code: string;
        message: string;
        details?: Record<string, unknown> | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown> | undefined;
    };
    success: false;
}, {
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown> | undefined;
    };
    success: false;
}>;
/**
 * Wraps a data schema in the standard success envelope:
 * `{ success: true, message: string, data: T }`
 */
export declare function successSchema<T extends z.ZodTypeAny>(dataSchema: T, name: string): z.ZodObject<{
    success: z.ZodLiteral<true>;
    message: z.ZodString;
    data: T;
}, "strip", z.ZodTypeAny, z.objectUtil.addQuestionMarks<z.baseObjectOutputType<{
    success: z.ZodLiteral<true>;
    message: z.ZodString;
    data: T;
}>, any> extends infer T_1 ? { [k in keyof T_1]: T_1[k]; } : never, z.baseObjectInputType<{
    success: z.ZodLiteral<true>;
    message: z.ZodString;
    data: T;
}> extends infer T_2 ? { [k_1 in keyof T_2]: T_2[k_1]; } : never>;
export declare const PaginationMetaSchema: z.ZodObject<{
    total: z.ZodNumber;
    page: z.ZodNumber;
    limit: z.ZodNumber;
    pages: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    limit: number;
    total: number;
    page: number;
    pages: number;
}, {
    limit: number;
    total: number;
    page: number;
    pages: number;
}>;
/**
 * Wraps an item schema in a paginated success envelope:
 * `{ success: true, message: string, data: T[], meta: PaginationMeta }`
 */
export declare function paginatedSchema<T extends z.ZodTypeAny>(itemSchema: T, name: string): z.ZodObject<{
    success: z.ZodLiteral<true>;
    message: z.ZodString;
    data: z.ZodArray<T, "many">;
    meta: z.ZodObject<{
        total: z.ZodNumber;
        page: z.ZodNumber;
        limit: z.ZodNumber;
        pages: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        limit: number;
        total: number;
        page: number;
        pages: number;
    }, {
        limit: number;
        total: number;
        page: number;
        pages: number;
    }>;
}, "strip", z.ZodTypeAny, {
    message: string;
    success: true;
    data: T["_output"][];
    meta: {
        limit: number;
        total: number;
        page: number;
        pages: number;
    };
}, {
    message: string;
    success: true;
    data: T["_input"][];
    meta: {
        limit: number;
        total: number;
        page: number;
        pages: number;
    };
}>;
export declare const MessageResponseSchema: z.ZodObject<{
    success: z.ZodLiteral<true>;
    message: z.ZodString;
    data: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
}, "strip", z.ZodTypeAny, {
    message: string;
    success: true;
    data: {};
}, {
    message: string;
    success: true;
    data: {};
}>;
