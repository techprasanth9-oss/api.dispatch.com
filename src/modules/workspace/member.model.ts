import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { Role } from '@/constants/roles.js';

export interface IMemberDocument extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  role: Role;
  status: 'active' | 'invited';
  inviteToken: string | null;
  invitedEmail: string | null;
  inviteExpiresAt: Date | null;
  joinedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const memberSchema = new Schema<IMemberDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'manager'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'invited'],
      default: 'invited',
    },
    inviteToken: {
      type: String,
    },
    // Invites only work for the address they were sent to, and expire
    invitedEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },
    inviteExpiresAt: {
      type: Date,
      default: null,
    },
    joinedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

memberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });
memberSchema.index({ userId: 1, status: 1 });
memberSchema.index({ inviteToken: 1 }, { unique: true, sparse: true });

export const WorkspaceMember = mongoose.model<IMemberDocument>('WorkspaceMember', memberSchema);
