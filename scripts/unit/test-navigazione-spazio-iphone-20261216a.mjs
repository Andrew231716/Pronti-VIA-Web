#!/usr/bin/env node
// Navigazione e spazio su iPhone: barra bozza a 5 aree, «Altro», schede
// sezioni compatte, copertina compatta, barre in alto più basse.
import { readFileSync } from "node:fs";
import { queryWired, liveQuery, shellVerCoerente, cacheVersionata, assetMirrors } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const account = readFileSync("account.js", "utf8");
const accountCss = readFileSync("account.css", "utf8");
const diary = readFileSync("travel-diary.css", "utf8");
const index = readFileSync("index.html", "utf8");
const notFound = readFileSync("404.html", "utf8");
const sw = readFileSync("sw.js", "utf8");

// --- Barra in basso bozza approvata: 5 aree con etichette intere ---
const navInner = account.match(/pv-primary-nav-inner[\s\S]*?id="pv-more-panel"/)?.[0] || "";
const labels = [...navInner.matchAll(/pv-nav-label">([^<]+)</g)].map((m) => m[1]);
ok(
  "barra bozza con 5 aree: Inizio, Viaggi, Viaggio, Gruppo, Altro",
  JSON.stringify(labels) === JSON.stringify(["Inizio", "Viaggi", "Viaggio", "Gruppo", "Altro"]),
  labels.join(" · ")
);
ok(
  "nessuna abbreviazione nella barra",
  !/Impostaz\.|>HUB<|>IA<|>Home</.test(navInner)
);
ok(
  "griglia barra a 4 colonne, etichette 12px, bersagli >= 56px",
  /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/.test(accountCss) &&
    /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/.test(diary) &&
    !/repeat\(7, minmax\(0, 1fr\)\)/.test(accountCss + diary) &&
    /font: 650 0\.75rem\/1\.1 inherit/.test(accountCss) &&
    /#pv-primary-nav \.pv-nav-item \{[^}]*min-height: 56px/.test(accountCss)
);

// --- «Altro»: Preventivo, Impostazioni, Profilo raggiungibili ---
const panel = account.match(/id="pv-more-panel"[\s\S]*?data-more-close/)?.[0] || "";
ok(
  "pannello Altro con Preventivo, Impostazioni, Profilo e Chiudi",
  /id="pv-nav-budget" data-more="budget"/.test(panel) &&
    /<strong>Preventivo<\/strong>/.test(panel) &&
    /id="pv-nav-settings" data-more="settings"/.test(panel) &&
    /<strong>Impostazioni<\/strong>/.test(panel) &&
    /id="pv-account-menu" data-more="profile"/.test(panel) &&
    /<strong>Profilo<\/strong>/.test(panel) &&
    /data-more-close>Chiudi</.test(account)
);
ok(
  "le tre voci di Altro aprono le funzioni di prima",
  /__pvOpenPreventivo/.test(account) &&
    /__pvOpenSettingsMenu/.test(account) &&
    /__pvOpenAccountMenu/.test(account)
);
ok(
  "stato attivo: Preventivo/Impostazioni/Profilo evidenziano Altro",
  /NAV_ALIAS = \{ budget: "more", settings: "more", profile: "more", viaggi: "trips"/.test(account) &&
    /setNavCurrent\("budget"\)/.test(account)
);
ok(
  "pannello Altro: voci alte >= 60px, chiudi con tocco fuori ed Esc",
  /#pv-more-panel \.pv-more-item \{[^}]*min-height: 60px/.test(accountCss) &&
    /event\.key === "Escape"/.test(account) &&
    /!nav\.contains\(event\.target\)/.test(account)
);

// --- Schede sezioni: riga scorrevole con anteprima della successiva ---
ok(
  "schede sezioni in riga scorrevole, alte >= 58px, testo 12.5px",
  /workspace-tabs \.main-tabs \{\n    display: flex !important;\n    flex-wrap: nowrap !important;/.test(diary) &&
    /overflow-x: auto !important/.test(diary) &&
    /flex: 0 0 29% !important/.test(diary) &&
    /min-height: 58px !important/.test(diary) &&
    /font-size: 12\.5px !important/.test(diary)
);
ok(
  "sezione attiva portata in vista nella riga (solo telefono)",
  /function watchActiveTripTab\(\)/.test(account) &&
    /window\.innerWidth > 640/.test(account) &&
    /row\.scrollTo\(/.test(account)
);

// --- Copertina e barre in alto compatte solo su telefono ---
ok(
  "copertina viaggio 184px su telefono, titolo sopra la foto",
  /@media \(max-width: 640px\) \{[\s\S]*\.trip-cover\[data-pv-trip-cover\] \{\n    height: 184px !important;/.test(diary) &&
    /linear-gradient\(180deg, transparent, rgba\(9, 23, 29, \.82\)/.test(diary)
);
ok(
  "barre in alto: account 34px + topbar 48px + margine 8px su telefono",
  /body\.pv-account-ready \{\n    padding-top: calc\(34px/.test(accountCss) &&
    /#pv-account-chip \{\n    height: calc\(34px/.test(accountCss) &&
    /#root \.topbar \{\n    min-height: 48px !important;/.test(diary) &&
    /#root \.app-shell \{\n    margin-top: 8px;/.test(diary)
);

// --- Misure prima/dopo a 390px (dai CSS) ---
const topBefore = 48 + 64 + 18; // barra account + topbar + margine
const topAfter = 34 + 48 + 8;
const sectionsBefore = 3 * 72 + 2 * 6 + 12; // griglia 3x3, schede 72px
const sectionsAfter = 58 + 12; // una riga da 58px + padding
const coverPhotoBefore = Math.round((390 - 26) * (2 / 3)); // foto 3:2, senza striscia sotto
const coverAfter = 184;
const recovered = topBefore - topAfter + (sectionsBefore - sectionsAfter) + (coverPhotoBefore - coverAfter);
ok(
  "spazio recuperato prima del contenuto >= 180px",
  recovered >= 180,
  `alto ${topBefore}->${topAfter}px, schede ${sectionsBefore}->${sectionsAfter}px, copertina >=${coverPhotoBefore}->${coverAfter}px, totale >=${recovered}px`
);

// --- Stamp coerenti: iPhone non resta sulla cache vecchia ---
ok(
  "stamp coerenti in index, 404, service worker e account",
  queryWired("account.css") &&
    queryWired("travel-diary.css") &&
    queryWired("account.js") &&
    notFound.includes(liveQuery("account.js")) &&
    notFound.includes(liveQuery("account.css")) &&
    cacheVersionata() &&
    shellVerCoerente(account) &&
    assetMirrors("ux-suite", "ux-suite.js")
);

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
