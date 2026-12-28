#!/usr/bin/env node
// Audit nuova schermata (2026-12-17, stamp 20261228k): segnalazione
// Andrea su iPhone — niente immagine iniziale, pulsanti non subito
// reattivi, mappa che non carica. Copertina, feedback tocco, header
// mappa same-origin, sezioni Prepara/Durante, dati intatti.
import { readFileSync, existsSync } from "node:fs";
import {
  coverForTrip, tripPhase, PHASE_NAV, nextUpView, MODE_KEY_PREFIX,
  tripCounts, countsPreserved,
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
const vercel = read("vercel.json");
const map = read("map.html");

// Copertina iniziale
ok("copertina Ghana locale esistente",
  coverForTrip({ destination: "Accra, Ghana" }).src === "assets/ghana-collage.webp" &&
  existsSync("assets/ghana-collage.webp"));
ok("copertina Islanda locale esistente",
  coverForTrip({ destination: "Reykjavik, Islanda" }).src === "iceland.svg" && existsSync("iceland.svg"));
ok("copertina esplicita del viaggio vince",
  coverForTrip({ destination: "Accra", meta: { cover: "https://example.com/foto.jpg" } }).src ===
  "https://example.com/foto.jpg");
ok("copertina da foto tappa",
  coverForTrip({ destination: "Roma", stops: [{ title: "X", image: "https://example.com/x.jpg" }] }).src ===
  "https://example.com/x.jpg");
ok("copertina generica esistente come riserva",
  coverForTrip({ destination: "Roma", stops: [] }).src === "coast.jpg" && existsSync("coast.jpg"));
ok("hero con immagine e spazio riservato",
  /pv-nv-hero-img/.test(suite) && /aspect-ratio:3\/2/.test(suite) &&
  /fetchpriority="high"/.test(suite) && /dataset\.fallback/.test(suite));

// Reattivita' pulsanti
ok("feedback immediato pointerdown", /pointerdown/.test(suite) && /pv-nv-tapped/.test(suite));
ok("touch-action manipulation niente ritardo tap", /touch-action:manipulation/.test(suite));
ok("delega eventi una volta sola", /let bound = false/.test(suite) && /root\.addEventListener\("click"/.test(suite));
ok("UI ottimistica check/voto/riordino", /saveOptimistic/.test(suite) &&
  (suite.match(/saveOptimistic\(next/g) || []).length >= 4);
ok("timeline limitata con Mostra tutte", /Mostra tutte le/.test(suite) && /limit = state\.showAllTimeline/.test(suite));
ok("mappa senza timeline pesante sotto", !/pv-nv-map-note[\s\S]{0,400}timelineHtml/.test(suite));

// Mappa: header same-origin, path relativi, ack, riprova
ok("Netlify iframe same-origin consentito",
  /X-Frame-Options: SAMEORIGIN/.test(headers) && /frame-ancestors 'self'/.test(headers) &&
  !/frame-ancestors 'none'/.test(headers) && !/X-Frame-Options: DENY/.test(headers));
ok("Vercel iframe same-origin consentito",
  /"X-Frame-Options"[^}]*"SAMEORIGIN"/.test(vercel) && !/"DENY"/.test(vercel));
ok("map.html vendor relativi (subpath ok)",
  /href="vendor\/leaflet\/leaflet\.css"/.test(map) &&
  /LOCAL_JS = "vendor\/leaflet\/leaflet\.js"/.test(map) &&
  !/["']\/vendor\//.test(map));
ok("mappa ack e caricamento dichiarato",
  /viavia-map-ack/.test(map) && /viavia-map-ack/.test(suite) &&
  /Sto caricando la mappa/.test(suite) && /Riprova mappa/.test(suite));
ok("mappa URL relativo alla pagina", /mapPageUrl/.test(suite) && /new URL\("map\.html"/.test(suite));

// Prepara / Durante
const trip = { title: "Prova", destination: "Roma", start: "2027-06-01", end: "2027-06-03",
  stops: [{ id: "s1", title: "Colosseo", day: "2027-06-02", time: "10:00" }],
  bookings: [{ id: "b1", title: "Hotel", date: "2027-06-01", time: "14:00" }],
  expenses: [], transfers: [], checklist: [], members: [{ id: "m1", name: "Uno" }] };
ok("fase automatica prima/durante/dopo",
  tripPhase(trip, "2027-05-01") === "prepara" &&
  tripPhase(trip, "2027-06-02") === "durante" &&
  tripPhase(trip, "2027-07-01") === "ricordi"); // Pacchetto D: dopo la fine, Ricordi
ok("scelta manuale vince sulle date",
  tripPhase(trip, "2027-06-02", "prepara") === "prepara" &&
  tripPhase(trip, "2027-05-01", "durante") === "durante");
ok("nav per fase senza doppioni",
  new Set(PHASE_NAV.prepara).size === 10 && new Set(PHASE_NAV.durante).size === 10 &&
  JSON.stringify(PHASE_NAV.prepara) === JSON.stringify(PHASE_NAV.durante) &&
  JSON.stringify(PHASE_NAV.ricordi) === JSON.stringify(PHASE_NAV.prepara)); // menu fisso anche in Ricordi
ok("sezioni con parole di Andrea",
  /Preparazione prima della partenza/.test(suite) && /Utile durante il viaggio/.test(suite) &&
  /data-nv-mode/.test(suite));
ok("scelta modo ricordata per viaggio", MODE_KEY_PREFIX === "pv-nv-mode:" && /MODE_KEY_PREFIX \+/.test(suite));
const up = nextUpView(trip, "2027-06-02");
ok("oggi prossima tappa dai dati", up.next?.title === "Colosseo" && up.next?.isToday === true && up.todayCount === 1);
ok("conteggi intatti logica pura", countsPreserved(tripCounts(trip), tripCounts(trip), {}));

// Pronty visibile, predefinita vecchia, copia servita
ok("Pronty senza chiudere schermata", /function prontyHtml/.test(suite) && !/__pvOpenProntyContextual/.test(suite));
ok("vecchia chrome nascosta", /pv-prev-launch,body\.pv-nv-open #pv-magic-root\{display:none/.test(suite));
ok("font valido niente zoom iOS", !/px inherit/.test(suite));
ok("solo schermata nuova", !/Vecchia schermata|Prova nuova schermata/.test(suite) && /sei dentro il viaggio/.test(suite));
ok("copia servita identica stamp e", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js"));
ok("stamp coerenti e", shellVerCoerente(read("account.js")) &&
  read("index.html").includes("20261228k") && read("sw.js").includes("20261228k"));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\naudit nuova schermata 20261228k ok");
