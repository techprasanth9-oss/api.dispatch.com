/**
 * Escape user input for use inside a RegExp / Mongo $regex, so a search
 * box can't inject patterns (or catastrophic backtracking).
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
