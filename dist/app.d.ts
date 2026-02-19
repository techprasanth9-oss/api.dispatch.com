import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from './types/context.js';
declare const app: OpenAPIHono<AppEnv, {}, "/">;
export default app;
