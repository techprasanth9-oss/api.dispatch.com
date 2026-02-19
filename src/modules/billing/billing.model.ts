import mongoose, { Schema, type Document, type Types } from 'mongoose';

// ── Subscription ─────────────────────────────────────────────────────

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

const subscriptionSchema = new Schema<ISubscriptionDocument>(
  {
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
  },
  { timestamps: true },
);

export const Subscription = mongoose.model<ISubscriptionDocument>('Subscription', subscriptionSchema);

// ── Payment Event ────────────────────────────────────────────────────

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

const paymentEventSchema = new Schema<IPaymentEventDocument>(
  {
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
  },
  { timestamps: true },
);

paymentEventSchema.index({ workspaceId: 1, createdAt: -1 });

export const PaymentEvent = mongoose.model<IPaymentEventDocument>('PaymentEvent', paymentEventSchema);
