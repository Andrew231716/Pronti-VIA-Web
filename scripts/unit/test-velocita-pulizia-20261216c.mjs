#!/usr/bin/env node
// Guardie velocita' e pulizia (2026-12-16): il peso non deve ricrescere
// in silenzio. Precache leggera, niente asset storici oltre live+
// precedente, schermata di accesso leggera, suite pigre dopo il login,
// copia live identica al sorgente.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { assetKeepSet } from "../pulisci-assets-storici.mjs";
import { assetMirrors, liveAsset } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const index = readFileSync("index.html", "utf8");
const account = readFileSync("account.js", "utf8");
const sw = readFileSync("sw.js", "utf8");

// 1) Precache sotto 1,5 MB, voci esistenti, niente PDF/mappa/foto grandi.
const precacheBlock = sw.split("const NETWORK_MS")[0];
const precache = [...precacheBlock.matchAll(/"\.\/([^"]+)"/g)].map((m) => m[1]);
let precacheBytes = 0;
let precacheMissing = [];
for (const entry of precache) {
  const file = entry.split("?")[0] || "index.html";
  if (existsSync(file)) precacheBytes += statSync(file).size;
  else precacheMissing.push(entry);
}
ok(
  "precache sotto 1,5 MB",
  precacheBytes < 1.5 * 1048576,
  `${precache.length} voci, ${(precacheBytes / 1048576).toFixed(2)} MB`
);
ok("precache: tutte le voci esistono", precacheMissing.length === 0, precacheMissing.join(","));
ok(
  "precache senza pdf/mappa/foto grandi",
  !/pdf|leaflet|coast\.jpg|ghana-collage/.test(precacheBlock)
);

// 2) Assets: solo live + precedente per modulo, totale sotto 5 MB.
const { assets, keep } = assetKeepSet();
const extra = assets.filter((f) => !keep.has(f));
const assetsBytes = assets.reduce((sum, f) => sum + statSync(`assets/${f}`).size, 0);
ok(
  "nessun asset storico oltre live+precedente",
  extra.length === 0,
  extra.length ? extra.slice(0, 5).join(",") : `${assets.length} file`
);
ok("assets sotto 5 MB", assetsBytes < 5 * 1048576, `${(assetsBytes / 1048576).toFixed(2)} MB`);

// 3) Schermata di accesso leggera: script iniziali defer/modulo,
//    nessuna suite pesante in index.html, JS+CSS gzip sotto 250 KB.
const scriptTags = [...index.matchAll(/<script[^>]*>/g)].map((m) => m[0]);
// Script esterni: defer o modulo. Inline ammessi solo piccoli (tema/splash),
// senza src: servono prima del primo disegno e non pesano in rete.
const inlineScripts = [...index.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
ok(
  "script iniziali tutti defer o modulo",
  scriptTags.length > 0 &&
    scriptTags.every(
      (tag) => /\bdefer\b/.test(tag) || /type="module"/.test(tag) || !/\bsrc=/.test(tag)
    ) &&
    inlineScripts.every((code) => code.length < 3000),
  scriptTags.join(" ")
);
const heavy = [
  "magic-extras", "expense-suite", "expense-splitwise", "app-suite",
  "preventivo-islanda", "ux-suite", "assicurazione", "pv-platform",
  "destination-theme", "places-suggest", "trip-notifications",
  "travel-diary.css", "index-JJ3bX5VS.css",
];
ok(
  "suite pesanti fuori da index.html",
  heavy.every((name) => !index.includes(name))
);
const initialRefs = [...index.matchAll(/(?:src|href)="\/([^"?]+)(?:\?[^"]*)?"/g)]
  .map((m) => m[1])
  .filter((f) => /\.(js|css)$/.test(f));
let raw = 0;
let gz = 0;
for (const f of initialRefs) {
  const buf = readFileSync(f);
  raw += buf.length;
  gz += gzipSync(buf).length;
}
ok(
  "JS+CSS prima del login sotto 250 KB gzip",
  gz < 250 * 1024,
  `${initialRefs.length} file, ${Math.round(raw / 1024)} KB, gzip ${Math.round(gz / 1024)} KB`
);

// 4) Suite pigre: elenco in account.js, caricate prima della SPA,
//    fallback italiano con Riprova che riprova davvero.
ok(
  "suite pigre elencate in account.js",
  heavy
    .filter((n) => !n.endsWith(".css"))
    .every((name) => account.includes(name)) &&
    account.includes("LAZY_SCRIPTS") &&
    account.includes("LAZY_STYLES")
);
ok(
  "suite caricate prima della SPA",
  account.indexOf("await ensureAppSuites()") > -1 &&
    account.indexOf("await ensureAppSuites()") < account.indexOf("await import(url)")
);
ok(
  "fallback caricamento in italiano con Riprova",
  account.includes("Non sono riuscito a caricare questa parte") &&
    account.includes("Riprova") &&
    /lazyPromise = null/.test(account)
);
ok(
  "tocchi barra aspettano le suite invece di non fare nulla",
  account.includes("whenSuitesReady") &&
    (account.match(/whenSuitesReady\(/g) || []).length >= 5
);

// 5) Copia live = sorgente per i moduli pigri e il guscio.
const mirrors = [
  ["api-shim", "api-shim.js"],
  ["magic-extras", "magic-extras.js"],
  ["expense-suite", "expense-suite.js"],
  ["expense-splitwise", "expense-splitwise.js"],
  ["app-suite", "app-suite.js"],
  ["preventivo-islanda", "preventivo-islanda.js"],
  ["ux-suite", "ux-suite.js"],
  ["assicurazione", "assicurazione.js"],
  ["pv-platform", "pv-platform.js"],
  ["destination-theme", "destination-theme.js"],
];
ok(
  "copia live identica al sorgente (guscio + suite pigre)",
  mirrors.every(([name, root]) => assetMirrors(name, root)),
  mirrors.map(([name]) => liveAsset(name)).join(",")
);

// 6) Foto copertina compresse.
ok(
  "foto copertina leggere",
  statSync("coast.jpg").size < 300 * 1024 &&
    statSync("assets/ghana-collage.webp").size < 300 * 1024,
  `coast ${Math.round(statSync("coast.jpg").size / 1024)} KB, ghana ${Math.round(statSync("assets/ghana-collage.webp").size / 1024)} KB`
);

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
