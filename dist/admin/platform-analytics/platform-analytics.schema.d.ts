import { z } from '@hono/zod-openapi';
export declare const revenueQuerySchema: z.ZodObject<{
    period: z.ZodOptional<z.ZodDefault<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    period?: string | undefined;
}, {
    period?: string | undefined;
}>;
export declare const PlatformOverviewData: z.ZodObject<{
    totalWorkspaces: z.ZodNumber;
    totalUsers: z.ZodNumber;
    totalTemplates: z.ZodNumber;
    activeSubscriptions: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    totalTemplates: number;
    totalWorkspaces: number;
    totalUsers: number;
    activeSubscriptions: number;
}, {
    totalTemplates: number;
    totalWorkspaces: number;
    totalUsers: number;
    activeSubscriptions: number;
}>;
export declare const PlatformRevenueData: z.ZodObject<{
    totalRevenue: z.ZodNumber;
    period: z.ZodString;
    byDay: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        amount: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        date: string;
        amount: number;
    }, {
        date: string;
        amount: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    byDay: {
        date: string;
        amount: number;
    }[];
    period: string;
    totalRevenue: number;
}, {
    byDay: {
        date: string;
        amount: number;
    }[];
    period: string;
    totalRevenue: number;
}>;
export declare const PlatformUsageData: z.ZodObject<{
    totalExports: z.ZodNumber;
    totalAssets: z.ZodNumber;
    storageUsed: z.ZodNumber;
    byPlan: z.ZodRecord<z.ZodString, z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    totalExports: number;
    totalAssets: number;
    storageUsed: number;
    byPlan: Record<string, number>;
}, {
    totalExports: number;
    totalAssets: number;
    storageUsed: number;
    byPlan: Record<string, number>;
}>;
