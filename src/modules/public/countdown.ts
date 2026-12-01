import { encodeGif } from './gif.js';

// ── Countdown timer GIF ─────────────────────────────────────────────
// Email can't run code, so timers are images regenerated on every open:
// 60 one-second frames counting down from "now". Digits are solid
// segment shapes and labels a 5×7 pixel font, so no fonts or native
// canvas libraries are needed. Two colours + delta frames keep it small.

const SCALE = 2; // rendered at 2× and displayed at half size for sharp retina output
const DW = 30 * SCALE; // digit width
const DH = 50 * SCALE; // digit height
const T = 8 * SCALE; // stroke thickness
const DIGIT_SPACING = 8 * SCALE;
const COLON_W = 22 * SCALE;
const PAD = 20 * SCALE;
const LABEL_SCALE = 2 * SCALE;
const LABEL_GAP = 12 * SCALE;

const GROUP_W = DW * 2 + DIGIT_SPACING;
export const COUNTDOWN_WIDTH = PAD * 2 + GROUP_W * 4 + COLON_W * 3;
export const COUNTDOWN_HEIGHT = PAD + DH + LABEL_GAP + 7 * LABEL_SCALE + PAD;

// Solid square-style digits built from overlapping strokes:
// a top, b upper-right, c lower-right, d bottom, e lower-left, f upper-left, g middle
const DIGIT_SEGMENTS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const HALF = DH / 2;
const SEGMENT_RECTS: Record<string, [number, number, number, number]> = {
  a: [0, 0, DW, T],
  b: [DW - T, 0, T, HALF + T / 2],
  c: [DW - T, HALF - T / 2, T, HALF + T / 2],
  d: [0, DH - T, DW, T],
  e: [0, HALF - T / 2, T, HALF + T / 2],
  f: [0, 0, T, HALF + T / 2],
  g: [0, HALF - T / 2, DW, T],
};

// 5×7 pixel glyphs for the label letters (rows top→bottom, 1 = on)
const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
};
const LABELS = ['DAYS', 'HOURS', 'MINS', 'SECS'];

type Frame = Uint8Array;

function fillRect(frame: Frame, x: number, y: number, w: number, h: number) {
  const x0 = Math.max(0, Math.round(x));
  const y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(COUNTDOWN_WIDTH, Math.round(x + w));
  const y1 = Math.min(COUNTDOWN_HEIGHT, Math.round(y + h));
  for (let py = y0; py < y1; py++) frame.fill(1, py * COUNTDOWN_WIDTH + x0, py * COUNTDOWN_WIDTH + x1);
}

function drawDigit(frame: Frame, digit: number, x: number, y: number) {
  if (digit === 1) {
    // A centred stem with a small flag reads better than the right-hand bar
    fillRect(frame, x + DW / 2 - T / 2, y, T, DH);
    fillRect(frame, x + DW / 2 - T * 1.5, y, T, T);
    return;
  }
  for (const seg of DIGIT_SEGMENTS[digit]) {
    const [sx, sy, sw, sh] = SEGMENT_RECTS[seg];
    fillRect(frame, x + sx, y + sy, sw, sh);
  }
}

function drawText(frame: Frame, text: string, centerX: number, y: number) {
  const charW = 5 * LABEL_SCALE;
  const spacing = LABEL_SCALE * 2;
  const total = text.length * charW + (text.length - 1) * spacing;
  let x = centerX - total / 2;
  for (const ch of text) {
    GLYPHS[ch]?.forEach((row, ry) => {
      for (let rx = 0; rx < 5; rx++) {
        if (row[rx] === '1') fillRect(frame, x + rx * LABEL_SCALE, y + ry * LABEL_SCALE, LABEL_SCALE, LABEL_SCALE);
      }
    });
    x += charW + spacing;
  }
}

export function drawFrame(remainingSeconds: number): Frame {
  const frame = new Uint8Array(COUNTDOWN_WIDTH * COUNTDOWN_HEIGHT);
  const s = Math.max(0, remainingSeconds);
  const parts = [Math.min(99, Math.floor(s / 86400)), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];

  parts.forEach((value, i) => {
    const gx = PAD + i * (GROUP_W + COLON_W);
    drawDigit(frame, Math.floor(value / 10), gx, PAD);
    drawDigit(frame, value % 10, gx + DW + DIGIT_SPACING, PAD);
    drawText(frame, LABELS[i], gx + GROUP_W / 2, PAD + DH + LABEL_GAP);
    if (i < 3) {
      const cx = gx + GROUP_W + COLON_W / 2 - T / 2;
      fillRect(frame, cx, PAD + DH * 0.28, T, T);
      fillRect(frame, cx, PAD + DH * 0.62, T, T);
    }
  });
  return frame;
}

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Animated GIF counting down from now to `end` (60 frames, 1s each). */
export function renderCountdownGif(end: Date, background: string, foreground: string, now = new Date()): Uint8Array {
  const palette = [hexToRgb(background), hexToRgb(foreground)];
  const remaining = Math.floor((end.getTime() - now.getTime()) / 1000);
  const frames = remaining <= 0 ? 1 : Math.min(60, remaining + 1);

  const gifFrames = Array.from({ length: frames }, (_, i) => ({ pixels: drawFrame(remaining - i), delay: 1000 }));
  // Play once: the last frame stays up; reopening the email fetches a fresh image
  return encodeGif(COUNTDOWN_WIDTH, COUNTDOWN_HEIGHT, palette, gifFrames, false);
}
