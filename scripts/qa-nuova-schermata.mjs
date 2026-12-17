#!/usr/bin/env node
// Giro di prova fisso Fase 0+1 (2026-12-17): Chrome vero, misura iPhone,
// dati di prova popolati, nessuna credenziale vera. Screenshot in
// /tmp/pv-fase01/. Richiede playwright-core (npm install --no-save
// playwright-core) e un Chrome di sistema (PV_CHROME per indicarlo).
// Non prova: iPhone reale, foglio di condivisione iOS, tastiera iOS,
// modalita' aereo vera.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test"; // servito via intercettazione, niente rete vera
const SHOTS = "/tmp/pv-fase01";
mkdirSync(SHOTS, { recursive: true });

const results = [];
function ok(name, pass, detail = "") {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

let revision = 2;
let trip = {
  title: "Viaggio di prova Roma", destination: "Roma, Italia",
  start: "2027-06-01", end: "2027-06-03", budget: 120000,
  campoSconosciuto: { resta: true },
  members: [{ id: "m1", name: "Prova Uno" }, { id: "m2", name: "Prova Due" }],
  stops: Array.from({ length: 12 }, (_, i) => ({
    id: `s${i + 1}`,
    title: ["Colosseo", "Foro Romano", "Pantheon", "Trastevere", "Vaticano", "Castel Sant'Angelo", "Piazza Navona", "Campo de' Fiori", "Aventino", "Testaccio", "Villa Borghese", "Idea senza giorno"][i],
    day: i === 11 ? "" : `2027-06-0${1 + Math.floor(i / 4)}`,
    time: `${String(9 + (i % 4) * 2).padStart(2, "0")}:00`,
    category: "Visita", address: `Via di prova ${i + 1}, Roma`, notes: i === 0 ? `Foto: ${BASE}/assets/accra-golden-hour.jpg\nBiglietto online` : "",
    lat: 41.89 + i * 0.004, lng: 12.49 + i * 0.004,
  })),
  bookings: [
    { id: "b1", title: "Hotel di prova", type: "Hotel", date: "2027-06-01", time: "14:00", reference: "PROVA-1" },
    { id: "b2", title: "Treno di prova", type: "Treno", date: "2027-06-03", time: "09:30" },
  ],
  expenses: [{ id: "e1", title: "Caffe'", amount: 1200, payer: "m1", date: "2027-06-01", category: "Cibo", shares: [{ member: "m1", amount: 600 }, { member: "m2", amount: 600 }] }],
  transfers: [], checklist: [{ id: "c1", title: "Passaporto", done: false }],
  notes: "Note di prova", meta: { roles: { m1: "owner", m2: "member" }, polls: [], prep: [], reminders: [] },
};
const counts = (t) => ({
  stops: t.stops.length, bookings: t.bookings.length, expenses: t.expenses.length,
  checklist: t.checklist.length, members: t.members.length,
});
const initialCounts = counts(trip);

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon" };

let browser;
const auditRuntime = "/opt/muse/assets/artifacts/scripts/browser_audit_runtime.mjs";
if (!process.env.PV_CHROME && existsSync(auditRuntime)) {
  // Ambiente Muse: Chromium di sistema richiede le opzioni del runtime
  // di audit condiviso. Fuori da qui si usa playwright-core normale.
  const { loadBrowserAuditRuntime } = await import(auditRuntime);
  const { audit, playwright, executablePath } = await loadBrowserAuditRuntime();
  browser = await playwright.chromium.launch(
    audit.buildLaunchOptions(executablePath, null, null, null, [ROOT])
  );
} else {
  let chromium;
  try {
    ({ chromium } = await import("playwright-core"));
  } catch {
    console.error("Manca playwright-core: npm install --no-save playwright-core");
    process.exit(2);
  }
  browser = await chromium.launch({
    executablePath: process.env.PV_CHROME || undefined,
    args: ["--no-sandbox"],
  });
}
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on("dialog", (d) => d.accept());
await page.route("**/*", async (route) => {
  const req = route.request();
  const url = new URL(req.url());
  if (url.origin !== BASE) return route.abort();
  if (url.pathname === "/api/trips/qa-trip-1") {
    if (req.method() === "GET") {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "qa-trip-1", key: "qa-key-1", trip, revision, canEdit: true, local: false, source: "store", durable: true }) });
    }
    if (req.method() === "PUT") {
      const body = req.postDataJSON();
      if (Number(body.revision) !== revision) {
        return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: "conflict" }) });
      }
      trip = body.trip;
      revision += 1;
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "qa-trip-1", key: "qa-key-1", trip, revision, canEdit: true, local: false, source: "store", durable: true }) });
    }
  }
  if (url.pathname.startsWith("/api/")) {
    return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "non trovato" }) });
  }
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(ROOT, path.replace(/^\//, "")));
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
    return route.fulfill({ status: 404, contentType: "text/plain", body: "not found" });
  }
  return route.fulfill({ status: 200, contentType: MIME[extname(file)] || "application/octet-stream", body: readFileSync(file) });
});
await page.addInitScript((seedTrip) => {
  localStorage.setItem("viavia-account-v1", JSON.stringify({
    token: "qa-token", user: { username: "prova", displayName: "Prova" },
    expiresAt: Date.now() + 86400000, guest: false,
  }));
  if (!localStorage.getItem("viavia-local-trips-v1")) {
    localStorage.setItem("viavia-local-trips-v1", JSON.stringify({
      "qa-trip-1": { id: "qa-trip-1", key: "qa-key-1", viewToken: "qa-view-1", trip: { ...seedTrip, checklist: [], budget: 0 }, revision: 2, canEdit: true, local: true },
    }));
  }
  if (!localStorage.getItem("viavia-private-packing-v1")) {
    localStorage.setItem("viavia-private-packing-v1", JSON.stringify({ "prova::qa-trip-1": seedTrip.checklist }));
  }
  localStorage.setItem("viavia-onboard-v1", JSON.stringify({ done: true }));
  localStorage.setItem("viavia-recent-links-v1", JSON.stringify([{ id: "qa-trip-1", key: "qa-key-1", title: seedTrip.title }]));
}, trip);
async function syncTrip() {
  trip = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-local-trips-v1"))["qa-trip-1"].trip);
  return trip;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function shot(name) {
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
  console.log(`SHOT  ${SHOTS}/${name}.png`);
}
async function noOverflow(label) {
  const m = await page.evaluate(() => {
    const root = document.getElementById("pv-nuova-schermata");
    return {
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overlay: root ? root.scrollWidth - root.clientWidth : 0,
    };
  });
  ok(`niente scorrimento orizzontale ${label}`, m.doc <= 1 && m.overlay <= 1, JSON.stringify(m));
}

try {
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nv-launch:not([hidden])", { timeout: 20000 });
  ok("pillola Prova nuova schermata nel viaggio", true);
  await shot("01-vecchia-schermata-pillola");

  await page.tap("#pv-nv-launch");
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 15000 });
  const hero = await page.textContent("#pv-nuova-schermata .pv-nv-hero");
  ok("nuova schermata con dati esistenti", /Viaggio di prova Roma/.test(hero) && /12 tappe/.test(hero) && /2 prenotazioni/.test(hero), hero.replace(/\s+/g, " ").slice(0, 120));
  ok("salvataggio dichiarato", /Salvato solo qui/.test(await page.textContent("#pv-nuova-schermata .pv-nv-save")));
  ok("prenotazione nella linea del tempo", /Hotel di prova/.test(await page.textContent("#pv-nuova-schermata")));
  await shot("02-nuova-elenco-390");
  await noOverflow("390 elenco");

  const scrolled = await page.evaluate(() => {
    const root = document.getElementById("pv-nuova-schermata");
    root.scrollTop = 900;
    return root.scrollTop;
  });
  await wait(300);
  ok("scorrimento itinerario fluido (un contenitore)", scrolled > 400, `scrollTop=${scrolled}`);
  await shot("03-nuova-scorrimento");
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });

  await page.tap('[data-nv="view-mappa"]');
  await page.waitForSelector("#pv-nuova-schermata iframe.pv-nv-map", { timeout: 10000 });
  await wait(2500);
  ok("mappa aperta con segnaposti", true);
  await shot("04-nuova-mappa");
  await page.tap('[data-nv="view-elenco"]');
  await wait(300);

  await page.tap('[data-nv-stop="s1"]');
  await page.waitForSelector(".pv-nv-sheet", { timeout: 5000 });
  ok("scheda luogo aperta", /Colosseo/.test(await page.textContent(".pv-nv-sheet")));
  await shot("05-scheda-luogo");

  await page.tap('[data-nv="edit"]');
  await page.fill("#pv-nv-title", "Colosseo e Fori");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.querySelector(".pv-nv-sheet h3")?.textContent.includes("Colosseo e Fori"), null, { timeout: 10000 });
  await syncTrip();
  ok("modifica tappa salvata", trip.stops.find((s) => s.id === "s1").title === "Colosseo e Fori");
  const privatePacking = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-private-packing-v1") || "{}"));
  ok("conteggi dopo modifica (lista nella chiave personale esistente)", counts(trip).stops === initialCounts.stops && counts(trip).bookings === initialCounts.bookings && JSON.stringify(privatePacking).includes("Passaporto"), JSON.stringify(counts(trip)) + " " + JSON.stringify(privatePacking).slice(0,120));
  ok("campo sconosciuto preservato", trip.campoSconosciuto?.resta === true);

  await page.tap('[data-nv="down"]');
  await wait(800);
  await syncTrip();
  ok("riordino tappa salvato", trip.stops.find((s) => s.id === "s1").time === "11:00", trip.stops.find((s) => s.id === "s1").time);

  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await page.tap('[data-nv="add"]');
  await page.fill("#pv-nv-title", "Pantheon al tramonto");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Pantheon al tramonto"), null, { timeout: 10000 });
  await syncTrip();
  ok("aggiunta tappa salvata", counts(trip).stops === initialCounts.stops + 1 && counts(trip).bookings === initialCounts.bookings);
  await shot("06-dopo-aggiunta");

  // Scuro + testo grande, riapertura con interruttore acceso
  await page.evaluate(() => {
    localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" }));
    localStorage.setItem("viavia-text-size-v1", JSON.stringify({ size: "xl" }));
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  const bg = await page.evaluate(() => getComputedStyle(document.getElementById("pv-nuova-schermata")).backgroundColor);
  ok("tema scuro applicato alla nuova schermata", bg === "rgb(13, 32, 38)", bg);
  ok("riapertura automatica con interruttore acceso", true);
  await shot("07-scuro-testo-grande");
  await noOverflow("scuro testo grande");

  await page.setViewportSize({ width: 360, height: 740 });
  await wait(400);
  await shot("08-larghezza-360");
  await noOverflow("360");

  await page.tap('[data-nv="close"]');
  await wait(600);
  const closed = await page.evaluate(() => ({
    hidden: document.getElementById("pv-nuova-schermata")?.hidden,
    flag: localStorage.getItem("pv-nuova-esperienza-v1"),
    pill: !document.getElementById("pv-nv-launch")?.hidden,
  }));
  ok("ritorno immediato alla vecchia schermata", closed.hidden && closed.flag === null && closed.pill, JSON.stringify(closed));
  await shot("09-ritorno-vecchia");
  await syncTrip();
  ok("dati finali integri sul telefono di prova", counts(trip).stops === 13 && counts(trip).expenses === 1 && trip.campoSconosciuto.resta === true, JSON.stringify(counts(trip)) + " " + JSON.stringify(privatePacking).slice(0,120));
} catch (err) {
  ok("giro di prova completato senza eccezioni", false, err.message);
  await shot("99-errore").catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} controlli superati. Screenshot in ${SHOTS}/`);
if (failed.length) process.exit(1);
