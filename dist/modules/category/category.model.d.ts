import mongoose, { type Document, type Types } from 'mongoose';
export interface ICategoryDocument extends Document {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId;
    name: string;
    slug: string;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Category: mongoose.Model<ICategoryDocument, {}, {}, {}, mongoose.Document<unknown, {}, ICategoryDocument, {}, {}> & ICategoryDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
