// Revisione immersiva, solo schermata nuova (2026-12-17, stamp i).
import { readFileSync, existsSync } from "node:fs";
import { tripProgress, toolsView, setTripNotes, addSavedPlace, addPoll,
  addMember, deleteBooking, deleteChecklistItem, PHASE_NAV,
  ONLY_NEW_EXPERIENCE, FUNCTION_INVENTORY } from "../../lib/nuovo-viaggio.mjs";
let failed = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : " " + extra}`);
  if (!cond) failed += 1;
};
const read = (p) => readFileSync(p, "utf8");
const suite = read("nuovo-viaggio.js");

ok("solo nuova esperienza", ONLY_NEW_EXPERIENCE === true &&
  !/Vecchia schermata|Prova nuova schermata|toggle-default/.test(suite));
ok("apertura diretta viaggio", /auth && !state\.open/.test(suite) && /← Viaggi/.test(suite));
ok("hero immersivo stabile", /pvNvDrift/.test(suite) && /min-height:min\(54vh/.test(suite) &&
  /prefers-reduced-motion/.test(suite) && /restoreCover/.test(suite));
ok("countdown progresso prossima cosa", /tripProgress/.test(suite) && /pv-nv-progress/.test(suite) &&
  /Prossima cosa/.test(suite));
const pr = tripProgress({ start: "2027-07-31", end: "2027-08-13" }, "2027-08-01");
ok("progresso giorno 2 di 14", pr.dayIndex === 2 && pr.totalDays === 14 && pr.pct > 0);
ok("progresso senza date onesto", tripProgress({}, "2027-01-01").known === false);
ok("hero senza doppie entrate, mappa da Elenco/Mappa", !/pv-nv-quick/.test(suite) && /data-nv="view-mappa"/.test(suite));
ok("menu sempre visibile con Strumenti", PHASE_NAV.prepara.includes("strumenti") &&
  PHASE_NAV.durante.includes("strumenti") && /pv-nv-sticky/.test(suite));
const trip = { title: "Prova", destination: "Accra, Ghana", notes: "Nota uno",
  meta: { places: [{ title: "Mercato" }] }, members: [{ id: "a", name: "Andrea" }],
  bookings: [{ id: "b1", title: "Volo" }], checklist: [{ id: "c1", title: "Passaporto" }],
  campoSconosciuto: { resta: true } };
const v = toolsView(trip);
ok("strumenti note luoghi, niente piu mancanti (Pacchetto E)", v.notes[0] === "Nota uno" &&
  v.places[0].title === "Mercato" && v.missing.length === 0);
ok("inventario dove vive ogni funzione", FUNCTION_INVENTORY.every((f) => f.where || f.phase <= 4));
ok("note salvate senza perdere campi", setTripNotes(trip, "Nuove").trip.campoSconosciuto.resta === true);
ok("luogo salvato e doppione dichiarato", addSavedPlace(trip, { title: "Spiaggia" }, "p1").trip.meta.places.length === 2 &&
  addSavedPlace(trip, { title: "Mercato" }, "p2").duplicate === true);
const poll = addPoll(trip, { title: "Dove ceniamo?", options: "Casa\nFuori" }, "poll1");
ok("votazione creata nella nuova", poll.poll.options.length === 2 && poll.trip.meta.polls.length === 1);
ok("compagno aggiunto", addMember(trip, { name: "Reby" }, "m2").trip.members.length === 2);
ok("cancella prenotazione solo quella", deleteBooking(trip, "b1").trip.bookings.length === 0 &&
  trip.bookings.length === 1);
ok("cancella voce lista solo quella", deleteChecklistItem(trip, "c1").trip.checklist.length === 0);
ok("mappa sincronizzata resta in mappa", /resta in mappa/.test(suite) && /Vedi in mappa/.test(suite) &&
  /viavia-pin/.test(suite));
ok("vecchie sezioni dentro la nuova", /Solo schermata nuova: le vecchie sezioni vivono qui dentro/.test(suite) &&
  !/__pvOpenTripSection/.test(suite));
ok("prepara durante integrate", /Preparazione prima della partenza/.test(suite) &&
  /Utile durante il viaggio/.test(suite));
ok("copia servita identica", read("assets/nuovo-viaggio-20261218c.js") === suite);
ok("asset live i precedente h", existsSync("assets/nuovo-viaggio-20261218c.js") &&
  existsSync("assets/nuovo-viaggio-20261218b.js") &&
  !existsSync("assets/nuovo-viaggio-20261217h.js"));
ok("stamp i coerenti", read("index.html").includes("20261218c") &&
  read("sw.js").includes("20261218c") && suite.includes('STAMP = "20261218c"'));
if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nimmersiva solo nuova 20261218c ok");
