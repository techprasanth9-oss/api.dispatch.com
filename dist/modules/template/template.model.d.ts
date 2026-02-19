import { type Document, type Types } from 'mongoose';
export interface ITemplateDoc extends Document {
    _id: Types.ObjectId;
    workspaceId: Types.ObjectId | null;
    categoryId: Types.ObjectId | null;
    createdBy: Types.ObjectId;
    name: string;
    slug: string;
    description: string | null;
    subjectLine: string | null;
    editorData: Record<string, unknown>;
    compiledEjs: string | null;
    compiledMjml: string | null;
    compiledHtml: string | null;
    variables: Array<{
        slug: string;
        name: string;
        type: string;
        defaultValue: string | null;
    }>;
    status: 'draft' | 'published';
    version: number;
    exportCount: number;
    isPredefined: boolean;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Template: import("mongoose").Model<ITemplateDoc, {}, {}, {}, Document<unknown, {}, ITemplateDoc, {}, {}> & ITemplateDoc & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
