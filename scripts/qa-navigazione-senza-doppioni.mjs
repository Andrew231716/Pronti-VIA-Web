#!/usr/bin/env node
// QA navigazione senza doppioni + sticker Cusco (20261228l): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-navigazione-senza-doppioni";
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
  members: [{ id: "m1", name: "Prova Uno", username: "prova" }, { id: "m2", name: "Prova Due" }, { id: "m3", name: "Prova Tre" }, { id: "m4", name: "Prova Quattro" }],
  stops: Array.from({ length: 8 }, (_, i) => ({
    id: `s${i + 1}`, title: ["Colosseo", "Foro Romano", "Pantheon", "Trastevere", "Vaticano", "Piazza Navona", "Aventino", "Testaccio"][i],
    day: `2027-08-0${1 + Math.floor(i / 3)}`, time: "09:00", category: "Visita",
    address: `Via di prova ${i + 1}, Roma`, notes: "", ...(i === 0 ? { lat: null, lng: null } : { lat: 41.89 + i * 0.004, lng: 12.49 + i * 0.004 }),
  })),
  bookings: [{ id: "b1", title: "Hotel di prova", type: "Hotel", date: "2027-06-01", time: "14:00" }],
  expenses: [],
  transfers: [], checklist: [
    { id: "c1", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c2", title: "Passaporto", done: false, section: "Documenti" },
  ],
  notes: "",
  meta: { polls: [], preventivo: { params: { travelers: 1, days: 5 }, lines: [{ id: "pv1", title: "Volo prova", qty: 4, unitCents: 10000, category: "Trasporti" }] },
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
      body: JSON.stringify({ query: { pages: {
        1:{index:1,title:"Banca Centrale del Ghana",coordinates:[{lat:5.6,lon:-0.18}],extract:"Banca",thumbnail:{source:"https://upload.wikimedia.org/prova.jpg"}},
        2:{index:2,title:"Ministero del Turismo",coordinates:[{lat:5.6,lon:-0.18}],extract:"Ministero"},
        3:{index:3,title:"Mercato Makola",coordinates:[{lat:5.54,lon:-0.2}],extract:"Grande mercato di Accra da visitare la mattina.",thumbnail:{source:"https://upload.wikimedia.org/prova.jpg"}},
        4:{index:4,title:"Spiaggia Labadi",coordinates:[{lat:5.56,lon:-0.13}],extract:"Spiaggia di Accra.",thumbnail:{source:"https://upload.wikimedia.org/prova.jpg"}}
      } } }) });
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
  const section = async (sec) => { await page.evaluate((x)=>document.querySelector(`[data-nv-section="${x}"]`)?.click(),sec); await wait(900); };
  const overlap = async () => page.evaluate(() => {
    const r=(e)=>e?e.getBoundingClientRect():null; const nav=r(document.querySelector(".pv-nv-bottomnav")); const bub=r(document.querySelector(".pv-nv-cusco-bubble"));
    const inter=(a,b)=>a&&b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    return {overflow:document.documentElement.scrollWidth-innerWidth, navBubbleOverlap:inter(nav,bub),
      oldRootVisible:document.body.textContent.includes("Invalid Date")||Boolean(document.querySelector("#root .topbar,#root .main-tabs")),
      topbarVisible:Boolean(document.querySelector("#root .topbar")),
      stickers:[...document.querySelectorAll(".pv-cusco-sticker")].map(e=>({action:e.dataset.action,bg:getComputedStyle(e).backgroundColor,pe:getComputedStyle(e).pointerEvents,aria:e.getAttribute("aria-hidden"),w:e.getBoundingClientRect().width})),
      bubble:Boolean(document.querySelector(".pv-nv-cusco-bubble")), text:document.querySelector("#pv-nuova-schermata")?.textContent.replace(/\s+/g," ").slice(0,4000)};
  });
  await page.setViewportSize({width:862,height:825});
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(900);
  let info=await overlap();
  ok("862 Panoramica una interfaccia, vecchia assente DOM", !info.oldRootVisible && !info.topbarVisible && info.overflow<=1, JSON.stringify(info).slice(0,400));
  ok("862 sticker saluta senza sfondo non toccabile", info.stickers.some(x=>x.action==="wave"&&x.pe==="none"&&x.aria==="true"), JSON.stringify(info.stickers));
  await shot("01-862-panoramica-scuro");
  await section("itinerario"); info=await overlap();
  ok("Itinerario subito senza preparazione", !info.text.includes("Preparazione prima della partenza") && info.text.includes("Elenco"), info.text.slice(0,250));
  await shot("02-862-itinerario-scuro");
  for (const sec of ["lista","cibo","spese","gruppo","soldi","documenti","ricordi","strumenti"]) {
    await section(sec); info=await overlap(); await shot(`03-862-${sec}-scuro`);
    ok(`862 sezione ${sec} senza overflow/vecchia interfaccia`, info.overflow<=1&&!info.oldRootVisible, JSON.stringify({overflow:info.overflow,stickers:info.stickers.map(x=>x.action)}));
  }
  await section("soldi"); info=await overlap();
  ok("Soldi preventivo 4 persone coerente", /4 persone|4 viaggiatori|per 4/.test(info.text)||info.text.includes("100"), info.text.slice(0,400));
  await section("pronty"); await page.waitForSelector(".pv-nv-idea",{timeout:20000}); await wait(600); info=await overlap();
  ok("Cusco Idee filtrate una azione, pallino non duplicato", !info.bubble && !info.text.includes("Aeroporto internazionale") && info.text.includes("Mercato Makola"), info.text.slice(0,400));
  await shot("04-862-cusco-idee-scuro");
  // 390 chiaro + sticker vuoti
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{document.documentElement.dataset.pvTheme="light";});
  for (const sec of ["panoramica","lista","spese","gruppo","documenti","ricordi"]) { await section(sec); await shot(`05-390-${sec}-chiaro`); }
  info=await overlap(); ok("390 chiaro sticker Ricordi camera senza sfondo", info.stickers.some(x=>x.action==="camera"&&x.pe==="none"), JSON.stringify(info.stickers));
  // 360 scuro Extra
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(()=>{document.documentElement.dataset.pvTheme="dark";document.documentElement.style.setProperty("--pv-text-zoom","1.25");});
  await section("lista"); info=await overlap(); await shot("06-360-lista-scuro-extra");
  ok("360 scuro Extra senza overflow, sticker check/valigia", info.overflow<=1&&info.stickers.length>=1, JSON.stringify(info.stickers));
  // CRUD viaggio fittizio: spesa e voce lista salvate poi cancellate
  await section("spese"); await page.evaluate(()=>document.querySelector('[data-nv="add-expense"]')?.click()); await wait(700);
  await page.evaluate(()=>{const f=document.querySelector('[data-nv-form]'); if(f){f.querySelector('[name="title"]').value="QA spesa"; f.querySelector('[name="amount"]').value="12,50"; f.requestSubmit();}}); await wait(1400);
  ok("fittizio spesa salvata", trip.expenses.some(e=>e.title==="QA spesa"), JSON.stringify(trip.expenses).slice(0,200));
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Cancella"); b?.click();}); await wait(1400);
  ok("fittizio spesa cancellata", !trip.expenses.some(e=>e.title==="QA spesa"));
  await section("lista"); await page.evaluate(()=>document.querySelector('[data-nv="add-checklist"]')?.click()); await wait(700);
  await page.evaluate(()=>{const f=document.querySelector('[data-nv-form]'); if(f){const i=f.querySelector('[name="title"],input'); i.value="QA voce"; f.requestSubmit();}}); await wait(1400);
  info=await page.evaluate(()=>({priv:localStorage.getItem("viavia-private-packing-v1")||"",text:document.body.textContent.includes("QA voce")})); ok("fittizio voce lista salvata", info.text||info.priv.includes("QA voce"), JSON.stringify(info).slice(0,200));
  // Lingua locale immediata
  await section("pronty"); await page.evaluate(()=>document.querySelector('[data-nv-pronty-tab="lingua"]')?.click()); await wait(1000); info=await overlap();
  ok("Cusco Lingua frasario caricato", /Hello|Thank you|Ciao/.test(info.text)&&!info.text.includes("Frasario non disponibile"), info.text.slice(0,300));
  await shot("06b-360-cusco-lingua");
  // Inizio esce davvero
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{document.documentElement.dataset.pvTheme="light";document.documentElement.style.setProperty("--pv-text-zoom","1");});
  await page.evaluate(()=>document.querySelector("#pv-nav-home")?.click()); await wait(1600);
  info=await page.evaluate(()=>({hash:location.hash,nvHidden:document.querySelector("#pv-nuova-schermata")?.hidden,body:document.body.textContent.replace(/\s+/g," ").slice(0,600),chip:document.querySelector("#pv-account-chip")?.getBoundingClientRect().toJSON(),theme:document.querySelector("#pv-theme-toggle")?.getBoundingClientRect().toJSON(),topbar:(()=>{const e=document.querySelector("#root .topbar");return e?getComputedStyle(e).display:"assente"})()}));
  ok("Inizio esce davvero dal viaggio", !info.hash.includes("trip=")&&info.nvHidden!==false, JSON.stringify(info).slice(0,4000));
  ok("Home una intestazione tema dentro chip", info.theme&&info.chip&&info.theme.top>=info.chip.top-2&&info.theme.bottom<=info.chip.bottom+2&&info.topbar==="assente", JSON.stringify(info).slice(0,400));
  await shot("07-390-home-chiaro");
  // Viaggi sheet
  await page.evaluate(()=>document.querySelector("#pv-nav-trips")?.click()); await wait(1400); await shot("08-390-viaggi-chiaro");
  info=await page.evaluate(()=>({text:document.body.textContent.replace(/\s+/g," ").slice(0,700),overflow:document.documentElement.scrollWidth-innerWidth}));
  ok("Viaggi foglio leggibile senza overflow", info.overflow<=1&&info.text.includes("QA Fittizio Accra"), info.text.slice(0,300));
  info=await page.evaluate(()=>({labels:[...document.querySelectorAll("#pv-primary-nav .pv-nav-label")].map(e=>e.textContent.trim()),old:Boolean(document.querySelector("#root .topbar,#root .main-tabs")),invalid:document.body.textContent.includes("Invalid Date")}));
  ok("nav principale solo Inizio Viaggi Altro, vecchia assente", JSON.stringify(info.labels)===JSON.stringify(["Inizio","Viaggi","Altro"])&&!info.old&&!info.invalid, JSON.stringify(info));
  await page.evaluate(()=>localStorage.removeItem("viavia-onboard-v1")); await page.reload({waitUntil:"domcontentloaded"}); await wait(3500);
  await page.evaluate(()=>document.querySelector("#pv-ux-onboard-done")?.click()); await wait(600);
  await page.reload({waitUntil:"domcontentloaded"}); await wait(1800);
  info=await page.evaluate(()=>({welcome:document.body.textContent.includes("Come muoverti in Pronti"),done:localStorage.getItem("viavia-onboard-v1")}));
  ok("benvenuto chiuso non ricompare", !info.welcome&&String(info.done).includes("done"), JSON.stringify(info));
  // Cancella viaggio fittizio da Viaggi/Home e verifica residui
  await page.evaluate(()=>document.querySelector("#pv-nav-trips")?.click()); await wait(1200);
  await page.evaluate(()=>{const b=document.querySelector(".pv-trip-manage-row [data-del],.pv-trip-card [data-del],[data-del]");b?.click();}); await wait(1200);
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/^(Elimina|Cancella|Conferma)/.test(x.textContent.trim()));b?.click();}); await wait(2000);
  info=await page.evaluate(()=>({recent:localStorage.getItem("viavia-recent-links-v1")||"",local:localStorage.getItem("viavia-local-trips-v1")||"",text:document.body.textContent.includes("QA Fittizio Accra")}));
  ok("viaggio fittizio cancellato nessun residuo", trip===null&&!info.recent.includes("qa-trip-1")&&!info.local.includes("qa-trip-1"), JSON.stringify(info).slice(0,300));
  await shot("09-390-dopo-cancellazione");
} catch (err) {
  ok("QA navigazione senza doppioni senza eccezioni", false, String(err?.message || err).slice(0, 600));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA navigazione senza doppioni: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk} in ${SHOTS}`);
await browser.close();
process.exit(failed ? 1 : 0);
