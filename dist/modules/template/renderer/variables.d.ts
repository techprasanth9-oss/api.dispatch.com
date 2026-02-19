import type { TemplateVariable } from '../template.types.js';
/**
 * Walk all Editor.js blocks and extract {{varName}} patterns.
 * Returns deduplicated TemplateVariable[] with auto-generated labels.
 */
export declare function extractVariables(editorData: Record<string, unknown>): TemplateVariable[];
