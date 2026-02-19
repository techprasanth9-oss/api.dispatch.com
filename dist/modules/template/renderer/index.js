import { toEjs } from './toEjs.js';
import { toMjml } from './toMjml.js';
import { extractVariables } from './variables.js';
import mjml2html from 'mjml';
import logger from '../../../utils/logger.js';
/**
 * Compile Editor.js JSON into all output formats:
 * - EJS template (email-safe HTML with <%= var %> syntax)
 * - MJML source (with {{var}} kept as-is)
 * - HTML (compiled from MJML via mjml2html)
 * - Extracted variables list
 */
export function compileTemplate(editorData) {
    const variables = extractVariables(editorData);
    const compiledEjs = toEjs(editorData);
    const compiledMjml = toMjml(editorData);
    const mjmlResult = mjml2html(compiledMjml, { validationLevel: 'soft' });
    const compiledHtml = mjmlResult.html;
    if (mjmlResult.errors?.length) {
        logger.warn({ errors: mjmlResult.errors }, 'MJML compilation warnings');
    }
    return { compiledEjs, compiledMjml, compiledHtml, variables };
}
