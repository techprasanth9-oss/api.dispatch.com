import type { Types } from 'mongoose';
export interface ICategory {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    name: string;
    slug: string;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}
