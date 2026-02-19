import { type Document, type Types } from 'mongoose';
export interface IAssetDoc extends Document {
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
export declare const Asset: import("mongoose").Model<IAssetDoc, {}, {}, {}, Document<unknown, {}, IAssetDoc, {}, {}> & IAssetDoc & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
