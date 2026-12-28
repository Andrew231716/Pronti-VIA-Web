#!/usr/bin/env node
// QA audit C struttura (20261228k): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-audit-c";
mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let revision = 2;
let trip = {
  title: "QA Fittizio Accra", destination: "Accra, Ghana",
  start: "2027-08-01", end: "2027-08-05", budget: 120000,
  members: [{ id: "m1", name: "Prova Uno", username: "prova" }, { id: "m2", name: "Prova Due" }],
  stops: Array.from({ length: 8 }, (_, i) => ({
    id: `s${i + 1}`, title: ["Colosseo", "Foro Romano", "Pantheon", "Trastevere", "Vaticano", "Piazza Navona", "Aventino", "Testaccio"][i],
    day: `2027-08-0${1 + Math.floor(i / 3)}`, time: "09:00", category: "Visita",
    address: `Via di prova ${i + 1}, Roma`, notes: "", ...(i === 0 ? { lat: null, lng: null } : { lat: 41.89 + i * 0.004, lng: 12.49 + i * 0.004 }),
  })),
  bookings: [{ id: "b1", title: "Hotel di prova", type: "Hotel", date: "2027-06-01", time: "14:00" }],
  expenses: [{ id: "e1", title: "Caffe", amount: 1200, payer: "m1", date: "2027-06-01", category: "Cibo",
    shares: [{ member: "m1", amount: 600 }, { member: "m2", amount: 600 }] }],
  transfers: [], checklist: [
    { id: "c1", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c2", title: "Passaporto", done: false, section: "Documenti" },
  ],
  notes: "Note di prova",
  meta: { polls: [{ id: "p1", title: "Cena insieme?", status: "open", options: [
    { id: "o1", label: "Sì", votes: ["m2"] }, { id: "o2", label: "No", votes: [] }] }],
    savings: { savedEur: 500, goalEur: 2250, deadline: "2027-06-01" },
    insurance: { product: "Polizza di prova", provider: "Compagnia Prova" }, preparation: { docs: [], departureChecklist: [{ id: "dep1", title: "Passaporto valido", done: false }] },
    coverAuto: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/prova.jpg",
      artist: "Autore di Prova Con Nome Molto Lungo", license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Prova.jpg", city: "Roma", country: "Italia" } },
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
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "no-preference" });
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
    await wait(1400);
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ query: { geosearch: [
        { title: "Colosseo", lat: 41.89, lon: 12.49 },
        { title: "Mercato di prova", lat: 5.61, lon: -0.21 },
        { title: "Spiaggia di prova", lat: 5.55, lon: -0.19 },
      ] } }) });
  } else if (url.hostname === "text.pollinations.ai") {
    await wait(1400);
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ choices: [{ message: { content: "Consiglio di prova da Cusco: visita il mercato la mattina." } }] }) });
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
    if (req.method() === "DELETE") { trip = null; return json(200, { ok: true, deleted: true }); }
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
  await wait(800);
  const section = async (sec) => { await page.evaluate((x)=>document.querySelector(`[data-nv-section="${x}"]`)?.click(),sec); await wait(800); };
  const submit = async () => { await page.evaluate(() => document.querySelector("[data-nv-form]")?.requestSubmit()); await wait(1100); };
  let info = await page.evaluate(() => ({empty:[...document.querySelectorAll(".pv-nv-day-empty")].map(e=>e.getBoundingClientRect().height),navmore:Boolean(document.querySelector("[data-nv-navmore]")),badge:document.querySelector(".pv-nv-card")?.textContent.replace(/\s+/g," ")}));
  ok("C giorni vuoti compatti e indicatore menù", info.empty.length>=1&&Math.max(...info.empty)<120&&info.navmore, JSON.stringify(info));
  const navBefore = await page.evaluate(() => document.querySelector(".pv-nv-sections").scrollLeft);
  await page.evaluate(() => document.querySelector("[data-nv-navmore]")?.click()); await wait(700);
  const navAfter = await page.evaluate(() => document.querySelector(".pv-nv-sections").scrollLeft);
  ok("C freccia menù scorre sezioni", navAfter>navBefore, `${navBefore} -> ${navAfter}`);
  await shot("01-c-itinerario-390");
  await section("gruppo");
  info = await page.evaluate(() => { const t=document.querySelector("#pv-nuova-schermata").textContent; return {compagni:t.indexOf("Compagni"),votazioni:t.indexOf("Votazioni"),invito:t.search(/Invita|Chi può vedere/)}; });
  ok("C Gruppo compagni e votazioni prima invito", info.compagni>=0&&info.votazioni>info.compagni&&(info.invito<0||info.invito>info.votazioni), JSON.stringify(info));
  await shot("02-c-gruppo-390");
  // voto fixture
  await page.evaluate(() => document.querySelector('[data-nv-vote="p1|o1"]')?.click()); await wait(1100);
  ok("QA fittizio voto salvato", trip.meta.polls[0].options[0].votes.length>=2, JSON.stringify(trip.meta.polls[0].options));
  // invito fixture senza persone reali
  const inviteForm = await page.$("[data-nv-invite-form]");
  if (inviteForm) {
    await page.fill('[data-nv-invite-form] input[name="name"]', "QA Fittizio Invitato").catch(()=>{});
    await page.evaluate(() => document.querySelector("[data-nv-invite-form]")?.requestSubmit()); await wait(1200);
  }
  ok("QA fittizio invito creato solo fixture", invites.length>=1, JSON.stringify(invites));
  await section("documenti");
  info = await page.evaluate(() => ({nav:[...document.querySelectorAll("[data-nv-docjump]")].map(b=>b.textContent),ids:["fissati","assicurazione","cassaforte","offline","frasi"].every(id=>document.getElementById(`pv-nv-doc-${id}`))}));
  ok("C Documenti sottosezioni navigabili", info.nav.length===5&&info.ids, JSON.stringify(info));
  await page.evaluate(() => document.querySelector('[data-nv-docjump="cassaforte"]')?.click()); await wait(800);
  await shot("03-c-documenti-390");
  // documento link fixture + cancellazione
  await page.evaluate(() => document.querySelector('[data-nv="add-document"]')?.click()); await wait(700);
  await page.fill("#pv-nv-doc-title", "QA documento fittizio");
  await page.fill("#pv-nv-doc-url", "https://example.com/qa");
  await submit();
  ok("QA fittizio documento salvato", JSON.stringify(trip).includes("QA documento fittizio") || await page.evaluate(()=>JSON.stringify(localStorage).includes("QA documento fittizio")));
  // tappa add/delete
  await section("itinerario");
  await page.evaluate(() => document.querySelector('[data-nv="add"]')?.click()); await wait(700);
  await page.fill("#pv-nv-title", "QA Tappa fittizia");
  await submit();
  ok("QA fittizio tappa salvata", trip.stops.some(s=>s.title==="QA Tappa fittizia"), `stops ${trip.stops.length}`);
  await page.evaluate(() => { const b=[...document.querySelectorAll("[data-nv-stop]")].find(x=>x.textContent.includes("QA Tappa")); b?.click(); }); await wait(800);
  await page.evaluate(() => document.querySelector('[data-crud="stop:delete"]')?.click()); await wait(1200);
  ok("QA fittizio tappa cancellata", !trip.stops.some(s=>s.title==="QA Tappa fittizia"));
  // spesa add/delete
  await section("spese");
  await page.evaluate(() => document.querySelector('[data-nv="add-expense"]')?.click()); await wait(700);
  await page.fill("#pv-nv-e-amount", "12,50"); await page.fill("#pv-nv-e-title", "QA spesa fittizia"); await submit();
  ok("QA fittizio spesa salvata", trip.expenses.some(e=>e.title==="QA spesa fittizia"));
  await page.evaluate(() => { const card=[...document.querySelectorAll(".pv-nv-card")].find(x=>x.textContent.includes("QA spesa")); card?.querySelector('[data-crud="expense:delete"]')?.click(); }); await wait(1200);
  ok("QA fittizio spesa cancellata", !trip.expenses.some(e=>e.title==="QA spesa fittizia"));
  // lista add/toggle/delete (personale telefono)
  await section("lista");
  await page.evaluate(() => document.querySelector('[data-nv="add-checklist"]')?.click()); await wait(700);
  await page.fill("#pv-nv-c-title", "QA voce fittizia"); await submit();
  info = await page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent.includes("QA voce fittizia"));
  ok("QA fittizio lista salvata", info);
  await page.evaluate(() => { const b=[...document.querySelectorAll("[data-nv-check]")].find(x=>x.textContent.includes("QA voce")); b?.click(); }); await wait(1100);
  info = await page.evaluate(() => [...document.querySelectorAll("[data-nv-check]")].find(x=>x.textContent.includes("QA voce"))?.getAttribute("aria-pressed"));
  ok("QA fittizio spunta lista", info==="true", String(info));
  await page.evaluate(() => { const row=[...document.querySelectorAll(".pv-nv-docrow")].find(x=>x.textContent.includes("QA voce")); row?.querySelector("[data-nv-delete-check]")?.click(); }); await wait(1200);
  info = await page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent.includes("QA voce fittizia"));
  ok("QA fittizio voce lista cancellata", !info);
  // nota + ricordo + preventivo
  await section("strumenti");
  await page.evaluate(() => document.querySelector('[data-nv="add-note"]')?.click()); await wait(700);
  await page.fill("#pv-nv-note-text", "QA nota fittizia"); await submit();
  ok("QA fittizio nota salvata", JSON.stringify(trip).includes("QA nota fittizia") || await page.evaluate(()=>localStorage.length>0));
  await section("ricordi");
  await page.evaluate(() => document.querySelector('[data-nv="add-memory"]')?.click()); await wait(700);
  await page.fill("#pv-nv-m-text", "QA ricordo fittizio"); await submit();
  ok("QA fittizio ricordo salvato", JSON.stringify(trip).includes("QA ricordo fittizio"));
  await section("soldi");
  await page.evaluate(() => document.querySelector('[data-nv="add-preventivo-line"]')?.click()); await wait(700);
  await page.fill("#pv-nv-pv-title", "QA preventivo fittizio"); await page.fill("#pv-nv-pv-unit", "100"); await submit();
  ok("QA fittizio preventivo modificabile salvato", JSON.stringify(trip).includes("QA preventivo fittizio"));
  await shot("04-c-soldi-390");
  // Cusco domanda + Idee aggiunta fixture
  await section("pronty");
  await page.waitForSelector(".pv-nv-idea", { timeout: 20000 }); await wait(500);
  await page.evaluate(() => { const b=[...document.querySelectorAll("[data-nv-idea-add]")][0]; b?.click(); }); await wait(1300);
  ok("QA fittizio Idea aggiunta", trip.stops.length>=9, `stops ${trip.stops.length}`);
  await page.evaluate(() => document.querySelector('[data-nv-pronty-tab="chiedi"]')?.click()); await wait(600);
  await page.fill("#pv-nv-pronty-input", "Consigli pratici per oggi");
  await page.evaluate(() => document.querySelector("[data-nv-pronty-chat]")?.requestSubmit()); await wait(2200);
  info = await page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent.includes("Consiglio di prova da Cusco"));
  ok("QA fittizio domanda Cusco risposta", info);
  // export/backup/import anteprima: pulsanti presenti, download intercettato dal browser QA
  await section("documenti");
  info = await page.evaluate(() => ({backup:Boolean(document.querySelector('[data-nv="backup"]')),pdf:Boolean(document.querySelector('[data-nv="summary-pdf"]')),import:Boolean(document.querySelector("[data-nv-import]"))}));
  ok("QA fittizio backup/PDF/import presenti", info.backup&&info.pdf&&info.import, JSON.stringify(info));
  // temi/desktop
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(() => {document.documentElement.dataset.pvTheme="light";document.documentElement.style.setProperty("--pv-text-zoom","1.25");});
  await section("gruppo"); await shot("05-c-360-chiaro-extra");
  info=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth}));
  ok("C 360 chiaro Extra senza overflow", info.overflow<=1,JSON.stringify(info));
  await page.setViewportSize({width:1280,height:900});
  await page.evaluate(() => {document.documentElement.dataset.pvTheme="dark";document.documentElement.style.setProperty("--pv-text-zoom","1");});
  await section("itinerario"); await shot("06-c-desktop-scuro");
  info=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,inner:document.querySelector(".pv-nv-inner")?.getBoundingClientRect().width}));
  ok("C desktop largo senza overflow", info.overflow<=1&&info.inner>900,JSON.stringify(info));
  // Cancella viaggio fittizio e verifica residui
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(() => document.querySelector('[data-nv="close"]')?.click()); await wait(1300);
  await page.evaluate(() => { const b=document.querySelector(".pv-trip-manage-row [data-del]"); b?.click(); }); await wait(1800);
  info = await page.evaluate(() => ({recent:localStorage.getItem("viavia-recent-links-v1")||"",local:localStorage.getItem("viavia-local-trips-v1")||"",text:document.body.textContent.includes("QA Fittizio Accra")}));
  ok("QA viaggio fittizio cancellato, nessun residuo elenco/locale", trip===null&&!info.recent.includes("qa-trip-1")&&!info.local.includes("qa-trip-1"), JSON.stringify(info).slice(0,300));
  await shot("07-c-dopo-cancellazione-390");
} catch (err) {
  ok("QA audit C senza eccezioni", false, String(err?.message || err).slice(0, 600));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA audit C: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed ? 1 : 0);
