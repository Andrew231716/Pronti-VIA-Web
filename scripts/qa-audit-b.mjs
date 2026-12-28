#!/usr/bin/env node
// QA audit B toccate (20261228k): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-audit-b";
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
  start: "2027-08-01", end: "2027-08-03", budget: 120000,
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
  const section = async (sec) => { await page.evaluate((x)=>document.querySelector(`[data-nv-section="${x}"]`)?.click(),sec); await wait(700); };
  // Scheda tappa visibile + ritorno scroll
  await page.evaluate(() => { const el=document.querySelector('[data-nv-stop="s8"]'); el?.scrollIntoView({block:"center"}); });
  await wait(500);
  const before = await page.evaluate(() => document.getElementById("pv-nuova-schermata").scrollTop);
  await page.evaluate(() => document.querySelector('[data-nv-stop="s8"]')?.click());
  await wait(900);
  let info = await page.evaluate(() => { const s=document.querySelector("[data-nv-detail]")?.getBoundingClientRect(); return {top:s?.top,bottom:s?.bottom,h:innerHeight,title:document.querySelector("[data-nv-detail] h3")?.textContent}; });
  ok("B scheda tappa visibile dopo tocco", info.title==="Testaccio"&&info.top>=0&&info.top<info.h&&info.bottom>80, JSON.stringify(info));
  await shot("01-b-scheda-tappa-390");
  await page.evaluate(() => document.querySelector('[data-nv="close-sheet"]')?.click()); await wait(600);
  const after = await page.evaluate(() => document.getElementById("pv-nuova-schermata").scrollTop);
  ok("B chiudi scheda torna alla posizione", Math.abs(after-before)<180, `${before} -> ${after}`);
  // Lista annulla posizione
  await section("lista");
  await page.evaluate(() => { const r=document.getElementById("pv-nuova-schermata"); r.scrollTop=Math.min(500,r.scrollHeight); });
  await wait(400);
  const listaBefore = await page.evaluate(() => document.getElementById("pv-nuova-schermata").scrollTop);
  await page.evaluate(() => document.querySelector('[data-nv="add-checklist"]')?.click()); await wait(700);
  await page.evaluate(() => document.querySelector('[data-nv="cancel-form"]')?.click()); await wait(700);
  const listaAfter = await page.evaluate(() => document.getElementById("pv-nuova-schermata").scrollTop);
  ok("B Lista Annulla conserva posizione", Math.abs(listaAfter-listaBefore)<180, `${listaBefore} -> ${listaAfter}`);
  await shot("02-b-lista-390");
  // Ricerca passaporto checklist/documenti
  await section("strumenti");
  await page.fill("#pv-nv-search-input", "passaporto"); await wait(800);
  info = await page.evaluate(() => ({text:document.querySelector(".pv-nv-search")?.textContent.replace(/\s+/g," "),results:document.querySelectorAll("[data-nv-result]").length}));
  ok("B ricerca passaporto trova lista/documenti", info.results>=1&&/Passaporto/i.test(info.text), JSON.stringify(info));
  await shot("03-b-ricerca-passaporto-390");
  // Cusco Idee non preselezionate
  await section("pronty");
  await page.waitForSelector(".pv-nv-idea", { timeout: 20000 }); await wait(500);
  info = await page.evaluate(() => ({checked:document.querySelectorAll("[data-nv-idea]:checked").length,ideas:document.querySelectorAll(".pv-nv-idea").length,addDisabled:document.querySelector('[data-nv="pronty-add"]')?.disabled}));
  ok("B Idee nessuna preselezionata, aggiungi disabilitato", info.checked===0&&info.ideas>0&&info.addDisabled, JSON.stringify(info));
  await shot("04-b-idee-390");
  await page.evaluate(() => { const b=[...document.querySelectorAll("[data-nv-idea]")].find(x=>!x.disabled); b?.click(); }); await wait(600);
  info = await page.evaluate(() => ({checked:document.querySelectorAll("[data-nv-idea]:checked").length,addDisabled:document.querySelector('[data-nv="pronty-add"]')?.disabled}));
  ok("B spunta idea abilita aggiungi", info.checked===1&&!info.addDisabled, JSON.stringify(info));
  // Chiedi chip
  await page.evaluate(() => document.querySelector('[data-nv-pronty-tab="chiedi"]')?.click()); await wait(600);
  info = await page.evaluate(() => { const c=document.querySelector(".pv-nv-chip-btn")?.getBoundingClientRect(); return {h:c?.height,w:c?.width}; });
  ok("B Chiedi suggerimenti chip 44px", info.h>=44&&info.w>=44, JSON.stringify(info));
  await shot("05-b-chiedi-390");
  // Lingua automatica
  await page.evaluate(() => document.querySelector('[data-nv-pronty-tab="lingua"]')?.click()); await wait(1000);
  info = await page.evaluate(() => ({text:document.querySelector("#pv-nuova-schermata").textContent.replace(/\s+/g," ")}));
  ok("B Lingua frasario senza Riprova manuale", /Thank you/.test(info.text)&&/Grazie/.test(info.text), info.text.slice(0,180));
  await shot("06-b-lingua-390");
  // Pulsanti 44 campione sezioni
  for (const sec of ["itinerario","spese","gruppo","soldi","documenti","ricordi","cibo"]) {
    await section(sec);
    info = await page.evaluate(() => { const bs=[...document.querySelectorAll("#pv-nuova-schermata button")].filter(b=>b.offsetParent&&!b.classList.contains("pv-nv-cusco-bubble")); const small=bs.map(b=>({t:b.textContent.trim().slice(0,30),h:b.getBoundingClientRect().height})).filter(x=>x.h>0&&x.h<43); return {n:bs.length,small:small.slice(0,5)}; });
    ok(`B pulsanti 44 in ${sec}`, info.small.length===0, JSON.stringify(info));
    await shot(`07-b-${sec}-390`);
  }
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(() => {document.documentElement.dataset.pvTheme="light";document.documentElement.style.setProperty("--pv-text-zoom","1.25");});
  await section("itinerario"); await shot("08-b-360-chiaro-extra");
  info=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth}));
  ok("B 360 chiaro Extra senza overflow", info.overflow<=1,JSON.stringify(info));
  await page.setViewportSize({width:1280,height:900});
  await page.evaluate(() => {document.documentElement.dataset.pvTheme="dark";document.documentElement.style.setProperty("--pv-text-zoom","1");});
  await wait(600); await shot("09-b-desktop-scuro");
  ok("B dati fixture intatti", trip.stops.length===8&&trip.title==="QA Fittizio Accra");
} catch (err) {
  ok("QA audit B senza eccezioni", false, String(err?.message || err).slice(0, 500));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA audit B: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed ? 1 : 0);
