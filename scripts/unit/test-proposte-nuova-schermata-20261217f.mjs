#!/usr/bin/env node
// Otto proposte nuova schermata (2026-12-17, stamp 20261220b):
// Oggi, spesa 3 tocchi, documenti fissati, copertina scelta,
// promemoria, ricerca, meteo Open-Meteo + frasi, mappa offline
// chiara. Fixture generica, nessun dato personale, conteggi intatti.
import { readFileSync } from "node:fs";
import {
  todayView, lastExpenseDefaults, documentsView, togglePinnedDoc,
  setCoverChoice, coverForTrip, prepRemindersView, addPrepReminder,
  editPrepReminder, togglePrepReminder, searchTrip, weatherTarget,
  openMeteoForecastUrl, openMeteoGeocodeUrl, weatherLabel, parseWeather,
  usefulPhrasesView, saveUsefulPhrase, offlineMapView, tripCounts,
  countsPreserved, isIsoDay, countLabel, checklistView,
  toggleChecklistItem, addChecklistItem, addStop, addBooking,
} from "../../lib/nuovo-viaggio.mjs";
import { assetMirrors, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (f) => readFileSync(f, "utf8");
const suite = read("nuovo-viaggio.js");
const headers = read("_headers");

const trip = {
  title: "Viaggio di prova", destination: "Accra, Ghana",
  start: "2027-06-01", end: "2027-06-03", notes: "Portare il quaderno degli appunti",
  stops: [
    { id: "s1", title: "Mercato centrale", day: "2027-06-02", time: "10:00", category: "Visita", address: "Via Esempio 1", notes: "Comprare stoffe", lat: 5.6, lng: -0.2 },
    { id: "s2", title: "Spiaggia", day: "2027-06-03", time: "", category: "Spiaggia", address: "", notes: "" },
  ],
  bookings: [{ id: "b1", title: "Hotel Esempio", type: "Alloggio", date: "2027-06-02", time: "14:00", reference: "ABC123" }],
  expenses: [
    { id: "e1", title: "Cena", amount: 2500, payer: "m2", date: "2027-06-02", category: "Cibo", shares: [{ member: "m1", amount: 1250 }, { member: "m2", amount: 1250 }] },
    { id: "e2", title: "Taxi", amount: 1000, payer: "m2", date: "2027-06-01", category: "Trasporti", shares: [{ member: "m1", amount: 500 }, { member: "m2", amount: 500 }] },
  ],
  transfers: [],
  checklist: [
    { title: "Passaporto", section: "Documenti", done: false, due: "2027-05-20" },
    { id: "c2", title: "Caricabatterie", section: "Elettronica", done: true },
  ],
  members: [{ id: "m1", name: "Uno" }, { id: "m2", name: "Due" }],
  meta: {
    preparation: { docs: [{ id: "d1", title: "Passaporto scansione", url: "https://example.com/pass.pdf", category: "Documenti", due: "2027-05-25" }] },
    eventDocumentLinks: [{ title: "Biglietto evento", url: "https://example.com/biglietto" }],
    savings: { savedEur: 100, goalEur: 500, deadline: "2027-05-15" },
  },
};
const before = tripCounts(trip);

// 1 Oggi
const oggi = todayView(trip, "2027-06-02");
ok("1 oggi prossima tappa vera", oggi.nextStop?.title === "Mercato centrale" && oggi.nextStop.isToday);
ok("1 oggi prenotazione del giorno", oggi.bookingToday?.title === "Hotel Esempio");
ok("1 oggi spesa del giorno", oggi.spentTodayCents === 2500 && oggi.expensesTodayCount === 1);
ok("1 vuoto onesto", todayView({ stops: [], bookings: [], expenses: [] }, "2027-06-02").empty === true);
ok("1 UI Oggi in viaggio", /Oggi vero/.test(suite) /* Pacchetto D: Oggi vero */ && /oggiHtml/.test(suite));

// 2 Spesa 3 tocchi
const defaults = lastExpenseDefaults(trip, "m1");
ok("2 ricorda ultimo pagante e categoria", defaults.payer === "m2" && defaults.category === "Trasporti" && defaults.remembered);
ok("2 importo grande e 3 tocchi UI", /pv-nv-amount/.test(suite) && /Spesa in 3 tocchi/.test(suite));

// 3 Documenti fissati
const pinned = togglePinnedDoc(trip, "d1");
ok("3 fissa persistenza meta", pinned.pinned && pinned.trip.meta.pinnedDocs.includes("d1") &&
  documentsView(pinned.trip).pinned[0]?.title === "Passaporto scansione");
ok("3 sfissa senza cancellare", togglePinnedDoc(pinned.trip, "d1").pinned === false &&
  documentsView(togglePinnedDoc(pinned.trip, "d1").trip).all.length === 2);
ok("3 fissati dichiarati offline", /Documenti rapidi fissati/.test(suite) && /Fissa in cima/.test(suite));

// 4 Copertina scelta
const cover = setCoverChoice(trip, "https://example.com/mia-foto.jpg");
ok("4 copertina scelta vince", coverForTrip(cover.trip).src === "https://example.com/mia-foto.jpg" &&
  coverForTrip(cover.trip).kind === "scelta");
ok("4 rimuovi torna riserva", setCoverChoice(cover.trip, "").cover.src === "assets/ghana-collage.webp");
let coverErr = false;
try { setCoverChoice(trip, "http://example.com/x.jpg"); } catch { coverErr = true; }
ok("4 solo https", coverErr && /Foto copertina scelta da te/.test(suite));

// 5 Promemoria
const reminders = prepRemindersView(trip, "2027-05-01");
ok("5 scadenze lista/documenti/risparmio", reminders.some((r) => r.kind === "lista") &&
  reminders.some((r) => r.kind === "documento") && reminders.some((r) => r.kind === "risparmio"));
const added = addPrepReminder(trip, { title: "Rinnova passaporto", due: "2027-04-30" }, "r1");
ok("5 aggiungi meta", added.reminder?.id === "r1" && added.trip.meta.prepReminders.length === 1);
ok("5 modifica e spunta", editPrepReminder(added.trip, "r1", { due: "2027-05-02" }).reminder.due === "2027-05-02" &&
  togglePrepReminder(added.trip, "r1").done === true);
ok("5 duplicato dichiarato", addPrepReminder(added.trip, { title: "Rinnova passaporto", due: "2027-04-30" }).duplicate === true);
ok("5 scaduto segnalato", prepRemindersView(added.trip, "2027-05-10").find((r) => r.id === "r1")?.overdue === true);

// 6 Ricerca
ok("6 ricerca tappa", searchTrip(trip, "mercato")[0]?.kind === "tappa");
ok("6 ricerca spesa", searchTrip(trip, "cena").some((r) => r.kind === "spesa" && r.section === "spese"));
ok("6 ricerca documento", searchTrip(trip, "passaporto").some((r) => r.kind === "documento"));
ok("6 ricerca prenotazione", searchTrip(trip, "hotel").some((r) => r.kind === "prenotazione"));
ok("6 ricerca nota", searchTrip(trip, "quaderno").some((r) => r.kind === "nota"));
const many = { ...trip, stops: Array.from({ length: 300 }, (_, i) => ({ id: `x${i}`, title: `Tappa numero ${i}`, day: "2027-06-02" })) };
const t0 = Date.now();
ok("6 veloce con tanti dati", searchTrip(many, "numero 299").length === 1 && Date.now() - t0 < 500);
ok("6 risultati toccabili UI", /data-nv-result/.test(suite) && /Cerca nel viaggio/.test(suite));

// 7 Meteo + frasi
const target = weatherTarget(trip);
ok("7 meteo luogo dalle tappe", target.lat === 5.6 && /Accra/.test(target.place));
ok("7 Open-Meteo senza chiave", openMeteoForecastUrl(5.6, -0.2).startsWith("https://api.open-meteo.com/") &&
  openMeteoGeocodeUrl("Accra").startsWith("https://geocoding-api.open-meteo.com/"));
ok("7 CSP permette https", /connect-src 'self' https:/.test(headers));
const parsed = parseWeather({
  current: { temperature_2m: 29.6, weather_code: 1, time: "2027-06-02T10:00" },
  daily: { time: ["2027-06-02"], weather_code: [61], temperature_2m_max: [31], temperature_2m_min: [24] },
}, "Accra", "2027-06-02T08:00:00Z");
ok("7 meteo dichiarato luogo/data/ora", parsed.temp === 30 && parsed.label === "Poco nuvoloso" &&
  parsed.place === "Accra" && parsed.fetchedAt && parsed.days[0].label === "Pioggia");
ok("7 meteo vuoto non inventato", parseWeather({}, "Accra", "") === null && weatherLabel(999) === "Meteo");
ok("7 UI onesta con Riprova e link", /non invento temperature/.test(suite) && /Meteo sul web/.test(suite) &&
  /ultimo meteo salvato/.test(suite));
const phrase = saveUsefulPhrase(trip, { text: "Medaase", meaning: "Grazie" }, "f1");
ok("7 frasi salvate meta offline", usefulPhrasesView(phrase.trip)[0]?.text === "Medaase" &&
  saveUsefulPhrase(phrase.trip, { id: "f1", text: "Medaase pii", meaning: "Grazie mille" }).phrase.text === "Medaase pii" &&
  saveUsefulPhrase(phrase.trip, { text: "Medaase" }).duplicate === true);

// 8 Mappa offline chiara
const mv = offlineMapView(trip, { at: "2027-05-01T10:00:00Z", ready: false,
  checks: [{ ok: true }, { ok: true }, { ok: false }, { ok: true }] });
ok("8 area data progresso limiti", mv.area.includes("Accra") && mv.pct === 75 && /solo la zona/.test(mv.limits));
ok("8 UI semplice senza gergo mappa", /Area mappa/.test(suite) && !/tessere|zoom 13/.test(suite));

// Bug minori audit
const legacy = checklistView(trip).groups.flatMap((g) => g.items).find((i) => i.title === "Passaporto");
ok("bug lista legacy senza id spuntabile", Boolean(legacy?.id) &&
  toggleChecklistItem(trip, legacy.id).trip.checklist[0].done === true);
ok("bug duplicati lista dichiarati", addChecklistItem(trip, { title: "Passaporto", section: "Documenti" }).duplicate === true);
ok("bug duplicati tappa dichiarati", addStop(trip, { title: "Mercato centrale", day: "2027-06-02", time: "10:00" }).duplicate === true);
ok("bug plurali", countLabel(1, "tappa", "tappe") === "1 tappa" && countLabel(2, "tappa", "tappe") === "2 tappe");
ok("bug date validate", isIsoDay("2027-02-30") === false && isIsoDay("2027-06-02") === true);
let bookingErr = false;
try { addBooking(trip, { title: "Hotel", date: "2027-06-03", checkOut: "2027-06-01" }); } catch { bookingErr = true; }
ok("bug fine prima inizio bloccata", bookingErr);
ok("bug Su/Giu messaggio visivo", /Tappa spostata su/.test(suite) && /scrollIntoView/.test(suite));
ok("bug giorno/categoria fuori elenco visibili", /giorno attuale, fuori dalle date/.test(suite) &&
  /categories\.unshift\(editing\.category\)/.test(suite));

// Regole fisse
ok("conteggi intatti", countsPreserved(before, tripCounts(trip), {}));
ok("prepara/durante mantenute", /Preparazione prima della partenza/.test(suite) && /Utile durante il viaggio/.test(suite));
ok("solo schermata nuova", !/Vecchia schermata/.test(suite) && /← Viaggi/.test(suite));
ok("copia servita identica stamp f", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("stamp coerenti f", shellVerCoerente(read("account.js")) &&
  read("index.html").includes("20261220b") && read("sw.js").includes("20261220b") &&
  suite.includes('STAMP = "20261220b"'));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nproposte nuova schermata 20261220b ok");
