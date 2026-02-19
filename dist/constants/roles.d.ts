export declare const ROLES: {
    readonly OWNER: "owner";
    readonly ADMIN: "admin";
    readonly MANAGER: "manager";
};
export type Role = (typeof ROLES)[keyof typeof ROLES];
/**
 * Numeric hierarchy — higher number = more authority.
 * Used by RBAC middleware: user's level must be >= required level.
 */
export declare const ROLE_HIERARCHY: Record<Role, number>;
