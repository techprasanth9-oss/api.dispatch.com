// ── Editor.js → MJML email template ─────────────────────────────────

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

/** Wrap inner content in a standard mj-section > mj-column */
function section(inner: string): string {
  return `    <mj-section><mj-column>${inner}</mj-column></mj-section>`;
}

function renderBlock(block: Block): string {
  const d = block.data;

  switch (block.type) {
    case 'header': {
      const level = d.level ?? 2;
      return section(`<mj-text><h${level}>${d.text ?? ''}</h${level}></mj-text>`);
    }

    case 'paragraph':
      return section(`<mj-text>${d.text ?? ''}</mj-text>`);

    case 'list': {
      const tag = d.style === 'ordered' ? 'ol' : 'ul';
      const items = (d.items ?? []).map((item) => `<li>${item}</li>`).join('');
      return section(`<mj-text><${tag}>${items}</${tag}></mj-text>`);
    }

    case 'image': {
      const src = d.file?.url ?? d.url ?? '';
      const alt = d.caption ?? '';
      return section(`<mj-image src="${src}" alt="${alt}" width="600px" />`);
    }

    case 'button': {
      const href = d.url ?? '#';
      const text = d.text ?? 'Click here';
      return section(`<mj-button href="${href}" background-color="#4F46E5">${text}</mj-button>`);
    }

    case 'delimiter':
      return section('<mj-divider border-color="#e0e0e0" />');

    case 'raw':
      return section(`<mj-raw>${d.html ?? ''}</mj-raw>`);

    case 'quote': {
      const text = d.text ?? '';
      const caption = d.caption ? `<cite>${d.caption}</cite>` : '';
      return section(
        `<mj-text><blockquote style="border-left:3px solid #ccc;padding-left:12px;margin:10px 0;"><p>${text}</p>${caption}</blockquote></mj-text>`,
      );
    }

    case 'table': {
      const rows = (d.content ?? [])
        .map(
          (row) =>
            '<tr>' + row.map((cell) => `<td style="padding:8px;">${cell}</td>`).join('') + '</tr>',
        )
        .join('');
      return section(`<mj-table>${rows}</mj-table>`);
    }

    default:
      return section(`<mj-text>${JSON.stringify(block.data)}</mj-text>`);
  }
}

/**
 * Convert Editor.js JSON to an MJML string.
 * {{varName}} placeholders are kept as-is — MJML passes them through.
 */
export function toMjml(editorData: Record<string, unknown>): string {
  const blocks = (editorData?.blocks ?? []) as Block[];
  const body = blocks.map((b) => renderBlock(b)).join('\n');

  return `<mjml>
  <mj-head>
    <mj-attributes>
      <mj-all font-family="Arial, sans-serif" />
      <mj-text font-size="16px" line-height="1.6" color="#333333" />
    </mj-attributes>
  </mj-head>
  <mj-body background-color="#f4f4f4">
${body}
  </mj-body>
</mjml>`;
}
