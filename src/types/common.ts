// ── Common utility types ─────────────────────────────────────────

/** MongoDB document with stringified _id (for JSON responses). */
export interface WithId {
  _id: string;
}

/** Pagination query params (before parsing). */
export interface PaginationQueryParams {
  page?: string;
  limit?: string;
}
