import * as billingService from './billing.service.js';
import { success } from '../../utils/response.js';
import { MSG } from '../../constants/messages.js';
export async function handleListPlans(c) {
    const plans = billingService.listPlans();
    return c.json(success(plans, MSG.BILLING.PLANS_FETCHED), 200);
}
export async function handleGetSubscription(c) {
    const wsId = c.req.param('wsId');
    const subscription = await billingService.getSubscription(wsId);
    return c.json(success(subscription, MSG.BILLING.SUBSCRIPTION_FETCHED), 200);
}
export async function handleCreateCheckout(c) {
    const wsId = c.req.param('wsId');
    const { plan, interval } = c.req.valid('json');
    const order = await billingService.createCheckout(wsId, plan, interval);
    return c.json(success(order, MSG.BILLING.CHECKOUT_CREATED), 200);
}
export async function handleVerifyPayment(c) {
    const wsId = c.req.param('wsId');
    const userId = c.get('userId');
    const data = c.req.valid('json');
    const result = await billingService.verifyPayment(wsId, userId, data);
    return c.json(success(result, MSG.BILLING.PAYMENT_VERIFIED), 200);
}
export async function handleCancelSubscription(c) {
    const wsId = c.req.param('wsId');
    const userId = c.get('userId');
    const result = await billingService.cancelSubscription(wsId, userId);
    return c.json(success(result, MSG.BILLING.SUBSCRIPTION_CANCELLED), 200);
}
export async function handleListPayments(c) {
    const wsId = c.req.param('wsId');
    const page = Number(c.req.query('page') || 1);
    const limit = Number(c.req.query('limit') || 20);
    const result = await billingService.listPayments(wsId, { page, limit });
    return c.json(success(result.payments, MSG.BILLING.PAYMENTS_FETCHED, result.meta), 200);
}
export async function handleWebhook(c) {
    const rawBody = await c.req.text();
    const signature = c.req.header('x-razorpay-signature') ?? '';
    const result = await billingService.webhookHandler(rawBody, signature);
    return c.json(success(result, MSG.BILLING.WEBHOOK_PROCESSED), 200);
}
