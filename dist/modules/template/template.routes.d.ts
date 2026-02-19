import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
declare const templateRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default templateRoutes;
export declare const galleryRoutes: OpenAPIHono<AppEnv, {}, "/">;
