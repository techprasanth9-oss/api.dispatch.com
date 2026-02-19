import { PLANS } from '../../constants/plans.js';
export declare function listPlans(): typeof PLANS;
export declare function getSubscription(workspaceId: string): Promise<Record<string, unknown>>;
export declare function createCheckout(workspaceId: string, plan: 'pro' | 'business', interval: 'monthly' | 'yearly'): Promise<{
    orderId: string;
    amount: string | number;
    currency: string;
    key: string;
}>;
export declare function verifyPayment(workspaceId: string, userId: string, data: {
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
    plan: 'pro' | 'business';
    interval: 'monthly' | 'yearly';
}): Promise<{
    message: string;
}>;
export declare function cancelSubscription(workspaceId: string, userId: string): Promise<{
    message: string;
}>;
export declare function webhookHandler(rawBody: string, signature: string): Promise<{
    message: string;
}>;
export declare function listPayments(workspaceId: string, query: {
    page?: number;
    limit?: number;
}): Promise<{
    payments: (import("mongoose").FlattenMaps<import("./billing.model.js").IPaymentEventDocument> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
    meta: import("../../utils/pagination.js").PaginationMeta;
}>;
