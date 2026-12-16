// Generates the four dossier screenshots as PNG files at run time.
// The repository is pushed as text only, so no JPEG files travel with it;
// instead this module paints simple scene cards (harbor, garden, market,
// title) pixel by pixel and encodes them as PNG with node's zlib.

import { deflateSync } from 'node:zlib';

type RGB = [number, number, number];

const W = 960;
const H = 600;

class Canvas {
  px = new Uint8Array(W * H * 3);

  set(x: number, y: number, c: RGB) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  rect(x0: number, y0: number, w: number, h: number, c: RGB) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.set(x, y, c);
  }

  circle(cx: number, cy: number, r: number, c: RGB) {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) this.set(x, y, c);
  }

  ring(cx: number, cy: number, r: number, c: RGB) {
    for (let y = cy - r - 3; y <= cy + r + 3; y++)
      for (let x = cx - r - 3; x <= cx + r + 3; x++) {
        const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
        if (Math.abs(d - r) <= 3) this.set(x, y, c);
      }
  }

  gradient(top: RGB, bottom: RGB, y0 = 0, y1 = H, x0 = 0, x1 = W) {
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0 - 1);
      const c: RGB = [
        Math.round(top[0] + (bottom[0] - top[0]) * t),
        Math.round(top[1] + (bottom[1] - top[1]) * t),
        Math.round(top[2] + (bottom[2] - top[2]) * t),
      ];
      this.rect(x0, y, x1 - x0, 1, c);
    }
  }

  lantern(x: number, y: number, r: number, glow: RGB, core: RGB) {
    this.circle(x, y, r * 2, glow);
    this.circle(x, y, r, core);
    this.rect(x - 2, y - r * 2 - 14, 4, 14, [40, 30, 30]);
  }

  stars(n: number, seed: number) {
    let s = seed;
    const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (let i = 0; i < n; i++) this.circle(Math.floor(rnd() * W), Math.floor(rnd() * H * 0.5), 2, [240, 240, 220]);
  }

  twinPanels(draw: (cv: Canvas, ox: number, variant: boolean) => void) {
    draw(this, 0, false);
    draw(this, W / 2, true);
    this.rect(W / 2 - 3, 0, 6, H, [20, 18, 28]);
  }
}

const GOLD: RGB = [255, 205, 80];
const WARM: RGB = [255, 170, 60];
const GLOW: RGB = [120, 70, 40];

function harbor(cv: Canvas, ox: number, variant: boolean) {
  cv.gradient([38, 44, 92], [214, 120, 74], 0, 380, ox, ox + W / 2);
  cv.gradient([30, 52, 96], [16, 28, 60], 380, H, ox, ox + W / 2);
  cv.circle(ox + 360, 120, 42, [250, 214, 150]);
  cv.rect(ox, 372, W / 2, 8, [24, 30, 58]);
  for (let i = 0; i < 5; i++) cv.rect(ox + 30 + i * 86, 420 + (i % 3) * 34, 52, 5, [90, 120, 170]);
  // boats
  for (const bx of [70, 250]) {
    cv.rect(ox + bx, 340, 110, 16, [34, 26, 34]);
    cv.rect(ox + bx + 50, 268, 6, 74, [34, 26, 34]);
    cv.rect(ox + bx + 58, 276, 40, 52, [238, 226, 200]);
  }
  cv.lantern(ox + 120, 210, 16, GLOW, WARM);
  cv.lantern(ox + 330, 180, 13, GLOW, WARM);
  if (variant) cv.lantern(ox + 225, 240, 11, GLOW, GOLD);
  cv.ring(ox + 225, 240, 30, GOLD);
}

function garden(cv: Canvas, ox: number, variant: boolean) {
  cv.gradient([168, 205, 190], [226, 238, 205], 0, 300, ox, ox + W / 2);
  cv.gradient([74, 138, 82], [40, 92, 54], 300, H, ox, ox + W / 2);
  cv.circle(ox + 90, 84, 36, [252, 230, 160]);
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 6; i++)
      cv.circle(ox + 50 + i * 76 + (row % 2) * 30, 340 + row * 52, 30 - row * 2, [52, 116, 64]);
  cv.rect(ox + 330, 190, 90, 70, [120, 84, 60]);
  cv.rect(ox + 318, 172, 114, 20, [70, 48, 40]);
  cv.lantern(ox + 150, 200, 12, [150, 140, 90], WARM);
  if (!variant) cv.lantern(ox + 268, 226, 10, [150, 140, 90], GOLD);
  cv.ring(ox + 268, 226, 28, GOLD);
}

function market(cv: Canvas, ox: number, variant: boolean) {
  cv.gradient([22, 20, 52], [58, 34, 74], 0, H, ox, ox + W / 2);
  cv.stars(40, variant ? 7 : 3);
  for (let s = 0; s < 3; s++) {
    const y = 90 + s * 70;
    cv.rect(ox, y - 34, W / 2, 3, [16, 14, 30]);
    for (let i = 0; i < 5; i++)
      cv.lantern(ox + 56 + i * 92, y + ((i + s) % 2) * 12, 15, GLOW, i % 2 ? GOLD : WARM);
  }
  for (const sx of [36, 196, 356]) {
    cv.rect(ox + sx, 400, 92, 130, [44, 32, 48]);
    cv.rect(ox + sx - 8, 378, 108, 24, [150, 52, 52]);
    cv.rect(ox + sx + 14, 430, 64, 44, [255, 196, 110]);
  }
  if (variant) cv.circle(ox + 240, 330, 20, [240, 120, 90]);
  cv.ring(ox + 240, 330, 34, GOLD);
}

function title(cv: Canvas) {
  cv.gradient([18, 18, 44], [64, 36, 70]);
  cv.stars(90, 11);
  cv.lantern(330, 250, 54, GLOW, WARM);
  cv.lantern(630, 250, 54, GLOW, GOLD);
  cv.rect(240, 430, 480, 10, GOLD);
  cv.rect(330, 462, 300, 7, [220, 200, 170]);
  cv.gradient([24, 30, 66], [12, 16, 40], 520, H);
}

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    Buffer.from(cv.px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // truecolor
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function generatedScreenshots(): Record<string, Buffer> {
  const make = (draw: (cv: Canvas) => void) => {
    const cv = new Canvas();
    draw(cv);
    return encodePng(cv);
  };
  return {
    '1-harbor.png': make((cv) => cv.twinPanels(harbor)),
    '2-garden.png': make((cv) => cv.twinPanels(garden)),
    '3-market.png': make((cv) => cv.twinPanels(market)),
    '4-title.png': make(title),
  };
}
