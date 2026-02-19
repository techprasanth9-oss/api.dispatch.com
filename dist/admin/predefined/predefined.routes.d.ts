import { OpenAPIHono } from '@hono/zod-openapi';
import type { AdminEnv } from '../../types/context.js';
declare const predefinedRoutes: OpenAPIHono<AdminEnv, {}, "/">;
export default predefinedRoutes;
