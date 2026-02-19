import { z } from '@hono/zod-openapi';

// ── Request schemas ──────────────────────────────────────────────────

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(100),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  logo: z.string().url().optional().nullable(),
  brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color').optional().nullable(),
  brandFont: z.string().max(100).optional().nullable(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'manager']),
});

export const changeRoleSchema = z.object({
  role: z.enum(['admin', 'manager']),
});

export const transferOwnershipSchema = z.object({
  newOwnerId: z.string().min(1),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;
export type TransferOwnershipInput = z.infer<typeof transferOwnershipSchema>;

// ── Response data schemas ────────────────────────────────────────────

export const WorkspaceItemData = z
  .object({
    _id: z.string(),
    name: z.string(),
    slug: z.string(),
    logo: z.string().nullable().optional(),
    brandColor: z.string().nullable().optional(),
    brandFont: z.string().nullable().optional(),
    plan: z.string(),
    status: z.string(),
    maxMembers: z.number().optional(),
    maxTemplates: z.number().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('WorkspaceItemData');

export const WorkspaceMemberData = z
  .object({
    _id: z.string(),
    userId: z.string(),
    workspaceId: z.string(),
    role: z.enum(['owner', 'admin', 'manager']),
    status: z.string(),
    user: z
      .object({
        _id: z.string(),
        name: z.string(),
        email: z.string(),
        avatar: z.string().nullable().optional(),
      })
      .optional(),
    createdAt: z.string(),
  })
  .openapi('WorkspaceMemberData');

export const WorkspaceDeleteData = z
  .object({})
  .openapi('WorkspaceDeleteData');

export const WorkspaceTransferData = z
  .object({})
  .openapi('WorkspaceTransferData');
