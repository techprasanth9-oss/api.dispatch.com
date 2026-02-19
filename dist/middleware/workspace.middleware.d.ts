import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../types/context.js';
/**
 * Workspace middleware.
 *
 * Resolves `:wsId` from URL params, loads the workspace and the
 * current user's membership, and attaches both to the Hono context.
 *
 * Must run AFTER authMiddleware (needs `c.get('userId')`).
 *
 * Usage:
 *   router.get('/:wsId', workspaceMiddleware, handler);
 */
export declare const workspaceMiddleware: MiddlewareHandler<AppEnv>;
