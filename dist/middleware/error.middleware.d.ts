import type { ErrorHandler } from 'hono';
/**
 * Global Hono error handler.
 *
 * Catches every uncaught throw and returns a standardised JSON envelope.
 *
 * Priority:
 *   1. AppError       → use its code / statusCode / details directly
 *   2. ZodError       → 422 with per-field breakdown
 *   3. Mongoose errors → 400/409 depending on kind
 *   4. Anything else  → 500, log full stack, never leak internals
 */
export declare const errorMiddleware: ErrorHandler;
