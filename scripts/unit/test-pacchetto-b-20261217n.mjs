#!/usr/bin/env node
// Pacchetto B (2026-12-17, stamp 20261219a): CRUD completo nella sola
// schermata nuova con conferma + Annulla, spesa 3 tocchi, account e
// aspetto in Strumenti, mostra tutte, ricerca che atterra sulla voce.
// Fixture generiche, nessun dato personale.
import { readFileSync, existsSync } from "node:fs";
import * as lib from "../../lib/nuovo-viaggio.mjs";

let failed = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : " " + extra}`);
  if (!cond) failed += 1;
};
const throws = (fn) => { try { fn(); return false; } catch { return true; } };
const read = (p) => readFileSync(p, "utf8");
const suite = read("nuovo-viaggio.js");

const trip = {
  title: "Viaggio di prova", destination: "Roma, Italia",
  start: "2027-08-01", end: "2027-08-03", notes: "Nota principale",
  members: [{ id: "m1", name: "Prova Uno" }, { id: "m2", name: "Prova Due" },
    { id: "m3", name: "Prova Tre" }],
  stops: [{ id: "s1", title: "Museo di prova", day: "2027-08-01" }],
  bookings: [{ id: "b1", title: "Hotel di prova", date: "2027-08-01" }],
  expenses: [{ id: "e1", title: "Cena", amount: 2000, payer: "m1", date: "2027-08-01",
    category: "Cibo", shares: [{ member: "m1", amount: 1000 }, { member: "m2", amount: 1000 }] }],
  transfers: [{ id: "t1", from: "m2", to: "m1", amount: 500, date: "2027-08-02" }],
  checklist: [{ id: "c1", title: "Passaporto", section: "Documenti", done: false },
    { id: "c2", title: "Passaporto", section: "Documenti", done: false }],
  meta: {
    campoSconosciuto: "resta",
    polls: [{ id: "p1", title: "Cena insieme?", status: "open", options: [
      { id: "o1", label: "Sì", votes: ["m1"] }, { id: "o2", label: "No", votes: [] }] }],
    prepReminders: [{ id: "r1", title: "Visto", due: "2027-07-01", done: false }],
    usefulPhrases: [{ id: "f1", text: "Grazie mille", meaning: "Grazie" }],
    places: [{ id: "pl1", title: "Spiaggia di prova", address: "Via Prova 1" }],
    notes: [{ id: "n1", text: "Nota secondaria" }],
    preparation: { docs: [{ id: "d1", title: "Voucher", url: "https://example.com/v", category: "Voucher" }] },
    eventDocumentLinks: [{ title: "Biglietto senza id", url: "https://example.com/b" }],
    archive: { diary: "Diario di prova", memories: [{ text: "Tramonto di prova", day: "2027-08-01" }] },
  },
};
const counts = lib.tripCounts(trip);
const preserved = (next, deltas) =>
  lib.countsPreserved(counts, lib.tripCounts(next), deltas);

// Parser importi italiani
ok("parser 1.234,56 / 12,50 / 12.50 / migliaia",
  lib.parseAmountCents("1.234,56") === 123456 &&
  lib.parseAmountCents("12,50") === 1250 &&
  lib.parseAmountCents("12.50") === 1250 &&
  lib.parseAmountCents("1.234.567,89") === 123456789 &&
  throws(() => lib.parseAmountCents("abc")) &&
  throws(() => lib.parseAmountCents("0")));

// Spesa 3 tocchi: titolo facoltativo, data, note, foto piccola
const added = lib.addExpense(trip, { amount: "1.234,56", payer: "m2",
  participants: ["m1", "m2"], category: "Trasporti", date: "2027-08-02",
  notes: "Taxi", receipt: "data:image/jpeg;base64," + "A".repeat(100) }, "e2");
ok("spesa titolo da categoria, importo italiano, data e foto",
  added.expense.title === "Trasporti" && added.expense.amount === 123456 &&
  added.expense.date === "2027-08-02" && added.expense.notes === "Taxi" &&
  added.expense.receipt.startsWith("data:image/jpeg") &&
  preserved(added.trip, { expensesDelta: 1 }));
ok("foto scontrino troppo grande o non immagine bloccata",
  throws(() => lib.addExpense(trip, { amount: "1", payer: "m1", participants: ["m1"],
    receipt: "data:image/jpeg;base64," + "A".repeat(lib.RECEIPT_MAX_CHARS) }, "e3")) &&
  throws(() => lib.cleanReceiptPhoto("data:text/html;base64,AAAA")));
const defaults = lib.lastExpenseDefaults(added.trip, "m1",
  { payer: "m2", category: "Cibo", participants: ["m2"], currency: "GHS" });
ok("ultimo pagante/categoria/divisione ricordati e validati",
  defaults.payer === "m2" && defaults.category === "Cibo" &&
  defaults.participants.join() === "m2" && defaults.currency === "GHS" &&
  lib.lastExpenseDefaults(trip, "m1", { payer: "sparito", participants: ["sparito"] })
    .participants.length === 2);

// CRUD spese/rimborsi/tappe
const editedE = lib.editExpense(trip, "e1", { title: "Cena nuova", amount: "30,00",
  payer: "m2", participants: ["m1", "m2", "m3"], category: "Cibo", date: "2027-08-02" });
ok("spesa modifica preserva id e conteggi",
  editedE.expense.id === "e1" && editedE.expense.amount === 3000 &&
  editedE.expense.shares.length === 3 && preserved(editedE.trip, {}));
ok("spesa cancella con delta, inesistente errore",
  preserved(lib.deleteExpense(trip, "e1").trip, { expensesDelta: -1 }) &&
  throws(() => lib.deleteExpense(trip, "nope")));
const foreign = lib.addExpense(trip, { title: "Mercato", amount: "120", currency: "GHS",
  rate: "15,2", payer: "m1", participants: ["m1"], category: "Spesa" }, "e9").expense;
const tag = lib.parseExpenseCurrencyTag(foreign.title);
ok("tag valuta riaperto in modifica",
  tag.title === "Mercato" && tag.currency === "GHS" && tag.localAmount === "120" && tag.rate === "15,2");
ok("rimborso modifica/cancella",
  lib.editTransfer(trip, "t1", { from: "m2", to: "m1", amount: "7,50", date: "2027-08-03" })
    .transfer.amount === 750 &&
  preserved(lib.deleteTransfer(trip, "t1").trip, { transfersDelta: -1 }));
ok("tappa cancella con delta",
  preserved(lib.deleteStop(trip, "s1").trip, { stopsDelta: -1 }) &&
  throws(() => lib.deleteStop(trip, "nope")));

// Lista, compagni, votazioni, promemoria
const editedC = lib.editChecklistItem(trip, "c1",
  { title: "Passaporto nuovo", section: "Documenti", due: "2027-07-15" });
ok("voce lista modifica anche doppioni",
  editedC.trip.checklist.every((c) => c.title === "Passaporto nuovo" && c.due === "2027-07-15") &&
  preserved(editedC.trip, {}));
ok("compagno rinomina, doppione bloccato",
  lib.renameMember(trip, "m3", "Prova Tre Nuovo").member.name === "Prova Tre Nuovo" &&
  throws(() => lib.renameMember(trip, "m3", "Prova Uno")));
const usage = lib.memberUsage(trip, "m1");
ok("uso compagno contato e rimozione bloccata con spese/voti",
  usage.expenses === 1 && usage.transfers === 1 && usage.votes === 1 &&
  throws(() => lib.removeMember(trip, "m1")));
ok("compagno senza dati rimovibile con delta",
  preserved(lib.removeMember(trip, "m3").trip, { membersDelta: -1 }));
ok("votazione chiudi/riapri/cancella",
  lib.setPollStatus(trip, "p1", "closed").poll.status === "closed" &&
  lib.setPollStatus(trip, "p1", "open").poll.status === "open" &&
  preserved(lib.deletePoll(trip, "p1").trip, { pollsDelta: -1 }));
ok("promemoria cancella con delta",
  preserved(lib.deletePrepReminder(trip, "r1").trip, { remindersDelta: -1 }));

// Documenti, note, luoghi, frasi, ricordi, diario, viaggio
const docView = lib.documentsView(trip);
ok("documenti con sorgente vera",
  docView.all.length === 2 && docView.all[0].sourceKey === "preparation" &&
  docView.all[1].sourceKey === "event");
const addedDoc = lib.addDocumentLink(trip,
  { title: "Assicurazione link", url: "https://example.com/a", category: "Documenti", due: "2027-07-20" }, "d9");
ok("documento aggiungi/modifica/cancella con delta",
  preserved(addedDoc.trip, { documentsDelta: 1 }) &&
  lib.editDocument(trip, { key: "d1", sourceKey: "preparation", docId: "d1" },
    { title: "Voucher nuovo", url: "https://example.com/v2", category: "Voucher" })
    .document.title === "Voucher nuovo" &&
  preserved(lib.deleteDocument(trip,
    { key: "https://example.com/b", sourceKey: "event", docId: "" }).trip,
    { documentsDelta: -1 }) &&
  throws(() => lib.addDocumentLink(trip, { title: "X", url: "javascript:alert(1)" }, "dx")));
ok("nota aggiungi/modifica/cancella (principale e meta)",
  preserved(lib.addTripNote(trip, "Terza nota", "n9").trip, { notesDelta: 1 }) &&
  lib.editTripNote(trip, "main", "Nota cambiata").trip.notes === "Nota cambiata" &&
  lib.editTripNote(trip, "n1", "Secondaria cambiata").trip.meta.notes[0].text === "Secondaria cambiata" &&
  preserved(lib.deleteTripNote(trip, "n1").trip, { notesDelta: -1 }) &&
  preserved(lib.deleteTripNote(trip, "main").trip, { notesDelta: -1 }));
ok("luogo modifica/cancella con delta",
  lib.editSavedPlace(trip, { id: "pl1", sourceKey: "meta" },
    { title: "Spiaggia nuova", address: "Via Prova 2", url: "https://example.com/p" })
    .place.title === "Spiaggia nuova" &&
  preserved(lib.deleteSavedPlace(trip, { id: "pl1", sourceKey: "meta" }).trip,
    { placesDelta: -1 }));
ok("frase cancella con delta",
  preserved(lib.deleteUsefulPhrase(trip, "f1").trip, { phrasesDelta: -1 }));
const memView = lib.memoriesView(trip);
ok("ricordo modifica/cancella, diario",
  memView.memories[0].id === "idx-0" &&
  lib.editMemory(trip, "idx-0", { text: "Alba di prova", day: "2027-08-02" })
    .memory.text === "Alba di prova" &&
  preserved(lib.deleteMemory(trip, "idx-0").trip, { memoriesDelta: -1 }) &&
  lib.setDiary(trip, "").trip.meta.archive.diary === "");
ok("viaggio titolo/destinazione/date, date invertite bloccate",
  lib.editTripInfo(trip, { title: "Nuovo titolo", destination: "Milano, Italia",
    start: "2027-09-01", end: "2027-09-05" }).trip.title === "Nuovo titolo" &&
  throws(() => lib.editTripInfo(trip, { title: "X", start: "2027-09-05", end: "2027-09-01" })));

// Guardia conteggi estesa: niente sparisce senza delta dichiarato
ok("conteggi estesi bloccano cancellazioni non dichiarate",
  !preserved(lib.deletePoll(trip, "p1").trip, {}) &&
  !preserved(lib.deleteExpense(trip, "e1").trip, {}) &&
  lib.countsDeltas(counts, lib.tripCounts(lib.deleteExpense(trip, "e1").trip))
    .expensesDelta === -1 &&
  trip.meta.campoSconosciuto === "resta");

// Ricerca estesa
const kinds = (q) => lib.searchTrip(trip, q).map((r) => r.kind);
ok("ricerca lista/compagni/votazioni/luoghi/frasi/promemoria/ricordi/note/rimborsi",
  kinds("passaporto").includes("lista") && kinds("prova due").includes("compagno") &&
  kinds("cena insieme").includes("votazione") && kinds("spiaggia").includes("luogo") &&
  kinds("grazie mille").includes("frase") && kinds("visto").includes("promemoria") &&
  kinds("tramonto").includes("ricordo") && kinds("secondaria").includes("nota") &&
  kinds("rimborso").includes("rimborso"));

// UI: conferma + Annulla, viewer senza CRUD, mostra tutte, atterraggio
ok("banner Annulla con snapshot e ripristino via saveTrip",
  /function saveWithUndo/.test(suite) && /data-nv="undo"/.test(suite) &&
  /countsDeltas/.test(suite) && /Annullato: tutto come prima/.test(suite));
ok("cancellazioni solo dopo conferma esplicita",
  /CRUD_CONFIRM/.test(suite) && /window\.confirm\(CRUD_CONFIRM\[kind\]/.test(suite) &&
  /Cancellare questa prenotazione\?/.test(suite) &&
  /Cancellare questa voce della lista\?/.test(suite));
ok("viewer niente CRUD",
  /function crudButtons[\s\S]{0,120}if \(!canEdit\(\)\) return ""/.test(suite) &&
  /async function crudAction[\s\S]{0,120}if \(!canEdit\(\)/.test(suite) &&
  /Sola lettura: da qui non si modifica niente/.test(suite));
ok("spesa 3 tocchi UI: importo primo, titolo facoltativo, dettagli collassabili, foto",
  suite.indexOf('id="pv-nv-e-amount"') < suite.indexOf('id="pv-nv-e-title"') &&
  /Cosa hai pagato\? \(facoltativo\)/.test(suite) &&
  /<details class="pv-nv-details"/.test(suite) &&
  /data-nv-receipt/.test(suite) && /shrinkReceipt/.test(suite) &&
  /pv-nv-expense-defaults:/.test(suite));
ok("account e aspetto in Strumenti, una sola entrata aspetto",
  /function accountHtml/.test(suite) && /Account e impostazioni/.test(suite) &&
  (suite.match(/aria-label="Tema chiaro scuro automatico"/g) || []).length === 1 &&
  /Prova senza account/.test(suite));
ok("mostra tutte spese/rimborsi/documenti/ricordi/promemoria",
  /showAllButton\("expenses", expenses\.length, 30/.test(suite) &&
  /showAllButton\("transfers", \(trip\.transfers \|\| \[\]\)\.length, 15/.test(suite) &&
  /showAllButton\("documents", view\.others\.length, 40/.test(suite) &&
  /showAllButton\("memories", view\.memories\.length, 40/.test(suite) &&
  /showAllButton\("reminders", rows\.length, 12/.test(suite) &&
  /Mostra meno/.test(suite));
ok("ricerca atterra con evidenziazione e scroll",
  /data-nv-anchor/.test(suite) && /pv-nv-highlight/.test(suite) &&
  /highlightPending/.test(suite) && /scrollIntoView\(\{ block: "center"/.test(suite));
ok("CRUD presente per ogni voce richiesta",
  ['crudButtons("expense"', 'crudButtons("transfer"', 'data-crud="stop:delete"',
   'data-crud="member:edit"', 'data-crud="poll:toggle"', 'data-crud="reminder:delete"',
   'data-crud="document:edit"', 'crudButtons("note"', 'data-crud="place:edit"',
   'data-crud="phrase:delete"', 'crudButtons("memory"', 'crudButtons("diary"',
   'data-crud="checklist:edit"'].every((x) => suite.includes(x)) &&
  /edit-trip/.test(suite));
ok("stamp n coerente, copia servita identica, precedente m resta, l via",
  suite.includes('STAMP = "20261219a"') &&
  read("assets/nuovo-viaggio-20261219a.js") === suite &&
  existsSync("assets/nuovo-viaggio-20261218c.js") &&
  !existsSync("assets/nuovo-viaggio-20261217l.js") &&
  read("account.js").includes("nuovo-viaggio-20261219a.js?v=20261219a") &&
  read("index.html").includes("20261219a") && read("sw.js").includes("20261219a"));

console.log(`\npacchetto B 20261219a ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
