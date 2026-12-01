import { z } from '@hono/zod-openapi';
import { brandKitSchema } from '@/modules/template/renderer/document.js';

// ── Request schemas ──────────────────────────────────────────────────

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(100),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  // Data URL or hosted URL — both accepted for now.
  logo: z.string().max(2_000_000).optional().nullable(),
  website: z.string().url().max(500).optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  industry: z.string().max(80).optional().nullable(),
  companySize: z.string().max(20).optional().nullable(),
  useCases: z.array(z.string().max(60)).max(20).optional(),
  timezone: z.string().max(60).optional().nullable(),
  brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color').optional().nullable(),
  brandFont: z.string().max(100).optional().nullable(),
  brandKit: brandKitSchema.optional().nullable(),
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
    website: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    industry: z.string().nullable().optional(),
    companySize: z.string().nullable().optional(),
    useCases: z.array(z.string()).optional(),
    timezone: z.string().nullable().optional(),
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
