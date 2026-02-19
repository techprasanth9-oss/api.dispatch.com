import { ERR } from '@/constants/errors.js';

/**
 * Application error base class.
 *
 * Throwing an AppError anywhere in a service guarantees the global error
 * middleware will return a well-structured JSON response with the right
 * HTTP status code — no try/catch boilerplate in controllers.
 *
 * Three ways to use:
 *
 *   1. Static factories (preferred for common patterns):
 *        throw AppError.notFound('Template', slug);
 *        throw AppError.forbidden('Only the owner can delete a workspace');
 *
 *   2. Direct construction (for domain-specific codes):
 *        throw new AppError('CUSTOM_CODE', 'message', 422, { field: 'x' });
 *
 *   3. ERR constant reference (autocomplete without magic strings):
 *        throw new AppError(ERR.OTP_EXPIRED, 'OTP has expired', 400);
 */
export class AppError extends Error {
  public readonly isOperational = true;

  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }

  // ── 400 Bad Request ──────────────────────────────────────────────

  static badRequest(code: string, message: string, details?: Record<string, unknown>) {
    return new AppError(code, message, 400, details);
  }

  // ── 401 Unauthorized ─────────────────────────────────────────────

  static unauthorized(message = 'Authentication required') {
    return new AppError(ERR.UNAUTHORIZED, message, 401);
  }

  static tokenExpired(message = 'Token has expired') {
    return new AppError(ERR.TOKEN_EXPIRED, message, 401);
  }

  static tokenInvalid(message = 'Invalid token') {
    return new AppError(ERR.TOKEN_INVALID, message, 401);
  }

  // ── 403 Forbidden ────────────────────────────────────────────────

  static forbidden(message = 'You do not have permission to perform this action') {
    return new AppError(ERR.FORBIDDEN, message, 403);
  }

  static insufficientRole(required: string) {
    return new AppError(
      ERR.INSUFFICIENT_ROLE,
      `This action requires the '${required}' role or higher`,
      403,
    );
  }

  static planLimit(resource: string, limit: number) {
    const limitStr = limit === -1 ? 'unlimited' : String(limit);
    return new AppError(
      ERR.PLAN_LIMIT,
      `Plan limit reached: maximum ${limitStr} ${resource}. Upgrade to increase your limit.`,
      403,
      { resource, limit },
    );
  }

  // ── 404 Not Found ────────────────────────────────────────────────

  static notFound(resource: string, identifier?: string) {
    const code = `${resource.toUpperCase().replace(/\s+/g, '_')}_NOT_FOUND`;
    const message = identifier
      ? `${resource} '${identifier}' not found`
      : `${resource} not found`;
    return new AppError(code, message, 404);
  }

  // ── 409 Conflict ─────────────────────────────────────────────────

  static conflict(code: string, message: string) {
    return new AppError(code, message, 409);
  }

  static alreadyExists(resource: string, field: string, value: string) {
    const code = `${resource.toUpperCase().replace(/\s+/g, '_')}_ALREADY_EXISTS`;
    return new AppError(code, `${resource} with ${field} '${value}' already exists`, 409, {
      field,
      value,
    });
  }

  // ── 422 Unprocessable Entity ──────────────────────────────────────

  static validation(message: string, details?: Record<string, unknown>) {
    return new AppError(ERR.VALIDATION_ERROR, message, 422, details);
  }

  // ── 429 Too Many Requests ─────────────────────────────────────────

  static rateLimited(message = 'Too many requests, please try again later') {
    return new AppError(ERR.RATE_LIMITED, message, 429);
  }

  // ── 500 Internal ──────────────────────────────────────────────────

  static internal(message = 'An unexpected error occurred') {
    return new AppError(ERR.INTERNAL_ERROR, message, 500);
  }

  // ── 503 Service Unavailable ───────────────────────────────────────

  static serviceUnavailable(service: string) {
    return new AppError(
      ERR.SERVICE_UNAVAILABLE,
      `${service} is currently unavailable`,
      503,
    );
  }
}
