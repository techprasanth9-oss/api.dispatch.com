import { z } from '@hono/zod-openapi';

// ── Request schemas ──────────────────────────────────────────────────

export const createCheckoutSchema = z.object({
  plan: z.enum(['pro', 'business']),
  interval: z.enum(['monthly', 'yearly']),
});

export const verifyPaymentSchema = z.object({
  razorpayPaymentId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  plan: z.enum(['pro', 'business']),
  interval: z.enum(['monthly', 'yearly']),
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;

// ── Query schema ─────────────────────────────────────────────────────

export const listPaymentsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1).optional(),
  limit: z.coerce.number().min(1).max(100).default(20).optional(),
});

// ── Response data schemas ────────────────────────────────────────────

export const BillingPlanData = z
  .object({
    name: z.string(),
    slug: z.string(),
    price: z.object({
      monthly: z.number(),
      yearly: z.number(),
      currency: z.string(),
    }),
    limits: z.object({
      maxTemplates: z.number(),
      maxMembers: z.number(),
      maxExportsMo: z.number(),
    }),
  })
  .openapi('BillingPlanData');

export const BillingSubscriptionData = z
  .object({
    plan: z.string(),
    status: z.string(),
    interval: z.string().optional(),
    currentPeriodEnd: z.string().optional(),
    razorpaySubscriptionId: z.string().nullable().optional(),
  })
  .openapi('BillingSubscriptionData');

export const BillingCheckoutData = z
  .object({
    orderId: z.string(),
    amount: z.number(),
    currency: z.string(),
    plan: z.string(),
    interval: z.string(),
  })
  .openapi('BillingCheckoutData');

export const BillingVerifyData = z
  .object({
    subscription: z.record(z.unknown()),
  })
  .openapi('BillingVerifyData');

export const BillingCancelData = z
  .object({})
  .openapi('BillingCancelData');

export const BillingPaymentItem = z
  .object({
    _id: z.string(),
    amount: z.number(),
    currency: z.string(),
    status: z.string(),
    plan: z.string(),
    interval: z.string(),
    razorpayPaymentId: z.string().optional(),
    createdAt: z.string(),
  })
  .openapi('BillingPaymentItem');

export const BillingWebhookData = z
  .object({
    received: z.boolean(),
  })
  .openapi('BillingWebhookData');
