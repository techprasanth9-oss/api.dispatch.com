/**
 * Convert Editor.js JSON to an MJML string.
 * {{varName}} placeholders are kept as-is — MJML passes them through.
 */
export declare function toMjml(editorData: Record<string, unknown>): string;
