import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
declare const logRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default logRoutes;
