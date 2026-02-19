import mongoose from 'mongoose';
export declare function getOverview(): Promise<Record<string, unknown> | {
    workspaces: {
        total: number;
        active: number;
        suspended: number;
        deleted: number;
    };
    users: {
        total: number;
        active: number;
    };
    templates: {
        total: number;
    };
    exportsThisMonth: number;
    subscriptions: Record<string, number>;
}>;
export declare function getRevenue(period?: string): Promise<Record<string, unknown> | {
    mrr: number;
    totalRevenue: number;
    recentPayments: (mongoose.FlattenMaps<import("../../modules/billing/billing.model.js").IPaymentEventDocument> & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    failedPayments: (mongoose.FlattenMaps<import("../../modules/billing/billing.model.js").IPaymentEventDocument> & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    byPlan: Record<string, number>;
    trend: {
        date: string;
        amount: number;
    }[];
}>;
export declare function getUsage(): Promise<Record<string, unknown> | {
    topWorkspaces: any[];
    approachingLimits: any[];
    inactive30Days: {
        name: string;
        plan: "free" | "pro" | "business";
        lastActivity: Date | null;
    }[];
}>;
