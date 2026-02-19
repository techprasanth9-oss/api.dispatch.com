export declare function list(workspaceId: string): Promise<(import("mongoose").FlattenMaps<import("./category.model.js").ICategoryDocument> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function create(workspaceId: string, name: string, userId?: string): Promise<import("./category.model.js").ICategoryDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function update(workspaceId: string, categoryId: string, data: {
    name?: string;
    sortOrder?: number;
}): Promise<import("mongoose").FlattenMaps<import("./category.model.js").ICategoryDocument> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function remove(workspaceId: string, categoryId: string, userId?: string): Promise<{
    message: string;
}>;
export declare function reorder(workspaceId: string, orderedIds: string[]): Promise<(import("mongoose").FlattenMaps<import("./category.model.js").ICategoryDocument> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function seedDefaults(workspaceId: string): Promise<void>;
