#!/usr/bin/env node
// Mano di Cusco attaccata (20261228l): il vecchio clip braccio era spostato
// a sinistra rispetto alla mano vera nell'immagine Ghana (384x384): ruotava
// un pezzo bianco/zaino e la mano restava sotto, staccata/ghost.
// Ora: clip aderente a mano+avambraccio veri, perno dentro la manica,
// manica ferma disegnata sopra la base del braccio (giunto sempre coperto),
// camicia ridisegnata sotto fino alla spalla. Stessa geometria in pallino
// (nuovo-viaggio.js) e nel vecchio ingresso flottante (magic-extras.js).
import { readFileSync, existsSync } from "node:fs";
let failed = 0;
const ok = (n, c, e = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${c ? "" : " " + e}`); if (!c) failed++; };
const read = (p) => readFileSync(p, "utf8");
const nv = read("nuovo-viaggio.js"), magic = read("magic-extras.js"), sw = read("sw.js");
const poly = (src, name) => {
  const m = src.match(new RegExp(`const ${name}="([^"]+)"`));
  return m ? m[1].split(" ").map((p) => p.split(",").map(Number)) : null;
};
const inside = (pts, [x, y]) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const armNv = poly(nv, "ARM"), armMagic = poly(magic, "ARM");
const sleeveNv = poly(nv, "SLEEVE"), sleeveMagic = poly(magic, "SLEEVE");
ok("clip braccio e manica identici in pallino e ingresso flottante",
  JSON.stringify(armNv) === JSON.stringify(armMagic) &&
  JSON.stringify(sleeveNv) === JSON.stringify(sleeveMagic) && armNv.length >= 18);
// Punti veri dell'immagine Ghana: dita, palmo, polso, avambraccio, base in manica.
const manoVera = [[102, 120], [122, 116], [140, 128], [120, 140], [135, 165], [148, 185], [160, 200]];
ok("clip contiene mano e avambraccio veri", manoVera.every((p) => inside(armNv, p)),
  manoVera.filter((p) => !inside(armNv, p)).join(" "));
ok("vecchio clip spostato sparito (niente pezzo bianco/zaino a sinistra)",
  !nv.includes("64,108 92,100") && !magic.includes("64,108 92,100") &&
  Math.min(...armNv.map(([x]) => x)) >= 88 && Math.max(...armNv.map(([, y]) => y)) <= 216);
const perno = [160, 190];
ok("perno dentro braccio e dentro manica (giunto coperto)",
  inside(armNv, perno) && inside(sleeveNv, perno) &&
  /pv-cusco-arm\{transform-box:view-box;transform-origin:160px 190px/.test(nv) &&
  /pv-cusco-arm\{transform-box:view-box;transform-origin:160px 190px/.test(magic) &&
  !nv.includes("transform-origin:146px 208px") && !magic.includes("transform-origin:146px 208px"));
ok("manica ferma sopra la base del braccio, camicia ridisegnata fino alla spalla",
  [nv, magic].every((s) =>
    s.indexOf('layer("arm")') < s.indexOf('layer("sleeve")') &&
    s.includes('clip("shirt","134,150 275,150 278,305 136,305")') &&
    s.includes('clip("sleeve",SLEEVE)')));
const rotazioni = nv.split("\n")
  .filter((l) => /@keyframes pv-cusco-(wave|arm-idle|arm-think)\{/.test(l))
  .flatMap((l) => [...l.matchAll(/rotate\((-?[\d.]+)deg\)/g)].map((r) => Math.abs(Number(r[1]))));
ok("saluto/felice/idle/pensa entro l'ampiezza verificata (max 10 gradi)",
  rotazioni.length >= 6 && Math.max(...rotazioni) <= 10 &&
  /\[data-mood="greeting"\] \.pv-cusco-arm\{animation:pv-cusco-wave/.test(nv) &&
  /\[data-mood="happy"\] \.pv-cusco-arm\{animation:pv-cusco-wave/.test(nv) &&
  /\[data-mood="thinking"\] \.pv-cusco-arm/.test(nv));
ok("un solo personaggio, etichetta intera, Riduci movimento",
  !/\.pv-nv-cusco-name\{position:absolute/.test(nv) &&
  /prefers-reduced-motion:reduce\)\{\.pv-cusco-body,\.pv-cusco-head,\.pv-cusco-arm/.test(nv) &&
  magic.split("\n").some((l) => l.includes("prefers-reduced-motion:reduce") && l.includes(".pv-cusco-arm") && l.includes("animation:none!important")));
ok("stamp k, copia servita identica, precedente i ripiego, storico h via",
  /const STAMP = "20261228l"/.test(nv) &&
  read("assets/nuovo-viaggio-20261228l.js") === nv &&
  existsSync("assets/nuovo-viaggio-20261228i.js") &&
  !existsSync("assets/nuovo-viaggio-20261228h.js") &&
  /cusco-ghana\.svg\?v=20261228l/.test(sw) && /cusco-ghana\.svg\?v=20261228l/.test(magic));
ok("dati non cancellati", !/localStorage\.clear|indexedDB\.deleteDatabase/.test(nv));
console.log(`\nCusco mano attaccata 20261228l ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
