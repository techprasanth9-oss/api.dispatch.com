import type { BlockCategory } from '../../modules/block/block.model.js';
export declare function listTemplates(): Promise<(import("mongoose").FlattenMaps<import("../../modules/template/template.model.js").ITemplateDoc> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function createTemplate(adminId: string, data: {
    name: string;
    description?: string;
    subjectLine?: string;
    editorData: Record<string, unknown>;
    status?: 'draft' | 'published';
}): Promise<import("../../modules/template/template.model.js").ITemplateDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function updateTemplate(tplId: string, data: {
    name?: string;
    description?: string;
    subjectLine?: string;
    editorData?: Record<string, unknown>;
    status?: 'draft' | 'published';
}): Promise<import("../../modules/template/template.model.js").ITemplateDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function deleteTemplate(tplId: string): Promise<{
    message: string;
}>;
export declare function listBlocks(): Promise<(import("mongoose").FlattenMaps<import("../../modules/block/block.model.js").IBlockDoc> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function createBlock(adminId: string, data: {
    name: string;
    category: BlockCategory;
    editorData: Record<string, unknown>;
    sortOrder?: number;
}): Promise<import("../../modules/block/block.model.js").IBlockDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function updateBlock(blockId: string, data: {
    name?: string;
    category?: BlockCategory;
    editorData?: Record<string, unknown>;
    sortOrder?: number;
    status?: 'active' | 'archived';
}): Promise<import("../../modules/block/block.model.js").IBlockDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function deleteBlock(blockId: string): Promise<{
    message: string;
}>;
