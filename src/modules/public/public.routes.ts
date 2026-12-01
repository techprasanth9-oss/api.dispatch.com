import { createHash } from 'node:crypto';
import { Hono } from 'hono';
import QRCode from 'qrcode';
import { rateLimiter } from '@/middleware/rateLimiter.middleware.js';
import { renderCountdownGif } from './countdown.js';
import { buildIcs } from './ics.js';

// ── Public, unauthenticated assets referenced from sent emails ──────
// Email clients fetch these when a message is opened, so they can't
// require auth. Everything is derived from query parameters, nothing is
// stored, and every input is validated and size-capped.

export const publicRoutes = new Hono();

publicRoutes.use('*', rateLimiter({ keyPrefix: 'public-assets', windowMs: 60_000, max: 300 }));

const HEX = /^[0-9a-f]{6}$/i;
const color = (value: string | undefined, fallback: string) => (value && HEX.test(value) ? `#${value}` : fallback);

function parseDate(value: string | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Everything after the first `data=` is the QR payload, decoded once.
 * `data` must be the last query parameter for this to hold.
 */
export function qrDataFromUrl(url: string): string {
  const marker = url.indexOf('data=');
  if (marker === -1) return '';
  const raw = url.slice(marker + 5);
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' '));
  } catch {
    return raw;
  }
}

// GET /countdown.gif?end=<ISO>&bg=<hex>&fg=<hex>
publicRoutes.get('/countdown.gif', (c) => {
  const end = parseDate(c.req.query('end'));
  if (!end) return c.text('Invalid end date', 400);
  const gif = renderCountdownGif(end, color(c.req.query('bg'), '#18181b'), color(c.req.query('fg'), '#ffffff'));
  return c.body(gif as unknown as ArrayBuffer, 200, {
    'Content-Type': 'image/gif',
    // Must be regenerated on every open
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  });
});

// GET /qr.png?size=<px>&fg=<hex>&bg=<hex>&data=<text>
// `data` is read as the raw remainder of the URL so merge-tag values
// substituted at send time (which may contain & or ?) stay intact.
publicRoutes.get('/qr.png', async (c) => {
  const data = qrDataFromUrl(c.req.url);
  if (!data || data.length > 1000) return c.text('Data must be 1–1000 characters', 400);

  const size = Math.min(1000, Math.max(64, Number(c.req.query('size')) || 300));
  const png = await QRCode.toBuffer(data, {
    type: 'png',
    width: size,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: color(c.req.query('fg'), '#000000'), light: color(c.req.query('bg'), '#ffffff') },
  });
  return c.body(png as unknown as ArrayBuffer, 200, {
    'Content-Type': 'image/png',
    'Cache-Control': 'public, max-age=86400',
  });
});

// GET /calendar.ics?title=&start=<ISO>&end=<ISO>&location=&details=
publicRoutes.get('/calendar.ics', (c) => {
  const start = parseDate(c.req.query('start'));
  const end = parseDate(c.req.query('end'));
  const title = (c.req.query('title') ?? '').slice(0, 200);
  if (!start || !end || end <= start || !title) return c.text('Invalid event', 400);

  const location = c.req.query('location')?.slice(0, 300);
  const details = c.req.query('details')?.slice(0, 2000);
  const uid = createHash('sha1').update(`${title}|${start.toISOString()}|${location ?? ''}`).digest('hex');
  return c.body(buildIcs({ title, start, end, location, details, uid }), 200, {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': 'attachment; filename="event.ics"',
  });
});
