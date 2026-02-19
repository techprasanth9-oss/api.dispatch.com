import type { MiddlewareHandler } from 'hono';
interface RateLimitConfig {
    /** Time window in milliseconds. */
    windowMs: number;
    /** Maximum requests allowed within the window. */
    max: number;
    /** Redis key prefix — use a unique one per route group. */
    keyPrefix: string;
}
/**
 * Redis sliding-window rate limiter using sorted sets.
 *
 * How it works:
 *   - Each request adds a timestamped entry to a sorted set keyed by IP (or user).
 *   - Entries older than `windowMs` are pruned.
 *   - If the remaining count exceeds `max`, the request is rejected with 429.
 *   - All operations run in a single MULTI/EXEC for atomicity.
 *
 * Usage in routes:
 *
 *   app.use('/auth/*', rateLimiter({ windowMs: 60_000, max: 10, keyPrefix: 'rl:auth' }));
 */
export declare function rateLimiter(config: RateLimitConfig): MiddlewareHandler;
export {};
