export const ROLES = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MANAGER: 'manager',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * Numeric hierarchy — higher number = more authority.
 * Used by RBAC middleware: user's level must be >= required level.
 */
export const ROLE_HIERARCHY: Record<Role, number> = {
  manager: 10,
  admin: 20,
  owner: 30,
};
