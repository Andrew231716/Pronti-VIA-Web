#!/usr/bin/env node
// QA Pacchetto E (2026-12-18, stamp 20261219a): Chrome vero 390/360,
// Preventivo dettagliato, cassaforte documenti, import anteprima,
// modelli, foto ricordo, viewer. Screenshot /tmp/pv-pacchetto-e.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-pacchetto-e";
mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let revision = 2;
const dayIso = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const TODAY = dayIso(0);
let trip = {
  title: "Viaggio di prova Roma", destination: "Roma, Italia",
  start: TODAY, end: dayIso(2), budget: 120000,
  members: [{ id: "m1", name: "Prova Uno", username: "prova" },
    { id: "m2", name: "Prova Due" }, { id: "m3", name: "Prova Tre" }],
  stops: [
    { id: "s1", title: "Colosseo", day: TODAY, time: "09:00", category: "Visita",
      address: "Piazza del Colosseo, Roma", notes: "", lat: 41.8902, lng: 12.4922 },
    { id: "s2", title: "Pantheon", day: TODAY, time: "11:00", category: "Visita",
      address: "Piazza della Rotonda, Roma", notes: "", lat: 41.8986, lng: 12.4769 },
    { id: "s3", title: "Trastevere", day: dayIso(1), time: "10:00", category: "Visita",
      address: "Trastevere, Roma", notes: "", lat: 41.8897, lng: 12.4692 },
  ],
  bookings: [{ id: "b1", title: "Hotel di prova", type: "Alloggio", date: TODAY, time: "14:00" }],
  expenses: [
    { id: "e1", title: "Cena (120 GHS @ 15,2)", amount: 789, payer: "m1", date: TODAY,
      category: "Cibo", shares: [{ member: "m1", amount: 395 }, { member: "m2", amount: 394 }] },
    { id: "e2", title: "Biglietti", amount: 3000, payer: "m1", date: TODAY,
      category: "Attività", shares: [{ member: "m1", amount: 1000 }, { member: "m2", amount: 1000 }, { member: "m3", amount: 1000 }] },
  ],
  transfers: [],
  checklist: [{ id: "c1", title: "Passaporto", done: false, section: "Documenti" }],
  notes: "Nota principale di prova",
  meta: {
    polls: [{ id: "p1", title: "Cena insieme?", status: "closed", options: [
      { id: "o1", label: "Sì", votes: ["m1", "m2"] }, { id: "o2", label: "No", votes: ["m3"] }] }],
    prepReminders: [{ id: "r1", title: "Check-in online", due: TODAY, time: "08:30", done: false }],
    usefulPhrases: [{ id: "f1", text: "Grazie mille", meaning: "Grazie" }],
    places: [{ id: "pl1", title: "Mercato di prova", address: "Via Prova 9, Roma" }],
    notes: [{ id: "n1", text: "Nota secondaria di prova" }],
    pinnedDocs: ["d1"],
    eventDocumentLinks: [{ id: "d1", title: "Passaporto di prova", url: "https://example.com/doc1", category: "Link" }],
    archive: { diary: "Diario di prova", memories: [
      { id: "mem1", text: "Ricordo prova", day: TODAY }] },
    savings: { savedEur: 134, goalEur: 2250, deadline: dayIso(60), movements: [
      { id: "mv1", amountEur: 67, date: dayIso(-14) },
      { id: "mv2", amountEur: 67, date: dayIso(-7) }] },
    preventivo: { totals: { groupCents: 150000 }, lines: [
      { id: "l1", title: "Volo andata", key: "flights", totalCents: 60000 },
      { id: "l2", title: "Hotel 3 notti", key: "stay", totalCents: 50000 },
      { id: "l3", title: "Pasti", key: "food", totalCents: 40000 }] },
  },
};
let invites = [];
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

let browser;
const auditRuntime = "/opt/muse/assets/artifacts/scripts/browser_audit_runtime.mjs";
if (!process.env.PV_CHROME && existsSync(auditRuntime)) {
  const { loadBrowserAuditRuntime } = await import(auditRuntime);
  const { audit, playwright, executablePath } = await loadBrowserAuditRuntime();
  browser = await playwright.chromium.launch(audit.buildLaunchOptions(executablePath, null, null, null, [ROOT]));
} else {
  const { chromium } = await import("playwright-core");
  browser = await chromium.launch({ executablePath: process.env.PV_CHROME || undefined, args: ["--no-sandbox"] });
}
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
let page = await context.newPage();
await context.setOffline(false);
// Il browser di prova parte "senza connessione": simula telefono online,
// la rete resta comunque mockata dalle route qui sotto.
await context.addInitScript(() => {
  try { Object.defineProperty(navigator, "onLine", { get: () => true }); } catch { /* resta com'e' */ }
});
page.on("dialog", (d) => d.accept());
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text().slice(0,200)); });
await context.route("**/*", async (route) => {
  const req = route.request();
  let url = new URL(req.url());
  if (url.hostname === "nominatim.openstreetmap.org") {
    return route.fulfill({ status: 200, contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify([{ display_name: "Foro Romano, Roma, Italia", lat: "41.8925", lon: "12.4853" }]) });
  }
  if (url.hostname === "tile.openstreetmap.org" || url.hostname === "upload.wikimedia.org") {
    return route.fulfill({ status: 200, contentType: "image/png",
      headers: { "access-control-allow-origin": "*" },
      body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64") });
  }
  if (url.hostname === "commons.wikimedia.org") {
    return route.fulfill({ status: 200, contentType: "application/json",
      headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { pages: {} } }) });
  }
  if (url.hostname === "pronti-via.vercel.app" && url.pathname === "/api/trip-access") {
    url = new URL(BASE + (url.searchParams.get("path") || "/api/trips/qa-trip-1"));
  } else if (url.hostname === "pronti-via-k7es.netlify.app" && url.pathname.startsWith("/api/trips/")) {
    url = new URL(BASE + url.pathname);
  } else if (url.hostname.endsWith("wikipedia.org")) {
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ query: { geosearch: [
        { title: "Colosseo", lat: 41.89, lon: 12.49 },
        { title: "Mercato di prova", lat: 5.61, lon: -0.21 },
        { title: "Spiaggia di prova", lat: 5.55, lon: -0.19 },
      ] } }) });
  } else if (url.hostname === "text.pollinations.ai") {
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ choices: [{ message: { content: "Consiglio di prova da Pronty: visita il mercato la mattina." } }] }) });
  } else if (url.hostname === "api.mymemory.translated.net") {
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ responseData: { translatedText: "Where can I buy water?" } }) });
  } else if (url.origin !== BASE) {
    const jsonExt = (body) => route.fulfill({ status: 200, contentType: "application/json",
      headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*",
        "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS" },
      body: JSON.stringify(body) });
    if (req.method() === "OPTIONS") return jsonExt({});
    if (url.pathname.includes("/account")) {
      return jsonExt({ ok: true, user: { username: "prova", displayName: "Prova" }, trips: [] });
    }
    if (url.pathname.includes("/places")) return jsonExt({ places: [], results: [] });
    if (url.pathname.includes("/trips")) return jsonExt({ ok: true, trips: [] });
    if (url.hostname.includes("open-meteo.com")) return jsonExt({ current: { temperature_2m: 20, weather_code: 1 }, daily: { time: [], weather_code: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_probability_max: [] } });
    if (url.hostname === "photon.komoot.io") return jsonExt({ features: [{ geometry: { coordinates: [12.4922, 41.8902] }, properties: { name: "Roma" } }] });
    if (url.hostname.endsWith("wikipedia.org")) return jsonExt({ query: { search: [], pages: {} } });
    if (url.hostname === "picsum.photos") return route.fulfill({ status: 200, contentType: "image/png", headers: { "access-control-allow-origin": "*" }, body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64") });
    if (url.pathname.includes("/share")) return jsonExt({ ok: true });
    return route.abort();
  }
  const json = (status, body) => route.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS" }, body: JSON.stringify(body) });
  if (req.method() === "OPTIONS") return json(204, {});
  if (url.pathname === "/api/trips/qa-trip-1/access") {
    if (req.method() === "GET") return json(200, { invites, revoked: [] });
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      const inv = { id: `inv${invites.length + 1}`, name: body.name, role: body.role,
        memberId: body.memberId || "", expiresAt: new Date(Date.now() + (body.expiresInDays || 30) * 86400000).toISOString(),
        expired: false };
      invites = [...invites, inv];
      return json(201, { id: inv.id, token: `pv-personal-${"a".repeat(64)}`, role: inv.role, expiresAt: inv.expiresAt, memberId: inv.memberId });
    }
    if (req.method() === "DELETE") {
      const body = req.postDataJSON();
      invites = invites.filter((i) => i.id !== body.id);
      return json(200, { ok: true });
    }
  }
  if (url.pathname === "/api/trips/qa-trip-1") {
    const auth = req.headers().authorization || "";
    const viewer = auth.includes("pv-personal-");
    if (req.method() === "GET") {
      return json(200, { id: "qa-trip-1", key: viewer ? undefined : "qa-key-1", trip, revision,
        canEdit: !viewer, ...(viewer ? { personalRole: "viewer", personalName: "Prova Due", personalMemberId: "m2" } : {}),
        local: false, source: "store", durable: true });
    }
    if (req.method() === "PUT") { console.log("PUT trip rev", req.postDataJSON()?.revision, "server", revision, "stops", req.postDataJSON()?.trip?.stops?.length);
      const body = req.postDataJSON();
      if (Number(body.revision) !== revision) return json(409, { error: "conflict" });
      trip = body.trip; revision += 1;
      return json(200, { id: "qa-trip-1", key: viewer ? undefined : "qa-key-1", trip, revision,
        canEdit: !viewer, ...(viewer ? { personalRole: "viewer", personalName: "Prova Due", personalMemberId: "m2" } : {}),
        local: false, source: "store", durable: true });
    }
  }
  if (url.pathname === "/api/trips/qa-empty-1" && req.method() === "GET") {
    return json(200, { id: "qa-empty-1", key: "qa-key-empty", revision: 1, canEdit: true,
      local: false, source: "store", durable: true,
      trip: { title: "Viaggio vuoto di prova", destination: "Milano, Italia",
        start: "2027-07-01", end: "2027-07-02", budget: 0,
        members: [{ id: "m1", name: "Prova Uno", username: "prova" }],
        stops: [], bookings: [], expenses: [], transfers: [], checklist: [], notes: "", meta: {} } });
  }
  if (url.pathname.includes("/account/me") || url.pathname.endsWith("/me")) {
    return json(200, { user: { username: "prova", displayName: "Prova" }, trips: [] });
  }
  if (url.pathname.includes("save-trips")) return json(200, { ok: true });
  if (url.pathname.startsWith("/api/")) return json(404, { error: "non trovato" });
  let path = decodeURIComponent(url.pathname);
  if (path === "/invito-personale") path = "/invito-personale.html";
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(ROOT, path.replace(/^\//, "")));
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
    return route.fulfill({ status: 404, contentType: "text/plain", body: "not found" });
  }
  return route.fulfill({ status: 200, contentType: MIME[extname(file)] || "application/octet-stream",
    headers: { "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; worker-src 'self' blob:; frame-src 'self'" },
    body: readFileSync(file) });
});
await context.addInitScript((seedTrip) => {
  try {
    if (sessionStorage.getItem("pv-qa-seeded")) return;
    sessionStorage.setItem("pv-qa-seeded", "1");
  } catch { /* semina comunque */ }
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
  localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" }));
  if (!localStorage.getItem("viavia-onboard-v1")) {
    localStorage.setItem("viavia-onboard-v1", JSON.stringify({ done: true, ver: "20261217l" }));
  }
  localStorage.setItem("viavia-recent-links-v1", JSON.stringify([{ id: "qa-trip-1", key: "qa-key-1", title: seedTrip.title }]));
}, trip);
let shotsOk = 0;
const shot = async (name) => {
  try {
    await page.screenshot({ path: `${SHOTS}/${name}.png`, animations: "disabled", timeout: 10000 });
    shotsOk += 1;
    console.log(`SHOT  ${SHOTS}/${name}.png`);
  } catch { console.log(`SHOT-FAIL  ${name}`); }
};



try {
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1200);
  const tapSection = async (sec) => {
    await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`).scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }), sec);
    await wait(300);
    const pt = await page.evaluate((x) => { const r = document.querySelector(`[data-nv-section="${x}"]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sec);
    await page.touchscreen.tap(pt.x, pt.y); await wait(800);
  };
  const overflow = () => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".pv-nv-inner *")].filter((e) => !e.closest(".pv-nv-bottomnav, .pv-nv-dayjump")).map((e) => e.getBoundingClientRect().right)) - innerWidth);
  const text = () => page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent);
  let t = await text();
  ok("menu basso e Oggi vero regressione D", t.includes("Oggi vero") && t.includes("Passaporto di prova"));
  ok("overflow 390 scuro", (await overflow()) <= 0);
  await shot("01-oggi-scuro");

  // Soldi: preventivo dettagliato aggiungi/modifica
  await tapSection("soldi");
  t = await text();
  ok("preventivo dettagliato voci", t.includes("Preventivo dettagliato") && t.includes("Volo andata") && t.includes("a persona"));
  await shot("02-preventivo-dettagliato");
  await page.evaluate(() => document.querySelector('[data-nv="add-preventivo-line"]')?.click());
  await wait(600);
  await page.fill("#pv-nv-pv-title", "Musei prova");
  await page.fill("#pv-nv-pv-qty", "2");
  await page.fill("#pv-nv-pv-unit", "25,50");
  await page.evaluate(() => document.querySelector('.pv-nv-form button[type="submit"]')?.click());
  await wait(1100);
  ok("voce preventivo salvata totale", trip.meta.preventivo.lines.some((l) => l.title === "Musei prova" && l.totalCents === 5100) &&
    trip.meta.preventivo.totals.groupCents === 155100, JSON.stringify(trip.meta.preventivo.totals));
  t = await text();
  ok("Annulla dopo voce", t.includes("Annulla"));

  // Documenti: cassaforte personale + condiviso + certificato
  await tapSection("documenti");
  t = await text();
  ok("cassaforte dichiarata personale/condiviso", t.includes("Cassaforte documenti") &&
    t.includes("Personale = solo su questo telefono") && t.includes("Carica certificato PDF"));
  await shot("03-cassaforte");
  await page.evaluate(() => document.querySelector('[data-nv="add-document-file"]')?.click());
  await wait(600);
  await page.setInputFiles("#pv-nv-df-file", { name: "certificato-prova.pdf", mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 prova") });
  await page.fill("#pv-nv-df-title", "Certificato prova");
  await page.evaluate(() => document.querySelector('.pv-nv-form button[type="submit"]')?.click());
  await wait(1100);
  let personal = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-local-trip-files-v1") || "{}")["qa-trip-1"] || []);
  t = await text();
  ok("PDF personale solo telefono", personal.length === 1 && t.includes("Certificato prova") &&
    t.includes("Personale · solo su questo telefono"), JSON.stringify(personal.map((f) => f.name)));
  await shot("04-documento-personale");
  await page.evaluate(() => document.querySelector('[data-nv="add-insurance-file"]')?.click());
  await wait(600);
  await page.setInputFiles("#pv-nv-df-file", { name: "polizza-prova.pdf", mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 polizza") });
  await page.fill("#pv-nv-df-title", "Polizza condivisa prova");
  await page.evaluate(() => document.querySelector('input[name="scope"][value="condiviso"]')?.click());
  await page.evaluate(() => document.querySelector('.pv-nv-form button[type="submit"]')?.click());
  await wait(1200);
  t = await text();
  ok("PDF condiviso nel viaggio", trip.meta.eventDocumentLinks.some((d) => d.title === "Polizza condivisa prova" && d.dataUrl) &&
    t.includes("Condiviso col gruppo"));
  await shot("05-documento-condiviso");

  // Import: anteprima prima di scrivere, poi unisci
  const stopsBefore = trip.stops.length;
  const importTrip = JSON.parse(JSON.stringify(trip));
  importTrip.title = "Titolo dal file";
  importTrip.stops.push({ id: "s-import", title: "Tappa importata prova", day: TODAY, time: "15:00" });
  const backupText = JSON.stringify({ kind: "pronti-via-backup", schema: 1,
    exportedAt: new Date().toISOString(), trips: [{ id: "qa-trip-1", revision: 1, trip: importTrip }] });
  await page.evaluate(() => document.querySelector("[data-nv-import]")?.scrollIntoView());
  await page.setInputFiles("[data-nv-import]", { name: "copia-prova.json", mimeType: "application/json",
    buffer: Buffer.from(backupText) });
  await wait(900);
  t = await text();
  ok("anteprima import conteggi conflitti niente scritto",
    t.includes("Anteprima: copia-prova.json") && t.includes("Titolo diverso") &&
    t.includes("Unisci senza cancellare") && trip.stops.length === stopsBefore);
  await shot("06-import-anteprima");
  await page.evaluate(() => document.querySelector('[data-nv="import-merge"]')?.click());
  await wait(1200);
  t = await text();
  ok("import unito senza cancellare", trip.stops.length === stopsBefore + 1 &&
    trip.title === "Viaggio di prova Roma" && t.includes("Annulla"));

  // Strumenti: modelli pronti + salva modello tuo
  await tapSection("strumenti");
  t = await text();
  ok("modelli pronti e niente mancanti", t.includes("Modelli viaggio") && t.includes("Congresso Ghana") &&
    !t.includes("Ancora da portare qui"));
  await shot("07-modelli");
  await page.evaluate(() => document.querySelector('[data-nv="save-template"]')?.click());
  await wait(600);
  await page.fill("#pv-nv-tpl-name", "Modello Roma prova");
  await page.evaluate(() => document.querySelector('.pv-nv-form button[type="submit"]')?.click());
  await wait(900);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pv-nv-trip-templates-v1") || "[]"));
  t = await text();
  ok("modello tuo salvato sul telefono", saved.length === 1 && t.includes("Modello Roma prova"),
    JSON.stringify(saved.map((x) => x.title)));
  await page.evaluate(() => document.querySelector('[data-nv-template="weekend"]')?.click());
  await wait(1200);
  // La lista e' personale: api-shim la tiene sul telefono, non nel PUT.
  const packing = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("viavia-private-packing-v1") || "{}")["prova::qa-trip-1"] || []);
  ok("modello pronto applicato unendo (lista personale)", packing.some((c) => c.title === "Alloggio"),
    JSON.stringify(packing.map((c) => c.title)));

  // Ricordi: foto dal telefono + riepilogo
  await tapSection("ricordi");
  t = await text();
  ok("riepilogo condivisibile presente", t.includes("Condividi riepilogo"));
  await page.evaluate(() => document.querySelector('[data-nv="add-memory"]')?.click());
  await wait(600);
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64");
  await page.setInputFiles("[data-nv-memory-photo]", { name: "foto-prova.png", mimeType: "image/png", buffer: png });
  await wait(900);
  await page.fill("#pv-nv-m-text", "Foto ricordo prova");
  await page.evaluate(() => document.querySelector('.pv-nv-form button[type="submit"]')?.click());
  await wait(1200);
  const mem = trip.meta.archive.memories.find((m) => m.text === "Foto ricordo prova");
  ok("foto ricordo dal telefono salvata", Boolean(mem?.photo?.startsWith("data:image/jpeg")),
    String(mem?.photo || "").slice(0, 30));
  await shot("08-ricordo-foto");

  // Chiaro + Extra + 360
  await tapSection("strumenti");
  await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Chiaro")?.click(); });
  await wait(500);
  await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Extra")?.click(); });
  await wait(500);
  ok("overflow 390 chiaro Extra", (await overflow()) <= 0);
  await shot("09-chiaro-extra-390");
  await page.setViewportSize({ width: 360, height: 740 });
  await wait(600);
  ok("overflow 360 chiaro Extra", (await overflow()) <= 0);
  await shot("10-chiaro-extra-360");
  await page.setViewportSize({ width: 390, height: 844 });

  // Viewer: niente upload/import/preventivo edit
  await page.goto(`${BASE}/#trip=qa-trip-1&key=pv-personal-${"a".repeat(64)}`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1000);
  await tapSection("documenti");
  let info = await page.evaluate(() => ({
    upload: !!document.querySelector('[data-nv="add-document-file"]'),
    imp: !!document.querySelector("[data-nv-import]"),
    text: document.querySelector("#pv-nuova-schermata").textContent,
  }));
  ok("viewer senza upload né import", !info.upload && !info.imp && info.text.includes("Sola lettura"));
  await tapSection("soldi");
  info = await page.evaluate(() => ({ add: !!document.querySelector('[data-nv="add-preventivo-line"]') }));
  ok("viewer senza voci preventivo", !info.add);
  await shot("11-viewer");
} catch (e) { ok("QA completata", false, String(e).slice(0, 400)); }
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA Pacchetto E ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed ? 1 : 0);
