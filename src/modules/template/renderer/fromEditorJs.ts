import { nanoid } from 'nanoid';
import { DEFAULT_SETTINGS, type Block, type EmailDocument } from './document.js';

// ── Legacy Editor.js → Mailix document ──────────────────────────────
// Templates created before the block builder stored Editor.js JSON.
// They are converted on read/compile so old templates keep working;
// the builder saves them back in the new format on the next edit.

interface EditorJsBlock {
  type: string;
  data: Record<string, any>;
}

function convertBlock(b: EditorJsBlock): Block | null {
  const d = b.data ?? {};
  const id = nanoid(10);

  switch (b.type) {
    case 'header':
      return { id, type: 'heading', html: String(d.text ?? ''), level: Math.min(3, Math.max(1, Number(d.level) || 2)) as 1 | 2 | 3 };
    case 'paragraph':
      return { id, type: 'text', html: String(d.text ?? '') };
    case 'list':
      return {
        id,
        type: 'list',
        ordered: d.style === 'ordered',
        items: (d.items ?? []).map((i: unknown) =>
          typeof i === 'string' ? i : String((i as { content?: string })?.content ?? ''),
        ),
      };
    case 'image':
      return { id, type: 'image', src: String(d.file?.url ?? d.url ?? ''), alt: String(d.caption ?? '') };
    case 'button':
      return { id, type: 'button', text: String(d.text ?? 'Click here'), href: String(d.url ?? '#') };
    case 'delimiter':
      return { id, type: 'divider' };
    case 'raw':
      return { id, type: 'html', html: String(d.html ?? '') };
    case 'quote':
      return {
        id,
        type: 'text',
        html: `<i>${d.text ?? ''}</i>${d.caption ? `<br>— ${d.caption}` : ''}`,
      };
    case 'table': {
      const rows = (d.content ?? []) as string[][];
      const html = `<table style="width:100%;border-collapse:collapse;">${rows
        .map((r) => `<tr>${r.map((c) => `<td style="border:1px solid #ddd;padding:8px;">${c}</td>`).join('')}</tr>`)
        .join('')}</table>`;
      return { id, type: 'html', html };
    }
    default:
      return null;
  }
}

export function fromEditorJs(editorData: Record<string, unknown>): EmailDocument {
  const blocks = ((editorData?.blocks ?? []) as EditorJsBlock[])
    .map(convertBlock)
    .filter((b): b is Block => b !== null);

  return {
    format: 'mailix',
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    sections: [
      {
        id: nanoid(10),
        padding: { top: 32, right: 32, bottom: 32, left: 32 },
        columns: [{ id: nanoid(10), blocks }],
      },
    ],
  };
}
