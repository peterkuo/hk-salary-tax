// Custom minimalist dual-track tax curve & balance-scale icon for hk-salary-tax (#f5f3ec & #d9a441 on #2f5746).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.04;
  const dotR = n * 0.058;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Track A (progressive curve: gentle start then steeper 17% climb)
      const p1 = distToSegment(u, v, n * 0.18, n * 0.78, n * 0.50, n * 0.56);
      const p2 = distToSegment(u, v, n * 0.50, n * 0.56, n * 0.80, n * 0.20);
      // Track B (two-tier standard straight line crossing progressive at golden dot)
      const s1 = distToSegment(u, v, n * 0.18, n * 0.78, n * 0.62, n * 0.42);
      const s2 = distToSegment(u, v, n * 0.62, n * 0.42, n * 0.82, n * 0.30);
      // Baseline axis
      const axis = distToSegment(u, v, n * 0.16, n * 0.80, n * 0.84, n * 0.80);
      // Crossover node
      const dot = Math.hypot(u - n * 0.62, v - n * 0.42);
      const isProg = Math.min(p1, p2) < stroke || axis < stroke * 0.7;
      const isStd = Math.min(s1, s2) < stroke * 0.85;
      const isDot = dot < dotR;
      const color = isDot ? 0xd9a441 : isProg ? 0xf5f3ec : isStd ? 0xd9a441 : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
