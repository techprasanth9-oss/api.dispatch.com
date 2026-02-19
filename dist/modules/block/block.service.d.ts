import type { BlockCategory } from './block.model.js';
export declare function listGlobal(category?: string): Promise<(import("mongoose").FlattenMaps<import("./block.model.js").IBlockDoc> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function listWorkspace(workspaceId: string, category?: string): Promise<{
    global: (import("mongoose").FlattenMaps<import("./block.model.js").IBlockDoc> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
    workspace: (import("mongoose").FlattenMaps<import("./block.model.js").IBlockDoc> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
}>;
export declare function create(workspaceId: string, userId: string, data: {
    name: string;
    category: BlockCategory;
    editorData: Record<string, unknown>;
    sortOrder?: number;
}): Promise<import("./block.model.js").IBlockDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function update(workspaceId: string, blockId: string, data: {
    name?: string;
    category?: BlockCategory;
    editorData?: Record<string, unknown>;
    sortOrder?: number;
    status?: 'active' | 'archived';
}): Promise<import("./block.model.js").IBlockDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function remove(workspaceId: string, blockId: string, userId: string): Promise<{
    message: string;
}>;
