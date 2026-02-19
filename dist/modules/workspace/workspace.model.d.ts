import mongoose, { type Document, type Types } from 'mongoose';
export interface IWorkspaceDocument extends Document {
    _id: Types.ObjectId;
    name: string;
    slug: string;
    logo: string | null;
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
export declare const Workspace: mongoose.Model<IWorkspaceDocument, {}, {}, {}, mongoose.Document<unknown, {}, IWorkspaceDocument, {}, {}> & IWorkspaceDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
