#!/usr/bin/env node
// Fase 3 affidabilità (2026-12-17, stamp 20261228l): prepara offline
// voce per voce, tre stati salvataggio, coda senza doppioni, conflitto
// guidato senza sovrascrittura silenziosa, prova/backup/PDF/versioni.
import { readFileSync, statSync } from "node:fs";
import {
  SAVE_LABELS, saveStateLabel, trialIsActive, queueForTrip,
  offlineDocUrls, offlinePoints, offlineVerdict, conflictSummary,
  versionsView, tripCounts,
} from "../../lib/nuovo-viaggio.mjs";
import { tilePlan, TILE_CAP, offlineReadiness } from "../../lib/offline-ghana.mjs";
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
const shim = read("api-shim.js");

// Tre stati esatti, priorità coda/offline > prova/locale > online
ok("tre stati esatti", SAVE_LABELS.join("|") === "Salvato online|Salvato solo qui|In attesa di connessione");
ok("coda = attesa", saveStateLabel({ queued: true, server: true }) === "In attesa di connessione");
ok("offline = attesa", saveStateLabel({ online: false, server: true }) === "In attesa di connessione");
ok("prova = solo qui", saveStateLabel({ trial: true, server: true }) === "Salvato solo qui");
ok("locale = solo qui", saveStateLabel({ localOnly: true }) === "Salvato solo qui");
ok("server = online", saveStateLabel({ server: true }) === "Salvato online");
ok("ignoto mai dichiarato online", saveStateLabel({}) === "In attesa di connessione");
ok("prova senza account riconosciuta", trialIsActive({ guest: true, trial: true }, null) && trialIsActive(null, { active: true }) && !trialIsActive({ guest: true }, null));

// Coda esistente letta senza doppioni inventati
const q = queueForTrip([
  { tripId: "t1", type: "trip-put", attempts: 2 },
  { tripId: "t2", type: "trip-put", attempts: 5 },
], "t1");
ok("coda per viaggio", q.count === 1 && q.attempts === 2 && !q.conflict);
ok("coda conflitto riconosciuto", queueForTrip([{ tripId: "t1", lastError: "conflict" }], "t1").conflict);
ok("coda vuota", queueForTrip(null, "t1").count === 0);
ok("api-shim coda deduplica stesso viaggio", /previous = q\.findIndex/.test(shim) && /__pvFlushOutbox/.test(shim));
ok("api-shim invio al ritorno online", /addEventListener\("online"/.test(shim));
ok("api-shim conflitto conservato in coda", /lastError: "conflict"/.test(shim) && /__pvCompareTripConflict/.test(shim) && /__pvResolveTripConflict/.test(shim));

// Offline: documenti, punti, tetto tessere, verdetto onesto
const trip = {
  title: "Prova", start: "2027-07-31", end: "2027-08-13", campoSconosciuto: { resta: true },
  members: [{ id: "m1", name: "Prova" }],
  stops: Array.from({ length: 30 }, (_, i) => ({ id: `s${i}`, title: `Tappa ${i}`, lat: 5.6 + i * 0.05, lng: -0.2 + i * 0.05 })),
  bookings: [{ id: "b1", title: "Hotel", date: "2027-07-31", url: "https://example.com/hotel" }],
  expenses: [], transfers: [], checklist: [],
  meta: { preparation: { docs: [{ id: "d1", title: "Voucher", url: "https://example.com/v" }, { id: "d2", title: "No", url: "javascript:x" }] },
    bookingDocuments: { b1: [{ title: "Doc", url: "https://example.com/doc" }] } },
};
ok("documenti offline solo https", offlineDocUrls(trip).length === 3 && offlineDocUrls(trip).every((u) => u.startsWith("https://")));
ok("punti mappa da tappe", offlinePoints(trip).length === 30);
const plan = tilePlan(offlinePoints(trip));
ok("tessere tetto 96 zoom 13-14", plan.urls.length <= TILE_CAP && TILE_CAP === 96 && plan.urls.every((u) => /tile\.openstreetmap\.org\/(13|14)\//.test(u)), `${plan.urls.length} tessere`);
ok("verdetto pronto solo se tutto richiesto ok",
  offlineVerdict([{ label: "Dati", ok: true }, { label: "Mappa", ok: false, required: false }]).ready &&
  !offlineVerdict([{ label: "Dati", ok: false }]).ready &&
  offlineVerdict([{ label: "Documenti", ok: false }]).missing.join() === "Documenti" &&
  !offlineVerdict([]).ready);
ok("verdetto coerente con lib offline esistente",
  offlineReadiness([{ label: "Dati", ok: true }]).ready === offlineVerdict([{ label: "Dati", ok: true }]).ready);

// Conflitto: confronto conteggi, scelta guidata, niente silenzio
const summary = conflictSummary(
  { stops: [1, 2], bookings: [1], expenses: [], transfers: [], checklist: [1], members: [1] },
  { stops: [1], bookings: [1], expenses: [1], transfers: [], checklist: [1], members: [1] });
ok("conflitto conteggi confrontati", summary.rows.find((r) => r.label === "tappe").mine === 2 &&
  summary.rows.find((r) => r.label === "spese").online === 1 && !summary.identicalCounts);
ok("conflitto scelta guidata in suite", /Tieni le mie modifiche/.test(suite) && /Ricarica la versione online/.test(suite) &&
  /nessuna delle due è stata sovrascritta/.test(suite) && /__pvResolveTripConflict/.test(suite));
ok("copia locale conservata finché non sceglie", /Finché non scegli, restano entrambe/.test(suite));

// Versioni locali in lettura con conteggi
const versions = versionsView([{ at: "2027-01-01T10:00:00Z", revision: 3, trip }, { at: "", trip: null }]);
ok("versioni locali lette", versions.length === 1 && versions[0].counts.stops === 30 && versions[0].revision === 3);
ok("ripristino con conferma", /Ripristinare questa versione locale\?/.test(suite) && /data-nv-version/.test(suite));

// Suite Fase 3: offline voce per voce, coda, PDF, backup, prova
ok("prepara offline nella nuova schermata", /data-nv="offline-prep"/.test(suite) && /Prepara per offline/.test(suite));
ok("esito voce per voce", /Dati del viaggio aggiornati/.test(suite) && /Sezioni del viaggio sul telefono/.test(suite) &&
  /Documenti collegati/.test(suite) && /Mappa attorno alle tappe/.test(suite));
ok("pronto solo se tutto ok, frase esatta", /Pronto: puoi partire senza connessione/.test(suite) && /offlineVerdict\(checks\)/.test(suite));
// Proposta 8 (stamp f): area dichiarata in parole semplici, senza gergo.
ok("area mappa limitata dichiarata", /Area mappa/.test(suite) && /solo la zona attorno alle tue tappe/.test(read("lib/nuovo-viaggio.mjs")) && !/tessere|zoom 13/.test(suite));
ok("fallimenti con Riprova", /Preparazione incompleta/.test(suite) && /tocca Riprova/.test(suite));
ok("coda visibile e invio adesso", /queueHtml/.test(suite) && /Invia adesso/.test(suite) && /senza doppioni/.test(suite));
ok("ritorno online sincronizza", /addEventListener\("online"/.test(suite) && /pv-outbox-changed/.test(suite));
ok("salvataggio dichiarato dai dati veri", /queueInfo\(\)/.test(suite) && /saveStateLabel/.test(suite) && /navigator\.onLine/.test(suite));
ok("prova senza account dichiarata", /Prova senza account: i viaggi sono salvati solo qui/.test(suite));
ok("copia sicurezza e PDF con dove va il file", /Scarica copia di sicurezza/.test(suite) && /Riepilogo PDF/.test(suite) &&
  /Salva su File/.test(suite) && /File → Download/.test(suite) && /buildSimplePdf/.test(suite));
ok("versioni locali nella nuova schermata", /Versioni locali/.test(suite) && /viavia-trip-revisions-v1/.test(suite));
ok("nessuna cancellazione nella suite", (suite.match(/method: "DELETE"/g) || []).length === 1 &&
  !/localStorage\.removeItem\("(viavia|pv-(?!nuova))/.test(suite));
ok("ritorno ai Viaggi, niente vecchia", /← Viaggi/.test(suite) && !/Vecchia schermata/.test(suite));

// Avvio leggero: precache sotto budget esistente, suite non in precache pesante
const precache = sw.match(/const PRECACHE = \[([\s\S]*?)\];/)?.[1] || "";
ok("precache senza suite nuova pesante", !precache.includes("nuovo-viaggio-20261229c.js") && precache.includes("lib/nuovo-viaggio.mjs?v=20261229c"));
ok("suite Fase 3 peso contenuto", statSync("nuovo-viaggio.js").size < 378000 /* + indice sezioni, colori e copia evento 20261229c */ /* + contrasto hero/sezioni e sticker alfa 20261229c, fuori precache */, `${statSync("nuovo-viaggio.js").size} byte`);

// Copia servita e stamp c
ok("suite collegata stamp c", account.includes("/assets/nuovo-viaggio-20261229c.js?v=20261229c"));
ok("copia assets identica", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("suite raggiungibile offline", assetWired("nuovo-viaggio"));
ok("ux copia identica", assetMirrors("ux-suite", "ux-suite.js"));
ok("stamp coerenti c", shellVerCoerente(account) && read("index.html").includes("20261229c") && sw.includes("20261229c"));
ok("conteggi fixture intatti", tripCounts(trip).stops === 30 && trip.campoSconosciuto.resta === true);

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nTutti i controlli Fase 3 superati.");
