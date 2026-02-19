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

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * Convert page + limit from query params into skip/limit for a DB query.
 *
 *   const { skip, limit } = paginate({ page: 2, limit: 10 });
 *   // → { skip: 10, limit: 10 }
 */
export function paginate(query: PaginationQuery): PaginationOffset {
  const page = Math.max(query.page ?? DEFAULT_PAGE, 1);
  const limit = Math.min(Math.max(query.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  return { skip: (page - 1) * limit, limit };
}

/**
 * Build the meta object for a paginated response.
 *
 *   const meta = paginationMeta(total, { page: 2, limit: 10 });
 *   // → { total: 53, page: 2, limit: 10, pages: 6 }
 */
export function paginationMeta(total: number, query: PaginationQuery): PaginationMeta {
  const page = Math.max(query.page ?? DEFAULT_PAGE, 1);
  const limit = Math.min(Math.max(query.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  return {
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 1,
  };
}
