import type { Context } from 'hono';
import { AppError } from './appError.js';

/**
 * Path parameter that the route definition guarantees. Hono types
 * c.req.param() as possibly undefined when the context isn't tied to a
 * path, so this narrows it and fails loudly if a route is miswired.
 */
export function param(c: Context, name: string): string {
  const value = c.req.param(name);
  if (!value) throw AppError.badRequest('MISSING_PARAM', `Missing path parameter: ${name}`);
  return value;
}
