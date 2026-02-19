import { z } from '@hono/zod-openapi';
export declare const AnalyticsDashboardData: z.ZodObject<{
    totalTemplates: z.ZodNumber;
    totalExports: z.ZodNumber;
    totalMembers: z.ZodNumber;
    recentActivity: z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>, "many">;
}, "strip", z.ZodTypeAny, {
    totalTemplates: number;
    totalExports: number;
    totalMembers: number;
    recentActivity: Record<string, unknown>[];
}, {
    totalTemplates: number;
    totalExports: number;
    totalMembers: number;
    recentActivity: Record<string, unknown>[];
}>;
export declare const AnalyticsExportStatsData: z.ZodObject<{
    totalExports: z.ZodNumber;
    byFormat: z.ZodRecord<z.ZodString, z.ZodNumber>;
    byDay: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        count: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        date: string;
        count: number;
    }, {
        date: string;
        count: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    totalExports: number;
    byFormat: Record<string, number>;
    byDay: {
        date: string;
        count: number;
    }[];
}, {
    totalExports: number;
    byFormat: Record<string, number>;
    byDay: {
        date: string;
        count: number;
    }[];
}>;
export declare const AnalyticsActivityStatsData: z.ZodObject<{
    byAction: z.ZodRecord<z.ZodString, z.ZodNumber>;
    byDay: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        count: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        date: string;
        count: number;
    }, {
        date: string;
        count: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    byDay: {
        date: string;
        count: number;
    }[];
    byAction: Record<string, number>;
}, {
    byDay: {
        date: string;
        count: number;
    }[];
    byAction: Record<string, number>;
}>;
