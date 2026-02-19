// ── Editor.js → EJS email template ──────────────────────────────────

interface BlockData {
  text?: string;
  level?: number;
  style?: string;
  items?: string[];
  file?: { url?: string };
  url?: string;
  caption?: string;
  html?: string;
  content?: string[][];
  [key: string]: unknown;
}

interface Block {
  type: string;
  data: BlockData;
}

/** Replace {{varName}} with <%= varName %> */
function convertVarsToEjs(text: string): string {
  return text.replace(/\{\{([a-zA-Z_][a-zA-Z0-9_.]*)\}\}/g, '<%= $1 %>');
}

function renderBlock(block: Block): string {
  const d = block.data;

  switch (block.type) {
    case 'header': {
      const level = d.level ?? 2;
      return `<h${level} style="margin:0 0 12px;">${convertVarsToEjs(d.text ?? '')}</h${level}>`;
    }

    case 'paragraph':
      return `<p style="margin:0 0 16px;line-height:1.6;color:#333333;">${convertVarsToEjs(d.text ?? '')}</p>`;

    case 'list': {
      const tag = d.style === 'ordered' ? 'ol' : 'ul';
      const items = (d.items ?? [])
        .map((item) => `<li>${convertVarsToEjs(item)}</li>`)
        .join('\n          ');
      return `<${tag} style="margin:0 0 16px;padding-left:20px;">\n          ${items}\n        </${tag}>`;
    }

    case 'image': {
      const src = d.file?.url ?? d.url ?? '';
      const alt = d.caption ?? '';
      return `<img src="${convertVarsToEjs(src)}" alt="${convertVarsToEjs(alt)}" style="max-width:100%;height:auto;display:block;margin:0 0 16px;" />`;
    }

    case 'button': {
      const href = d.url ?? '#';
      const text = d.text ?? 'Click here';
      return `<a href="${convertVarsToEjs(href)}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:4px;margin:0 0 16px;">${convertVarsToEjs(text)}</a>`;
    }

    case 'delimiter':
      return '<hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0;" />';

    case 'raw':
      return d.html ?? '';

    case 'quote': {
      const text = convertVarsToEjs(d.text ?? '');
      const caption = d.caption ? `<cite>${convertVarsToEjs(d.caption)}</cite>` : '';
      return `<blockquote style="border-left:3px solid #ccc;padding-left:12px;margin:10px 0 16px;"><p style="margin:0;">${text}</p>${caption}</blockquote>`;
    }

    case 'table': {
      const rows = (d.content ?? [])
        .map(
          (row) =>
            '<tr>' +
            row
              .map((cell) => `<td style="border:1px solid #ddd;padding:8px;">${convertVarsToEjs(cell)}</td>`)
              .join('') +
            '</tr>',
        )
        .join('\n            ');
      return `<table style="width:100%;border-collapse:collapse;margin:0 0 16px;">\n            ${rows}\n          </table>`;
    }

    default:
      return `<div>${JSON.stringify(block.data)}</div>`;
  }
}

/**
 * Convert Editor.js JSON to an EJS email template string
 * wrapped in an email-safe HTML table structure (600px width, inline styles).
 */
export function toEjs(editorData: Record<string, unknown>): string {
  const blocks = (editorData?.blocks ?? []) as Block[];
  const body = blocks.map((b) => `          ${renderBlock(b)}`).join('\n');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;">
    <tr><td align="center" style="padding:20px 0;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;">
        <tr><td style="padding:30px;">
${body}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
