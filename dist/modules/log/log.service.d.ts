import type { IActivityLogDoc } from './log.model.js';
export declare function logActivity(params: {
    workspaceId?: string;
    userId: string;
    action: string;
    targetId?: string;
    metadata?: Record<string, unknown>;
}): Promise<void>;
export declare function list(workspaceId: string, filters: {
    action?: string;
    page?: number;
    limit?: number;
}): Promise<{
    logs: (import("mongoose").FlattenMaps<IActivityLogDoc> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
    meta: import("../../utils/pagination.js").PaginationMeta;
}>;
