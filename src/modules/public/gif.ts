// ── Minimal animated GIF89a encoder ─────────────────────────────────
// Purpose-built for countdown timers: indexed frames, a tiny palette,
// and delta frames that store only the rectangle that changed since the
// previous frame (usually just the seconds digits). That keeps a
// 60-frame timer in the tens of kilobytes instead of hundreds.

export interface GifFrame {
  /** Palette index per pixel, row-major, full canvas size. */
  pixels: Uint8Array;
  /** Frame duration in milliseconds. */
  delay: number;
}

class ByteWriter {
  private chunks: number[] = [];
  byte(b: number) {
    this.chunks.push(b & 0xff);
  }
  word(w: number) {
    this.byte(w);
    this.byte(w >> 8);
  }
  bytes(arr: ArrayLike<number>) {
    for (let i = 0; i < arr.length; i++) this.chunks.push(arr[i]);
  }
  ascii(s: string) {
    for (let i = 0; i < s.length; i++) this.byte(s.charCodeAt(i));
  }
  result() {
    return Uint8Array.from(this.chunks);
  }
}

/** Variable-length-code LZW as specified by GIF89a (LSB-first bit packing). */
function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
  const clear = 1 << minCodeSize;
  const eoi = clear + 1;
  const out: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;
  let codeSize = minCodeSize + 1;
  let nextCode = eoi + 1;
  let dict = new Map<number, number>();

  const emit = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      out.push(bitBuffer & 0xff);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };

  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const found = dict.get(key);
    if (found !== undefined) {
      prefix = found;
      continue;
    }
    emit(prefix);
    if (nextCode < 4096) {
      dict.set(key, nextCode++);
      if (nextCode > 1 << codeSize && codeSize < 12) codeSize++;
    } else {
      // Table full: reset so the decoder stays in sync
      emit(clear);
      dict = new Map();
      codeSize = minCodeSize + 1;
      nextCode = eoi + 1;
    }
    prefix = k;
  }
  emit(prefix);
  emit(eoi);
  if (bitCount > 0) out.push(bitBuffer & 0xff);
  return Uint8Array.from(out);
}

/** Bounding box of pixels that differ between two frames, or null if identical. */
function diffBox(prev: Uint8Array, next: Uint8Array, width: number, height: number) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if (prev[row + x] !== next[row + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX === -1 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function crop(pixels: Uint8Array, width: number, box: { x: number; y: number; w: number; h: number }) {
  const out = new Uint8Array(box.w * box.h);
  for (let y = 0; y < box.h; y++) {
    const src = (box.y + y) * width + box.x;
    out.set(pixels.subarray(src, src + box.w), y * box.w);
  }
  return out;
}

/**
 * Encode frames into an animated GIF.
 * @param palette up to 256 RGB colours; padded to a power of two.
 * @param loop    false plays once and holds the last frame.
 */
export function encodeGif(
  width: number,
  height: number,
  palette: Array<[number, number, number]>,
  frames: GifFrame[],
  loop = false,
): Uint8Array {
  const depth = Math.max(1, Math.ceil(Math.log2(palette.length)));
  const tableSize = 1 << depth;
  const minCodeSize = Math.max(2, depth);
  const w = new ByteWriter();

  // Header + logical screen descriptor with a global colour table
  w.ascii('GIF89a');
  w.word(width);
  w.word(height);
  w.byte(0x80 | ((depth - 1) << 4) | (depth - 1));
  w.byte(0); // background colour index
  w.byte(0); // pixel aspect ratio
  for (let i = 0; i < tableSize; i++) w.bytes(palette[i] ?? [0, 0, 0]);

  if (loop) {
    w.bytes([0x21, 0xff, 0x0b]);
    w.ascii('NETSCAPE2.0');
    w.bytes([0x03, 0x01, 0x00, 0x00, 0x00]);
  }

  let prev: Uint8Array | null = null;
  for (const frame of frames) {
    // Only the changed rectangle is stored; an unchanged frame becomes a
    // 1×1 redraw so its delay still counts
    const box = prev
      ? (diffBox(prev, frame.pixels, width, height) ?? { x: 0, y: 0, w: 1, h: 1 })
      : { x: 0, y: 0, w: width, h: height };

    // Graphic control extension: disposal 1 (keep previous pixels), delay in centiseconds
    w.bytes([0x21, 0xf9, 0x04, 0x04]);
    w.word(Math.round(frame.delay / 10));
    w.bytes([0x00, 0x00]);

    // Image descriptor (no local colour table)
    w.byte(0x2c);
    w.word(box.x);
    w.word(box.y);
    w.word(box.w);
    w.word(box.h);
    w.byte(0);

    const data = lzwEncode(crop(frame.pixels, width, box), minCodeSize);
    w.byte(minCodeSize);
    for (let i = 0; i < data.length; i += 255) {
      const block = data.subarray(i, i + 255);
      w.byte(block.length);
      w.bytes(block);
    }
    w.byte(0); // block terminator
    prev = frame.pixels;
  }

  w.byte(0x3b); // trailer
  return w.result();
}
