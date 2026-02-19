import type { CompileResult } from '../template.types.js';
/**
 * Compile Editor.js JSON into all output formats:
 * - EJS template (email-safe HTML with <%= var %> syntax)
 * - MJML source (with {{var}} kept as-is)
 * - HTML (compiled from MJML via mjml2html)
 * - Extracted variables list
 */
export declare function compileTemplate(editorData: Record<string, unknown>): CompileResult;
