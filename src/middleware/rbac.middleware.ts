import type { MiddlewareHandler } from 'hono';
import { ROLE_HIERARCHY, type Role } from '@/constants/roles.js';
import { AppError } from '@/utils/appError.js';
import type { AppEnv } from '@/types/context.js';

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
export function rbac(minRole: Role): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const userRole = c.get('role');
    const userLevel = ROLE_HIERARCHY[userRole] ?? 0;
    const requiredLevel = ROLE_HIERARCHY[minRole] ?? 0;

    if (userLevel < requiredLevel) {
      throw AppError.insufficientRole(minRole);
    }

    await next();
  };
}
