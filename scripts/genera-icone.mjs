#!/usr/bin/env node
// Genera i PNG dell'icona "Finestra sul viaggio" (scelta di Andrea)
// dalla stessa geometria di brand/pronti-via-icona.svg, senza dipendenze.
// I PNG sono rigenerati in build (Netlify, Vercel, GitHub Pages) cosi'
// restano sempre allineati al sorgente SVG.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const C = {
  fondoA: [10, 74, 82], fondoB: [5, 40, 48],
  crema: [255, 241, 203], sole: [255, 243, 196],
  cieloA: [255, 196, 107], cieloB: [255, 138, 76],
  monteA: [13, 110, 115], monteB: [6, 50, 61],
  mare: [14, 124, 134], onda: [127, 209, 200],
};
const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

// Arco finestra: rettangolo con semicerchio sopra (centro cy, raggio r).
function inArco(x, y, cx, cy, r, bottom) {
  if (y > bottom || x < cx - r || x > cx + r) return false;
  if (y <= cy) return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  return true;
}
function inTri(x, y, a, b, c) {
  const s = (p, q) => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]);
  const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
function distSeg(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
}
const SENTIERO = [[256, 420], [238, 372], [272, 338], [258, 318]];

// Colore al punto (x,y) in coordinate 512. scala<1 = safe zone maskable.
function colore(x, y, scala, semplice) {
  const fondo = lerp(C.fondoA, C.fondoB, (x + y) / 1024);
  // Porta il punto nello spazio del disegno (scala attorno al centro).
  const dx = 256 + (x - 256) / scala, dy = 256 + (y - 256) / scala;
  const bordo = semplice ? 164 : 158, fondoArco = semplice ? 444 : 438;
  if (!inArco(dx, dy, 256, 232, bordo, fondoArco)) return fondo;
  if (!inArco(dx, dy, 256, 232, 140, 420)) return C.crema;
  // Dentro la finestra.
  let col = semplice ? [255, 154, 76] : lerp(C.cieloA, C.cieloB, (dy - 92) / 328);
  if (Math.hypot(dx - 330, dy - 190) <= 46) col = C.sole;
  if (inTri(dx, dy, [116, 330], [232, 214], [330, 330])) col = C.monteA;
  if (inTri(dx, dy, [250, 330], [356, 238], [396, 330])) col = C.monteB;
  if (dy >= 330) {
    col = C.mare;
    if (!semplice && Math.abs(dy - (372 + 7 * Math.sin((dx - 116) / 70 * Math.PI))) < 3.5)
      col = lerp(C.mare, C.onda, 0.65);
  }
  const spessore = (semplice ? 30 : 22) / 2;
  for (let i = 0; i < SENTIERO.length - 1; i++)
    if (distSeg(dx, dy, SENTIERO[i], SENTIERO[i + 1]) <= spessore) col = C.crema;
  return col;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(tipo, dati) {
  const len = Buffer.alloc(4); len.writeUInt32BE(dati.length);
  const corpo = Buffer.concat([Buffer.from(tipo, "ascii"), dati]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(corpo));
  return Buffer.concat([len, corpo, crc]);
}
export function pngIcona(size, { scala = 1, semplice = false } = {}) {
  const SS = size <= 64 ? 8 : 4; // supersampling per bordi puliti
  const raw = Buffer.alloc(size * (1 + size * 3));
  for (let py = 0; py < size; py++) {
    let o = py * (1 + size * 3);
    raw[o++] = 0;
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const c = colore((px + (sx + 0.5) / SS) / size * 512,
                         (py + (sy + 0.5) / SS) / size * 512, scala, semplice);
        r += c[0]; g += c[1]; b += c[2];
      }
      const n = SS * SS;
      raw[o++] = Math.round(r / n); raw[o++] = Math.round(g / n); raw[o++] = Math.round(b / n);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8 bit, RGB opaco (niente trasparenza: iPhone)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export const ICONE = [
  ["assets/pronti-via-icon-512.png", 512, {}],
  ["assets/pronti-via-icon-maskable-512.png", 512, { scala: 0.78 }],
  ["assets/pronti-via-icon-192.png", 192, {}],
  ["assets/pronti-via-apple-180.png", 180, {}],
  ["logo.png", 512, {}],
  ["assets/favicon-32.png", 32, { semplice: true }],
  ["assets/favicon-16.png", 16, { semplice: true }],
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [path, size, opts] of ICONE) {
    const dest = join(ROOT, path);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, pngIcona(size, opts));
    console.log("icona", path, size + "x" + size);
  }
}
