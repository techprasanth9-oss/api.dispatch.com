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
export declare class AppError extends Error {
    readonly code: string;
    readonly statusCode: number;
    readonly details?: Record<string, unknown> | undefined;
    readonly isOperational = true;
    constructor(code: string, message: string, statusCode?: number, details?: Record<string, unknown> | undefined);
    static badRequest(code: string, message: string, details?: Record<string, unknown>): AppError;
    static unauthorized(message?: string): AppError;
    static tokenExpired(message?: string): AppError;
    static tokenInvalid(message?: string): AppError;
    static forbidden(message?: string): AppError;
    static insufficientRole(required: string): AppError;
    static planLimit(resource: string, limit: number): AppError;
    static notFound(resource: string, identifier?: string): AppError;
    static conflict(code: string, message: string): AppError;
    static alreadyExists(resource: string, field: string, value: string): AppError;
    static validation(message: string, details?: Record<string, unknown>): AppError;
    static rateLimited(message?: string): AppError;
    static internal(message?: string): AppError;
    static serviceUnavailable(service: string): AppError;
}
