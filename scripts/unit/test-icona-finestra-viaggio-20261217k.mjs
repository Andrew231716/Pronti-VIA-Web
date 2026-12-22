// Icona "Finestra sul viaggio" scelta da Andrea (2026-12-17).
import { readFileSync, existsSync } from "node:fs";
import { pngIcona, ICONE } from "../genera-icone.mjs";

let fail = 0;
const ok = (nome, cond) => { console.log((cond ? "PASS " : "FAIL ") + nome); if (!cond) fail++; };
const read = (p) => readFileSync(p, "utf8");

const sorgente = read("brand/pronti-via-icona.svg");
ok("sorgente SVG finestra arco sole montagne mare sentiero",
  sorgente.includes("finestra sul viaggio") && sorgente.includes("#ff8a4c") &&
  sorgente.includes("#06323d") && sorgente.includes("#fff1cb"));
ok("favicon SVG semplificata stessa finestra",
  read("favicon.svg").includes("M92 444") && !read("favicon.svg").includes("M116 372"));

const manifest = JSON.parse(read("manifest.webmanifest"));
const per = (purpose, sizes) => manifest.icons.some((i) => i.purpose === purpose && i.sizes === sizes);
ok("manifest 192 e 512 any separati da maskable 512",
  per("any", "192x192") && per("any", "512x512") && per("maskable", "512x512"));
ok("manifest colori petrolio coerenti icona",
  manifest.background_color === "#06323d" && manifest.theme_color === "#06323d");
ok("manifest query anti-cache nuova",
  manifest.icons.every((i) => i.src.includes("v=20261217k")));

for (const f of ["index.html", "404.html"]) {
  const html = read(f);
  ok(f + " favicon svg+png32/16 apple180 manifest nuovi",
    html.includes("favicon.svg?v=20261217k") &&
    html.includes("assets/favicon-32.png?v=20261217k") &&
    html.includes("assets/favicon-16.png?v=20261217k") &&
    html.includes("pronti-via-apple-180.png?v=20261217k") &&
    html.includes("manifest.webmanifest?v=20261217k"));
}
const sw = read("sw.js");
ok("sw precache icone nuove query k, stamp j intatto",
  sw.includes("favicon.svg?v=20261217k") &&
  sw.includes("pronti-via-icon-192.png?v=20261217k") &&
  sw.includes("20261222a"));
// GitHub Pages: il workflow non e' modificabile dal connettore (403),
// la generazione li' resta da aggiungere; Netlify e Vercel la eseguono.
ok("build rigenerano PNG da sorgente (netlify/vercel)",
  read("netlify.toml").includes("node scripts/genera-icone.mjs") &&
  read("vercel.json").includes("genera-icone"));

// PNG generati: firma, dimensioni IHDR, opachi RGB, maskable diversa da any.
for (const [path, size, opts] of ICONE) {
  const png = pngIcona(size, opts);
  ok("PNG " + path + " " + size + "x" + size + " RGB opaco",
    png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
    png.readUInt32BE(16) === size && png.readUInt32BE(20) === size && png[25] === 2);
}
ok("maskable safe zone diversa da any",
  !pngIcona(512).equals(pngIcona(512, { scala: 0.78 })));
ok("nessun riferimento query icona vecchia",
  !["index.html", "404.html", "manifest.webmanifest", "sw.js"]
    .some((f) => read(f).includes("20261111q")));
ok("sorgente in brand presente", existsSync("brand/pronti-via-icona.svg"));

console.log("\nicona finestra viaggio 20261217k " + (fail ? "FAIL " + fail : "ok"));
process.exit(fail ? 1 : 0);
