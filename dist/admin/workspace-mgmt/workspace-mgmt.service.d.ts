import type { PaginationMeta } from '../../utils/pagination.js';
export declare function listAll(filters: {
    status?: string;
    plan?: string;
    search?: string;
    page?: number;
    limit?: number;
}): Promise<{
    workspaces: Record<string, unknown>[];
    meta: PaginationMeta;
}>;
export declare function getDetails(wsId: string): Promise<Record<string, unknown>>;
export declare function suspend(wsId: string, adminId: string): Promise<{
    message: string;
}>;
export declare function unsuspend(wsId: string, adminId: string): Promise<{
    message: string;
}>;
export declare function forceDelete(wsId: string, adminId: string): Promise<{
    message: string;
}>;
