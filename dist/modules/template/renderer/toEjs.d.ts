/**
 * Convert Editor.js JSON to an EJS email template string
 * wrapped in an email-safe HTML table structure (600px width, inline styles).
 */
export declare function toEjs(editorData: Record<string, unknown>): string;
