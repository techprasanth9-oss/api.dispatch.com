import { OpenAPIHono } from '@hono/zod-openapi';
import type { AdminEnv } from '../../types/context.js';
declare const adminAuthRoutes: OpenAPIHono<AdminEnv, {}, "/">;
export default adminAuthRoutes;
