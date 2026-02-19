/**
 * Generate a URL-safe slug from a string.
 *
 *   toSlug('Welcome Email!')  →  'welcome-email'
 */
export declare function toSlug(text: string): string;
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
export declare function uniqueSlug(text: string, exists: (slug: string) => Promise<boolean>): Promise<string>;
