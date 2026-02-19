import { z } from '@hono/zod-openapi';
export declare const createCheckoutSchema: z.ZodObject<{
    plan: z.ZodEnum<["pro", "business"]>;
    interval: z.ZodEnum<["monthly", "yearly"]>;
}, "strip", z.ZodTypeAny, {
    plan: "pro" | "business";
    interval: "monthly" | "yearly";
}, {
    plan: "pro" | "business";
    interval: "monthly" | "yearly";
}>;
export declare const verifyPaymentSchema: z.ZodObject<{
    razorpayPaymentId: z.ZodString;
    razorpayOrderId: z.ZodString;
    razorpaySignature: z.ZodString;
    plan: z.ZodEnum<["pro", "business"]>;
    interval: z.ZodEnum<["monthly", "yearly"]>;
}, "strip", z.ZodTypeAny, {
    plan: "pro" | "business";
    interval: "monthly" | "yearly";
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
}, {
    plan: "pro" | "business";
    interval: "monthly" | "yearly";
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
}>;
export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
export declare const listPaymentsQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    limit: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    limit?: number | undefined;
    page?: number | undefined;
}, {
    limit?: number | undefined;
    page?: number | undefined;
}>;
export declare const BillingPlanData: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodString;
    price: z.ZodObject<{
        monthly: z.ZodNumber;
        yearly: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        monthly: number;
        yearly: number;
        currency: string;
    }, {
        monthly: number;
        yearly: number;
        currency: string;
    }>;
    limits: z.ZodObject<{
        maxTemplates: z.ZodNumber;
        maxMembers: z.ZodNumber;
        maxExportsMo: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        maxTemplates: number;
        maxMembers: number;
        maxExportsMo: number;
    }, {
        maxTemplates: number;
        maxMembers: number;
        maxExportsMo: number;
    }>;
}, "strip", z.ZodTypeAny, {
    name: string;
    slug: string;
    limits: {
        maxTemplates: number;
        maxMembers: number;
        maxExportsMo: number;
    };
    price: {
        monthly: number;
        yearly: number;
        currency: string;
    };
}, {
    name: string;
    slug: string;
    limits: {
        maxTemplates: number;
        maxMembers: number;
        maxExportsMo: number;
    };
    price: {
        monthly: number;
        yearly: number;
        currency: string;
    };
}>;
export declare const BillingSubscriptionData: z.ZodObject<{
    plan: z.ZodString;
    status: z.ZodString;
    interval: z.ZodOptional<z.ZodString>;
    currentPeriodEnd: z.ZodOptional<z.ZodString>;
    razorpaySubscriptionId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    status: string;
    plan: string;
    interval?: string | undefined;
    currentPeriodEnd?: string | undefined;
    razorpaySubscriptionId?: string | null | undefined;
}, {
    status: string;
    plan: string;
    interval?: string | undefined;
    currentPeriodEnd?: string | undefined;
    razorpaySubscriptionId?: string | null | undefined;
}>;
export declare const BillingCheckoutData: z.ZodObject<{
    orderId: z.ZodString;
    amount: z.ZodNumber;
    currency: z.ZodString;
    plan: z.ZodString;
    interval: z.ZodString;
}, "strip", z.ZodTypeAny, {
    plan: string;
    interval: string;
    amount: number;
    currency: string;
    orderId: string;
}, {
    plan: string;
    interval: string;
    amount: number;
    currency: string;
    orderId: string;
}>;
export declare const BillingVerifyData: z.ZodObject<{
    subscription: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    subscription: Record<string, unknown>;
}, {
    subscription: Record<string, unknown>;
}>;
export declare const BillingCancelData: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
export declare const BillingPaymentItem: z.ZodObject<{
    _id: z.ZodString;
    amount: z.ZodNumber;
    currency: z.ZodString;
    status: z.ZodString;
    plan: z.ZodString;
    interval: z.ZodString;
    razorpayPaymentId: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    _id: string;
    createdAt: string;
    plan: string;
    interval: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | undefined;
}, {
    status: string;
    _id: string;
    createdAt: string;
    plan: string;
    interval: string;
    amount: number;
    currency: string;
    razorpayPaymentId?: string | undefined;
}>;
export declare const BillingWebhookData: z.ZodObject<{
    received: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    received: boolean;
}, {
    received: boolean;
}>;
