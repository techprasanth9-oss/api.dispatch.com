/**
 * Standard API response builders.
 *
 * Every endpoint returns one of:
 *   success(data, msg)       → { success: true, message, data }
 *   success(data, msg, meta) → { success: true, message, data, meta }  (paginated)
 *   errorResponse(code, msg) → { success: false, error: { code, message } }
 */
import type { PaginationMeta } from '../utils/pagination.js';
export interface SuccessResponse<T = unknown> {
    success: true;
    message: string;
    data: T;
    meta?: Record<string, unknown>;
}
export interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
    };
}
/** Paginated success envelope. */
export interface PaginatedResponse<T = unknown> {
    success: true;
    message: string;
    data: T[];
    meta: PaginationMeta;
}
export declare function success<T>(data: T, message: string, meta?: Record<string, unknown>): SuccessResponse<T>;
export declare function errorResponse(code: string, message: string, details?: Record<string, unknown>): ErrorResponse;
