import type { Hono } from 'hono';
import type { Role } from '@/constants/roles.js';

// ── Variable types injected by middleware ─────────────────────────

/** Minimal user object set by auth middleware. */
export interface AuthUser {
  _id: string;
  email: string;
  name: string;
  status: string;
}

/** Minimal workspace object set by workspace middleware. */
export interface AuthWorkspace {
  _id: string;
  slug: string;
  name: string;
  plan: string;
  status: string;
}

/** Minimal membership object set by workspace middleware. */
export interface AuthMembership {
  _id: string;
  role: Role;
  status: string;
}

// ── Hono environment type ────────────────────────────────────────

/**
 * Extend Hono's context with our custom variables.
 *
 * Usage:
 *
 *   import type { AppEnv } from '@/types/context.js';
 *
 *   const app = new Hono<AppEnv>();
 *
 *   // Inside a handler:
 *   const userId = c.get('userId');          // string
 *   const user   = c.get('user');            // AuthUser
 *   const ws     = c.get('workspace');       // AuthWorkspace
 *   const role   = c.get('role');            // Role
 */
export interface AppEnv {
  Variables: {
    userId: string;
    user: AuthUser;
    workspace: AuthWorkspace;
    role: Role;
    membership: AuthMembership;
  };
}

/** Pre-typed Hono app with our variables. */
export type AppType = Hono<AppEnv>;

// ── Admin context ────────────────────────────────────────────────

export interface AdminEnv {
  Variables: {
    adminId: string;
    isAdmin: boolean;
  };
}
