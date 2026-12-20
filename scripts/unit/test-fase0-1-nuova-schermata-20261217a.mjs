#!/usr/bin/env node
// Fase 0 + Fase 1 nuova schermata viaggio (2026-12-17, stamp 20261220g).
// Guardie: dati esistenti mai cancellati, conteggi prima/dopo, duplicati
// conservati in lettura, campi sconosciuti preservati, interruttore con
// ripiego, copia assets identica, import lib da assets, italiano semplice.
import { readFileSync, existsSync } from "node:fs";
import {
  FUNCTION_INVENTORY, LOCAL_KEYS_INVENTORY, NEW_EXPERIENCE_KEY,
  groupTimeline, tripCounts, countsPreserved, addStop, editStop, moveStop,
  buildTripBackup, stopPhoto, stopDayKey, tripDayList,
} from "../../lib/nuovo-viaggio.mjs";
import { validateBackup } from "../../lib/backup.mjs";
import { assetMirrors, assetWired, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (f) => readFileSync(f, "utf8");
const suite = read("nuovo-viaggio.js");
const account = read("account.js");
const sw = read("sw.js");

// Fixture popolata di prova (nessun dato personale): duplicati, giorno
// legacy, senza giorno, campi sconosciuti da preservare.
const trip = {
  title: "Viaggio di prova", destination: "Roma", start: "2027-06-01", end: "2027-06-03",
  budget: 120000, campoSconosciuto: { resta: true },
  members: [{ id: "m1", name: "A" }, { id: "m2", name: "B" }],
  stops: [
    { id: "s1", title: "Colosseo", day: "2027-06-01", time: "10:00", category: "Visita", address: "Piazza del Colosseo", notes: "Foto: https://example.com/colosseo.jpg\nBiglietto online", lat: 41.89, lng: 12.49, campoExtra: 7 },
    { id: "s2", title: "Colosseo", day: "2027-06-01", time: "10:00", category: "Visita", address: "Piazza del Colosseo", notes: "", lat: 41.89, lng: 12.49 },
    { id: "s3", title: "Trastevere", day: "Giorno 2", time: "", category: "Cibo", address: "", notes: "" },
    { id: "s4", title: "Idea senza giorno", day: "", time: "", category: "Altro", address: "", notes: "" },
  ],
  bookings: [
    { id: "b1", title: "Hotel Centro", type: "Hotel", date: "2027-06-01", time: "14:00", reference: "HTL-1" },
    { id: "b2", title: "Treno", type: "Treno", date: "2027-06-03", time: "09:30" },
  ],
  expenses: [{ id: "e1", title: "Caffe'", amount: 1200, payer: "m1", shares: [{ member: "m1", amount: 600 }] }],
  transfers: [], checklist: [{ id: "c1", title: "Passaporto", done: false }],
  notes: "Note di prova", meta: { roles: { m1: "owner" } },
};
const frozen = JSON.stringify(trip);

// Fase 0: inventario completo
ok("inventario funzioni con fasi", FUNCTION_INVENTORY.length >= 20 && FUNCTION_INVENTORY.every((f) => f.id && f.label && f.phase >= 0 && f.phase <= 4));
ok("funzioni oltre Wanderlog presenti", ["pronty", "preventivo", "risparmio-ghana", "assicurazione", "backup", "prova-senza-account"].every((id) => FUNCTION_INVENTORY.some((f) => f.id === id)));
ok("inventario chiavi locali", LOCAL_KEYS_INVENTORY.length >= 18 && LOCAL_KEYS_INVENTORY.some((k) => k.key === "viavia-local-trips-v1") && LOCAL_KEYS_INVENTORY.some((k) => k.key === NEW_EXPERIENCE_KEY));
ok("doc inventario presente", existsSync("docs/FASE0-INVENTARIO.md") && /non si cancellano/.test(read("docs/FASE0-INVENTARIO.md")));

// Lettura: linea del tempo con prenotazioni, duplicati conservati
const timeline = groupTimeline(trip);
const day1 = timeline.find((d) => d.key === "2027-06-01");
ok("giorni del viaggio", tripDayList(trip).length === 3);
ok("giorno legacy Giorno 2 mappato", stopDayKey(trip.stops[2], tripDayList(trip)) === "2027-06-02");
ok("prenotazioni nella linea del tempo", day1.items.some((i) => i.kind === "booking") && day1.items.filter((i) => i.kind === "stop").length === 2);
ok("duplicati conservati in lettura", timeline.flatMap((d) => d.items).filter((i) => i.kind === "stop").length === 4);
ok("senza giorno in fondo", timeline[timeline.length - 1].key === "");
ok("colori per giorno distinti", new Set(timeline.filter((d) => d.key).map((d) => d.color)).size === 3);
ok("foto da note esistenti", stopPhoto(trip.stops[0]) === "https://example.com/colosseo.jpg");
ok("lettura non muta il viaggio", JSON.stringify(trip) === frozen);

// Scritture: aggiungi/modifica/riordina con conteggi e campi preservati
const before = tripCounts(trip);
const added = addStop(trip, { title: "Pantheon", day: "2027-06-02", time: "09:00", address: "Piazza della Rotonda" }, "s5");
ok("aggiungi tappa conteggi", countsPreserved(before, tripCounts(added.trip), { stopsDelta: 1 }));
ok("aggiungi non muta originale", JSON.stringify(trip) === frozen && added.trip.campoSconosciuto.resta === true);
const edited = editStop(added.trip, "s1", { title: "Colosseo e Fori", day: "2027-06-01", time: "09:30", category: "Visita", address: "Piazza del Colosseo", notes: "Biglietto online" });
ok("modifica conteggi invariati", countsPreserved(tripCounts(added.trip), tripCounts(edited.trip)));
ok("modifica conserva campi extra tappa", edited.trip.stops.find((s) => s.id === "s1").campoExtra === 7);
const moved = moveStop(edited.trip, "s2", -1);
ok("riordino conteggi invariati", moved.moved && countsPreserved(tripCounts(edited.trip), tripCounts(moved.trip)));
ok("riordino scambia ora visibile", moved.trip.stops.find((s) => s.id === "s2").time === "09:30");
let blocked = false;
try { addStop(trip, { title: "  " }, "x"); } catch { blocked = true; }
ok("tappa senza nome bloccata in italiano", blocked);

// Copia di sicurezza: formato riconosciuto dal ripristino esistente
const backup = buildTripBackup({ id: "t1", key: "k1", title: trip.title, revision: 3, trip, canEdit: true });
const validated = validateBackup(JSON.stringify(backup));
ok("backup valido per ripristino esistente", validated.ok && validated.summary.tripCount === 1);
ok("backup conteggi uguali", countsPreserved(before, tripCounts(backup.trips[0].trip)));

// Suite: interruttore, ripiego, italiano, controlli, nessuna cancellazione
ok("interruttore spento di default", /localStorage\.getItem\(KEY\) === "1"/.test(suite) && !/setEnabled\(true\)[\s\S]{0,80}syncLaunch\(\)/.test(suite));
ok("solo nuova schermata, ritorno ai Viaggi", !/Prova nuova schermata|Vecchia schermata/.test(suite) && /← Viaggi/.test(suite));
ok("nessuna rimozione chiavi dati", !/localStorage\.removeItem\("(viavia|pv-(?!nuova))/.test(suite) && (suite.match(/method: "DELETE"/g) || []).length === 1 && /\/access`, \{\s*method: "DELETE"/.test(suite)); // unico DELETE: revoca invito personale
ok("salvataggio PUT con revisione e conteggi", /method: "PUT"/.test(suite) && /revision: state\.data\.revision/.test(suite) && /countsPreserved/.test(suite));
ok("conflitto senza sovrascrivere", /409/.test(suite) && /niente è stato sovrascritto/.test(suite));
ok("Elenco Mappa e scheda luogo", /view-elenco/.test(suite) && /view-mappa/.test(suite) && /Scheda luogo/.test(suite) && /map\.html/.test(suite));
ok("Pronty Esplora Luoghi Note integrati", /function prontyHtml/.test(suite) && !/__pvOpenProntyContextual/.test(suite) && /openOldSection\("explore"\)/.test(suite) && /openOldSection\("places"\)/.test(suite) && /openOldSection\("notes"\)/.test(suite));
ok("backup con dove va il file su iPhone", /Salva su File/.test(suite) && /File → Download/.test(suite) && /navigator\.share/.test(suite));
ok("errori italiano con Riprova", /data-nv="retry">Riprova/.test(suite) && /i tuoi dati sono al sicuro/.test(suite));
ok("salvataggio dichiarato tre stati", /Salvato online/.test(suite) && /Salvato solo qui/.test(suite) && /In attesa di connessione/.test(suite));
ok("pulsanti 48px ed etichette leggibili", /min-height:48px/.test(suite) && /min-height:52px/.test(suite));
ok("un solo scorrimento schermata", /\.pv-nv\{position:fixed;inset:0;[^}]*overflow-y:auto/.test(suite));
ok("chiaro scuro automatico via tema app", /data-pv-theme="dark"/.test(suite) && /--pv-text-zoom/.test(suite));
ok("import lib robusto da assets", /libImportCandidates\("nuovo-viaggio\.mjs"/.test(suite) && /\.\.\/lib\/nuovo-viaggio\.mjs/.test(suite));

ok("lista personale non svuotata da checklist vuota", /Array\.isArray\(next\.checklist\) && next\.checklist\.length/.test(read("api-shim.js")) && read("api-shim.js") === read("assets/api-shim-20261119f.js"));

// Collegamento e copia servita
ok("suite collegata in account core", account.includes("/assets/nuovo-viaggio-20261220g.js?v=20261220g"));
ok("copia assets identica al sorgente", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("suite raggiungibile offline", assetWired("nuovo-viaggio"));
ok("lib in precache", sw.includes("lib/nuovo-viaggio.mjs?v=20261220g"));
ok("stamp coerenti", shellVerCoerente(account) && read("index.html").includes("20261220g") && sw.includes("20261220g"));
ok("niente polling fitto nuovo", !/setInterval\([^,]+,\s*[0-9]{1,3}\)/.test(suite));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nTutti i controlli Fase 0+1 nuova schermata superati.");
