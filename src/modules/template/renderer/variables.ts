import type { TemplateVariable } from '../template.types.js';

/**
 * Walk all Editor.js blocks and extract {{varName}} patterns.
 * Returns deduplicated TemplateVariable[] with auto-generated labels.
 */
export function extractVariables(editorData: Record<string, unknown>): TemplateVariable[] {
  const vars = new Set<string>();
  const blocks = (editorData?.blocks as Array<Record<string, unknown>>) || [];

  for (const block of blocks) {
    // Stringify the entire data object to catch vars in any field
    const text = JSON.stringify(block.data || {});
    const matches = text.matchAll(/\{\{([a-zA-Z_][a-zA-Z0-9_.]*)\}\}/g);
    for (const match of matches) {
      vars.add(match[1]);
    }
  }

  return Array.from(vars).map((key) => ({
    slug: key,
    name: key
      .split('.')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' '),
    type: 'string',
    defaultValue: null,
  }));
}
