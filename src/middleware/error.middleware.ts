import type { ErrorHandler } from 'hono';
import { ZodError } from 'zod';
import { AppError } from '@/utils/appError.js';
import { errorResponse } from '@/utils/response.js';
import { ERR } from '@/constants/errors.js';
import logger from '@/utils/logger.js';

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
export const errorMiddleware: ErrorHandler = (err, c) => {
  // ── 1. AppError (our own throws) ──────────────────────────────────
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, code: err.code }, err.message);
    } else {
      logger.warn({ code: err.code, statusCode: err.statusCode }, err.message);
    }

    return c.json(errorResponse(err.code, err.message, err.details), err.statusCode as 400);
  }

  // ── 2. Zod validation error ───────────────────────────────────────
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const path = issue.path.join('.') || '_root';
      if (!fieldErrors[path]) fieldErrors[path] = [];
      fieldErrors[path].push(issue.message);
    }

    logger.warn({ fieldErrors }, 'Validation failed');

    return c.json(
      errorResponse(ERR.VALIDATION_ERROR, 'Validation failed', {
        fields: fieldErrors,
      }),
      422,
    );
  }

  // ── 3. Mongoose duplicate key (code 11000) ────────────────────────
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: number }).code === 11000
  ) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue ?? {};
    const field = Object.keys(keyValue)[0] ?? 'unknown';

    logger.warn({ field, keyValue }, 'Duplicate key');

    const code = `${field.toUpperCase()}_ALREADY_EXISTS`;

    return c.json(
      errorResponse(code, `Duplicate value for '${field}'`, {
        field,
      }),
      409,
    );
  }

  // ── 4. Mongoose validation error ──────────────────────────────────
  if (err.name === 'ValidationError' && 'errors' in err) {
    const mongooseErrors = err.errors as Record<string, { message: string }>;
    const fieldErrors: Record<string, string> = {};
    for (const [field, detail] of Object.entries(mongooseErrors)) {
      fieldErrors[field] = detail.message;
    }

    logger.warn({ fieldErrors }, 'Mongoose validation failed');

    return c.json(
      errorResponse(ERR.VALIDATION_ERROR, 'Validation failed', {
        fields: fieldErrors,
      }),
      400,
    );
  }

  // ── 5. Unknown / unexpected ───────────────────────────────────────
  logger.error({ err }, 'Unhandled error');

  const message =
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err.message || 'An unexpected error occurred';

  return c.json(errorResponse(ERR.INTERNAL_ERROR, message), 500);
};
