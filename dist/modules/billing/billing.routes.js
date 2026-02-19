import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { createCheckoutSchema, verifyPaymentSchema, listPaymentsQuerySchema, BillingPlanData, BillingSubscriptionData, BillingCheckoutData, BillingVerifyData, BillingCancelData, BillingPaymentItem, BillingWebhookData, } from './billing.schema.js';
import { handleListPlans, handleGetSubscription, handleCreateCheckout, handleVerifyPayment, handleCancelSubscription, handleListPayments, handleWebhook, } from './billing.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { workspaceMiddleware } from '../../middleware/workspace.middleware.js';
import { rbac } from '../../middleware/rbac.middleware.js';
import { successSchema, paginatedSchema } from '../../openapi/schemas.js';
import { commonErrors, publicErrors } from '../../openapi/helpers.js';
// ── Public plans route (no auth) ────────────────────────────────────
export const planRoutes = new OpenAPIHono();
const listPlansRoute = createRoute({
    method: 'get',
    path: '/',
    tags: ['Billing'],
    summary: 'List available subscription plans',
    responses: {
        200: { description: 'Plans retrieved', content: { 'application/json': { schema: successSchema(z.array(BillingPlanData), 'BillingPlansResponse') } } },
        ...publicErrors,
    },
});
planRoutes.openapi(listPlansRoute, handleListPlans);
// ── Workspace billing routes (owner only) ───────────────────────────
const billingRoutes = new OpenAPIHono();
billingRoutes.use('*', authMiddleware, workspaceMiddleware);
const getSubscriptionRoute = createRoute({
    method: 'get',
    path: '/',
    tags: ['Billing'],
    summary: 'Get workspace subscription details',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('owner')],
    responses: {
        200: { description: 'Subscription retrieved', content: { 'application/json': { schema: successSchema(BillingSubscriptionData, 'BillingSubscriptionResponse') } } },
        ...commonErrors,
    },
});
billingRoutes.openapi(getSubscriptionRoute, handleGetSubscription);
const createCheckoutRoute = createRoute({
    method: 'post',
    path: '/checkout',
    tags: ['Billing'],
    summary: 'Create a checkout order',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('owner')],
    request: { body: { content: { 'application/json': { schema: createCheckoutSchema } } } },
    responses: {
        200: { description: 'Checkout created', content: { 'application/json': { schema: successSchema(BillingCheckoutData, 'BillingCheckoutResponse') } } },
        ...commonErrors,
    },
});
billingRoutes.openapi(createCheckoutRoute, handleCreateCheckout);
const verifyPaymentRoute = createRoute({
    method: 'post',
    path: '/verify',
    tags: ['Billing'],
    summary: 'Verify payment after checkout',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('owner')],
    request: { body: { content: { 'application/json': { schema: verifyPaymentSchema } } } },
    responses: {
        200: { description: 'Payment verified', content: { 'application/json': { schema: successSchema(BillingVerifyData, 'BillingVerifyResponse') } } },
        ...commonErrors,
    },
});
billingRoutes.openapi(verifyPaymentRoute, handleVerifyPayment);
const cancelRoute = createRoute({
    method: 'post',
    path: '/cancel',
    tags: ['Billing'],
    summary: 'Cancel workspace subscription',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('owner')],
    responses: {
        200: { description: 'Subscription cancelled', content: { 'application/json': { schema: successSchema(BillingCancelData, 'BillingCancelResponse') } } },
        ...commonErrors,
    },
});
billingRoutes.openapi(cancelRoute, handleCancelSubscription);
const listPaymentsRoute = createRoute({
    method: 'get',
    path: '/invoices',
    tags: ['Billing'],
    summary: 'List payment invoices',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('owner')],
    request: { query: listPaymentsQuerySchema },
    responses: {
        200: { description: 'Payments retrieved', content: { 'application/json': { schema: paginatedSchema(BillingPaymentItem, 'BillingPaymentsResponse') } } },
        ...commonErrors,
    },
});
billingRoutes.openapi(listPaymentsRoute, handleListPayments);
export default billingRoutes;
// ── Webhook route (no auth — signature verified in handler) ─────────
export const webhookRoutes = new OpenAPIHono();
const webhookRoute = createRoute({
    method: 'post',
    path: '/razorpay',
    tags: ['Billing - Webhooks'],
    summary: 'Razorpay payment webhook',
    responses: {
        200: { description: 'Webhook processed', content: { 'application/json': { schema: successSchema(BillingWebhookData, 'BillingWebhookResponse') } } },
        ...publicErrors,
    },
});
webhookRoutes.openapi(webhookRoute, handleWebhook);
