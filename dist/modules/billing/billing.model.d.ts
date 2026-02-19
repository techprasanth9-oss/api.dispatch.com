import mongoose, { type Document, type Types } from 'mongoose';
export interface ISubscriptionDocument extends Document {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    plan: 'free' | 'pro' | 'business';
    status: 'active' | 'cancelled' | 'past_due';
    provider: string | null;
    providerSubscriptionId: string | null;
    providerCustomerId: string | null;
    interval: 'monthly' | 'yearly' | null;
    currentPeriodEnd: Date | null;
    cancelledAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Subscription: mongoose.Model<ISubscriptionDocument, {}, {}, {}, mongoose.Document<unknown, {}, ISubscriptionDocument, {}, {}> & ISubscriptionDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export interface IPaymentEventDocument extends Document {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    providerEventId: string;
    eventType: string;
    amount: number;
    currency: string;
    metadata: Record<string, unknown>;
    createdAt: Date;
}
export declare const PaymentEvent: mongoose.Model<IPaymentEventDocument, {}, {}, {}, mongoose.Document<unknown, {}, IPaymentEventDocument, {}, {}> & IPaymentEventDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
