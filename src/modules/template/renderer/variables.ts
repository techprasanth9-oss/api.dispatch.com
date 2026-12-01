import type { TemplateVariable } from '../template.types.js';
import { escapeHtml } from './sanitize.js';

// Merge tags: {{first_name}} or {{first_name|there}} (fallback after the pipe).
// The fallback may contain anything except "}" and "|".
export const VAR_PATTERN = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_.]*)\s*(?:\|([^}|]*))?\}\}/g;

/**
 * Find every merge tag in the document (or legacy Editor.js data).
 * Returns deduplicated TemplateVariable[] with auto-generated labels;
 * an inline fallback becomes the variable's default value.
 */
export function extractVariables(data: unknown): TemplateVariable[] {
  const vars = new Map<string, string | null>();
  const text = JSON.stringify(data ?? {});

  for (const match of text.matchAll(VAR_PATTERN)) {
    const [, key, fallback] = match;
    if (!vars.has(key) || (vars.get(key) === null && fallback)) {
      vars.set(key, fallback?.trim() || null);
    }
  }

  return Array.from(vars, ([key, defaultValue]) => ({
    slug: key,
    name: key
      .split(/[._]/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' '),
    type: 'string',
    defaultValue,
  }));
}

/**
 * Replace merge tags in compiled HTML. Values are HTML-escaped, so a
 * value can never inject markup. Precedence: provided value → inline
 * fallback → variable default → empty string.
 */
export function substituteVariables(
  html: string,
  values: Record<string, string> = {},
  defaults: TemplateVariable[] = [],
): string {
  const defaultMap = new Map(defaults.map((v) => [v.slug, v.defaultValue]));
  return html.replace(VAR_PATTERN, (_m, key: string, fallback?: string) => {
    const value = values[key] ?? (fallback?.trim() || undefined) ?? defaultMap.get(key) ?? '';
    return escapeHtml(String(value));
  });
}

/**
 * Convert merge tags to EJS output tags for the "ejs" export format.
 * Literal "<%" sequences are neutralised first so the exported template
 * can only ever print variables, never execute code.
 */
export function toEjsSyntax(html: string): string {
  return html
    .replace(/<%/g, '&lt;%')
    .replace(/%>/g, '%&gt;')
    .replace(VAR_PATTERN, (_m, key: string, fallback?: string) =>
      fallback
        ? `<%= typeof ${key.split('.')[0]} !== 'undefined' && ${key} ? ${key} : ${JSON.stringify(fallback.trim())} %>`
        : `<%= ${key} %>`,
    );
}
