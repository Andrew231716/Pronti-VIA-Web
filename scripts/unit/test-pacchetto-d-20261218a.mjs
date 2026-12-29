#!/usr/bin/env node
// Pacchetto D vita in viaggio (stamp 20261228l), fixture generiche:
// Oggi vero, Ricordi dopo fine, promemoria con ora, duplica tappa,
// stime dichiarate, geocodifica da confermare, risparmio movimenti/
// ritmo, categorie preventivo, valute, esito voti, luogo->tappa.
import { readFileSync, existsSync } from "node:fs";
import {
  todayTrueView, tripPhase, duplicateStop, estimateBetweenStops,
  parseGeocodeCandidates, addSavingsMovement, savingsPaceView,
  preventivoCategoriesView, currenciesView, pollResultView, placeToStop,
  addPrepReminder, prepRemindersView, editStop, countsPreserved, tripCounts,
} from "../../lib/nuovo-viaggio.mjs";
let failed = 0;
const ok = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); if (!c) failed++; };
const read = (p) => readFileSync(p, "utf8");
const suite = read("nuovo-viaggio.js");

const trip = {
  title: "Viaggio di prova", destination: "Roma, Italia",
  start: "2027-08-01", end: "2027-08-03",
  members: [{ id: "m1", name: "Prova Uno" }, { id: "m2", name: "Prova Due" }],
  stops: [
    { id: "s1", title: "Colosseo", day: "2027-08-01", time: "09:00", lat: 41.8902, lng: 12.4922, notes: "nota", custom: "resta" },
    { id: "s2", title: "Pantheon", day: "2027-08-01", time: "11:00", lat: 41.8986, lng: 12.4769 },
    { id: "s3", title: "Senza pin", day: "2027-08-02", time: "10:00" },
  ],
  bookings: [{ id: "b1", title: "Hotel prova", date: "2027-08-01", time: "14:00" }],
  expenses: [
    { id: "e1", title: "Cena (120 GHS @ 15,2)", amount: 789, payer: "m1", date: "2027-08-01", category: "Cibo", shares: [{ member: "m1", amount: 395 }, { member: "m2", amount: 394 }] },
    { id: "e2", title: "Biglietti", amount: 2000, payer: "m2", date: "2027-08-01", category: "Attività", shares: [{ member: "m1", amount: 1000 }, { member: "m2", amount: 1000 }] },
  ],
  transfers: [], checklist: [],
  meta: {
    pinnedDocs: ["d1"],
    eventDocumentLinks: [{ id: "d1", title: "Passaporto prova", url: "https://example.com/doc" }],
    prepReminders: [{ id: "r1", title: "Check-in online", due: "2027-08-01", time: "08:30", done: false }],
    places: [{ id: "pl1", title: "Trastevere", address: "Roma" }],
    savings: { savedEur: 134, goalEur: 2250, deadline: "2027-07-31", movements: [
      { id: "mv1", amountEur: 67, date: "2027-06-07" },
      { id: "mv2", amountEur: 67, date: "2027-06-14" },
    ] },
    preventivo: { totals: { groupCents: 150000 }, lines: [
      { id: "l1", title: "Volo andata", key: "flights", totalCents: 60000 },
      { id: "l2", title: "Hotel 3 notti", key: "stay", totalCents: 50000 },
      { id: "l3", title: "Pasti", key: "food", totalCents: 40000 },
    ] },
    polls: [{ id: "p1", title: "Cena?", status: "closed", options: [
      { id: "o1", label: "Sì", votes: ["m1", "m2"] }, { id: "o2", label: "No", votes: [] }] }],
  },
};

// Oggi vero
const before = todayTrueView(trip, "2027-07-25");
ok("countdown prima della partenza", before.phase === "prepara" && /Mancano 7 giorni/.test(before.countdown));
const during = todayTrueView(trip, "2027-08-01");
ok("oggi vero: giorno, spesa, documenti fissati, promemoria con ora",
  during.phase === "durante" && /Giorno 1 di 3/.test(during.countdown) &&
  during.spentTodayCents === 2789 && during.pinnedDocs.length === 1 &&
  during.remindersToday.find((r) => r.id === "r1")?.time === "08:30" && during.bookingToday?.title === "Hotel prova");
ok("fase Ricordi dopo la fine", tripPhase(trip, "2027-08-04") === "ricordi" &&
  /Ricordi/.test(todayTrueView(trip, "2027-08-04").countdown) &&
  tripPhase(trip, "2027-08-01", "ricordi") === "ricordi");

// Promemoria con ora
const rem = addPrepReminder(trip, { title: "Sveglia", due: "2027-08-01", time: "07:15" }, "r2");
ok("promemoria con ora salvato e ordinato",
  prepRemindersView(rem.trip, "2027-08-01").find((r) => r.id === "r2")?.time === "07:15");
let remErr = false;
try { addPrepReminder(trip, { title: "X", due: "2027-08-01", time: "99:99" }, "r3"); } catch { remErr = true; }
ok("ora promemoria non vera rifiutata in italiano", remErr);

// Duplica tappa
const dup = duplicateStop(trip, "s1", "s1b");
ok("duplica tappa con campi e originale intatta",
  dup.stop.title === "Colosseo (copia)" && dup.stop.custom === "resta" &&
  dup.stop.lat === 41.8902 && dup.trip.stops.length === 4 &&
  trip.stops.length === 3 &&
  countsPreserved(tripCounts(trip), tripCounts(dup.trip), { stopsDelta: 1 }));

// Stime dichiarate
const est = estimateBetweenStops(trip.stops[0], trip.stops[1]);
ok("stima tra tappe dichiarata come stima",
  est && est.km > 1 && est.km < 2.5 && est.walkMin > 10 &&
  /Stima/.test(est.label) && /non è il percorso vero/.test(est.label));
ok("senza coordinate nessuna stima inventata",
  estimateBetweenStops(trip.stops[0], trip.stops[2]) === null);

// Geocodifica da confermare + pin salvato solo con editStop esplicito
const cand = parseGeocodeCandidates([
  { display_name: "Colosseo, Roma", lat: "41.8902", lon: "12.4922" },
  { display_name: "Senza coordinate" },
]);
ok("candidati geocodifica puliti", cand.length === 1 && cand[0].lat === 41.8902);
const pinned = editStop(trip, "s3", { title: "Senza pin", lat: cand[0].lat, lng: cand[0].lng });
ok("pin confermato salvato sulla tappa",
  pinned.stop.lat === 41.8902 && pinned.stop.lng === 12.4922);

// Risparmio movimenti e ritmo
const mov = addSavingsMovement(trip, { amountEur: "67", date: "2027-06-21", note: "Settimana 3" }, "mv3");
ok("movimento settimanale aggiorna totale e storia",
  mov.savings.savedEur === 201 && mov.savings.movements.length === 3 &&
  trip.meta.savings.savedEur === 134);
const pace = savingsPaceView(mov.trip, "2027-06-21");
ok("ritmo verso obiettivo dai movimenti veri",
  pace.remainingEur === 2049 && pace.weeksLeft >= 5 &&
  pace.perWeekNeededEur > 0 && pace.pacePerWeekEur === 50.25 &&
  pace.weekly.length === 3);
const neg = addSavingsMovement(trip, { amountEur: -34, date: "2027-06-22" }, "mv4");
ok("movimento negativo dichiarato", neg.savings.savedEur === 100);
let movErr = false;
try { addSavingsMovement(trip, { amountEur: 0 }, "mv5"); } catch { movErr = true; }
ok("movimento zero rifiutato", movErr);

// Preventivo per categoria e valute
const cats = preventivoCategoriesView(trip);
ok("preventivo salvato per categoria con speso reale",
  cats.length === 3 && cats[0].label === "Voli" &&
  cats.find((c) => c.label === "Cibo")?.spentCents === 789 &&
  cats.find((c) => c.label === "Cibo")?.remainingCents === 40000 - 789);
const curr = currenciesView(trip);
ok("valute: euro dai centesimi, locale dichiarato, niente tassi inventati",
  curr[0].code === "EUR" && curr[0].eurCents === 2000 &&
  curr.find((c) => c.code === "GHS")?.localAmount === 120 &&
  curr.find((c) => c.code === "GHS")?.eurCents === 789);

// Esito voti
ok("esito votazione chiusa", /ha vinto «Sì» con 2 voti/.test(pollResultView(trip.meta.polls[0]).label));
ok("votazione aperta: in testa ora, non esito",
  /In testa ora/.test(pollResultView({ status: "open", options: trip.meta.polls[0].options }).label));

// Luogo salvato -> tappa
const placed = placeToStop(trip, "pl1", "2027-08-02", "s9");
ok("luogo Esplora diventa tappa, luogo salvato resta",
  placed.stop.title === "Trastevere" && placed.trip.stops.length === 4 &&
  placed.trip.meta.places.length === 1);
const placedDup = placeToStop(placed.trip, "pl1", "2027-08-02", "s10");
ok("luogo già in itinerario: doppione dichiarato", placedDup.duplicate === true);

// UI: presenza e regole
ok("UI Oggi vero e Ricordi", suite.includes("Oggi vero") && suite.includes("Ricordi dopo il viaggio") &&
  suite.includes('data-nv-mode') && read("lib/nuovo-viaggio.mjs").includes("Mancano"));
ok("UI avvisi onesti a app chiusa", suite.includes("A app chiusa iPhone non garantisce"));
ok("UI salta a oggi/giorno e stime", suite.includes("Salta a oggi") && suite.includes("pv-nv-estimate") &&
  suite.includes("estimateBetweenStops"));
ok("UI copia altro giorno e pin da confermare", suite.includes("Copia in un altro giorno") && suite.includes("copyStopToDay") &&
  suite.includes("Cerca il luogo sulla mappa") && suite.includes("Conferma questo pin") &&
  suite.includes("Pin confermato da te"));
ok("UI saldi toccabili verso rimborso", suite.includes("data-nv-settle") &&
  suite.includes("tocca per registrare il rimborso"));
ok("UI invito collegato e esito voti", suite.includes("invito personale collegato") &&
  suite.includes("pollResultView"));
ok("UI risparmio movimenti/ritmo/categorie/valute",
  suite.includes("Movimento settimanale") && suite.includes("ritmo vero") &&
  suite.includes("Budget") && suite.includes("Valute"));
ok("UI Aggiungi al viaggio luogo e Pronty",
  suite.includes("data-nv-place-add") && suite.includes("data-nv-idea-add") &&
  suite.includes("Aggiungi all'itinerario (Gruppo)"));
ok("viewer senza azioni D", suite.includes("Sola lettura: vedi chi deve a chi") &&
  (suite.match(/if \(!canEdit\(\)/g) || []).length >= 5);
ok("copia servita identica stamp 20261228l",
  existsSync("assets/nuovo-viaggio-20261229c.js") &&
  read("assets/nuovo-viaggio-20261229c.js") === suite &&
  suite.includes('STAMP = "20261229c"') &&
  read("account.js").includes("nuovo-viaggio-20261229c.js?v=20261229c") &&
  read("index.html").includes("20261229c") && read("sw.js").includes("20261229c"));
ok("ux servita identica", read("assets/ux-suite-20261216b.js") === read("ux-suite.js"));

console.log(`\npacchetto D 20261228l ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
