import { OpenAPIHono } from '@hono/zod-openapi';
import type { AdminEnv } from '../../types/context.js';
declare const workspaceMgmtRoutes: OpenAPIHono<AdminEnv, {}, "/">;
export default workspaceMgmtRoutes;
