import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
declare const analyticsRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default analyticsRoutes;
