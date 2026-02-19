export interface AccessTokenPayload {
    userId: string;
}
/**
 * Sign a short-lived JWT access token.
 *
 *   const token = signAccessToken(user._id.toString());
 */
export declare function signAccessToken(userId: string): string;
/**
 * Verify and decode an access token.
 * Throws AppError on expiry or invalid signature.
 */
export declare function verifyAccessToken(token: string): AccessTokenPayload;
/**
 * Generate an opaque refresh token, store it in Redis with TTL.
 * Returns the raw token string (sent to client).
 */
export declare function signRefreshToken(userId: string): Promise<string>;
/**
 * Validate a refresh token against Redis.
 * Returns the userId if valid, throws otherwise.
 * The consumed token is deleted (one-time use / rotation).
 */
export declare function verifyRefreshToken(token: string): Promise<string>;
/**
 * Revoke a specific refresh token (e.g. on logout).
 */
export declare function revokeRefreshToken(token: string): Promise<void>;
