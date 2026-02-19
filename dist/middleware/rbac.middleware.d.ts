import type { MiddlewareHandler } from 'hono';
import { type Role } from '../constants/roles.js';
import type { AppEnv } from '../types/context.js';
/**
 * Role-based access control middleware.
 *
 * Compares the current user's role (set by workspaceMiddleware)
 * against the minimum required role using ROLE_HIERARCHY.
 *
 * Must run AFTER workspaceMiddleware (needs `c.get('role')`).
 *
 * Usage:
 *   router.patch('/:wsId', workspaceMiddleware, rbac('admin'), handler);
 *   router.delete('/:wsId', workspaceMiddleware, rbac('owner'), handler);
 */
export declare function rbac(minRole: Role): MiddlewareHandler<AppEnv>;
