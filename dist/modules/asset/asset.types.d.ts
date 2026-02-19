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
declare const ALLOWED_MIME_TYPES: readonly ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];
export declare const ALLOWED_MIME_SET: Set<string>;
export declare const MAX_FILE_SIZE: number;
export {};
