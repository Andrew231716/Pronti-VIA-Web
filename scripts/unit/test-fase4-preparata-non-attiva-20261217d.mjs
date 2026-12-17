#!/usr/bin/env node
// Fase 4 preparata ma NON attiva (2026-12-17, stamp 20261217h):
// interruttore predefinita spento di default, ricordi/numeri/archivio,
// aspetto con chiavi esistenti, pulizia sicura, dati intatti.
import { readFileSync, existsSync, statSync } from "node:fs";
import {
  DEFAULT_EXPERIENCE_KEY, defaultExperienceOn, tripStats, memoriesView,
  addMemory, setArchived, archiveIndexEntry, tripCounts, countsPreserved,
  FUNCTION_INVENTORY, LOCAL_KEYS_INVENTORY,
} from "../../lib/nuovo-viaggio.mjs";
import { nextActionForTrip } from "../../lib/next-action.mjs";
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

// Predefinita: spenta di default, solo scelta esplicita la accende
ok("chiave predefinita dedicata", DEFAULT_EXPERIENCE_KEY === "pv-nuova-predefinita-v1");
ok("default spento senza scelta", !defaultExperienceOn(null) && !defaultExperienceOn("") && !defaultExperienceOn("0"));
ok("default acceso solo con 1", defaultExperienceOn("1"));
ok("auto-apertura solo se predefinita scelta", /defaultOn\(\) && !state\.open/.test(suite) &&
  !/enabled\(\) && !state\.open/.test(suite));
ok("interruttore chiaro e reversibile", /Usa la nuova schermata come predefinita/.test(suite) &&
  /role="switch"/.test(suite) && /aria-checked/.test(suite) && /toggle-default/.test(suite));
ok("spento spiegato in italiano semplice", /Spento: si apre la vecchia schermata/.test(suite) &&
  /Accendilo solo quando hai provato tutto/.test(suite));
ok("vecchia schermata sempre disponibile", /← Vecchia schermata/.test(suite) &&
  /non spegne la scelta predefinita/.test(suite));
ok("pillola prova resta", /Prova nuova schermata/.test(suite));

const trip = {
  title: "Prova", destination: "Roma", start: "2027-06-01", end: "2027-06-03",
  campoSconosciuto: { resta: true },
  members: [{ id: "m1", name: "Uno" }, { id: "m2", name: "Due" }],
  stops: [{ id: "s1", title: "Colosseo", day: "2027-06-01" }, { id: "s2", title: "Foro", day: "2027-06-02" }],
  bookings: [{ id: "b1", title: "Hotel", date: "2027-06-01" }],
  expenses: [
    { id: "e1", title: "Cena", amountCents: 3000, payer: "m1", category: "Cibo" },
    { id: "e2", title: "Taxi", amount: 1000, payer: "m2", category: "Trasporti" },
  ],
  transfers: [], checklist: [{ id: "c1", title: "Passaporto", done: true }, { id: "c2", title: "Cavo", done: false }],
  meta: { archive: { diary: "Giorni belli", memories: [
    { text: "Vecchio ricordo", day: "2027-06-01", at: "2027-06-01T10:00:00Z" },
    { text: "", photo: "javascript:x", day: "2027-06-02" },
  ] } },
};
const before = tripCounts(trip);

// Numeri dai dati veri
const stats = tripStats(trip);
ok("numeri spesa/persona/giorno", stats.spentCents === 4000 && stats.perPersonCents === 2000 &&
  stats.perDayCents === 1333 && stats.days === 3, `${stats.spentCents}/${stats.perPersonCents}/${stats.perDayCents}`);
ok("numeri per categoria ordinati", stats.categories[0].label === "Cibo" && stats.categories[0].cents === 3000);
ok("numeri lista e ricordi", stats.checklistDone === 1 && stats.checklistTotal === 2 && stats.memories === 1 && !stats.archived);

// Ricordi: lettura formato esistente, aggiunta senza cancellare
const view = memoriesView(trip);
ok("diario e ricordi letti, link non https scartato in lettura",
  view.diary === "Giorni belli" && view.memories.length === 1 && view.memories[0].text === "Vecchio ricordo");
const added = addMemory(trip, { text: "Tramonto", photo: "https://example.com/f.jpg", day: "2027-06-02", diary: "Aggiornato" }, "2027-06-02T20:00:00Z");
ok("ricordo aggiunto in testa, vecchi conservati",
  added.trip.meta.archive.memories.length === 3 &&
  added.trip.meta.archive.memories[0].text === "Tramonto" &&
  added.trip.meta.archive.diary === "Aggiornato" &&
  trip.meta.archive.memories.length === 2);
ok("conteggi preservati dopo ricordo", countsPreserved(before, tripCounts(added.trip), {}) &&
  added.trip.campoSconosciuto.resta === true);
let threw = false;
try { addMemory(trip, { photo: "javascript:x" }); } catch { threw = true; }
ok("foto non https bloccata con messaggio", threw);
threw = false;
try { addMemory(trip, {}); } catch { threw = true; }
ok("ricordo vuoto bloccato", threw);

// Archivio reversibile + indice formato esistente
const arch = setArchived(trip, true, "2027-06-04T10:00:00Z");
ok("archivia senza cancellare", arch.trip.meta.archive.archived === true &&
  arch.trip.meta.archive.memories.length === 2 && countsPreserved(before, tripCounts(arch.trip), {}));
const unarch = setArchived(arch.trip, false);
ok("togli da archivio reversibile", unarch.trip.meta.archive.archived === false &&
  unarch.trip.meta.archive.memories.length === 2);
const entry = archiveIndexEntry(trip, "trip-1", "2027-06-04T10:00:00Z");
ok("voce indice archivio formato esistente", entry.id === "trip-1" && entry.spentCents === 4000 &&
  entry.destination === "Roma" && entry.archivedAt.startsWith("2027-06-04"));

// Home guidata coerente: nessuna prenotazione inventata / dati reali
const na = nextActionForTrip({ ...trip, bookings: [], start: "2027-06-20", end: "2027-06-22" }, "2027-06-01");
ok("prossima cosa dai dati reali", Boolean(na && na.title && na.cta), na?.kind || "");
ok("prossima cosa nella nuova schermata", /Prossima cosa da fare/.test(suite) && /next-action\.mjs/.test(suite));

// Aspetto: stesse chiavi, effetto immediato
ok("tema chiavi esistenti", /viavia-theme-v1/.test(suite) && /Automatico/.test(suite) &&
  /Chiaro/.test(suite) && /Scuro/.test(suite) && /pv-theme-changed/.test(suite));
ok("testo chiavi esistenti", /viavia-text-size-v1/.test(suite) && /--pv-text-zoom/.test(suite) &&
  /Grandezza del testo/.test(suite));
ok("tema destinazione nella copertina", /--pv-dest-teal/.test(suite) && /Tema destinazione/.test(suite));

// Sezione Ricordi raggiungibile, inventario completo
ok("sezione Ricordi", /ricordi: "Ricordi"/.test(suite) && /memoriesHtml/.test(suite) &&
  /Archivio su questo telefono/.test(suite));
ok("inventario fase 4", FUNCTION_INVENTORY.some((f) => f.id === "archivio" && f.phase === 4) &&
  FUNCTION_INVENTORY.some((f) => f.id === "personalizzazione" && f.phase === 4));
ok("chiave predefinita in inventario", LOCAL_KEYS_INVENTORY.some((k) => k.key === DEFAULT_EXPERIENCE_KEY));

// Pulizia sicura: doppie entrate rimosse, asset storico via, live+precedente
ok("copia sicurezza una sola entrata", (suite.match(/data-nv="backup"/g) || []).length === 1);
ok("riepilogo PDF una sola entrata", (suite.match(/data-nv="summary-pdf"/g) || []).length === 1);
ok("asset storico e rimosso, live g e precedente f presenti",
  !existsSync("assets/nuovo-viaggio-20261217d.js") &&
  existsSync("assets/nuovo-viaggio-20261217h.js") &&
  existsSync("assets/nuovo-viaggio-20261217g.js") &&
  !existsSync("assets/nuovo-viaggio-20261217f.js"));
ok("nessuna cancellazione dati nella suite", !/method:\s*"DELETE"/.test(suite) &&
  !/localStorage\.removeItem\("(viavia|pv-(?!nuova))/.test(suite));

// Copia servita e stamp d
ok("suite collegata stamp d", account.includes("/assets/nuovo-viaggio-20261217h.js?v=20261217h"));
ok("copia assets identica", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("suite raggiungibile offline", assetWired("nuovo-viaggio"));
ok("ux copia identica", assetMirrors("ux-suite", "ux-suite.js"));
ok("stamp coerenti d", shellVerCoerente(account) && read("index.html").includes("20261217h") && sw.includes("20261217h"));
const precache = sw.match(/const PRECACHE = \[([\s\S]*?)\];/)?.[1] || "";
ok("precache leggera con lib d", !precache.includes("nuovo-viaggio-20261217h.js") &&
  precache.includes("lib/nuovo-viaggio.mjs?v=20261217h"));
ok("suite peso contenuto", statSync("nuovo-viaggio.js").size < 140000, `${statSync("nuovo-viaggio.js").size} byte`);
ok("conteggi fixture intatti", tripCounts(trip).stops === 2 && trip.campoSconosciuto.resta === true);

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nTutti i controlli Fase 4 superati.");
