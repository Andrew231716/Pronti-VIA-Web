#!/usr/bin/env node
// Tre bug iPhone segnalati da Andrea (2026-12-17, stamp 20261217j):
// copertina che sfarfalla, menu' non visibile, tasto vecchia
// schermata che non funziona (riapertura automatica).
import { readFileSync, existsSync } from "node:fs";
import { assetMirrors, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (f) => readFileSync(f, "utf8");
const suite = read("nuovo-viaggio.js");

// 1) Copertina stabile: nodo immagine preservato tra render, niente
// dissolvenza da capo a ogni ridisegno.
ok("nodo copertina preservato tra render",
  suite.includes("oldCover") && suite.includes("fresh.replaceWith(oldCover)"));
ok("niente opacity .35 con transition sulla copertina",
  !/\.pv-nv-hero-img\{[^}]*opacity:\.35/.test(suite) &&
  /\.pv-nv-hero-img\{[^}]*opacity:1/.test(suite));
ok("render coda solo se etichetta salvataggio cambia",
  suite.includes("if (state.saveLabel !== before) render()"));

// 2) Menu sempre visibile: barra fissa in alto con tasto vecchia
// schermata e sezioni, sopra i contenuti senza coprirli.
ok("barra sticky con menu sezioni",
  suite.includes('class="pv-nv-sticky"') &&
  /\.pv-nv-sticky\{position:sticky;top:0;z-index:60/.test(suite));
ok("menu dentro la barra sticky prima della copertina",
  suite.indexOf('aria-label="Menù sezioni del viaggio') > -1 &&
  suite.indexOf('aria-label="Menù sezioni del viaggio') < suite.indexOf("isHome ? heroHtml(trip, counts)"));
ok("menu scorrevole in orizzontale senza overflow pagina",
  /\.pv-nv-sections\{display:flex;flex-wrap:nowrap;overflow-x:auto/.test(suite));
ok("un solo menu sezioni", (suite.match(/class="pv-nv-sections"/g) || []).length === 1 &&
  (suite.match(/aria-label="Menù sezioni/g) || []).length === 1);

// 3) Vecchia schermata: chiusura esplicita non si riapre da sola,
// anche con predefinita accesa; pillola per tornare.
ok("chiusura blocca riapertura automatica stesso viaggio",
  suite.includes("state.autoOpenedFor = authNow.id"));
ok("tasto vecchia schermata nella barra sticky",
  suite.indexOf('data-nv="close"') < suite.indexOf("isHome ? heroHtml(trip, counts)"));
ok("solo nuova schermata, auto-apertura",
  !/Vecchia schermata|Prova nuova schermata/.test(suite) &&
  /auth && !state\.open/.test(suite));

// Stamp e copia servita
ok("suite collegata stamp h", read("account.js").includes("/assets/nuovo-viaggio-20261217j.js?v=20261217j"));
ok("copia assets identica", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("asset live i e precedente h, storico g via",
  existsSync("assets/nuovo-viaggio-20261217j.js") &&
  existsSync("assets/nuovo-viaggio-20261217h.js") &&
  !existsSync("assets/nuovo-viaggio-20261217g.js"));
ok("stamp coerenti h", shellVerCoerente(read("account.js")) &&
  read("index.html").includes("20261217j") && read("sw.js").includes("20261217j") &&
  suite.includes('STAMP = "20261217j"'));
ok("nessuna cancellazione dati", (suite.match(/method: "DELETE"/g) || []).length === 1);

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nbug3 copertina menu vecchia 20261217j ok");
