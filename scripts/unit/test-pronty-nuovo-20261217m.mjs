#!/usr/bin/env node
// Pronty nuovo dentro la schermata immersiva (20261217n): niente
// pannello vecchio, niente barra vecchia, date italiane, duplicati.
// Fixture generiche, nessun dato personale.
import { readFileSync, existsSync } from "node:fs";
import * as lib from "../../lib/nuovo-viaggio.mjs";

let failed = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : " " + extra}`);
  if (!cond) failed += 1;
};
const read = (p) => readFileSync(p, "utf8");
const suite = read("nuovo-viaggio.js");
const magic = read("magic-extras.js");

const trip = {
  title: "Viaggio di prova", destination: "Accra, Ghana",
  start: "2027-08-01", end: "2027-08-03",
  members: [{ id: "m1", name: "Prova" }],
  stops: [{ id: "s1", title: "Museo di prova", day: "2027-08-01", category: "Visita" }],
  bookings: [], expenses: [], checklist: [], meta: { campoSconosciuto: "resta" },
};
const ideas = lib.prontyIdeasView(trip, [
  { title: "Museo di prova", lat: 5.6, lng: -0.2, kind: "museum" },
  { title: "Mercato di prova", lat: 5.61, lng: -0.21, kind: "market" },
  { title: "Mercato di prova", lat: 5.61, lng: -0.21, kind: "market" },
  { title: "Spiaggia di prova", lat: null, lng: null, kind: "beach" },
]);
ok("idee: duplicati proposte rimossi, già in itinerario segnato",
  ideas.length === 3 && ideas[0].already === true && ideas[1].already === false);
ok("idee: giorno distribuito sui giorni veri, tipo in italiano",
  ideas.every((i) => ["2027-08-01", "2027-08-02", "2027-08-03"].includes(i.day)) &&
  ideas[0].kindLabel === "Museo" && ideas[1].kindLabel === "Shopping");
const added = lib.addProntyIdeas(trip, ideas, ideas.map((i) => i.id), (idea, n) => `stop-prova-${n}`);
ok("aggiungi selezionati: niente duplicati, conteggi giusti, campi preservati",
  added.added === 2 && added.skipped === 1 && added.trip.stops.length === 3 &&
  added.trip.meta.campoSconosciuto === "resta" &&
  added.trip.stops[1].notes.includes("Suggerito da Pronty"));
const again = lib.addProntyIdeas(added.trip, ideas, ideas.map((i) => i.id));
ok("riaggiungere le stesse idee non crea doppioni", again.added === 0 && again.trip.stops.length === 3);
ok("lingua Ghana inglese, Roma italiano, frasario pronto",
  lib.prontyLanguage("Accra, Ghana").name === "Inglese" &&
  lib.prontyLanguage("Roma, Italia").home === true &&
  lib.PRONTY_PHRASEBOOK.en.some((f) => f.local === "Thank you" && f.it === "Grazie"));
ok("traduzione parse onesto", lib.prontyParseTranslation({ responseData: { translatedText: "Hello" } }) === "Hello" &&
  lib.prontyParseTranslation({ responseData: { translatedText: "INVALID" } }) === "");
ok("risposta locale dai dati veri", /1 tappa/.test(lib.prontyLocalReply(trip, "cosa fare")) &&
  /scheda Lingua/.test(lib.prontyLocalReply(trip, "frasi utili")));

ok("Pronty sezione nuova con Idee Chiedi Lingua e menu basso",
  /function prontyHtml/.test(suite) && /data-nv-pronty-tab/.test(suite) &&
  lib.NAV_ORDER.includes("pronty") && /pronty: "✨ Pronty"/.test(suite) &&
  /pv-nv-bottomnav/.test(suite));
ok("niente pannello vecchio dalla nuova schermata",
  !/__pvOpenProntyContextual/.test(suite) && !/prontyReturnBtn/.test(suite) &&
  !/state\.open = false;\s*\n\s*if \(root\) root\.hidden = true;\s*\n\s*document\.body\.classList\.remove\("pv-nv-open"\)/.test(suite.slice(suite.indexOf('action === "pronty"'), suite.indexOf('action === "pronty"') + 200)));
ok("vecchie entrate Pronty delegate alla nuova con viaggio aperto",
  /__pvNuovaSchermata\?\.openPronty/.test(magic) &&
  /body\.pv-nv-open #pv-magic-root\{display:none!important\}/.test(suite) &&
  /pv-nv-open"\)\) \{\s*\n\s*document\.getElementById\(ROOT_ID\)\?\.remove\(\)/.test(magic));
ok("date italiane nelle idee, niente ISO a schermo",
  /dayLabel\(idea\.day\)/.test(suite) && !/Giorno \$\{/.test(suite));
ok("contrasti Pronty scuro/chiaro, icona Finestra in testata",
  /html\[data-pv-theme="dark"\] \.pv-nv-idea\{background:#16282c;color:#edf5f5/.test(suite) &&
  /pv-nv-pronty-head[\s\S]{0,300}brand\/pronti-via-icona\.svg/.test(suite));
ok("chiudi torna alla sezione precedente",
  /prontyReturn/.test(suite) && /action === "pronty-close"/.test(suite));
ok("stamp m coerente, copia servita identica, precedente l resta, j via",
  suite.includes('STAMP = "20261217n"') &&
  read("assets/nuovo-viaggio-20261217n.js") === suite &&
  existsSync("assets/nuovo-viaggio-20261217m.js") &&
  !existsSync("assets/nuovo-viaggio-20261217j.js") &&
  read("assets/magic-extras-20261120s.js") === magic &&
  read("account.js").includes("nuovo-viaggio-20261217n.js?v=20261217n"));
console.log(`\npronty nuovo 20261217n ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
