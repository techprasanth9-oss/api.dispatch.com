import { ErrorResponseSchema } from './schemas.js';
/**
 * Common error responses shared across all routes.
 * Spread into `responses` on any route definition.
 */
export const commonErrors = {
    400: {
        description: 'Bad request — validation error or invalid input',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    401: {
        description: 'Unauthorized — missing or invalid token',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    403: {
        description: 'Forbidden — insufficient permissions',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    404: {
        description: 'Not found',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    422: {
        description: 'Unprocessable entity — validation failed',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    429: {
        description: 'Too many requests — rate limit exceeded',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    500: {
        description: 'Internal server error',
        content: { 'application/json': { schema: ErrorResponseSchema } },
    },
};
/** Errors for public (unauthenticated) routes — no 401/403 */
export const publicErrors = {
    400: commonErrors[400],
    422: commonErrors[422],
    429: commonErrors[429],
    500: commonErrors[500],
};
