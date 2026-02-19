export declare function upload(workspaceId: string, userId: string, file: {
    name: string;
    type: string;
    size: number;
    buffer: Buffer;
}): Promise<{
    id: import("mongoose").Types.ObjectId;
    url: string;
    originalName: string;
    sizeBytes: number;
}>;
export declare function list(workspaceId: string, query: {
    page?: number;
    limit?: number;
}): Promise<{
    assets: (import("mongoose").FlattenMaps<import("./asset.model.js").IAssetDoc> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
    meta: import("../../utils/pagination.js").PaginationMeta;
}>;
export declare function remove(workspaceId: string, assetId: string): Promise<{
    message: string;
}>;
