#!/usr/bin/env node
// Pacchetto nomi semplici e home guidata (2026-12-16):
// niente termini tecnici nelle stringhe visibili, salvataggio a 3 stati,
// logica «Prossima cosa da fare» su casi veri.
import { readFileSync } from "node:fs";
import { nextActionForTrip, pickNextAction, hasOpenSettlements } from "../../lib/next-action.mjs";
import { SAVE_STATES, saveStateFor, statusLabel, saveToastFromResponse } from "../../lib/sync-state.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}

const UI_FILES = [
  "account.js", "ux-suite.js", "magic-extras.js", "app-suite.js",
  "pv-platform.js", "expense-suite.js", "expense-splitwise.js",
  "preventivo-islanda.js", "assicurazione.js", "destination-theme.js",
  "api-shim.js", "trip-notifications.js",
];
const sources = Object.fromEntries(UI_FILES.map((f) => [f, readFileSync(f, "utf8")]));

// 1) Termini vietati nelle stringhe tra virgolette (testi utente).
//    Id interni (data-*, chiavi, nomi funzione) non sono stringhe di testo:
//    qui guardiamo solo frasi con spazi o etichette intere.
const BANNED = [
  /\bHUB\b/, /Hub di gruppo/, /\bChecklist\b/, /\bBackup\b/, /\bExport\b/,
  /\bTemplate\b/, /Assistente IA/, /snapshot/i, /AviationStack/,
  /\bOCR\b/, /\bFX\b/, /Sync account/, /Sync in coda/, /sync cloud/,
  /Da sincronizzare/, /Salvato e sincronizzato/, /Stato da verificare/,
];
const offenders = [];
for (const [file, src] of Object.entries(sources)) {
  for (const line of src.split("\n")) {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue; // commenti
    for (const m of line.matchAll(/"([^"\\\n]{2,})"|'([^'\\\n]{2,})'|`([^`\\]{2,})`/g)) {
      const text = m[1] || m[2] || m[3] || "";
      if (/^(pv-|data-|viavia-|#|\.|https?:)/.test(text)) continue;
      if (BANNED.some((re) => re.test(text))) offenders.push(`${file}: ${text.slice(0, 80)}`);
    }
  }
}
ok("nessun termine tecnico nelle stringhe visibili", offenders.length === 0, offenders.slice(0, 5).join(" | "));

// Nomi nuovi presenti dove servono.
const all = Object.values(sources).join("\n");
for (const label of ["Gruppo", "Pronty", "Lista partenza", "Copia di sicurezza", "Scarica CSV", "Modello viaggio"]) {
  ok(`nome semplice presente: ${label}`, all.includes(label));
}

// 2) Salvataggio: 3 soli stati, stesse parole.
ok("3 stati con etichette giuste",
  SAVE_STATES.ONLINE.label === "Salvato online" &&
  SAVE_STATES.LOCAL.label === "Salvato solo qui" &&
  SAVE_STATES.WAITING.label === "In attesa di connessione");
ok("in coda o offline = attesa",
  saveStateFor({ queued: true }).id === "waiting" &&
  saveStateFor({ online: false, server: true }).id === "waiting");
ok("prova/locale = solo qui",
  saveStateFor({ trial: true }).id === "local" &&
  saveStateFor({ localOnly: true }).id === "local");
ok("confermato server = online", saveStateFor({ server: true }).id === "online");
ok("etichette stato coerenti",
  statusLabel("server") === "Salvato online" &&
  statusLabel("local") === "Salvato solo qui" &&
  statusLabel("local", { online: false }) === "In attesa di connessione" &&
  statusLabel("pending") === "In attesa di connessione");
ok("toast salvataggio 3 stati",
  saveToastFromResponse({ local: false, source: "blobs" }) === "Salvato online" &&
  saveToastFromResponse({ local: true, source: "memory" }) === "Salvato solo qui");
ok("banner prova dice Salvato solo qui",
  sources["account.js"].includes("Salvato solo qui, i viaggi sono solo su questo telefono"));
ok("overview viaggio usa i 3 stati",
  sources["api-shim.js"].includes('"Salvato online"') &&
  sources["api-shim.js"].includes('"Salvato solo qui"') &&
  sources["api-shim.js"].includes('"In attesa di connessione"'));

// 3) Prossima azione: casi.
const TODAY = "2026-12-16";
const base = { title: "Ghana", destination: "Accra", start: "2027-07-31", end: "2027-08-13", stops: [], bookings: [{}], members: [], expenses: [], meta: { preparation: { docs: [{}], departureChecklist: [{ label: "Visto", done: true }] } } };

let a = nextActionForTrip({ ...base, start: "2026-12-20", meta: { preparation: { docs: [{}], departureChecklist: [{ label: "Visto", done: false }] } } }, TODAY);
ok("partenza vicina + lista incompleta", a?.kind === "departure-list" && a.section === "packing", a?.title);

a = nextActionForTrip({ ...base, start: "2027-01-05", meta: { preparation: { docs: [], departureChecklist: [] } } }, TODAY);
ok("documento mancante", a?.kind === "documents" && a.section === "documents", a?.title);

a = nextActionForTrip({ ...base, start: "2026-12-14", end: "2026-12-20", stops: [{ title: "Congresso", day: "2026-12-17", time: "09:00" }] }, TODAY);
ok("in viaggio, tappa domani", a?.kind === "next-stop" && /Domani/.test(a.title) && a.section === "itinerary", a?.title);

a = nextActionForTrip({ ...base, start: "2026-12-14", end: "2026-12-20", stops: [{ title: "Mercato", day: TODAY, time: "18:00" }] }, TODAY);
ok("in viaggio, tappa oggi", a?.kind === "next-stop" && /Oggi/.test(a.title), a?.title);

const withDebt = { ...base, members: [{ id: "a" }, { id: "b" }], expenses: [{ payer: "a", amount: 1000, shares: [{ member: "a", amount: 500 }, { member: "b", amount: 500 }] }] };
ok("saldi aperti rilevati", hasOpenSettlements(withDebt) === true);
a = nextActionForTrip(withDebt, TODAY);
ok("saldi aperti -> Spese", a?.kind === "settlements" && a.section === "expenses", a?.title);
const settled = { ...withDebt, meta: { ...base.meta, transfers: [{ from: "b", to: "a", amount: 500 }] } };
ok("saldi chiusi dopo rimborso", hasOpenSettlements(settled) === false);

a = nextActionForTrip(base, TODAY);
ok("tutto a posto", a?.kind === "all-good", a?.title);

ok("viaggio concluso escluso", nextActionForTrip({ ...base, start: "2026-01-01", end: "2026-01-10" }, TODAY) === null);
ok("viaggio archiviato escluso", nextActionForTrip({ ...base, meta: { archived: true } }, TODAY) === null);

const picked = pickNextAction([
  { id: "lontano", key: "k1", trip: { ...base, title: "Islanda", start: "2027-02-15", end: "2027-02-22" } },
  { id: "corso", key: "k2", trip: { ...base, title: "Ora", start: "2026-12-14", end: "2026-12-20", stops: [{ title: "Tappa", day: TODAY }] } },
  { id: "finito", key: "k3", trip: { ...base, start: "2026-01-01", end: "2026-01-10" } },
], TODAY);
ok("sceglie il viaggio in corso, esclude conclusi", picked?.entry.id === "corso", picked?.action.title);
ok("nessun viaggio -> null (benvenuto)", pickNextAction([], TODAY) === null);

// 4) Home guidata collegata: scheda, pulsante sezione, benvenuto.
ok("scheda Prossima cosa da fare in home",
  sources["ux-suite.js"].includes("Prossima cosa da fare") &&
  sources["ux-suite.js"].includes("pv-next-action") &&
  sources["ux-suite.js"].includes("jumpToTripSection"));
ok("benvenuto senza viaggi con Crea il primo viaggio",
  sources["ux-suite.js"].includes("Crea il primo viaggio") &&
  sources["ux-suite.js"].includes("triggerSpaNewTrip"));
ok("logica pura caricata da account.js",
  sources["account.js"].includes("lib/next-action.mjs") &&
  sources["account.js"].includes("__pvPickNextAction"));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nOK");
