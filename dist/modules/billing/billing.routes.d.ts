import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
export declare const planRoutes: OpenAPIHono<AppEnv, {}, "/">;
declare const billingRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default billingRoutes;
export declare const webhookRoutes: OpenAPIHono<AppEnv, {}, "/">;
