import type { Types } from 'mongoose';

export interface IAsset {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  s3Key: string;
  createdAt: Date;
  updatedAt: Date;
}

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const ALLOWED_MIME_SET = new Set<string>(ALLOWED_MIME_TYPES);

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
