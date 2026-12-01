import { describe, expect, it } from 'vitest';
// @ts-expect-error omggif ships without type declarations
import { GifReader } from 'omggif';
import { COUNTDOWN_HEIGHT, COUNTDOWN_WIDTH, drawFrame, renderCountdownGif } from './countdown.js';
import { encodeGif } from './gif.js';

const BG: [number, number, number] = [24, 24, 27];
const FG: [number, number, number] = [255, 255, 255];

/** Decode every frame (compositing delta frames) into palette indices. */
function decodeAll(bytes: Uint8Array) {
  const reader = new GifReader(Buffer.from(bytes));
  const rgba = new Uint8Array(reader.width * reader.height * 4);
  const frames: Uint8Array[] = [];
  for (let i = 0; i < reader.numFrames(); i++) {
    reader.decodeAndBlitFrameRGBA(i, rgba); // blits only the frame's rectangle onto the canvas
    const idx = new Uint8Array(reader.width * reader.height);
    for (let p = 0; p < idx.length; p++) idx[p] = rgba[p * 4] === FG[0] && rgba[p * 4 + 1] === FG[1] ? 1 : 0;
    frames.push(idx);
  }
  return { reader, frames };
}

describe('countdown GIF', () => {
  it('decodes to exactly the drawn frames', () => {
    const now = new Date('2026-01-01T00:00:00Z');
    const end = new Date(now.getTime() + (2 * 86400 + 3723) * 1000);
    const gif = renderCountdownGif(end, '#18181b', '#ffffff', now);
    const { reader, frames } = decodeAll(gif);

    expect(reader.width).toBe(COUNTDOWN_WIDTH);
    expect(reader.height).toBe(COUNTDOWN_HEIGHT);
    expect(frames).toHaveLength(60);
    const remaining = 2 * 86400 + 3723;
    for (const i of [0, 1, 3, 30, 59]) {
      expect(Buffer.from(frames[i]).equals(Buffer.from(drawFrame(remaining - i)))).toBe(true);
    }
    expect(reader.frameInfo(1).delay).toBe(100); // centiseconds
    expect(reader.loopCount()).toBeNull(); // plays once
  });

  it('shows a single all-zero frame once the deadline has passed', () => {
    const gif = renderCountdownGif(new Date('2020-01-01'), '#18181b', '#ffffff');
    const { frames } = decodeAll(gif);
    expect(frames).toHaveLength(1);
    expect(Buffer.from(frames[0]).equals(Buffer.from(drawFrame(0)))).toBe(true);
  });

  it('stays small thanks to delta frames', () => {
    const gif = renderCountdownGif(new Date(Date.now() + 5 * 86400e3), '#000000', '#ffffff');
    expect(gif.length).toBeLessThan(40 * 1024);
  });

  it('round-trips a random image through the LZW encoder', () => {
    const w = 97;
    const h = 61;
    const pixels = Uint8Array.from({ length: w * h }, (_, i) => (i * 7919) % 4);
    const gif = encodeGif(w, h, [BG, FG, [255, 0, 0], [0, 0, 255]], [{ pixels, delay: 100 }]);
    const reader = new GifReader(Buffer.from(gif));
    const rgba = new Uint8Array(w * h * 4);
    reader.decodeAndBlitFrameRGBA(0, rgba);
    const palette = [BG, FG, [255, 0, 0], [0, 0, 255]];
    for (let p = 0; p < pixels.length; p++) {
      expect([rgba[p * 4], rgba[p * 4 + 1], rgba[p * 4 + 2]]).toEqual(palette[pixels[p]]);
    }
  });
});

describe('qrDataFromUrl', () => {
  it('keeps everything after data=, including & and ?', async () => {
    const { qrDataFromUrl } = await import('./public.routes.js');
    expect(qrDataFromUrl('http://h/qr.png?size=300&data=https://x.test/t?id=42&u=sam')).toBe('https://x.test/t?id=42&u=sam');
    expect(qrDataFromUrl('http://h/qr.png?data=https%3A%2F%2Fx.test%2Fa%3Fb%3D1')).toBe('https://x.test/a?b=1');
    expect(qrDataFromUrl('http://h/qr.png?size=1')).toBe('');
  });
});
