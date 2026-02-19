/**
 * Centralized error codes.
 *
 * Naming convention:  DOMAIN_ACTION  (e.g. TEMPLATE_NOT_FOUND)
 * Usage: throw AppError.notFound('Template')          → auto-generates TEMPLATE_NOT_FOUND
 *        throw new AppError(ERR.OTP_EXPIRED, '...', 400)  → explicit code
 *
 * This registry is for documentation and autocomplete — the AppError class
 * does NOT enforce that codes come from here, so domain modules can define
 * their own ad-hoc codes without touching this file.
 */
export declare const ERR: {
    readonly UNAUTHORIZED: "UNAUTHORIZED";
    readonly TOKEN_EXPIRED: "TOKEN_EXPIRED";
    readonly TOKEN_INVALID: "TOKEN_INVALID";
    readonly REFRESH_TOKEN_INVALID: "REFRESH_TOKEN_INVALID";
    readonly OTP_EXPIRED: "OTP_EXPIRED";
    readonly OTP_INVALID: "OTP_INVALID";
    readonly OTP_MAX_ATTEMPTS: "OTP_MAX_ATTEMPTS";
    readonly OTP_RATE_LIMITED: "OTP_RATE_LIMITED";
    readonly ACCOUNT_SUSPENDED: "ACCOUNT_SUSPENDED";
    readonly FORBIDDEN: "FORBIDDEN";
    readonly INSUFFICIENT_ROLE: "INSUFFICIENT_ROLE";
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
    readonly USER_NOT_FOUND: "USER_NOT_FOUND";
    readonly WORKSPACE_NOT_FOUND: "WORKSPACE_NOT_FOUND";
    readonly TEMPLATE_NOT_FOUND: "TEMPLATE_NOT_FOUND";
    readonly CATEGORY_NOT_FOUND: "CATEGORY_NOT_FOUND";
    readonly BLOCK_NOT_FOUND: "BLOCK_NOT_FOUND";
    readonly ASSET_NOT_FOUND: "ASSET_NOT_FOUND";
    readonly MEMBER_NOT_FOUND: "MEMBER_NOT_FOUND";
    readonly SUBSCRIPTION_NOT_FOUND: "SUBSCRIPTION_NOT_FOUND";
    readonly EMAIL_ALREADY_EXISTS: "EMAIL_ALREADY_EXISTS";
    readonly SLUG_ALREADY_EXISTS: "SLUG_ALREADY_EXISTS";
    readonly MEMBER_ALREADY_EXISTS: "MEMBER_ALREADY_EXISTS";
    readonly INVITE_ALREADY_SENT: "INVITE_ALREADY_SENT";
    readonly WORKSPACE_SUSPENDED: "WORKSPACE_SUSPENDED";
    readonly CANNOT_REMOVE_OWNER: "CANNOT_REMOVE_OWNER";
    readonly OWNER_TRANSFER_FAILED: "OWNER_TRANSFER_FAILED";
    readonly PLAN_LIMIT: "PLAN_LIMIT";
    readonly TEMPLATE_LIMIT: "TEMPLATE_LIMIT";
    readonly MEMBER_LIMIT: "MEMBER_LIMIT";
    readonly EXPORT_LIMIT: "EXPORT_LIMIT";
    readonly RATE_LIMITED: "RATE_LIMITED";
    readonly FILE_REQUIRED: "FILE_REQUIRED";
    readonly INVALID_FILE_TYPE: "INVALID_FILE_TYPE";
    readonly FILE_TOO_LARGE: "FILE_TOO_LARGE";
    readonly TEMPLATE_NOT_PUBLISHED: "TEMPLATE_NOT_PUBLISHED";
    readonly PAYMENT_FAILED: "PAYMENT_FAILED";
    readonly WEBHOOK_INVALID: "WEBHOOK_INVALID";
    readonly ALREADY_CANCELLED: "ALREADY_CANCELLED";
    readonly INVALID_SIGNATURE: "INVALID_SIGNATURE";
    readonly TOKEN_MISSING: "TOKEN_MISSING";
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
    readonly SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE";
};
export type ErrorCode = (typeof ERR)[keyof typeof ERR];
