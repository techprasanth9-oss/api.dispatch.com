import slugify from 'slugify';
import { nanoid } from 'nanoid';

/**
 * Generate a URL-safe slug from a string.
 *
 *   toSlug('Welcome Email!')  →  'welcome-email'
 */
export function toSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, trim: true });
}

/**
 * Generate a unique slug within a collection.
 *
 * Calls `exists(candidateSlug)` to check for collisions.
 * On collision, appends a random 4-char suffix and re-checks (up to 5 tries).
 *
 * Usage in a service:
 *
 *   const slug = await uniqueSlug('Welcome Email', async (s) =>
 *     !!(await TemplateModel.findOne({ workspaceId, slug: s }))
 *   );
 */
export async function uniqueSlug(
  text: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const base = toSlug(text);
  if (!(await exists(base))) return base;

  for (let i = 0; i < 5; i++) {
    const candidate = `${base}-${nanoid(4)}`;
    if (!(await exists(candidate))) return candidate;
  }

  // Extremely unlikely — 5 collisions on random 4-char suffixes
  return `${base}-${nanoid(8)}`;
}
