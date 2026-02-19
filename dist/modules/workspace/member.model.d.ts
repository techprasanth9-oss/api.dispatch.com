import mongoose, { type Document, type Types } from 'mongoose';
import type { Role } from '../../constants/roles.js';
export interface IMemberDocument extends Document {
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
export declare const WorkspaceMember: mongoose.Model<IMemberDocument, {}, {}, {}, mongoose.Document<unknown, {}, IMemberDocument, {}, {}> & IMemberDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
