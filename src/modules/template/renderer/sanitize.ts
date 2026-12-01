import sanitizeHtml from 'sanitize-html';

// ── HTML / URL sanitisation for user content ────────────────────────
// Every piece of user text that reaches the compiled email goes through
// one of these. Variables ({{name}} / {{name|fallback}}) survive as plain
// text and are substituted later with HTML-escaped values.

const SAFE_URL = /^(https?:|mailto:|tel:|#|\{\{)/i;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Allow only http(s), mailto, tel, anchors and variable tokens. */
export function safeUrl(url: string | undefined | null, fallback = '#'): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return fallback;
  if (SAFE_URL.test(trimmed)) return trimmed;
  // Bare domains ("example.com") are common in pasted links
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(trimmed)) return `https://${trimmed}`;
  return fallback;
}

/** Image sources may additionally be inline data images. */
export function safeImageSrc(src: string | undefined | null): string {
  const trimmed = (src ?? '').trim();
  if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(trimmed)) return trimmed;
  return /^(https?:|\{\{)/i.test(trimmed) ? trimmed : '';
}

const INLINE_STYLES: sanitizeHtml.IOptions['allowedStyles'] = {
  '*': {
    color: [/^#[0-9a-f]{3,8}$/i, /^rgb\([\d\s,.%]+\)$/i],
    'background-color': [/^#[0-9a-f]{3,8}$/i, /^rgb\([\d\s,.%]+\)$/i],
    'font-weight': [/^(normal|bold|[1-9]00)$/],
    'font-style': [/^(normal|italic)$/],
    'font-size': [/^\d{1,3}(px|em|%)$/],
    'text-decoration': [/^(none|underline|line-through)$/],
  },
};

/** Rich text from the inline editor: inline formatting + links only. */
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['b', 'strong', 'i', 'em', 'u', 's', 'strike', 'a', 'br', 'span', 'sup', 'sub', 'code'],
    allowedAttributes: { a: ['href', 'target', 'title'], span: ['style'] },
    allowedStyles: INLINE_STYLES,
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, href: safeUrl(attribs.href), target: '_blank' },
      }),
    },
  });
}

/**
 * Custom HTML block: a broad email-friendly allowlist, but never script,
 * event handlers, forms, iframes or javascript: URLs.
 */
export function sanitizeCustomHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img', 'center', 'font', 'span', 'div', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'u', 's', 'sup', 'sub',
    ]),
    allowedAttributes: {
      '*': ['style', 'class', 'align', 'valign', 'width', 'height', 'bgcolor', 'dir', 'role'],
      a: ['href', 'target', 'title', 'name'],
      img: ['src', 'alt', 'title', 'border'],
      table: ['cellpadding', 'cellspacing', 'border'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
      font: ['color', 'face', 'size'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
    allowProtocolRelative: false,
  });
}
