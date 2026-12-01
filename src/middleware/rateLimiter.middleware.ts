import type { MiddlewareHandler } from 'hono';
import { AppError } from '@/utils/appError.js';

/**
 * In-memory sliding-window rate limiter.
 *
 * Tradeoff: state is per-process, so if you scale to multiple backend
 * instances, each keeps its own counters (limits effectively multiply
 * by instance count). Move to a distributed store (Redis + BullMQ, or
 * a Mongo rateLimit collection) when you scale horizontally.
 *
 * For a single-server dev/pre-launch deployment, this is fine.
 */

interface RateLimitConfig {
  /** Time window in milliseconds. */
  windowMs: number;
  /** Maximum requests allowed within the window. */
  max: number;
  /** Unique key prefix per route group — prevents different routes sharing counters. */
  keyPrefix: string;
}

// Map<key, sorted timestamps within window>
const store = new Map<string, number[]>();

// Sweep stale entries so the map doesn't grow forever. Runs every 60s.
setInterval(() => {
  const now = Date.now();
  const outerBound = 24 * 60 * 60 * 1000; // 24h — anything older is definitely stale
  for (const [key, timestamps] of store) {
    const pruned = timestamps.filter((t) => now - t < outerBound);
    if (pruned.length === 0) store.delete(key);
    else if (pruned.length < timestamps.length) store.set(key, pruned);
  }
}, 60_000).unref?.();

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

    const existing = store.get(key) ?? [];
    const active = existing.filter((t) => t > windowStart);
    const count = active.length;

    if (count >= max) {
      store.set(key, active);
      throw AppError.rateLimited(
        `Rate limit exceeded. Try again in ${Math.ceil(windowMs / 1000)} seconds.`,
      );
    }

    active.push(now);
    store.set(key, active);

    c.header('X-RateLimit-Limit', String(max));
    c.header('X-RateLimit-Remaining', String(Math.max(0, max - count - 1)));
    c.header('X-RateLimit-Reset', String(Math.ceil((now + windowMs) / 1000)));

    await next();
  };
}
