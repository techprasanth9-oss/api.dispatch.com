import { type Document, type Types } from 'mongoose';
export declare const BLOCK_CATEGORIES: readonly ["header", "footer", "hero", "cta", "content", "social", "divider"];
export type BlockCategory = (typeof BLOCK_CATEGORIES)[number];
export interface IBlockDoc extends Document {
    _id: Types.ObjectId;
    scope: 'global' | 'workspace';
    workspaceId: Types.ObjectId | null;
    createdBy: Types.ObjectId | null;
    name: string;
    slug: string;
    category: BlockCategory;
    editorData: Record<string, unknown>;
    compiledHtml: string | null;
    variables: Array<{
        slug: string;
        name: string;
        type: string;
        defaultValue: string | null;
    }>;
    sortOrder: number;
    status: 'active' | 'archived';
    createdAt: Date;
    updatedAt: Date;
}
export declare const Block: import("mongoose").Model<IBlockDoc, {}, {}, {}, Document<unknown, {}, IBlockDoc, {}, {}> & IBlockDoc & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
