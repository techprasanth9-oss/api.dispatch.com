import type { Types } from 'mongoose';
import type { Role } from '@/constants/roles.js';

export interface IWorkspace {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  logo: string | null;
  website: string | null;
  description: string | null;
  industry: string | null;
  companySize: string | null;
  useCases: string[];
  timezone: string | null;
  ownerId: Types.ObjectId;
  brandColor: string | null;
  brandFont: string | null;
  plan: 'free' | 'pro' | 'business';
  maxTemplates: number;
  maxMembers: number;
  maxExportsMo: number;
  exportsUsed: number;
  exportsResetAt: Date | null;
  status: 'active' | 'suspended';
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMember {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  role: Role;
  status: 'active' | 'invited';
  inviteToken: string | null;
  joinedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceWithRole {
  workspace: IWorkspace;
  role: Role;
}
