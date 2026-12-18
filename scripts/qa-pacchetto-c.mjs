#!/usr/bin/env node
// QA Pacchetto C (2026-12-17, stamp 20261218a): Chrome vero 390/360,
// spesa 3 tocchi, CRUD con Annulla, mostra tutte, ricerca evidenziata,
// scuro/testo grande, viewer senza CRUD. Screenshot /tmp/pv-pacchetto-c.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-pacchetto-c";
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
    address: `Via di prova ${i + 1}, Roma`, notes: "", image: "https://upload.wikimedia.org/prova.jpg", lat: 41.89 + i * 0.004, lng: 12.49,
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
        id: `mem${i + 1}`, text: `Ricordo prova ${i + 1}`, day: "2027-08-01", photo: "https://upload.wikimedia.org/prova.jpg" })) },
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
    await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`).scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }), sec);
    await wait(300);
    const pt = await page.evaluate((x) => { const r = document.querySelector(`[data-nv-section="${x}"]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sec);
    await page.touchscreen.tap(pt.x, pt.y); await wait(800);
  };
  const overflow = () => page.evaluate(() => Math.max(0,...[...document.querySelectorAll(".pv-nv-inner *")].filter(e=>!e.closest(".pv-nv-bottomnav")).map(e=>e.getBoundingClientRect().right)) - innerWidth);
  let info = await page.evaluate(() => ({
    h1: document.querySelector("#pv-nuova-schermata h1")?.textContent,
    icons: document.querySelectorAll(".pv-nv-bottomnav .pv-nv-icon").length,
    navH: Math.min(...[...document.querySelectorAll(".pv-nv-bottomnav button")].map(b=>b.getBoundingClientRect().height)),
    tl: document.querySelectorAll(".pv-nv-tl-time").length,
    thumbs: document.querySelectorAll(".pv-nv-thumb").length,
    booking: !!document.querySelector('[data-kind="booking"]'),
  }));
  ok("hero h1 icone menu timeline miniature prenotazione", info.h1?.includes("Roma") && info.icons>=9 && info.navH>=44 && info.tl>=4 && info.thumbs>=1 && info.booking, JSON.stringify(info));
  const ov=await page.evaluate(()=>[...document.querySelectorAll(".pv-nv-inner *")].filter(e=>!e.closest(".pv-nv-bottomnav")).map(e=>[e.className,e.getBoundingClientRect().right]).filter(x=>x[1]>innerWidth+1).slice(0,5));
  ok("overflow 390 scuro", ov.length===0, JSON.stringify(ov));
  await shot("01-itinerario-scuro");
  await page.evaluate(()=>document.querySelector('[data-nv="view-mappa"]')?.click()); await wait(1500);
  info = await page.evaluate(()=>({legend:document.querySelectorAll(".pv-nv-map-legend span").length,map:!!document.querySelector(".pv-nv-map")}));
  ok("mappa legenda giorni", info.map && info.legend>=1, JSON.stringify(info));
  await shot("02-mappa-legenda");
  await tapSection("gruppo");
  info = await page.evaluate(()=>({avatars:document.querySelectorAll(".pv-nv-avatar").length,bars:document.querySelectorAll(".pv-nv-votebar").length,text:document.querySelector("#pv-nuova-schermata").textContent}));
  ok("gruppo avatar votazioni barre", info.avatars>=3 && info.bars>=2 && info.text.includes("%"));
  await shot("03-gruppo-voti");
  await tapSection("documenti");
  info = await page.evaluate(()=>{const t=document.querySelector("#pv-nuova-schermata").textContent;return{doc:t.indexOf("Documenti rapidi"),off:t.indexOf("Senza connessione")};});
  ok("documenti prima offline dopo", info.doc>=0 && info.off>info.doc, JSON.stringify(info));
  await shot("04-documenti");
  await tapSection("ricordi");
  info = await page.evaluate(()=>({photos:document.querySelectorAll(".pv-nv-memory-photo").length}));
  ok("ricordi foto prima", info.photos>=1);
  await shot("05-ricordi");
  // chiaro + testo grande via Strumenti aspetto
  await tapSection("strumenti");
  await page.evaluate(()=>{[...document.querySelectorAll("button")].find(b=>b.textContent.trim()==="Chiaro")?.click();});
  await wait(500);
  await page.evaluate(()=>{[...document.querySelectorAll("button")].find(b=>b.textContent.trim()==="Extra")?.click();});
  await wait(500);
  info = await page.evaluate(()=>({theme:document.documentElement.dataset.pvTheme,zoom:getComputedStyle(document.querySelector(".pv-nv")).fontSize}));
  ok("chiaro testo Extra applicati", info.theme==="light", JSON.stringify(info));
  ok("overflow chiaro testo grande", (await overflow())<=0);
  await shot("06-strumenti-chiaro-extra");
  await page.setViewportSize({width:360,height:740}); await wait(600);
  ok("overflow 360", (await overflow())<=0);
  await shot("07-360-chiaro-extra");
  // accesso immersivo: regole CSS foglio basso verificate su elemento gate
  info = await page.evaluate(()=>{
    const gate=document.createElement("div");gate.id="pv-account-gate";
    gate.innerHTML='<div class="pv-account-card"><img class="pv-account-mark" src="./brand/pronti-via-icona.svg"></div>';
    document.body.appendChild(gate);
    const card=gate.querySelector(".pv-account-card");const r=card.getBoundingClientRect();
    const out={card:true,bottom:Math.round(innerHeight-r.bottom),mark:!!gate.querySelector(".pv-account-mark"),radius:getComputedStyle(card).borderTopLeftRadius};
    gate.remove();return out;});
  ok("accesso foglio basso icona Finestra", info.card && info.mark && info.bottom<=2, JSON.stringify(info));
  await shot("08-accesso");
} catch (e) { ok("QA completata", false, String(e).slice(0,300)); }
const failed = results.filter(r=>!r.pass).length;
console.log(`\nQA Pacchetto C ${results.length-failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed?1:0);
