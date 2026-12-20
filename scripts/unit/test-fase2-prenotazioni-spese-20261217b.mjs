#!/usr/bin/env node
// Fase 2 (2026-12-17, stamp 20261220g): prenotazioni modificabili,
// spesa rapida con divisione e valuta dichiarata, saldi/rimborsi,
// lista senza doppioni in lettura, preventivo/risparmio, votazioni,
// assicurazione/documenti/calendario raggiungibili. Dati mai cancellati.
import { readFileSync } from "node:fs";
import {
  tripCounts, countsPreserved, addBooking, editBooking, addExpense,
  shareBalances, settlementSuggestions, addTransfer, checklistView,
  addChecklistItem, toggleChecklistItem, moneyView, setBudget,
  setSavings, castPollVote, parseAmountCents, fairShares,
} from "../../lib/nuovo-viaggio.mjs";
import { assetMirrors, assetWired, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (f) => readFileSync(f, "utf8");
const suite = read("nuovo-viaggio.js");
const libSuite = read("lib/nuovo-viaggio.mjs");
const account = read("account.js");
const sw = read("sw.js");

const trip = {
  title: "Viaggio di prova", destination: "Accra", start: "2027-07-31", end: "2027-08-13",
  budget: 225000, campoSconosciuto: { resta: true },
  members: [{ id: "m1", name: "Prova Uno" }, { id: "m2", name: "Prova Due" }, { id: "m3", name: "Prova Tre" }],
  stops: [{ id: "s1", title: "Accra", day: "2027-07-31", time: "", category: "Visita", address: "", notes: "" }],
  bookings: [{ id: "b1", title: "Hotel di prova", type: "Alloggio", date: "2027-07-31", checkOut: "2027-08-13", reference: "HTL-1", campoExtra: 9 }],
  expenses: [{ id: "e1", title: "Taxi", amount: 3000, payer: "m1", date: "2027-07-31", category: "Trasporti",
    shares: [{ member: "m1", amount: 1000 }, { member: "m2", amount: 1000 }, { member: "m3", amount: 1000 }] }],
  transfers: [],
  checklist: [
    { id: "c1", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c2", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c3", title: "Caricabatterie", done: true, section: "Elettronica" },
    { id: "c4", title: "", done: false, section: "Vuota" },
  ],
  notes: "Note", meta: {
    roles: { m1: "owner" },
    preventivo: { totals: { groupCents: 225000 } },
    savings: { savedEur: 500, goalEur: 2250, deadline: "2027-07-31" },
    insurance: { product: "Polizza prova", provider: "Compagnia", policyNumber: "P-1", emergencyPhone: "+39 000" },
    preparation: { docs: [{ id: "d1", title: "Voucher", url: "https://example.com/v", category: "voucher" }] },
    polls: [{ id: "p1", title: "Cena?", status: "open", options: [
      { id: "o1", label: "Sì", votes: ["m2"] }, { id: "o2", label: "No", votes: [] }] }],
  },
};
const frozen = JSON.stringify(trip);
const before = tripCounts(trip);

// Prenotazioni aggiungi/modifica, campi extra preservati
const addedB = addBooking(trip, { title: "Volo di prova", type: "Volo", date: "2027-07-31", time: "08:30", reference: "VOLO-1" }, "b2");
ok("aggiungi prenotazione conteggi", countsPreserved(before, tripCounts(addedB.trip), { bookingsDelta: 1 }));
ok("aggiungi prenotazione non muta originale", JSON.stringify(trip) === frozen);
const editedB = editBooking(addedB.trip, "b1", { title: "Hotel di prova centro", type: "Alloggio", date: "2027-07-31", checkOut: "2027-08-13", reference: "HTL-2" });
ok("modifica prenotazione conteggi", countsPreserved(tripCounts(addedB.trip), tripCounts(editedB.trip)));
ok("modifica prenotazione conserva campi extra", editedB.trip.bookings.find((b) => b.id === "b1").campoExtra === 9);
let blocked = false;
try { addBooking(trip, { title: " " }, "x"); } catch { blocked = true; }
ok("prenotazione senza nome bloccata", blocked);
blocked = false;
try { addBooking(trip, { title: "Volo senza data" }, "x2"); } catch { blocked = true; }
ok("prenotazione senza data bloccata (vecchia schermata la richiede)", blocked);

// Spesa rapida EUR, divisione equa con resto
ok("importo italiano in centesimi", parseAmountCents("12,50") === 1250);
ok("divisione equa somma esatta", fairShares(1000, ["a", "b", "c"]).reduce((n, s) => n + s.amount, 0) === 1000);
const addedE = addExpense(trip, { title: "Cena", amount: "30,00", currency: "EUR", payer: "m2", participants: ["m1", "m2", "m3"], category: "Cibo" }, "e2");
ok("spesa rapida conteggi", countsPreserved(before, tripCounts(addedE.trip), { expensesDelta: 1 }));
ok("spesa formato esistente", addedE.expense.amount === 3000 && addedE.expense.payer === "m2" &&
  addedE.expense.shares.length === 3 && addedE.expense.shares.reduce((n, s) => n + s.amount, 0) === 3000);
// Valuta diversa solo con cambio dichiarato, tag leggibile dalla vecchia schermata
const addedFx = addExpense(trip, { title: "Taxi Accra", amount: "152", currency: "GHS", rate: "15,2", payer: "m1", participants: ["m1", "m2"] }, "e3");
ok("spesa valuta con cambio dichiarato", addedFx.expense.amount === 1000 && /\(152 GHS @ 15\.2\)/.test(addedFx.expense.title));
blocked = false;
try { addExpense(trip, { title: "Taxi", amount: "152", currency: "GHS", payer: "m1", participants: ["m1"] }, "e4"); } catch { blocked = true; }
ok("valuta senza cambio bloccata, niente tassi inventati", blocked);
blocked = false;
try { addExpense(trip, { title: "Cena", amount: "10", payer: "sconosciuto", participants: ["m1"] }, "e5"); } catch { blocked = true; }
ok("pagante sconosciuto bloccato", blocked);

// Saldi e rimborsi
const bal = shareBalances(addedE.trip);
ok("saldi coerenti somma zero", Object.values(bal).reduce((a, b) => a + b, 0) === 0, JSON.stringify(bal));
const sugg = settlementSuggestions(addedE.trip);
ok("suggerimenti rimborso presenti", sugg.length >= 1 && sugg.every((t) => t.amount > 0 && t.from !== t.to));
const addedT = addTransfer(addedE.trip, { from: sugg[0].from, to: sugg[0].to, amount: (sugg[0].amount / 100).toFixed(2) }, "t1");
ok("rimborso conteggi", countsPreserved(tripCounts(addedE.trip), tripCounts(addedT.trip), { transfersDelta: 1 }));
ok("rimborso riduce il debito", Math.abs(shareBalances(addedT.trip)[sugg[0].from]) < Math.abs(bal[sugg[0].from]));

// Lista: doppioni nascosti in lettura, mai cancellati; spunta coerente
const view = checklistView(trip);
ok("lista deduplica in lettura", view.total === 2 && view.duplicates === 1 && view.savedTotal === 4);
ok("niente categorie vuote", view.groups.every((g) => g.items.length > 0));
const toggled = toggleChecklistItem(trip, "c1");
ok("spunta su tutte le copie", toggled.trip.checklist.filter((c) => c.title === "Passaporto").every((c) => c.done === true));
ok("spunta non cancella doppioni", tripCounts(toggled.trip).checklist === before.checklist);
const addedC = addChecklistItem(trip, { title: "Adattatore", section: "Elettronica" }, "c9");
ok("aggiungi lista conteggi", countsPreserved(before, tripCounts(addedC.trip), { checklistDelta: 1 }));

// Soldi: preventivo, confronto, budget, risparmio
const money = moneyView(trip);
ok("preventivo e confronto etichettati", money.preventivoCents === 225000 && money.capLabel === "Preventivo salvato" &&
  money.expensesCents === 3000 && money.remainingCents === 222000);
ok("risparmio manuale letto", money.savings.savedEur === 500 && money.savings.goalEur === 2250);
const budgeted = setBudget(trip, "1800");
ok("budget personale in centesimi", budgeted.trip.budget === 180000 && countsPreserved(before, tripCounts(budgeted.trip)));
const saved = setSavings(trip, { savedEur: "650", goalEur: "2250", deadline: "2027-07-31" });
ok("risparmio aggiornato senza banca", saved.trip.meta.savings.savedEur === 650 && saved.trip.campoSconosciuto.resta === true);

// Votazioni: cambio voto senza doppioni
const voted = castPollVote(trip, "p1", "o2", ["prova-due", "m2", "Prova Due"]);
const poll = voted.trip.meta.polls[0];
ok("voto spostato senza doppioni, identità vecchia schermata", poll.options[0].votes.length === 0 && poll.options[1].votes.join() === "prova-due");

// Suite: sezioni, spesa sempre visibile, italiano, nessuna cancellazione
ok("sezioni Fase 2", ["itinerario", "spese", "gruppo", "lista", "soldi", "documenti"].every((id) => suite.includes(`"${id}"`)));
ok("spesa rapida in Spese e Panoramica", /pv-nv-add-expense/.test(suite) && /\+ Spesa/.test(suite));
ok("prenotazione modificabile in linea del tempo", /add-booking/.test(suite) && /edit-booking/.test(suite) && /data-nv-booking/.test(suite));
ok("personali solo telefono dichiarate", /Prenotazioni personali/.test(suite) && /vis\("telefono"\)/.test(suite) && /Solo questo telefono/.test(libSuite));
ok("saldi chi deve a chi", /Chi deve a chi/.test(suite) && /Registra rimborso/.test(suite));
ok("gruppo inviti e votazioni", /Invita compagni/.test(libSuite) && /data-nv-vote/.test(suite));
ok("lista cancellazione voce con conferma", /data-nv-delete-check/.test(suite) && /Cancellare questa voce/.test(suite));
ok("soldi confronto e risparmio", /Confronto preventivo e spese/.test(suite) && /nessun collegamento alla banca/.test(suite));
ok("assicurazione documenti calendario", /Assicurazione/.test(suite) && /Scarica per il calendario/.test(suite) && /ics\.mjs/.test(suite));
ok("nessuna cancellazione nella suite", (suite.match(/method: "DELETE"/g) || []).length === 1 && !/localStorage\.removeItem\("(viavia|pv-(?!nuova))/.test(suite));
ok("errori modulo senza perdere testo", /form\.prepend\(box\)/.test(suite) && /Riprova a salvare/.test(suite));
ok("ritorno ai Viaggi, niente vecchia", /← Viaggi/.test(suite) && !/Vecchia schermata/.test(suite));

// Copia servita e stamp
ok("suite collegata stamp b", account.includes("/assets/nuovo-viaggio-20261220g.js?v=20261220g"));
ok("copia assets identica", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("suite raggiungibile offline", assetWired("nuovo-viaggio"));
ok("lib precache stamp b", sw.includes("lib/nuovo-viaggio.mjs?v=20261220g"));
ok("stamp coerenti b", shellVerCoerente(account) && read("index.html").includes("20261220g") && sw.includes("20261220g"));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nTutti i controlli Fase 2 superati.");
