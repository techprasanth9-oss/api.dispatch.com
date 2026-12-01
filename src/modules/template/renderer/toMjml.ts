import type { Block, Column, EmailDocument, Section, Spacing } from './document.js';
import { VAR_PATTERN } from './variables.js';
import { escapeHtml, safeImageSrc, safeUrl, sanitizeCustomHtml, sanitizeRichText } from './sanitize.js';

// ── Mailix document → MJML ──────────────────────────────────────────
// MJML turns this into table-based HTML with Outlook (MSO) fallbacks and
// mobile stacking. All attribute values are escaped; all rich text is
// sanitised. Nothing here is ever evaluated as a template language.

const attr = (value: string | number) => escapeHtml(String(value));

const pad = (s: Spacing | undefined, fallback = '0px') =>
  s ? `${s.top}px ${s.right}px ${s.bottom}px ${s.left}px` : fallback;

/** Build an attribute string, skipping undefined values. */
function attrs(map: Record<string, string | number | undefined | null | false>): string {
  return Object.entries(map)
    .filter(([, v]) => v !== undefined && v !== null && v !== false && v !== '')
    .map(([k, v]) => ` ${k}="${attr(v as string | number)}"`)
    .join('');
}

function hideClass(hideOn: 'mobile' | 'desktop' | null | undefined): string | undefined {
  if (hideOn === 'mobile') return 'mx-hide-mobile';
  if (hideOn === 'desktop') return 'mx-hide-desktop';
  return undefined;
}

const SOCIAL_ICON_NAME: Record<string, string> = {
  facebook: 'facebook-noshare',
  twitter: 'twitter-noshare',
  x: 'x-noshare',
  instagram: 'instagram',
  linkedin: 'linkedin-noshare',
  youtube: 'youtube',
  pinterest: 'pinterest-noshare',
  github: 'github',
  dribbble: 'dribbble',
  medium: 'medium',
  tiktok: 'web',
  web: 'web',
};

export interface RenderContext {
  /** Public base URL of the API, for timer/QR images and .ics links. */
  publicBaseUrl: string;
}

// ── Helpers for the interactive blocks ──────────────────────────────

/** URL-encode literal text but keep {{merge_tags}} intact for later substitution. */
function encodeKeepingTags(value: string): string {
  let out = '';
  let last = 0;
  for (const m of value.matchAll(VAR_PATTERN)) {
    out += encodeURIComponent(value.slice(last, m.index)) + m[0];
    last = (m.index ?? 0) + m[0].length;
  }
  return out + encodeURIComponent(value.slice(last));
}

const hexParam = (c: string | undefined, fallback: string) => (c ?? fallback).replace('#', '').slice(0, 6);

/** Row of bulletproof table buttons (works in Outlook). */
function buttonRow(
  buttons: Array<{ text: string; href: string; variant: 'filled' | 'outline'; backgroundColor?: string; textColor?: string }>,
  opts: { align: string; radius: number; fontSize: number; fontFamily: string; defaultColor: string },
): string {
  const cells = buttons
    .map((b) => {
      const color = b.backgroundColor ?? opts.defaultColor;
      const filled = b.variant === 'filled';
      const bg = filled ? color : 'transparent';
      const text = b.textColor ?? (filled ? '#ffffff' : color);
      return `<td style="padding:4px 6px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${attr(filled ? color : '')}" style="border-radius:${opts.radius}px;background-color:${attr(bg)};border:2px solid ${attr(color)};"><a href="${attr(safeUrl(b.href))}" target="_blank" style="display:inline-block;padding:10px 20px;font-family:${attr(opts.fontFamily)};font-size:${opts.fontSize}px;font-weight:600;line-height:1.2;color:${attr(text)};text-decoration:none;border-radius:${opts.radius}px;">${escapeHtml(b.text)}</a></td></tr></table></td>`;
    })
    .join('');
  return `<table role="presentation" align="${attr(opts.align)}" cellpadding="0" cellspacing="0"><tr>${cells}</tr></table>`;
}

const ICON_GLYPH: Record<string, string> = { check: '✓', cross: '✕', star: '★', arrow: '→', dot: '•' };

function calendarDate(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function calendarLinks(
  b: { title: string; start: string; durationMinutes: number; location?: string; details?: string },
  base: string,
): Record<string, { label: string; href: string }> {
  const start = new Date(b.start);
  const end = new Date(start.getTime() + b.durationMinutes * 60_000);
  const q = (params: Record<string, string | undefined>) =>
    Object.entries(params)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
      .join('&');
  const outlook = (host: string) =>
    `https://${host}/calendar/0/deeplink/compose?${q({ path: '/calendar/action/compose', rru: 'addevent', subject: b.title, startdt: start.toISOString(), enddt: end.toISOString(), location: b.location, body: b.details })}`;
  return {
    google: { label: 'Google', href: `https://calendar.google.com/calendar/render?${q({ action: 'TEMPLATE', text: b.title, dates: `${calendarDate(start)}/${calendarDate(end)}`, location: b.location, details: b.details })}` },
    outlook: { label: 'Outlook.com', href: outlook('outlook.live.com') },
    office365: { label: 'Office 365', href: outlook('outlook.office.com') },
    yahoo: { label: 'Yahoo', href: `https://calendar.yahoo.com/?${q({ v: '60', title: b.title, st: calendarDate(start), et: calendarDate(end), in_loc: b.location, desc: b.details })}` },
    apple: { label: 'Apple / iCal', href: `${base}/api/v1/public/calendar.ics?${q({ title: b.title, start: start.toISOString(), end: end.toISOString(), location: b.location, details: b.details })}` },
  };
}

function renderBlock(block: Block, doc: EmailDocument, ctx: RenderContext): string {
  const s = doc.settings;
  const common = {
    padding: pad(block.padding, '8px 0px'),
    'css-class': hideClass(block.hideOn),
  };

  switch (block.type) {
    case 'text':
      return `<mj-text${attrs({
        ...common,
        align: block.align,
        'font-size': block.fontSize ? `${block.fontSize}px` : undefined,
        'line-height': block.lineHeight,
        color: block.color,
        'font-family': block.fontFamily,
      })}>${sanitizeRichText(block.html)}</mj-text>`;

    case 'heading': {
      const defaultSize = { 1: 32, 2: 24, 3: 20 }[block.level];
      const tag = `h${block.level}`;
      return `<mj-text${attrs({
        ...common,
        align: block.align,
        'font-size': `${block.fontSize ?? defaultSize}px`,
        'line-height': 1.25,
        color: block.color ?? s.headingColor,
        'font-family': block.fontFamily ?? s.headingFontFamily,
        'font-weight': block.fontWeight ?? '700',
      })}><${tag} style="margin:0;font-size:inherit;font-weight:inherit;line-height:inherit;">${sanitizeRichText(block.html)}</${tag}></mj-text>`;
    }

    case 'list': {
      const tag = block.ordered ? 'ol' : 'ul';
      const items = block.items.map((i) => `<li style="margin:0 0 6px;">${sanitizeRichText(i)}</li>`).join('');
      return `<mj-text${attrs({
        ...common,
        'font-size': block.fontSize ? `${block.fontSize}px` : undefined,
        color: block.color,
      })}><${tag} style="margin:0;padding-left:24px;">${items}</${tag}></mj-text>`;
    }

    case 'button':
      return `<mj-button${attrs({
        ...common,
        href: safeUrl(block.href),
        align: block.align ?? 'center',
        'background-color': block.backgroundColor ?? s.linkColor,
        color: block.textColor ?? '#ffffff',
        'border-radius': `${block.borderRadius ?? 6}px`,
        'font-size': `${block.fontSize ?? 16}px`,
        'font-weight': block.fontWeight ?? '600',
        'inner-padding': pad(block.innerPadding, '12px 24px'),
        width: block.fullWidth ? '100%' : undefined,
      })}>${escapeHtml(block.text)}</mj-button>`;

    case 'image': {
      const src = safeImageSrc(block.src);
      if (!src) return '';
      return `<mj-image${attrs({
        ...common,
        src,
        alt: block.alt,
        href: block.href ? safeUrl(block.href) : undefined,
        width: block.width ? `${block.width}px` : undefined,
        align: block.align ?? 'center',
        'border-radius': block.borderRadius ? `${block.borderRadius}px` : undefined,
      })} />`;
    }

    case 'video': {
      const src = safeImageSrc(block.thumbnailUrl);
      if (!src) return '';
      return `<mj-image${attrs({ ...common, src, alt: block.alt || 'Play video', href: safeUrl(block.href) })} />`;
    }

    case 'divider':
      return `<mj-divider${attrs({
        ...common,
        'border-color': block.color ?? '#e4e4e7',
        'border-width': `${block.thickness ?? 1}px`,
        'border-style': block.style ?? 'solid',
        width: `${block.width ?? 100}%`,
      })} />`;

    case 'spacer':
      return `<mj-spacer${attrs({ height: `${block.height}px`, 'css-class': common['css-class'] })} />`;

    case 'social': {
      const els = block.links
        .map(
          (l) =>
            `<mj-social-element${attrs({ name: SOCIAL_ICON_NAME[l.network], href: safeUrl(l.href) })}></mj-social-element>`,
        )
        .join('');
      return `<mj-social${attrs({
        ...common,
        align: block.align ?? 'center',
        'icon-size': `${block.iconSize ?? 28}px`,
        mode: 'horizontal',
      })}>${els}</mj-social>`;
    }

    case 'menu': {
      const color = block.color ?? s.textColor;
      const size = block.fontSize ?? 14;
      const links = block.items
        .map(
          (i) =>
            `<a href="${attr(safeUrl(i.href))}" target="_blank" style="color:${attr(color)};text-decoration:none;font-size:${size}px;padding:0 10px;">${escapeHtml(i.label)}</a>`,
        )
        .join('');
      return `<mj-text${attrs({ ...common, align: block.align ?? 'center' })}>${links}</mj-text>`;
    }

    case 'html':
      return `<mj-text${attrs(common)}>${sanitizeCustomHtml(block.html)}</mj-text>`;

    case 'table': {
      const border = block.borderColor ?? '#e4e4e7';
      const cellPad = block.cellPadding ?? 10;
      const rows = block.rows
        .map((row, ri) => {
          const isHeader = block.headerRow && ri === 0;
          const stripe = !isHeader && block.striped && (ri - (block.headerRow ? 1 : 0)) % 2 === 1;
          const cells = row
            .map((cell, ci) => {
              const tag = isHeader ? 'th' : 'td';
              const style = [
                `padding:${cellPad}px`,
                `text-align:${block.columnAlign?.[ci] ?? 'left'}`,
                block.bordered ? `border:1px solid ${border}` : `border-bottom:1px solid ${border}`,
                isHeader ? `background-color:${block.headerBackgroundColor ?? '#f4f4f5'}` : stripe ? `background-color:${block.stripeColor ?? '#fafafa'}` : '',
                isHeader ? `color:${block.headerTextColor ?? s.headingColor ?? s.textColor};font-weight:700` : '',
              ]
                .filter(Boolean)
                .join(';');
              return `<${tag}${isHeader ? ' scope="col"' : ''} style="${attr(style)}">${sanitizeRichText(cell)}</${tag}>`;
            })
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      return `<mj-table${attrs({
        ...common,
        width: '100%',
        'font-size': `${block.fontSize ?? 14}px`,
        color: block.textColor ?? s.textColor,
        'line-height': 1.4,
        border: block.bordered ? `1px solid ${border}` : 'none',
        cellpadding: 0,
        cellspacing: 0,
      })}>${rows}</mj-table>`;
    }

    case 'coupon': {
      const color = block.textColor ?? s.textColor;
      const label = block.label ? `<div style="font-size:13px;margin:0 0 6px;color:${attr(color)};">${escapeHtml(block.label)}</div>` : '';
      return `<mj-text${attrs({ ...common, align: block.align ?? 'center' })}><table role="presentation" align="${attr(block.align ?? 'center')}" cellpadding="0" cellspacing="0" style="border-collapse:separate;"><tr><td style="padding:14px 28px;border:2px dashed ${attr(block.borderColor ?? s.linkColor)};background-color:${attr(block.backgroundColor ?? '#ffffff')};border-radius:6px;text-align:center;">${label}<div style="font-family:'Courier New',Courier,monospace;font-size:${block.fontSize ?? 24}px;font-weight:700;letter-spacing:3px;color:${attr(color)};">${escapeHtml(block.code)}</div></td></tr></table></mj-text>`;
    }

    case 'quote': {
      const cite = block.citation ? `<div style="margin-top:10px;font-size:14px;font-style:normal;opacity:0.75;">— ${escapeHtml(block.citation)}</div>` : '';
      return `<mj-text${attrs(common)}><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-left:4px solid ${attr(block.accentColor ?? s.linkColor)};padding:4px 0 4px 18px;font-size:${block.fontSize ?? 18}px;line-height:1.5;font-style:italic;color:${attr(block.color ?? s.textColor)};">${sanitizeRichText(block.html)}${cite}</td></tr></table></mj-text>`;
    }

    case 'signature': {
      const img = safeImageSrc(block.imageUrl);
      const photo = img
        ? `<td width="56" style="padding-right:14px;vertical-align:middle;"><img src="${attr(img)}" alt="${attr(block.name)}" width="56" height="56" style="display:block;width:56px;height:56px;border-radius:28px;object-fit:cover;" /></td>`
        : '';
      const title = block.title ? `<div style="font-size:14px;opacity:0.75;">${escapeHtml(block.title)}</div>` : '';
      return `<mj-text${attrs(common)}><table role="presentation" align="${attr(block.align ?? 'left')}" cellpadding="0" cellspacing="0"><tr>${photo}<td style="vertical-align:middle;"><div style="font-size:16px;font-weight:700;">${escapeHtml(block.name)}</div>${title}</td></tr></table></mj-text>`;
    }

    case 'progress': {
      const value = Math.round(block.value);
      const h = block.height ?? 8;
      const label = block.label ? `<div style="font-size:13px;margin:0 0 6px;">${escapeHtml(block.label)}</div>` : '';
      const fill = value > 0 ? `<td width="${value}%" style="background-color:${attr(block.color ?? s.linkColor)};height:${h}px;line-height:${h}px;font-size:1px;">&nbsp;</td>` : '';
      const rest = value < 100 ? `<td style="background-color:${attr(block.trackColor ?? '#e4e4e7')};height:${h}px;line-height:${h}px;font-size:1px;">&nbsp;</td>` : '';
      return `<mj-text${attrs(common)}>${label}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:${h}px;overflow:hidden;"><tr>${fill}${rest}</tr></table></mj-text>`;
    }

    case 'rating': {
      const color = block.color ?? s.linkColor;
      const scores = block.mode === 'nps' ? Array.from({ length: 11 }, (_, i) => i) : [1, 2, 3, 4, 5];
      const scoreUrl = (n: number) => safeUrl(`${block.url}${block.url.includes('?') ? '&' : '?'}score=${n}`);
      const cells = scores
        .map((n) => {
          const href = attr(scoreUrl(n));
          if (block.mode === 'stars') {
            return `<td style="padding:0 3px;"><a href="${href}" target="_blank" title="${n} of 5" style="font-size:34px;line-height:1;color:${attr(color)};text-decoration:none;">&#9733;</a></td>`;
          }
          const w = block.mode === 'nps' ? 32 : 44;
          return `<td style="padding:0 2px;"><a href="${href}" target="_blank" style="display:inline-block;width:${w}px;padding:9px 0;border:1px solid ${attr(color)};border-radius:6px;color:${attr(color)};font-size:15px;font-weight:600;text-align:center;text-decoration:none;">${n}</a></td>`;
        })
        .join('');
      const question = block.question ? `<div style="font-size:16px;font-weight:600;margin:0 0 12px;">${escapeHtml(block.question)}</div>` : '';
      const labels =
        block.lowLabel || block.highLabel
          ? `<table role="presentation" align="${attr(block.align ?? 'center')}" cellpadding="0" cellspacing="0" style="margin-top:6px;"><tr><td style="font-size:12px;opacity:0.7;padding-right:40px;">${escapeHtml(block.lowLabel ?? '')}</td><td style="font-size:12px;opacity:0.7;text-align:right;padding-left:40px;">${escapeHtml(block.highLabel ?? '')}</td></tr></table>`
          : '';
      return `<mj-text${attrs({ ...common, align: block.align ?? 'center' })}>${question}<table role="presentation" align="${attr(block.align ?? 'center')}" cellpadding="0" cellspacing="0"><tr>${cells}</tr></table>${labels}</mj-text>`;
    }

    case 'buttons':
      return `<mj-text${attrs({ ...common, align: block.align ?? 'center' })}>${buttonRow(block.buttons, {
        align: block.align ?? 'center',
        radius: block.borderRadius ?? 6,
        fontSize: block.fontSize ?? 15,
        fontFamily: s.fontFamily,
        defaultColor: s.linkColor,
      })}</mj-text>`;

    case 'iconList': {
      const iconColor = block.iconColor ?? '#ffffff';
      const iconBg = block.iconBackground ?? s.linkColor;
      const rows = block.items
        .map((item, i) => {
          const glyph = block.icon === 'number' ? String(i + 1) : ICON_GLYPH[block.icon];
          return `<tr><td width="34" valign="top" style="padding:2px 12px 10px 0;"><span style="display:inline-block;width:22px;height:22px;line-height:22px;border-radius:11px;background-color:${attr(iconBg)};color:${attr(iconColor)};text-align:center;font-size:12px;font-weight:700;">${glyph}</span></td><td valign="top" style="padding:0 0 10px;font-size:${block.fontSize ?? s.fontSize}px;line-height:1.5;color:${attr(block.color ?? s.textColor)};">${sanitizeRichText(item)}</td></tr>`;
        })
        .join('');
      return `<mj-text${attrs(common)}><table role="presentation" cellpadding="0" cellspacing="0" width="100%">${rows}</table></mj-text>`;
    }

    case 'badge':
      return `<mj-text${attrs({ ...common, align: block.align ?? 'left' })}><span style="display:inline-block;padding:4px 10px;border-radius:${block.borderRadius ?? 999}px;background-color:${attr(block.backgroundColor ?? s.linkColor)};color:${attr(block.textColor ?? '#ffffff')};font-size:${block.fontSize ?? 11}px;font-weight:700;letter-spacing:1px;text-transform:uppercase;line-height:1.4;">${escapeHtml(block.text)}</span></mj-text>`;

    case 'footer': {
      const linkColor = attr(block.linkColor ?? block.color ?? '#71717a');
      const link = (href: string, label: string) => `<a href="${href}" target="_blank" style="color:${linkColor};text-decoration:underline;">${label}</a>`;
      const links = [
        block.showViewInBrowser && link('{{view_in_browser_url}}', 'View in browser'),
        block.showUnsubscribe && link('{{unsubscribe_url}}', 'Unsubscribe'),
        block.showPreferences && link('{{preferences_url}}', 'Email preferences'),
      ].filter(Boolean);
      const org = [block.companyName, block.address].filter(Boolean).map((v) => escapeHtml(v!)).join(' · ');
      const lines = [org, block.note && escapeHtml(block.note), links.join(' &nbsp;·&nbsp; ')].filter(Boolean);
      return `<mj-text${attrs({
        ...common,
        align: block.align ?? 'center',
        'font-size': `${block.fontSize ?? 12}px`,
        'line-height': 1.6,
        color: block.color ?? '#71717a',
      })}>${lines.join('<br>')}</mj-text>`;
    }

    case 'calendar': {
      const links = calendarLinks(block, ctx.publicBaseUrl);
      const label = block.label ? `<div style="font-size:14px;font-weight:600;margin:0 0 8px;">${escapeHtml(block.label)}</div>` : '';
      const row = buttonRow(
        block.providers.map((p) => ({
          text: links[p].label,
          href: links[p].href,
          variant: 'outline' as const,
          backgroundColor: block.backgroundColor,
          textColor: block.textColor,
        })),
        { align: block.align ?? 'center', radius: block.borderRadius ?? 6, fontSize: 13, fontFamily: s.fontFamily, defaultColor: s.linkColor },
      );
      return `<mj-text${attrs({ ...common, align: block.align ?? 'center' })}>${label}${row}</mj-text>`;
    }

    case 'countdown': {
      const end = new Date(block.endsAt);
      const src = `${ctx.publicBaseUrl}/api/v1/public/countdown.gif?end=${encodeURIComponent(end.toISOString())}&bg=${hexParam(block.backgroundColor, '#18181b')}&fg=${hexParam(block.textColor, '#ffffff')}`;
      const alt = `Offer ends ${end.toUTCString().replace(/:\d\d GMT$/, ' GMT')}`;
      return `<mj-image${attrs({ ...common, src, alt, width: `${block.width ?? 354}px`, align: block.align ?? 'center' })} />`;
    }

    case 'qrcode': {
      const size = block.size ?? 180;
      const src = `${ctx.publicBaseUrl}/api/v1/public/qr.png?size=${size * 2}&fg=${hexParam(block.color, '#000000')}&bg=${hexParam(block.backgroundColor, '#ffffff')}&data=${encodeKeepingTags(block.data)}`;
      const caption = block.caption
        ? `<mj-text${attrs({ align: block.align ?? 'center', 'font-size': '13px', padding: '4px 0px 8px', 'css-class': common['css-class'] })}>${escapeHtml(block.caption)}</mj-text>`
        : '';
      return `<mj-image${attrs({ ...common, src, alt: block.alt || 'QR code', width: `${size}px`, align: block.align ?? 'center' })} />${caption}`;
    }
  }
}

function renderColumn(col: Column, count: number, doc: EmailDocument, ctx: RenderContext): string {
  const width = col.width ?? Math.floor(100 / count);
  const blocks = col.blocks.map((b) => renderBlock(b, doc, ctx)).join('\n');
  return `<mj-column${attrs({
    width: `${width}%`,
    'background-color': col.backgroundColor,
    padding: col.padding ? pad(col.padding) : undefined,
    'vertical-align': col.verticalAlign ?? 'top',
  })}>${blocks}</mj-column>`;
}

function renderSection(section: Section, doc: EmailDocument, ctx: RenderContext): string {
  const cols = section.columns.map((c) => renderColumn(c, section.columns.length, doc, ctx)).join('\n');
  const bg = section.backgroundImage ? safeImageSrc(section.backgroundImage) : '';
  const sectionAttrs = attrs({
    'background-color': section.backgroundColor ?? doc.settings.contentBackgroundColor,
    'background-url': bg || undefined,
    'background-size': bg ? 'cover' : undefined,
    'background-repeat': bg ? 'no-repeat' : undefined,
    padding: pad(section.padding, '16px 24px'),
    'border-radius': section.borderRadius ? `${section.borderRadius}px` : undefined,
    'full-width': section.fullWidth ? 'full-width' : undefined,
    'css-class': hideClass(section.hideOn),
    direction: doc.settings.direction,
  });

  // mj-group keeps columns side by side on mobile
  const inner = section.stackOnMobile === false && section.columns.length > 1 ? `<mj-group>${cols}</mj-group>` : cols;
  return `<mj-section${sectionAttrs}>${inner}</mj-section>`;
}

export function toMjml(doc: EmailDocument, ctx: RenderContext): string {
  const s = doc.settings;
  const preheader = s.preheader ? `<mj-preview>${escapeHtml(s.preheader)}</mj-preview>` : '';
  const sections = doc.sections.map((sec) => renderSection(sec, doc, ctx)).join('\n');

  return `<mjml${attrs({ dir: s.direction })}>
  <mj-head>
    ${preheader}
    <mj-attributes>
      <mj-all${attrs({ 'font-family': s.fontFamily })} />
      <mj-text${attrs({ 'font-size': `${s.fontSize}px`, 'line-height': s.lineHeight, color: s.textColor })} />
    </mj-attributes>
    <mj-style>
      a { color: ${attr(s.linkColor)}; }
      @media only screen and (max-width: 480px) { .mx-hide-mobile { display: none !important; max-height: 0 !important; overflow: hidden !important; } }
      @media only screen and (min-width: 481px) { .mx-hide-desktop { display: none !important; max-height: 0 !important; overflow: hidden !important; } }
    </mj-style>
    <mj-raw><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"></mj-raw>
  </mj-head>
  <mj-body${attrs({ width: `${s.width}px`, 'background-color': s.backgroundColor })}>
${sections}
  </mj-body>
</mjml>`;
}
