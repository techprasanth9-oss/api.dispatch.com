import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../../types/context.js';
declare const workspaceRoutes: OpenAPIHono<AppEnv, {}, "/">;
export default workspaceRoutes;
export declare const inviteRoutes: OpenAPIHono<AppEnv, {}, "/">;
