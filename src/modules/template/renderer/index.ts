import mjml2html from 'mjml';
import logger from '@/utils/logger.js';
import { env } from '@/config/env.js';
import type { CompileResult } from '../template.types.js';
import { emailDocumentSchema, isMailixDocument, type EmailDocument } from './document.js';
import { fromEditorJs } from './fromEditorJs.js';
import { toMjml } from './toMjml.js';
import { extractVariables, toEjsSyntax } from './variables.js';

export { substituteVariables } from './variables.js';
export type { EmailDocument } from './document.js';

// Gmail clips messages whose HTML exceeds ~102KB
const GMAIL_CLIP_BYTES = 102 * 1024;

/** Normalise stored editor data (new document or legacy Editor.js) into a document. */
export function toDocument(editorData: Record<string, unknown>): EmailDocument {
  if (isMailixDocument(editorData)) return emailDocumentSchema.parse(editorData);
  return fromEditorJs(editorData);
}

/** Crude but dependable HTML → plain-text for the text/plain MIME part. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(style|head|title)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, text: string) => {
      const label = text.replace(/<[^>]+>/g, '').trim();
      return label && label !== href ? `${label} (${href})` : href;
    })
    .replace(/<(br|\/p|\/h[1-6]|\/li|\/tr|\/div)[^>]*>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

/**
 * Compile stored editor data into every output format:
 * - MJML source and table-based HTML (merge tags kept as {{var}})
 * - EJS export (merge tags as <%= var %>, never evaluated server-side)
 * - Plain-text alternative
 * - Extracted variables and size stats
 */
export function compileTemplate(editorData: Record<string, unknown>): CompileResult {
  const doc = toDocument(editorData);
  const publicBaseUrl = (env.PUBLIC_API_URL ?? `http://localhost:${env.PORT}`).replace(/\/$/, '');
  const compiledMjml = toMjml(doc, { publicBaseUrl });

  // mjml v4 is synchronous; @types/mjml describes the v5 async signature
  const mjmlResult = mjml2html(compiledMjml, { validationLevel: 'soft' }) as unknown as {
    html: string;
    errors?: Array<{ formattedMessage: string }>;
  };
  const compiledHtml = mjmlResult.html;
  if (mjmlResult.errors?.length) {
    logger.warn({ errors: mjmlResult.errors.map((e) => e.formattedMessage) }, 'MJML compilation warnings');
  }

  const htmlBytes = Buffer.byteLength(compiledHtml, 'utf8');
  return {
    compiledEjs: toEjsSyntax(compiledHtml),
    compiledMjml,
    compiledHtml,
    compiledText: htmlToText(compiledHtml),
    // Include tags that only appear in generated markup (e.g. the footer block's links)
    variables: extractVariables([doc, compiledHtml]),
    stats: { htmlBytes, gmailClipped: htmlBytes > GMAIL_CLIP_BYTES },
  };
}
