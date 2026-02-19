import type { Types } from 'mongoose';
export interface IActivityLog {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId | null;
    userId: Types.ObjectId;
    action: string;
    targetId: Types.ObjectId | null;
    metadata: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}
