import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
declare const authRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default authRoutes;
