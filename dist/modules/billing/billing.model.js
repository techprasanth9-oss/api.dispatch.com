import mongoose, { Schema } from 'mongoose';
const subscriptionSchema = new Schema({
    workspaceId: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
        unique: true,
    },
    plan: {
        type: String,
        enum: ['free', 'pro', 'business'],
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'cancelled', 'past_due'],
        required: true,
    },
    provider: { type: String, default: null },
    providerSubscriptionId: { type: String, default: null },
    providerCustomerId: { type: String, default: null },
    interval: {
        type: String,
        enum: ['monthly', 'yearly', null],
        default: null,
    },
    currentPeriodEnd: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
}, { timestamps: true });
export const Subscription = mongoose.model('Subscription', subscriptionSchema);
const paymentEventSchema = new Schema({
    workspaceId: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
    },
    providerEventId: {
        type: String,
        required: true,
        unique: true,
    },
    eventType: { type: String, required: true },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });
paymentEventSchema.index({ workspaceId: 1, createdAt: -1 });
export const PaymentEvent = mongoose.model('PaymentEvent', paymentEventSchema);
