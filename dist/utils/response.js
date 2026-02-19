/**
 * Standard API response builders.
 *
 * Every endpoint returns one of:
 *   success(data, msg)       → { success: true, message, data }
 *   success(data, msg, meta) → { success: true, message, data, meta }  (paginated)
 *   errorResponse(code, msg) → { success: false, error: { code, message } }
 */
export function success(data, message, meta) {
    return {
        success: true,
        message,
        data,
        ...(meta && { meta }),
    };
}
export function errorResponse(code, message, details) {
    return {
        success: false,
        error: {
            code,
            message,
            ...(details && { details }),
        },
    };
}
