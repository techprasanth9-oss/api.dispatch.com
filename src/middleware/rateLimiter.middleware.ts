import type { MiddlewareHandler } from 'hono';
import { redis } from '@/config/redis.js';
import { AppError } from '@/utils/appError.js';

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
export function rateLimiter(config: RateLimitConfig): MiddlewareHandler {
  const { windowMs, max, keyPrefix } = config;

  return async (c, next) => {
    const identifier =
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
      c.req.header('x-real-ip') ??
      'unknown';

    const key = `${keyPrefix}:${identifier}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    const pipeline = redis.multi();

    // Remove entries outside the window
    pipeline.zremrangebyscore(key, 0, windowStart);

    // Count entries remaining in the window
    pipeline.zcard(key);

    // Add current request
    pipeline.zadd(key, now, `${now}:${Math.random()}`);

    // Set key expiry so it doesn't linger forever
    pipeline.pexpire(key, windowMs);

    const results = await pipeline.exec();

    // results[1] = [err, count] from zcard
    const count = (results?.[1]?.[1] as number) ?? 0;

    if (count >= max) {
      throw AppError.rateLimited(
        `Rate limit exceeded. Try again in ${Math.ceil(windowMs / 1000)} seconds.`,
      );
    }

    // Set headers so clients can self-throttle
    c.header('X-RateLimit-Limit', String(max));
    c.header('X-RateLimit-Remaining', String(Math.max(0, max - count - 1)));
    c.header('X-RateLimit-Reset', String(Math.ceil((now + windowMs) / 1000)));

    await next();
  };
}
