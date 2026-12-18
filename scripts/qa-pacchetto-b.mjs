#!/usr/bin/env node
// QA Pacchetto B (2026-12-17, stamp 20261218c): Chrome vero 390/360,
// spesa 3 tocchi, CRUD con Annulla, mostra tutte, ricerca evidenziata,
// scuro/testo grande, viewer senza CRUD. Screenshot /tmp/pv-pacchetto-b.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-pacchetto-b";
mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let revision = 2;
let trip = {
  title: "Viaggio di prova Roma", destination: "Roma, Italia",
  start: "2027-08-01", end: "2027-08-03", budget: 120000,
  members: [{ id: "m1", name: "Prova Uno", username: "prova" },
    { id: "m2", name: "Prova Due" }, { id: "m3", name: "Prova Tre" }],
  stops: Array.from({ length: 4 }, (_, i) => ({
    id: `s${i + 1}`, title: ["Colosseo", "Foro Romano", "Pantheon", "Trastevere"][i],
    day: "2027-08-01", time: "09:00", category: "Visita",
    address: `Via di prova ${i + 1}, Roma`, notes: "", lat: 41.89 + i * 0.004, lng: 12.49,
  })),
  bookings: [{ id: "b1", title: "Hotel di prova", type: "Alloggio", date: "2027-08-01", time: "14:00" }],
  expenses: Array.from({ length: 35 }, (_, i) => ({
    id: `e${i + 1}`, title: `Spesa prova ${i + 1}`, amount: 1000 + i * 10,
    payer: i % 2 ? "m2" : "m1", date: "2027-08-01", category: "Cibo",
    shares: [{ member: "m1", amount: 500 }, { member: "m2", amount: 500 + i * 10 }],
  })),
  transfers: Array.from({ length: 16 }, (_, i) => ({
    id: `t${i + 1}`, from: "m2", to: "m1", amount: 100 + i, date: "2027-08-02",
  })),
  checklist: [
    { id: "c1", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c2", title: "Caricabatterie", done: true, section: "Elettronica" },
  ],
  notes: "Nota principale di prova",
  meta: {
    polls: [{ id: "p1", title: "Cena insieme?", status: "open", options: [
      { id: "o1", label: "Sì", votes: ["m2"] }, { id: "o2", label: "No", votes: [] }] }],
    prepReminders: Array.from({ length: 13 }, (_, i) => ({
      id: `r${i + 1}`, title: `Promemoria prova ${i + 1}`, due: "2027-07-01", done: false })),
    usefulPhrases: [{ id: "f1", text: "Grazie mille", meaning: "Grazie" }],
    places: [{ id: "pl1", title: "Luogo cercato prova", address: "Via Prova 9, Roma" }],
    notes: [{ id: "n1", text: "Nota secondaria di prova" }],
    eventDocumentLinks: Array.from({ length: 45 }, (_, i) => ({
      id: `d${i + 1}`, title: `Documento prova ${i + 1}`,
      url: `https://example.com/doc${i + 1}`, category: "Link" })),
    archive: { diary: "Diario di prova",
      memories: Array.from({ length: 45 }, (_, i) => ({
        id: `mem${i + 1}`, text: `Ricordo prova ${i + 1}`, day: "2027-08-01" })) },
    savings: { savedEur: 500, goalEur: 2250, deadline: "2027-06-01" },
    insurance: { product: "Polizza di prova", provider: "Compagnia Prova" },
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
      body: JSON.stringify([{ lat: "41.8902", lon: "12.4922" }]) });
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
  await wait(900);
  const tapSection = async (sec) => {
    await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`)
      .scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }), sec);
    await wait(300);
    const pt = await page.evaluate((x) => { const r = document.querySelector(`[data-nv-section="${x}"]`).getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sec);
    await page.touchscreen.tap(pt.x, pt.y); await wait(800);
  };
  const text = () => page.evaluate(() =>
    document.querySelector("#pv-nuova-schermata").textContent.replace(/\s+/g, " "));
  const overflow = () => page.evaluate(() =>
    document.getElementById("pv-nuova-schermata").scrollWidth -
    document.getElementById("pv-nuova-schermata").clientWidth);

  // 1) Spesa in 3 tocchi: importo italiano, titolo vuoto -> categoria
  const expensesBefore = trip.expenses.length;
  await page.evaluate(() => document.querySelector('[data-nv="add-expense"]')?.click());
  await page.waitForSelector("#pv-nv-e-amount", { timeout: 10000 });
  let info = await page.evaluate(() => ({
    amountFirst: document.querySelector(".pv-nv-form input")?.id,
    titleRequired: document.querySelector("#pv-nv-e-title")?.required,
    detailsOpen: document.querySelector(".pv-nv-details")?.open,
    payer: document.querySelector("#pv-nv-e-payer")?.value,
    date: document.querySelector("#pv-nv-e-date")?.value,
  }));
  ok("form spesa: importo primo grande, titolo facoltativo, dettagli chiusi, data oggi",
    info.amountFirst === "pv-nv-e-amount" && info.titleRequired === false &&
    info.detailsOpen === false && Boolean(info.date), JSON.stringify(info));
  await shot("01-spesa-3-tocchi-390");
  await page.fill("#pv-nv-e-amount", "1.234,56");
  await page.evaluate(() => document.querySelector('[data-nv-form]')?.requestSubmit());
  await page.waitForFunction(() => document.querySelector(".pv-nv-undo"), null, { timeout: 10000 });
  info = { text: await text() };
  ok("spesa salvata 1.234,56 titolo da categoria, banner Annulla",
    trip.expenses.length === expensesBefore + 1 &&
    trip.expenses.at(-1).amount === 123456 &&
    trip.expenses.at(-1).title === trip.expenses.at(-1).category &&
    /Fatto: spesa salvata/.test(info.text), JSON.stringify(trip.expenses.at(-1)).slice(0, 200));
  await shot("02-spesa-salvata-annulla-390");
  await page.evaluate(() => document.querySelector('[data-nv="undo"]')?.click());
  await page.waitForFunction(() => document.querySelector("#pv-nuova-schermata")
    .textContent.includes("Annullato: tutto come prima"), null, { timeout: 10000 });
  ok("Annulla ripristina snapshot precedente", trip.expenses.length === expensesBefore);

  // 2) CRUD cancella + Annulla, poi modifica spesa
  await tapSection("spese");
  info = await page.evaluate(() => ({
    cards: document.querySelectorAll('[data-nv-anchor^="spesa:"]').length,
    crud: document.querySelectorAll('[data-crud="expense:delete"]').length,
  }));
  ok("spese limitate a 30 con Modifica/Cancella", info.cards === 30 && info.crud === 30,
    JSON.stringify(info));
  await page.evaluate(() => document.querySelector('[data-crud="expense:delete"]')?.click());
  await page.waitForFunction(() => document.querySelector(".pv-nv-undo"), null, { timeout: 10000 });
  const afterDelete = trip.expenses.length;
  await page.evaluate(() => document.querySelector('[data-nv="undo"]')?.click());
  await page.waitForFunction(() => document.querySelector("#pv-nuova-schermata")
    .textContent.includes("Annullato"), null, { timeout: 10000 });
  ok("cancella spesa con conferma poi Annulla ripristina",
    afterDelete === expensesBefore - 1 && trip.expenses.length === expensesBefore);
  await page.evaluate(() => document.querySelector('[data-crud="expense:edit"]')?.click());
  await page.waitForSelector("#pv-nv-e-amount", { timeout: 10000 });
  await page.fill("#pv-nv-e-amount", "99,90");
  await page.evaluate(() => document.querySelector('[data-nv-form]')?.requestSubmit());
  await page.waitForFunction(() => document.querySelector(".pv-nv-undo"), null, { timeout: 10000 });
  ok("modifica spesa salvata", trip.expenses.some((e) => e.amount === 9990));
  await page.evaluate(() => document.querySelector('[data-nv="undo-close"]')?.click());
  await wait(400);

  // 3) Mostra tutte / mostra meno (spese e rimborsi)
  await page.evaluate(() => document.querySelector('[data-nv-showall="expenses"]')?.click());
  await wait(500);
  info = await page.evaluate(() => ({
    cards: document.querySelectorAll('[data-nv-anchor^="spesa:"]').length,
    transfers: document.querySelectorAll('[data-nv-anchor^="rimborso:"]').length,
    label: document.querySelector('[data-nv-showall="expenses"]')?.textContent,
  }));
  ok("Mostra tutte spese (35) e rimborsi limitati a 15",
    info.cards === 35 && info.transfers === 15 && /Mostra meno/.test(info.label),
    JSON.stringify(info));
  await shot("03-mostra-tutte-spese-390");
  await page.evaluate(() => document.querySelector('[data-nv-showall="transfers"]')?.click());
  await wait(400);
  info = await page.evaluate(() => ({
    transfers: document.querySelectorAll('[data-nv-anchor^="rimborso:"]').length }));
  ok("Mostra tutte rimborsi (16)", info.transfers === 16, JSON.stringify(info));

  // 4) Ricerca atterra sulla voce evidenziata
  await tapSection("strumenti");
  await page.fill("[data-nv-search]", "Luogo cercato");
  await page.waitForSelector("[data-nv-result]", { timeout: 10000 });
  await page.evaluate(() => document.querySelector("[data-nv-result]")?.click());
  await wait(900);
  info = await page.evaluate(() => {
    const el = document.querySelector('[data-nv-anchor="luogo:pl1"]');
    const r = el?.getBoundingClientRect();
    return { highlight: el?.classList.contains("pv-nv-highlight"),
      inView: Boolean(r && r.bottom > 0 && r.top < innerHeight),
      text: document.querySelector("#pv-nuova-schermata").textContent.replace(/\s+/g, " ") };
  });
  ok("ricerca luogo: sezione giusta, evidenziazione, voce a schermo",
    info.highlight && info.inView && /Ecco la voce cercata/.test(info.text),
    JSON.stringify(info).slice(0, 200));
  await shot("04-ricerca-evidenzia-390");

  // 5) Account/aspetto in Strumenti: tema e testo con effetto immediato
  info = { text: await text() };
  ok("Strumenti: account dichiarato e aspetto presente",
    /Account e impostazioni/.test(info.text) && /Chiaro o scuro/.test(info.text) &&
    /Grandezza del testo/.test(info.text) && /Modifica titolo, destinazione e date/.test(info.text));
  await page.evaluate(() => document.querySelector('[data-nv-theme="dark"]')?.click());
  await wait(400);
  await page.evaluate(() => document.querySelector('[data-nv-text="lg"]')?.click());
  await wait(400);
  info = await page.evaluate(() => ({
    theme: document.documentElement.dataset.pvTheme,
    zoom: document.documentElement.style.getPropertyValue("--pv-text-zoom"),
    overflow: document.getElementById("pv-nuova-schermata").scrollWidth -
      document.getElementById("pv-nuova-schermata").clientWidth,
  }));
  ok("tema Scuro e testo Grande applicati subito, niente overflow 390",
    info.theme === "dark" && info.zoom === "1.125" && info.overflow <= 1,
    JSON.stringify(info));
  await shot("05-strumenti-scuro-grande-390");

  // 6) Documenti/ricordi mostra tutte + gruppo CRUD visibile
  await tapSection("documenti");
  info = await page.evaluate(() => ({
    docs: document.querySelectorAll('[data-nv-anchor^="documento:"]').length,
    add: Boolean(document.querySelector('[data-nv="add-document"]')),
    phraseDelete: Boolean(document.querySelector('[data-crud="phrase:delete"]')),
  }));
  ok("documenti limitati a 40, aggiungi e cancella frase presenti",
    info.docs === 40 && info.add && info.phraseDelete, JSON.stringify(info));
  await page.evaluate(() => document.querySelector('[data-nv-showall="documents"]')?.click());
  await wait(400);
  info = await page.evaluate(() => ({
    docs: document.querySelectorAll('[data-nv-anchor^="documento:"]').length }));
  ok("Mostra tutte documenti (45)", info.docs === 45, JSON.stringify(info));
  await tapSection("gruppo");
  info = await page.evaluate(() => ({
    rename: document.querySelectorAll('[data-crud="member:edit"]').length,
    pollToggle: Boolean(document.querySelector('[data-crud="poll:toggle"]')),
    pollDelete: Boolean(document.querySelector('[data-crud="poll:delete"]')),
  }));
  ok("gruppo: rinomina/rimuovi compagni, chiudi/cancella votazione",
    info.rename === 3 && info.pollToggle && info.pollDelete, JSON.stringify(info));
  await shot("06-gruppo-crud-390");

  // 7) 360 scuro testo grande
  await page.setViewportSize({ width: 360, height: 800 });
  await tapSection("spese");
  await wait(500);
  info = { overflow: await overflow(),
    navBottom: await page.evaluate(() =>
      Math.round(innerHeight - document.querySelector(".pv-nv-bottomnav").getBoundingClientRect().bottom)) };
  ok("360 scuro testo grande: menu basso, niente overflow",
    info.overflow <= 1 && info.navBottom === 0, JSON.stringify(info));
  await shot("07-spese-360-scuro-grande");

  // 8) Viewer: niente CRUD
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/#trip=qa-trip-1&key=pv-personal-${"a".repeat(64)}`,
    { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(900);
  await tapSection("spese");
  info = await page.evaluate(() => ({
    crud: document.querySelectorAll("[data-crud]").length,
    fab: Boolean(document.querySelector('[data-nv="add-expense"]')),
    cards: document.querySelectorAll('[data-nv-anchor^="spesa:"]').length,
  }));
  ok("viewer sola lettura: spese visibili, zero CRUD, niente +Spesa",
    info.crud === 0 && !info.fab && info.cards > 0, JSON.stringify(info));
  await shot("08-viewer-senza-crud-390");
} catch (err) {
  ok("QA Pacchetto B senza eccezioni", false, String(err?.message || err).slice(0, 300));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA pacchetto B: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed ? 1 : 0);
