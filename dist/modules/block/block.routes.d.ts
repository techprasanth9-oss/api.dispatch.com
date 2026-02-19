import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
export declare const globalBlockRoutes: OpenAPIHono<AppEnv, {}, "/">;
declare const blockRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default blockRoutes;
