import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

function crc32(buf) {
  let c = ~0 >>> 0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (~c) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

// Simple icon: blue background with a white "O" and green check dot drawn as pixels.
function makePng(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const set = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    pixels[i] = r; pixels[i + 1] = g; pixels[i + 2] = b; pixels[i + 3] = a;
  };
  const fillRect = (x0, y0, w, h, r, g, b, a = 255) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, r, g, b, a);
  };
  const fillCircle = (cx, cy, rad, r, g, b, a = 255) => {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rad * rad) set(x, y, r, g, b, a);
      }
    }
  };
  const strokeCircle = (cx, cy, rad, thickness, r, g, b, a = 255) => {
    const inner = rad - thickness;
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= rad * rad && d2 >= inner * inner) set(x, y, r, g, b, a);
      }
    }
  };
  const roundRect = (x0, y0, w, h, rad, r, g, b, a = 255) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = Math.min(x - x0, x0 + w - 1 - x);
        const dy = Math.min(y - y0, y0 + h - 1 - y);
        if (dx >= rad || dy >= rad) { set(x, y, r, g, b, a); continue; }
        const ddx = rad - dx, ddy = rad - dy;
        if (ddx * ddx + ddy * ddy <= rad * rad) set(x, y, r, g, b, a);
      }
    }
  };

  // background
  const pad = Math.round(size * 0.08);
  roundRect(pad, pad, size - pad * 2, size - pad * 2, Math.round(size * 0.18), 37, 99, 235);
  // calendar bars
  const barX = Math.round(size * 0.25);
  const barW = Math.round(size * 0.5);
  const barH = Math.round(size * 0.07);
  roundRect(barX, Math.round(size * 0.32), barW, barH, Math.round(barH / 2), 255, 255, 255);
  roundRect(barX, Math.round(size * 0.45), Math.round(barW * 0.6), barH, Math.round(barH / 2), 220, 235, 255);
  roundRect(barX, Math.round(size * 0.58), Math.round(barW * 0.75), barH, Math.round(barH / 2), 200, 225, 255);
  // check circle
  const cx = Math.round(size * 0.68);
  const cy = Math.round(size * 0.68);
  const rad = Math.round(size * 0.16);
  fillCircle(cx, cy, rad, 16, 185, 129);
  // check mark
  const thickness = Math.max(2, Math.round(size * 0.025));
  const drawThickLine = (x1, y1, x2, y2) => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(x1 + (x2 - x1) * t);
      const y = Math.round(y1 + (y2 - y1) * t);
      for (let dy = -thickness; dy <= thickness; dy++)
        for (let dx = -thickness; dx <= thickness; dx++)
          if (dx * dx + dy * dy <= thickness * thickness) set(x + dx, y + dy, 255, 255, 255);
    }
  };
  drawThickLine(Math.round(cx - rad * 0.45), Math.round(cy + rad * 0.05), Math.round(cx - rad * 0.05), Math.round(cy + rad * 0.4));
  drawThickLine(Math.round(cx - rad * 0.05), Math.round(cy + rad * 0.4), Math.round(cx + rad * 0.5), Math.round(cy - rad * 0.35));

  // raw scanlines with filter 0
  const raw = Buffer.alloc((size + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size + 1)] = 0; // filter type None
    pixels.copy(raw, y * (size + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512]) {
  const out = `public/icons/icon-${size}.png`;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, makePng(size));
  console.log('wrote', out);
}
