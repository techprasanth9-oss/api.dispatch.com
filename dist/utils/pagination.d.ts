export interface PaginationQuery {
    page?: number;
    limit?: number;
}
export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    pages: number;
}
interface PaginationOffset {
    skip: number;
    limit: number;
}
/**
 * Convert page + limit from query params into skip/limit for a DB query.
 *
 *   const { skip, limit } = paginate({ page: 2, limit: 10 });
 *   // → { skip: 10, limit: 10 }
 */
export declare function paginate(query: PaginationQuery): PaginationOffset;
/**
 * Build the meta object for a paginated response.
 *
 *   const meta = paginationMeta(total, { page: 2, limit: 10 });
 *   // → { total: 53, page: 2, limit: 10, pages: 6 }
 */
export declare function paginationMeta(total: number, query: PaginationQuery): PaginationMeta;
export {};
