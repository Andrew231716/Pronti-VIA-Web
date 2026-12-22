#!/usr/bin/env node
// Menu in basso, mappa visibile, icona in app, contrasti (20261222a).
// Fixture generiche, nessun dato personale.
import { readFileSync, existsSync } from "node:fs";

let failed = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : " " + extra}`);
  if (!cond) failed += 1;
};
const read = (p) => readFileSync(p, "utf8");
const suite = read("nuovo-viaggio.js");
const ux = read("ux-suite.js");
const account = read("account.js");
const index = read("index.html");

// Menu in basso
ok("menu sezioni fisso in basso con safe-area",
  /\.pv-nv-bottomnav\{position:fixed;left:0;right:0;bottom:0/.test(suite) &&
  /env\(safe-area-inset-bottom/.test(suite) &&
  /class="pv-nv-bottomnav"/.test(suite));
ok("menu scorrevole col dito: momentum, pan-x pan-y, snap, niente scrollbar",
  /-webkit-overflow-scrolling:touch/.test(suite) &&
  /\.pv-nv-bottomnav \.pv-nv-sections\{[^}]*touch-action:pan-x pan-y/.test(suite) &&
  /scroll-snap-type:x proximity/.test(suite) &&
  /\.pv-nv-bottomnav \.pv-nv-sections::-webkit-scrollbar\{display:none/.test(suite));
ok("target menu almeno 56px, attiva portata in vista",
  /\.pv-nv-bottomnav \.pv-nv-sections button\{min-height:56px/.test(suite) &&
  /function scrollActiveNav/.test(suite));
ok("niente menu duplicato in alto: in alto solo icona, Viaggi, salvataggio",
  !/pv-nv-sticky">[\s\S]{0,400}data-nv-section/.test(suite) &&
  /pv-nv-brand/.test(suite) && /← Viaggi/.test(suite));
ok("contenuti non coperti dal menu basso, +Spesa nel flusso",
  /padding-bottom:calc\(168px \+ env\(safe-area-inset-bottom/.test(suite) &&
  /pv-nv-add-expense/.test(suite) && !/class="pv-nv-fab"/.test(suite));

// Mappa
ok("ogni entrata mappa scorre alla mappa visibile",
  /state\.scrollToMap = true/.test(suite) &&
  /pv-nv-map-wrap, \.pv-nv-map-empty/.test(suite) &&
  (suite.match(/data-nv="view-mappa"/g) || []).length >= 4);
ok("mappa si apre anche senza coordinate: destinazione e geocoding tappe",
  /async function geocodeStops/.test(suite) &&
  /nominatim\.openstreetmap\.org/.test(suite) &&
  /nominatim\.openstreetmap\.org/.test(read("map.html")) &&
  !/Nessuna tappa sulla mappa/.test(suite));
ok("caricamento mappa non copre le tessere, errore italiano con Riprova",
  /\.pv-nv-map-loading\{inset:auto/.test(suite) &&
  /pointer-events:none/.test(suite) &&
  /La mappa non si è caricata\. Controlla la connessione e tocca Riprova mappa/.test(suite) &&
  /setTimeout\(showMapError, 9000\)/.test(suite));
ok("Vedi in mappa sempre nella scheda tappa",
  /<button type="button" data-nv="view-mappa">Vedi in mappa<\/button>/.test(suite));

// Icona in app
ok("icona Finestra in header viaggio, guida, splash, account",
  /pv-nv-brand" src="\.\/brand\/pronti-via-icona\.svg\?v=\$\{STAMP\}"/.test(suite) &&
  /pv-onboard-brand[\s\S]{0,200}brand\/pronti-via-icona\.svg/.test(ux) &&
  /pv-splash-mark" src="\.\/brand\/pronti-via-icona\.svg/.test(index) &&
  /pv-account-mark" src="\.\/brand\/pronti-via-icona\.svg/.test(account));
ok("vecchio segnaposto pin/valigia rimosso da splash e account",
  !/pv-splash-pin/.test(index.replace(/\.pv-splash-pin\{[^}]*\}/g, "")) &&
  !/pv-mark-pin" d=/.test(account));

// Contrasti, guida, home, lista
const guide = ux.slice(ux.indexOf("function maybeOnboarding"), ux.indexOf("function hookSaveToasts"));
ok("guida aggiornata menu in basso, niente vecchie aree",
  /menu in basso/.test(guide) && !/Altri strumenti/.test(guide) &&
  !/<strong>Inizio<\/strong>/.test(guide) && /ver: "20261217l"/.test(guide));
ok("scuro: schede guida/lista/foglio con fondo e testo insieme",
  /html\[data-pv-theme="dark"\] \.pv-onboard-steps > div\{[^}]*background:#1a2d32[^}]*color:#edf5f5/.test(ux) &&
  /html\[data-pv-theme="dark"\] #pv-ux-modal \.pv-trip-manage-row\{[^}]*background:#1a2d32/.test(ux) &&
  /html\[data-pv-theme="dark"\] \.pv-ux-modal \.pv-ux-sheet\{/.test(ux));
ok("home con viaggi veri mai Crea il primo, una sola entrata crea",
  /if \(!picked && entries\.length\)/.test(ux) &&
  /Apri il viaggio/.test(ux) &&
  /showNew: false, showDemo: true/.test(ux) &&
  /showNew: true, showDemo: false/.test(ux));
ok("lista viaggi: titolo intero, Apri intero, un solo cestino per viaggio",
  /\.pv-trip-manage-row strong\{[^}]*white-space:normal/.test(ux) &&
  /\.pv-trip-manage-row \.pv-ux-ghost\{[^}]*min-width:68px;min-height:48px/.test(ux) &&
  !/data-ux-manage-hint/.test(ux) &&
  /pv-trip-thumb-img/.test(ux));
ok("hero attribuzione una riga discreta, niente scrollbar visibile",
  /\.pv-nv-cover-credit\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis/.test(suite) &&
  /\.pv-nv::-webkit-scrollbar\{display:none/.test(suite) &&
  /Foto: \$\{esc\(cover\.artist/.test(suite));

// Stamp e copie servite
ok("stamp l coerente, copia servita identica, precedente j resta, h via",
  suite.includes('STAMP = "20261222a"') &&
  read("assets/nuovo-viaggio-20261222a.js") === suite &&
  read("assets/ux-suite-20261216b.js") === ux &&
  existsSync("assets/nuovo-viaggio-20261220g.js") &&
  !existsSync("assets/nuovo-viaggio-20261217h.js") &&
  account.includes("nuovo-viaggio-20261222a.js?v=20261222a") &&
  index.includes("20261222a") && read("sw.js").includes("20261222a"));


ok("enhancer vecchi fermi sotto la schermata nuova (niente reload da geocode)",
  read("magic-extras.js").includes('document.body?.classList.contains("pv-nv-open")) return;') &&
  read("app-suite.js").includes('document.body?.classList.contains("pv-nv-open")) return;') &&
  read("assets/magic-extras-20261120s.js") === read("magic-extras.js") &&
  read("assets/app-suite-20261118h.js") === read("app-suite.js"));
ok("menu basso non salta indietro a ogni render", /oldNavScroll/.test(read("nuovo-viaggio.js")) && /freshNav\.scrollLeft = oldNavScroll/.test(read("nuovo-viaggio.js")));
ok("iframe mappa riusato tra render, Riprova lo ricrea", /let mapNode/.test(suite) && /restoreMap/.test(suite) && /pvMounted/.test(suite) && /mapNode = null; state\.mapAck = false/.test(suite));
ok("sync non si richiama in loop ricaricando la mappa", /state\._syncing/.test(suite) && /if \(!state\.open \|\| state\._syncing\) return/.test(suite));
ok("coordinate null non diventano 0,0 in mezzo all'oceano", /rawLat == null/.test(read("lib/nuovo-viaggio.mjs")) && /rawLat == null/.test(read("lib/itinerary.mjs")));
console.log(`\nmenu basso mappa icona 20261222a ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
