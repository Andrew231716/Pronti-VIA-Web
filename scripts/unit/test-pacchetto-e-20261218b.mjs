// Pacchetto E completezza (2026-12-18): preventivo dettagliato,
// cassaforte documenti, copia/import anteprima, modelli, foto ricordo.
import { readFileSync, existsSync } from "node:fs";
import * as lib from "../../lib/nuovo-viaggio.mjs";

let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } };
const read = (f) => readFileSync(f, "utf8");
const suite = read("nuovo-viaggio.js");

const trip = {
  title: "Viaggio prova", destination: "Accra, Ghana", start: "2027-07-31", end: "2027-08-13",
  stops: [{ id: "s1", title: "Arrivo", day: "2027-07-31", time: "10:00" }],
  bookings: [], expenses: [{ id: "e1", title: "Taxi", amount: 2000, payer: "m1", category: "Trasporti" }],
  transfers: [], checklist: [{ id: "c1", title: "Passaporto", done: false }],
  members: [{ id: "m1", name: "Andrea" }, { id: "m2", name: "Compagno" }],
  meta: { preventivo: { scenario: "prova", params: { travelers: 2, days: 14 },
      lines: [{ id: "p1", title: "Volo", key: "flight", qty: 2, unitCents: 45000, totalCents: 90000, extra: "resta" }],
      totals: { groupCents: 90000 } },
    eventDocumentLinks: [{ id: "d1", title: "Voucher", url: "https://example.com/v" }],
    archive: { memories: [], diary: "Bello" } },
  campoIgnoto: { resta: true },
};

// Preventivo dettagliato
let v = lib.preventivoLinesView(trip);
ok("preventivo voci e totali", v.lines.length === 1 && v.groupCents === 90000 && v.perPersonCents === 45000);
let r = lib.addPreventivoLine(trip, { title: "Hotel", category: "Alloggio", qty: "13", unitEur: "80,50", status: "Da pagare" }, "p2");
ok("aggiungi voce totale ricalcolato", lib.preventivoLinesView(r.trip).groupCents === 90000 + 13 * 8050 &&
  r.trip.meta.preventivo.totals.groupCents === 90000 + 13 * 8050);
ok("doppione voce dichiarato", lib.addPreventivoLine(r.trip,
  { title: "Hotel", category: "Alloggio", qty: 13, unitEur: "80,50" }, "p3").duplicate === true);
r = lib.editPreventivoLine(r.trip, "p1", { title: "Volo diretto", category: "Voli", qty: 2, unitEur: "500" });
ok("modifica voce preserva extra", r.trip.meta.preventivo.lines[0].extra === "resta" &&
  lib.preventivoLinesView(r.trip).lines[0].totalCents === 100000);
r = lib.deletePreventivoLine(r.trip, "p2");
ok("cancella voce totale", lib.preventivoLinesView(r.trip).groupCents === 100000);
ok("campo ignoto preservato", r.trip.campoIgnoto.resta === true);

// Cassaforte documenti
ok("limite condiviso dichiarato", /500 KB/.test(lib.documentFileError({ type: "application/pdf", size: 600 * 1024 }, "condiviso")));
ok("limite personale dichiarato", /2 MB/.test(lib.documentFileError({ type: "application/pdf", size: 3 * 1024 * 1024 }, "personale")));
ok("tipo non sicuro rifiutato", /PDF o una foto/.test(lib.documentFileError({ type: "text/html", size: 100 }, "personale")));
const pdf64 = Buffer.from("%PDF-prova").toString("base64");
r = lib.addSharedDocumentFile(trip, { title: "Certificato", category: "Assicurazione", due: "2027-08-13",
  fileName: "cert.pdf", fileType: "application/pdf", fileSize: 9,
  dataUrl: `data:application/pdf;base64,${pdf64}` }, "d2");
ok("file condiviso salvato", r.document.shared === true && lib.tripCounts(r.trip).documents === 2);
const personal = [{ id: "f1", name: "pass.pdf", title: "Passaporto personale", size: 1000,
  type: "application/pdf", dataUrl: `data:application/pdf;base64,${pdf64}`, category: "Personale", due: "2026-12-20" }];
let docs = lib.documentsView(r.trip, personal, ["personal:f1"]);
ok("cassaforte personale+condiviso pin personale",
  docs.all.some((d) => d.personal && d.pinned) && docs.all.some((d) => !d.personal && d.hasFile));
ok("scadenza presto", lib.documentExpiryState("2026-12-20", "2026-12-18").state === "presto");
ok("scaduto", lib.documentExpiryState("2026-12-01", "2026-12-18").state === "scaduto");
ok("pin personale toggle", lib.togglePersonalPin([], "personal:f1").pinned === true);

// Copia/import anteprima e unione
const backup = lib.buildTripBackup({ id: "t1", key: "k", title: trip.title, revision: 3, trip, canEdit: true });
const parsed = lib.parseTripImport(JSON.stringify(backup), "copia.json");
ok("copia ricaricabile letta", parsed.kind === "copia" && parsed.trips[0].trip.title === trip.title);
const incoming = JSON.parse(JSON.stringify(trip));
incoming.title = "Altro titolo";
incoming.stops.push({ id: "s2", title: "Nuova tappa", day: "2027-08-01" });
incoming.expenses.push({ id: "e1", title: "Taxi diverso", amount: 9999 });
const preview = lib.importPreview(trip, incoming);
ok("anteprima conteggi conflitti", preview.conflicts.length >= 2 && preview.added.tappe === 1);
const merged = lib.mergeImportedTrip(trip, incoming);
ok("unione senza cancellare ne sovrascrivere",
  merged.trip.title === trip.title && merged.trip.stops.length === 2 &&
  merged.trip.expenses.length === 1 && merged.trip.expenses[0].amount === 2000);
const csv = lib.parseTripImport("titolo;importo;data;categoria\nCena;25,50;2027-08-01;Cibo\n", "spese.csv");
ok("csv spese letto", csv.kind === "csv-spese" && csv.trips[0].trip.expenses[0].amountCents === 2550);
const csvMerged = lib.mergeImportedTrip(trip, csv.trips[0].trip);
ok("csv spese unite con pagante", csvMerged.trip.expenses.length === 2 && csvMerged.trip.expenses[1].payer === "m1");
let threw = false;
try { lib.parseTripImport("{rotto", "x.json"); } catch { threw = true; }
ok("file rotto errore italiano", threw);

// Modelli
const model = lib.tripTemplateFromTrip(trip, "Modello prova", "mod1");
ok("modello senza spese/compagni", model.stops.length === 1 && model.preventivoLines.length === 1 &&
  !("expenses" in model) && !("members" in model));
const empty = { title: "Nuovo", start: "2028-01-10", end: "", stops: [], checklist: [], members: [], meta: {} };
r = lib.applyTripTemplate(empty, model, () => `id-${Math.random()}`);
ok("modello applicato giorni relativi", r.trip.stops[0].day === "2028-01-10" &&
  r.trip.checklist.length === 1 && lib.preventivoLinesView(r.trip).groupCents === 90000);
r = lib.applyTripTemplate(r.trip, model, () => `id-${Math.random()}`);
ok("modello riapplicato senza doppioni", r.added.tappe === 0 && r.trip.stops.length === 1);
ok("modelli pronti Ghana", lib.BUILTIN_TEMPLATES.some((t) => t.id === "congresso-ghana"));

// Ricordi foto telefono + riepilogo
const photo = "data:image/jpeg;base64,/9j/2Q==";
r = lib.addMemory(trip, { id: "mem1", text: "Tramonto", photo, day: "2027-08-01" });
ok("foto ricordo dal telefono", lib.memoriesView(r.trip).memories[0].photo === photo);
ok("riepilogo condivisibile", /Spesa registrata/.test(lib.memoriesSummaryText(r.trip)));

// Inventario completo, niente missing
ok("inventario senza mancanti", lib.FUNCTION_INVENTORY.every((f) => !f.missing) &&
  lib.toolsView(trip).missing.length === 0);

// UI e copia servita
for (const needle of ["Preventivo dettagliato", "Cassaforte documenti", "Carica certificato PDF",
  "Solo per me", "Condividi col gruppo", "Anteprima:", "Unisci senza cancellare",
  "Modelli viaggio", "Salva questo viaggio come modello", "Foto dal telefono", "Condividi riepilogo",
  "File → Download", 'STAMP = "20261220e"']) {
  ok(`UI ${needle}`, suite.includes(needle) || read("lib/nuovo-viaggio.mjs").includes(needle));
}
ok("niente ancora da portare", !suite.includes("Ancora da portare qui"));
ok("copia servita identica", existsSync("assets/nuovo-viaggio-20261220e.js") &&
  read("assets/nuovo-viaggio-20261220e.js") === suite &&
  existsSync("assets/nuovo-viaggio-20261220d.js") &&
  read("account.js").includes("nuovo-viaggio-20261220e.js?v=20261220e"));

console.log(`\nPacchetto E: ${pass} PASS, ${fail} FAIL`);
if (fail) process.exit(1);
