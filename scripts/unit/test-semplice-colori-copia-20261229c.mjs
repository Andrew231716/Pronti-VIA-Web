// Semplice + colori con significato + copia evento Piano (20261229c).
import { readFileSync, existsSync } from "node:fs";
import { copyStopToDay, copyBookingToDay } from "../../lib/nuovo-viaggio.mjs";
let failed = 0;
const ok = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); if (!cond) failed++; };
const nv = readFileSync("nuovo-viaggio.js", "utf8");

// Copia tappa: nuovo id, giorno/ora nuovi, campi preservati, originale intatto
const trip = {
  title: "QA", start: "2027-07-31", end: "2027-08-13",
  stops: [{ id: "s1", title: "Congresso", day: "2027-08-06", time: "09:10",
    category: "Altro", address: "University of Ghana Sports Stadium",
    notes: "Porta il badge. Foto: https://example.test/foto.jpg", image: "https://example.test/foto.jpg" }],
  bookings: [{ id: "b1", title: "Hotel QA", type: "Alloggio", date: "2027-08-01",
    time: "15:00", checkOut: "2027-08-03", address: "Accra", reference: "QA1", notes: "n" }],
};
const r1 = copyStopToDay(trip, "s1", "s2", "2027-08-07", "10:30");
ok("copia tappa nuovo id e giorno/ora", r1.stop.id === "s2" && r1.stop.day === "2027-08-07" && r1.stop.time === "10:30");
ok("copia tappa titolo/luogo/foto/note preservati",
  r1.stop.title === "Congresso" && /Sports Stadium/.test(r1.stop.address) &&
  r1.stop.image.includes("foto.jpg") && /badge/.test(r1.stop.notes));
ok("originale intatto", trip.stops.length === 1 && r1.trip.stops.length === 2 &&
  r1.trip.stops[0].day === "2027-08-06" && r1.trip.stops[0].time === "09:10");
let threw = false;
try { copyStopToDay(trip, "s1", "s3", ""); } catch { threw = true; }
ok("copia senza giorno rifiutata in italiano", threw);
const r2 = copyBookingToDay(trip, "b1", "b2", "2027-08-08", "16:00");
ok("copia prenotazione giorno/ora e check-out spostato",
  r2.booking.id === "b2" && r2.booking.date === "2027-08-08" &&
  r2.booking.time === "16:00" && r2.booking.checkOut === "2027-08-10" &&
  r2.booking.reference === "QA1" && trip.bookings.length === 1);

// Indice sezioni, torna su, blocchi richiudibili
ok("indice sezioni con tap e attivo allo scroll",
  nv.includes("SECTION_INDEX") && nv.includes("data-nv-index") &&
  nv.includes("tagIndexTargets") && nv.includes("syncIndexSpy") &&
  nv.includes('aria-label="In questa sezione: vai a"'));
ok("torna su", nv.includes("pv-nv-topsu") && nv.includes('action === "torna-su"'));
ok("blocchi richiudibili meteo/movimenti/preventivo",
  nv.includes("Dettagli meteo") && nv.includes("pv-nv-fold") &&
  nv.includes("Voci del preventivo") && nv.includes(">Movimenti <span"));

// Colori con significato, solo attiva piena
ok("colori significato menu e azioni",
  nv.includes("--pv-c-orange") && nv.includes("--pv-c-violet") &&
  nv.includes('button[data-nv-section="spese"] .pv-nv-icon{color:var(--pv-c-orange)}') &&
  nv.includes('button[aria-pressed="true"] .pv-nv-icon{color:#fff!important}') &&
  nv.includes('data-crud$=":delete"'));
ok("Altro non attivo quando pannello aperto in Home",
  nv.includes('aria-pressed="${navMore(trip).some(([id]) => id === state.section)}"') &&
  nv.includes("pv-nv-open"));

// Correzioni screenshot
ok("tastiera nasconde menu, Salva non sticky",
  nv.includes("body.pv-keyboard-open .pv-nv-bottomnav{display:none!important}") &&
  nv.includes('.pv-nv-form>.pv-nv-row:has(>button[type="submit"]){position:static!important'));
ok("data dentro card e focus sobrio",
  nv.includes('input[type="date"]') && nv.includes("max-width:100%!important") &&
  nv.includes("outline:2.5px solid var(--pv-c-petrol)"));
ok("giorni liberi raggruppati, niente ora duplicata/Altro in card",
  nv.includes("pv-nv-free-run") && nv.includes("giorni liberi") &&
  !nv.includes("const meta = [time, item.category"));
ok("budget barra grande, anno scadenza, meteo compatto, hero chiudi",
  nv.includes("pv-nv-savings") && nv.includes("dayLabelFull(s.deadline)") &&
  nv.includes("pv-nv-hero-close") && nv.includes("capName(m.name"));
ok("copia evento UI completa",
  nv.includes("data-nv-copy") && nv.includes("Copia in un altro giorno") &&
  nv.includes("copyEventFormHtml") && nv.includes("lib.copyStopToDay") &&
  nv.includes("lib.copyBookingToDay") && nv.includes("saveWithUndo"));

// Stamp e copia servita
ok("stamp c e copia servita identica",
  nv.includes('const STAMP = "20261229c"') &&
  existsSync("assets/nuovo-viaggio-20261229c.js") &&
  readFileSync("assets/nuovo-viaggio-20261229c.js", "utf8") === nv &&
  existsSync("assets/nuovo-viaggio-20261229b.js"));
console.log(`\nSemplice+colori+copia 20261229c ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
