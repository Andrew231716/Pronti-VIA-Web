// Pacchetto offline e modello Congresso Ghana (2026-12-16).
import { readFileSync } from "node:fs";
import {
  GHANA_TEMPLATE, ghanaPreparation, applyGhanaTemplate, savingsProgress,
  tilePlan, TILE_CAP, offlineReadiness, summaryLines, summaryFileName, buildSimplePdf,
} from "../../lib/offline-ghana.mjs";
import { nextActionForTrip } from "../../lib/next-action.mjs";

let failures = 0;
function ok(name, cond) {
  console.log(`${cond ? "ok" : "FAIL"} - ${name}`);
  if (!cond) failures += 1;
}

// Modello Ghana: date, valuta, voci con scadenze, niente requisiti inventati.
ok("date congresso", GHANA_TEMPLATE.start === "2027-07-31" && GHANA_TEMPLATE.end === "2027-08-13");
ok("destinazione Accra", /Accra/.test(GHANA_TEMPLATE.destination));
ok("valuta cedi GHS + EUR", GHANA_TEMPLATE.currency.local === "GHS" && GHANA_TEMPLATE.currency.base === "EUR");
const prep = ghanaPreparation("2027-07-31");
ok("voci preparazione complete", prep.length >= 9);
ok("passaporto 180 giorni prima", prep[0].due === "2027-02-01");
ok("visto da verificare, non affermato", prep.some((i) => /Visto: verifica/.test(i.label) && /fonte ufficiale/.test(i.note)));
ok("vaccini col medico", prep.some((i) => /medico/.test(i.label)));
ok("nessun link inventato nel modello", !/https?:\/\//.test(JSON.stringify(GHANA_TEMPLATE)));

// Applicazione senza cancellare dati esistenti, senza doppioni al secondo giro.
let n = 0;
const makeId = () => `id-${++n}`;
const before = {
  title: "Nuovo viaggio", destination: "", start: "", end: "", notes: "Nota mia",
  checklist: [{ id: "x", title: "Passaporto: controlla la validità", done: true }],
  meta: { preparation: { docs: [{ title: "Doc" }], departureChecklist: [] } },
};
const applied = applyGhanaTemplate(before, makeId);
ok("titolo e date applicati", applied.title === "Congresso Ghana" && applied.start === "2027-07-31" && applied.end === "2027-08-13");
ok("nota esistente conservata", /Nota mia/.test(applied.notes));
ok("documenti esistenti conservati", applied.meta.preparation.docs.length === 1);
ok("risparmio creato obiettivo 2250", applied.meta.savings.goalEur === 2250 && applied.meta.savings.savedEur === 0);
ok("lista partenza con scadenze", applied.meta.preparation.departureChecklist.length === prep.length &&
  applied.meta.preparation.departureChecklist.every((i) => i.due && i.note));
const again = applyGhanaTemplate(applied, makeId);
ok("seconda applicazione senza doppioni",
  again.checklist.length === applied.checklist.length &&
  again.meta.preparation.departureChecklist.length === applied.meta.preparation.departureChecklist.length);
ok("risparmio esistente non azzerato",
  applyGhanaTemplate({ ...applied, meta: { ...applied.meta, savings: { savedEur: 500, goalEur: 2250, deadline: "2027-07-31" } } }, makeId).meta.savings.savedEur === 500);

// Risparmio: progresso e settimanale.
const p = savingsProgress({ savedEur: 450, goalEur: 2250, deadline: "2027-07-31" }, "2027-01-02");
ok("progresso 20%", p.pct === 20 && p.remaining === 1800);
ok("settimanale calcolato", p.weeksLeft === 30 && p.perWeek === 60);
ok("obiettivo raggiunto", savingsProgress({ savedEur: 2250, goalEur: 2250, deadline: "2027-07-31" }, "2027-07-01").done === true);

// Mappa: tetto tessere e punti puliti.
const many = Array.from({ length: 40 }, (_, i) => ({ lat: 5.6 + i * 0.05, lng: -0.2 + i * 0.05 }));
const plan = tilePlan(many);
ok("tetto tessere rispettato", plan.urls.length <= TILE_CAP && plan.capped === true);
ok("tessere OSM zoom 13-14", plan.urls.every((u) => /^https:\/\/tile\.openstreetmap\.org\/1[34]\/\d+\/\d+\.png$/.test(u)));
ok("punti invalidi scartati", tilePlan([{ lat: "x", lng: null }, null]).points === 0);
ok("un punto, poche tessere", tilePlan([{ lat: 5.6037, lng: -0.187 }]).urls.length <= 18);

// Esito preparazione completo/parziale.
ok("pronto solo se tutto ok", offlineReadiness([{ label: "A", ok: true }, { label: "B", ok: true }]).ready === true);
const partial = offlineReadiness([{ label: "Documenti collegati", ok: false }, { label: "Mappa", ok: false, required: false }]);
ok("parziale elenca cosa manca", partial.ready === false && partial.missing.join() === "Documenti collegati");

// Riepilogo PDF da fixture: dati presenti, niente inventato.
const trip = {
  title: "Congresso Ghana", destination: "Accra, Ghana", start: "2027-07-31", end: "2027-08-13",
  bookings: [{ title: "Hotel vicino alla sede", date: "2027-07-31", address: "Via Esempio 1, Accra", reference: "ABC123" }],
  stops: [{ title: "Sede del congresso", day: "2027-08-01", time: "09:00", address: "Accra" }],
  members: [{ id: "m1", name: "Andrea" }],
  meta: { preparation: { docs: [{ title: "Passaporto", url: "https://example.invalid/doc" }] },
    savings: { savedEur: 450, goalEur: 2250, deadline: "2027-07-31" } },
};
const lines = summaryLines(trip);
const text = lines.join("\n");
ok("riepilogo hotel e indirizzo", /Hotel vicino alla sede/.test(text) && /Via Esempio 1/.test(text));
ok("riepilogo tappa e documento", /Sede del congresso/.test(text) && /Passaporto/.test(text));
ok("riepilogo assicurazione vuota dichiarata", /ASSICURAZIONE\nNon ancora inserito\./.test(text));
ok("nome file chiaro", summaryFileName(trip) === "Pronti-VIA-Accra-Ghana-2027.pdf");
const pdf = buildSimplePdf(lines);
const pdfText = Buffer.from(pdf).toString("latin1");
ok("PDF valido con testo", pdfText.startsWith("%PDF-1.4") && pdfText.includes("Hotel vicino alla sede") && pdfText.includes("%%EOF"));
ok("PDF niente dati inventati", !/Visto approvato|vaccino obbligatorio/i.test(pdfText));

// Home guidata: offline a partenza vicina, risparmio solo se presente.
const soon = { title: "Ghana", start: "2026-12-24", end: "2027-01-02", stops: [], bookings: [{}],
  meta: { preparation: { docs: [{}], departureChecklist: [{ label: "Visto", done: true }] } } };
ok("home: prepara offline entro 14 giorni", nextActionForTrip(soon, "2026-12-16")?.kind === "offline-prep");
ok("home: offline già pronto non riproposto",
  nextActionForTrip({ ...soon, meta: { ...soon.meta, offlinePrep: { ready: true } } }, "2026-12-16")?.kind !== "offline-prep");
const savingTrip = { title: "Ghana", start: "2027-07-31", end: "2027-08-13", stops: [], bookings: [{}],
  meta: { preparation: { docs: [{}], departureChecklist: [{ label: "Visto", done: true }] },
    savings: { savedEur: 450, goalEur: 2250, deadline: "2027-07-31" } } };
ok("home: risparmio presente proposto", nextActionForTrip(savingTrip, "2026-12-16")?.kind === "savings");

// Collegamenti UI e termini semplici.
const ux = readFileSync("ux-suite.js", "utf8");
const sw = readFileSync("sw.js", "utf8");
ok("menu Prepara per offline", /ux:offline-prep/.test(ux) /* fase 2: Altri strumenti */ && /Prepara per offline/.test(ux));
ok("menu riepilogo e risparmio", /ux:summary-pdf/.test(ux) && /ux:savings/.test(ux));
ok("modello Ghana in lista", /Congresso Ghana/.test(ux) && /applyGhanaTemplate/.test(ux));
ok("condivisione sistema PDF", /navigator\.canShare/.test(ux) && /navigator\.share/.test(ux));
ok("SW serve tessere preparate", /tile\.openstreetmap\.org/.test(sw) && /pv-offline-tiles-v1/.test(sw));
ok("niente banca nel pacchetto", !/openbanking|iban|saldo bancario/i.test(ux.slice(ux.indexOf("OFFLINE_SUITE_FILES"), ux.indexOf("async function exportTripText"))));
ok("copia live ux identica", readFileSync("assets/ux-suite-20261216b.js", "utf8") === ux);

if (failures) { console.error(`${failures} FAIL`); process.exit(1); }
console.log("offline-ghana 20261216f ok");
