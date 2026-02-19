import type { Types } from 'mongoose';
import type { PlanSlug } from '../../constants/plans.js';
export interface ISubscription {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    plan: PlanSlug;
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
export interface IPaymentEvent {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    providerEventId: string;
    eventType: string;
    amount: number;
    currency: string;
    metadata: Record<string, unknown>;
    createdAt: Date;
}
