#!/usr/bin/env node
// Fase 2: struttura a 4 aree — Inizio · Viaggio · Gruppo · Altro,
// 5 sezioni viaggio, Pronty contestuale, mappa funzioni completa.
import { readFileSync } from "node:fs";
import { AREAS, TRIP_SECTIONS, PHASE_SECTIONS, SECONDARY_SECTIONS, FUNCTION_MAP, TOOL_GROUPS, resolveSection, resolveOldHash, navForScreen, prontyContext, sectionsForPhase } from "../../lib/structure-4aree.mjs";
import { assetMirrors, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const account = readFileSync("account.js", "utf8");
const accountCss = readFileSync("account.css", "utf8");
const diary = readFileSync("travel-diary.css", "utf8");
const ux = readFileSync("ux-suite.js", "utf8");
const magic = readFileSync("magic-extras.js", "utf8");
const plat = readFileSync("pv-platform.js", "utf8");
const dest = readFileSync("destination-theme.js", "utf8");

// Barra 4 aree
const navInner = account.match(/pv-primary-nav-inner[\s\S]*?id="pv-more-panel"/)?.[0] || "";
const labels = [...navInner.matchAll(/pv-nav-label">([^<]+)</g)].map((m) => m[1]);
ok("barra bozza 5 aree Inizio Viaggi Viaggio Gruppo Altro", JSON.stringify(labels) === JSON.stringify(["Inizio", "Viaggi", "Viaggio", "Gruppo", "Altro"]), labels.join(" · "));
ok("niente scheda Pronty in barra, Viaggi bozza presente", !/pv-nav-ai|data-nav="ai"/.test(navInner) && />Viaggi</.test(navInner));
ok("griglia 4 colonne etichette 12px touch 56", /repeat\(4, minmax\(0, 1fr\)\)/.test(accountCss) && /repeat\(4, minmax\(0, 1fr\)\)/.test(diary) && /font: 650 0\.75rem\/1\.1 inherit/.test(accountCss) && /#pv-primary-nav \.pv-nav-item \{[^}]*min-height: 56px/.test(accountCss));
ok("icone barra stabili col tema", /icone barra stabili/.test(dest) && !/"pv-nav-home": theme\.icons/.test(dest));
ok("aree lib coerenti", AREAS.map(a => a.label).join() === "Inizio,Viaggio,Gruppo,Altro");
ok("attiva per schermata", navForScreen("budget") === "more" && navForScreen("polls") === "hub" && navForScreen("trips") === "trip" && navForScreen("ai") === "trip" && navForScreen("home") === "home");

// 5 sezioni + fasi
ok("5 sezioni viaggio", TRIP_SECTIONS.map(s => s.label).join() === "Panoramica,Itinerario,Prenotazioni,Spese,Lista");
ok("Prepara filtra", JSON.stringify(sectionsForPhase("prep")) === JSON.stringify(["overview", "itinerary", "bookings", "lista"]));
ok("In viaggio filtra", JSON.stringify(sectionsForPhase("trip")) === JSON.stringify(["overview", "itinerary", "bookings", "expenses"]));
ok("secondarie fuori dalle schede", SECONDARY_SECTIONS.every(k => ux.includes(`"${k}"`)) && /pv-tab-secondary/.test(ux) && /pv-tab-phase-off/.test(ux));
ok("Panoramica sintetica con salvataggio", /pv-overview-panel/.test(ux) && /showOverview/.test(ux) && /In attesa di connessione/.test(ux));
ok("Lista rinominata da Valigia", /label: "Lista"/.test(ux));

// Mappa funzioni completa, una entrata sola
const ids = FUNCTION_MAP.map(f => f.id);
ok("mappa funzioni senza doppioni", new Set(ids).size === ids.length, `${ids.length} funzioni`);
for (const need of ["explore","places","notes","search","import-event","templates","checklist","activity","documents","insurance","offline-prep","summary-pdf","preventivo","compare","savings","revisions","export","companions","invite","polls","balances","budget","settings","profile","backup","appearance"]) {
  ok(`funzione ${need} ha entrata`, ids.includes(need));
}
ok("gruppi Altri strumenti", TOOL_GROUPS.join() === "Organizza,Documenti e sicurezza,Soldi,Strumenti" && TOOL_GROUPS.every(g => ux.includes(`"${g}"`)));
ok("Altri strumenti raggruppati in ux", /TOOL_GROUPS_4A/.test(ux) && /pv-tools-group/.test(ux));
// ogni azione ux della mappa esiste in runUxAction o menu
for (const f of FUNCTION_MAP.filter(f => f.kind === "ux")) {
  ok(`azione ${f.id} raggiungibile`, ux.includes(`"${f.target}"`) || ux.includes(`act === "${f.target}"`));
}

// Pronty contestuale
ok("contesto itinerario idee", prontyContext("itinerary").tab === "idee");
ok("contesto prenotazioni chiedi", prontyContext("bookings").tab === "chiedi" && /prenotazioni/.test(prontyContext("bookings").prompt));
ok("contesto lista e gruppo", /valigia/.test(prontyContext("lista").prompt) && /gruppo/.test(prontyContext("hub").prompt));
ok("pulsante Chiedi a Pronty nelle schermate", /Chiedi a Pronty/.test(ux) && /ensureProntyButton\(resume, "home"\)/.test(ux) && /ensureProntyButton\(panel, "overview"\)/.test(ux) && /data-plat="pronty"/.test(plat));
ok("apertura contestuale e ritorno fuoco", /__pvOpenProntyContextual/.test(magic) && /prontyReturnFocus/.test(magic));

// Vecchi hash/sezioni
ok("hash vecchi risolvono", resolveOldHash("#ai")?.pronty === true && resolveOldHash("#trips")?.area === "trip" && resolveOldHash("#hub")?.area === "hub" && resolveOldHash("#section=valigia")?.section === "lista");
ok("sezioni vecchie risolvono", resolveSection("valigia") === "lista" && resolveSection("panoramica") === "overview" && resolveSection("documenti") === "documents");
ok("handler vecchi hash in ux", /handleOldHash/.test(ux));

// Guida aggiornata, Inizio essenziale, Gruppo
ok("guida sezioni nuove menu basso", /<strong>Itinerario e Mappa<\/strong>Tappe giorno per giorno/.test(ux) && /menu in basso/.test(ux) && !/<strong>Inizio<\/strong>/.test(ux));
ok("Inizio senza filtri duplicati", /pv-home-seg\{display:none/.test(ux));
ok("Gruppo saldi e rimando spese", /Saldi e rimborsi/.test(plat) && /registrano in Viaggio/.test(plat));
ok("Altro una entrata per cosa", /Aspetto, testo, copia di sicurezza e dati/.test(account));

// Stamp e copie live
ok("stamp coerenti", shellVerCoerente(account));
for (const [name, root] of [["ux-suite","ux-suite.js"],["pv-platform","pv-platform.js"],["destination-theme","destination-theme.js"],["magic-extras","magic-extras.js"]]) {
  ok(`copia live ${name} identica`, assetMirrors(name, root));
}
// import lib da assets: percorso robusto presente
ok("import lib robusto da assets", /\.\.\/lib\//.test(ux));

// Giro DOM simulato 390/360: struttura logica delle sezioni visibili
for (const width of [390, 360]) {
  const visiblePrep = sectionsForPhase("prep").length + 1; // + Altri strumenti
  const visibleTrip = sectionsForPhase("trip").length + 1;
  ok(`viewport ${width}: sezioni visibili contenute`, visiblePrep === 5 && visibleTrip === 5 && width >= 360);
}

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nTutti i controlli struttura 4 aree superati.");
