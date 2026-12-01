import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { Subscription, PaymentEvent } from './billing.model.js';
import { Workspace } from '@/modules/workspace/workspace.model.js';
import { logActivity } from '@/modules/log/log.service.js';
import { env } from '@/config/env.js';
import { AppError } from '@/utils/appError.js';
import { safeEqualHex } from '@/utils/crypto.js';
import { PLANS, type PlanSlug } from '@/constants/plans.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import logger from '@/utils/logger.js';

const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

// ── listPlans ───────────────────────────────────────────────────────

export function listPlans(): typeof PLANS {
  return PLANS;
}

// ── getSubscription ─────────────────────────────────────────────────

export async function getSubscription(workspaceId: string): Promise<Record<string, unknown>> {
  const subscription = await Subscription.findOne({ workspaceId }).lean();
  if (!subscription) throw AppError.notFound('Subscription');

  const planConfig = PLANS[subscription.plan as PlanSlug];
  return { ...subscription, planDetails: planConfig } as unknown as Record<string, unknown>;
}

// ── createCheckout ──────────────────────────────────────────────────

export async function createCheckout(
  workspaceId: string,
  plan: 'pro' | 'business',
  interval: 'monthly' | 'yearly',
) {
  const planConfig = PLANS[plan];
  const price = planConfig.price[interval] as number;

  const order = await razorpay.orders.create({
    amount: price,
    currency: 'INR',
    receipt: `ws_${workspaceId}_${Date.now()}`,
    notes: { workspaceId, plan, interval },
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key: env.RAZORPAY_KEY_ID,
  };
}

// ── verifyPayment ───────────────────────────────────────────────────

export async function verifyPayment(
  workspaceId: string,
  userId: string,
  data: {
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
    plan: 'pro' | 'business';
    interval: 'monthly' | 'yearly';
  },
) {
  // 1. Verify signature
  if (!env.RAZORPAY_KEY_SECRET) throw AppError.badRequest('BILLING_DISABLED', 'Billing is not configured');
  const generated = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
    .digest('hex');

  if (!safeEqualHex(generated, data.razorpaySignature)) {
    throw AppError.badRequest('PAYMENT_VERIFICATION_FAILED', 'Invalid payment signature');
  }

  // 2. Calculate period end
  const now = new Date();
  const periodEnd = new Date(now);
  if (data.interval === 'monthly') {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  } else {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  }

  // 3. Update subscription
  await Subscription.findOneAndUpdate(
    { workspaceId },
    {
      $set: {
        plan: data.plan,
        status: 'active',
        provider: 'razorpay',
        providerSubscriptionId: data.razorpayPaymentId,
        interval: data.interval,
        currentPeriodEnd: periodEnd,
        cancelledAt: null,
      },
    },
    { upsert: true },
  );

  // 4. Sync workspace limits
  await syncWorkspaceLimits(workspaceId, data.plan);

  // 5. Create payment event
  const planConfig = PLANS[data.plan];
  await PaymentEvent.create({
    workspaceId,
    providerEventId: data.razorpayPaymentId,
    eventType: 'payment.success',
    amount: planConfig.price[data.interval],
    currency: 'INR',
    metadata: {
      orderId: data.razorpayOrderId,
      plan: data.plan,
      interval: data.interval,
    },
  });

  // 6. Log activity
  await logActivity({
    workspaceId,
    userId,
    action: 'billing.upgraded',
    metadata: { plan: data.plan, interval: data.interval },
  });

  return { message: 'Payment verified and subscription updated' };
}

// ── cancelSubscription ──────────────────────────────────────────────

export async function cancelSubscription(workspaceId: string, userId: string) {
  const subscription = await Subscription.findOne({ workspaceId });
  if (!subscription) throw AppError.notFound('Subscription');

  if (subscription.plan === 'free') {
    throw AppError.badRequest('CANNOT_CANCEL_FREE', 'Cannot cancel a free plan');
  }

  subscription.cancelledAt = new Date();
  // Status stays 'active' until currentPeriodEnd
  await subscription.save();

  await logActivity({
    workspaceId,
    userId,
    action: 'billing.cancelled',
    metadata: { plan: subscription.plan },
  });

  return { message: 'Subscription cancelled. Active until current period ends.' };
}

// ── syncWorkspaceLimits ─────────────────────────────────────────────

async function syncWorkspaceLimits(workspaceId: string, plan: PlanSlug) {
  const planConfig = PLANS[plan];
  await Workspace.findByIdAndUpdate(workspaceId, {
    plan,
    maxTemplates: planConfig.limits.maxTemplates,
    maxMembers: planConfig.limits.maxMembers,
    maxExportsMo: planConfig.limits.maxExportsMo,
  });
}

// ── webhookHandler ──────────────────────────────────────────────────

export async function webhookHandler(rawBody: string, signature: string) {
  // 1. Verify webhook signature
  if (!env.RAZORPAY_WEBHOOK_SECRET) throw AppError.badRequest('BILLING_DISABLED', 'Billing is not configured');
  const expected = crypto
    .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  if (!safeEqualHex(expected, signature)) {
    throw AppError.badRequest('WEBHOOK_SIGNATURE_FAILED', 'Invalid webhook signature');
  }

  // 2. Parse event
  const event = JSON.parse(rawBody) as {
    event: string;
    payload: {
      payment?: { entity: { id: string; order_id: string; amount: number; currency: string; notes?: Record<string, string> } };
      subscription?: { entity: { id: string; notes?: Record<string, string> } };
    };
  };

  const eventType = event.event;
  const payment = event.payload?.payment?.entity;
  const providerEventId = payment?.id ?? `webhook_${Date.now()}`;

  // 3. Idempotency check
  const existing = await PaymentEvent.findOne({ providerEventId });
  if (existing) {
    logger.info({ providerEventId }, 'Duplicate webhook event, skipping');
    return { message: 'Event already processed' };
  }

  // 4. Handle event types
  switch (eventType) {
    case 'payment.captured': {
      if (!payment) break;
      const workspaceId = payment.notes?.workspaceId;
      const plan = payment.notes?.plan as PlanSlug | undefined;

      if (workspaceId && plan) {
        await Subscription.findOneAndUpdate(
          { workspaceId },
          { $set: { status: 'active', provider: 'razorpay' } },
        );
        await syncWorkspaceLimits(workspaceId, plan);
      }

      await PaymentEvent.create({
        workspaceId,
        providerEventId,
        eventType,
        amount: payment.amount,
        currency: payment.currency,
        metadata: event.payload,
      });
      break;
    }

    case 'subscription.cancelled': {
      const subEntity = event.payload?.subscription?.entity;
      const workspaceId = subEntity?.notes?.workspaceId;

      if (workspaceId) {
        await Subscription.findOneAndUpdate(
          { workspaceId },
          { $set: { status: 'cancelled', cancelledAt: new Date() } },
        );

        await PaymentEvent.create({
          workspaceId,
          providerEventId: subEntity?.id ?? providerEventId,
          eventType,
          amount: 0,
          metadata: event.payload,
        });
      }
      break;
    }

    case 'payment.failed': {
      if (!payment) break;
      const workspaceId = payment.notes?.workspaceId;

      if (workspaceId) {
        await Subscription.findOneAndUpdate(
          { workspaceId },
          { $set: { status: 'past_due' } },
        );
      }

      await PaymentEvent.create({
        workspaceId,
        providerEventId,
        eventType,
        amount: payment.amount,
        currency: payment.currency,
        metadata: event.payload,
      });
      break;
    }

    default:
      logger.info({ eventType }, 'Unhandled webhook event type');
  }

  return { message: 'Webhook processed' };
}

// ── listPayments ────────────────────────────────────────────────────

export async function listPayments(
  workspaceId: string,
  query: { page?: number; limit?: number },
) {
  const { skip, limit } = paginate(query);

  const [payments, total] = await Promise.all([
    PaymentEvent.find({ workspaceId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PaymentEvent.countDocuments({ workspaceId }),
  ]);

  return {
    payments,
    meta: paginationMeta(total, query),
  };
}
