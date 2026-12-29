#!/usr/bin/env node
// QA semplice+colori+copia (20261229c): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/home/hatch/workspace/pronti-via-qa-semplice-colori";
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
  start: "2027-07-31", end: "2027-08-13", budget: 120000,
  members: [{ id: "m1", name: "andrea", username: "prova" }, { id: "m2", name: "Prova Due" }],
  stops: [
    { id: "s1", title: "Congresso", day: "2027-08-06", time: "09:10", category: "Altro",
      address: "University of Ghana Sports Stadium", notes: "Porta il badge", lat: 5.65, lng: -0.19 },
    { id: "s2", title: "Mercato Makola", day: "2027-08-07", time: "10:00", category: "Visita",
      address: "Accra", notes: "", lat: 5.54, lng: -0.2 },
  ],
  bookings: [{ id: "b1", title: "Hotel di prova", type: "Alloggio", date: "2027-08-01", time: "15:00", checkOut: "2027-08-03", address: "Accra", reference: "QA1" }],
  expenses: [{ id: "e1", title: "Taxi", amountCents: 1250, amount: 1250, category: "Trasporti",
    date: "2026-12-29", payer: "m1", shares: [{ member: "m1" }, { member: "m2" }] }],
  transfers: [], checklist: [
    { id: "c1", title: "Passaporto", done: false, section: "Da preparare" },
    { id: "c2", title: "Magliette", done: true, section: "Valigia" },
  ],
  notes: "",
  meta: { polls: [{ id: "p1", title: "Dove ceniamo?", status: "open",
      options: [{ id: "o1", label: "Mercato", votes: ["m1"] }, { id: "o2", label: "Hotel", votes: [] }] }],
    preventivo: { params: { travelers: 2, days: 14 }, lines: [
      { id: "pv1", title: "Volo prova", qty: 2, unitCents: 45000, category: "Voli" },
      { id: "pv2", title: "Hotel prova", qty: 12, unitCents: 6000, category: "Alloggio" },
      { id: "pv3", title: "Cibo prova", qty: 14, unitCents: 2500, category: "Cibo" },
      { id: "pv4", title: "Taxi prova", qty: 10, unitCents: 800, category: "Trasporti" }] },
    savings: { savedEur: 207, goalEur: 2250, deadline: "2027-07-31",
      movements: [{ id: "mv1", date: "2026-12-29", amountEur: 207, note: "" }] },
    insurance: { product: "Polizza di prova", provider: "Compagnia Prova" },
    preparation: { docs: [], departureChecklist: [{ id: "dep1", title: "Passaporto valido", done: false }] },
    coverAuto: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/prova.jpg",
      artist: "Autore di Prova", license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Prova.jpg", city: "Accra", country: "Ghana" } },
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
  const section = async (sec) => { await page.evaluate((x)=>{const b=document.querySelector(`[data-nv-section="${x}"]`); if(b) b.click(); else {document.querySelector('[data-nv="nav-more"]')?.click(); setTimeout(()=>document.querySelector(`[data-nv-section="${x}"]`)?.click(),60);} },sec); await wait(1100); };
  const info = async () => page.evaluate(() => {
    const rootEl = document.querySelector("#pv-nuova-schermata");
    const navBtns=[...document.querySelectorAll(".pv-nv-nav-mobile button")];
    return { overflow: document.documentElement.scrollWidth-innerWidth,
      labels: navBtns.map(b=>b.textContent.trim()),
      pressed: navBtns.filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.textContent.trim()),
      index: [...document.querySelectorAll("[data-nv-index]")].map(b=>b.textContent.trim()),
      indexCurrent: [...document.querySelectorAll('[data-nv-index][aria-current="true"]')].map(b=>b.textContent.trim()),
      iconColors: navBtns.map(b=>getComputedStyle(b.querySelector(".pv-nv-icon")||b).color),
      bubbleW: Math.round(document.querySelector(".pv-nv-cusco-bubble")?.getBoundingClientRect().width||0),
      text: rootEl?.textContent.replace(/\s+/g," ").slice(0,6000) || "" };
  });
  const scrollShots=async(prefix)=>{await page.evaluate(()=>{scrollTo(0,0);document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0);});await wait(350);await shot(prefix+"-inizio");await page.evaluate(()=>{const r=document.querySelector("#pv-nuova-schermata");r?.scrollTo(0,r.scrollHeight/2);});await wait(350);await shot(prefix+"-meta");await page.evaluate(()=>{const r=document.querySelector("#pv-nuova-schermata");r?.scrollTo(0,r.scrollHeight);});await wait(350);await shot(prefix+"-fine");await page.evaluate(()=>{document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0);});await wait(300);};
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(1200);

  for (const [w,h,theme,zoom] of [[390,844,"dark","1"],[360,800,"light","1.1875"],[862,825,"dark","1"]]) {
    await page.setViewportSize({width:w,height:h});
    await page.evaluate(([th,z])=>{document.documentElement.dataset.pvTheme=th;document.documentElement.style.setProperty("--pv-text-zoom",z);},[theme,zoom]);
    await section("panoramica"); let i=await info();
    ok(`${w} una sola voce attiva Home`, JSON.stringify(i.pressed)===JSON.stringify(["Home"]), JSON.stringify(i.pressed));
    ok(`${w} indice Home presente`, i.index.length>=3, JSON.stringify(i.index));
    ok(`${w} icone menu colori diversi`, new Set(i.iconColors).size>=3, JSON.stringify(i.iconColors));
    ok(`${w} bubble piccola`, i.bubbleW<=54, String(i.bubbleW));
    await scrollShots(`${w}-panoramica-${theme}`);
    // Altro aperto: Home resta attiva, Altro non pieno
    if (w<760) {
      await page.evaluate(()=>document.querySelector('[data-nv="nav-more"]')?.click()); await wait(600);
      i=await info();
      ok(`${w} Altro aperto non doppia attiva`, JSON.stringify(i.pressed)===JSON.stringify(["Home"]), JSON.stringify(i.pressed));
      await shot(`${w}-altro-aperto-${theme}`);
      await page.evaluate(()=>document.querySelector('[data-nv="nav-more"]')?.click()); await wait(400);
    }
    for (const sec of ["itinerario","lista","spese","gruppo","cibo","soldi","documenti","ricordi","strumenti","pronty"]) {
      await section(sec); i=await info(); await scrollShots(`${w}-${sec}-${theme}`);
      ok(`${w} sezione ${sec} senza overflow`, i.overflow<=1, `overflow=${i.overflow}`);
      if (sec!=="pronty") ok(`${w} sezione ${sec} indice`, i.index.length>=2, JSON.stringify(i.index));
    }
  }

  // 390 scuro: Piano giorni liberi raggruppati + copia evento
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{document.documentElement.dataset.pvTheme="dark";document.documentElement.style.setProperty("--pv-text-zoom","1");});
  await section("itinerario");
  let i=await info();
  ok("Piano giorni liberi raggruppati", /giorni liberi/.test(i.text) && (i.text.match(/Giorno libero/g)||[]).length<=1, i.text.slice(0,400));
  ok("Piano niente ora duplicata ne Altro in card", !i.text.includes("09:10 · Altro") && !i.text.includes("TAPPA"), i.text.slice(0,400));
  const copyBtns = await page.evaluate(()=>document.querySelectorAll("[data-nv-copy]").length);
  ok("Piano pulsanti copia evento", copyBtns>=2, String(copyBtns));
  await shot("390-piano-copia");
  // indice tap -> target in vista + attivo
  await page.evaluate(()=>document.querySelector('[data-nv-index="eventi"]')?.click()); await wait(900);
  i=await info();
  ok("indice tap attivo Eventi", i.indexCurrent.includes("Eventi"), JSON.stringify(i.indexCurrent));
  // torna su
  await page.evaluate(()=>{const r=document.querySelector("#pv-nuova-schermata");r.scrollTo(0,r.scrollHeight);}); await wait(600);
  const topsu = await page.evaluate(()=>{const b=document.querySelector(".pv-nv-topsu");const r=document.querySelector("#pv-nuova-schermata");return {vis:Boolean(b&&!b.hidden),top:r.scrollTop,h:r.scrollHeight,c:r.clientHeight};});
  ok("Torna su visibile in fondo", topsu.vis, JSON.stringify(topsu));
  await page.evaluate(()=>document.querySelector(".pv-nv-topsu")?.click()); await wait(900);
  const topNow = await page.evaluate(()=>document.querySelector("#pv-nuova-schermata")?.scrollTop);
  ok("Torna su riporta in cima", topNow<80, String(topNow));
  // copia Congresso 6 ago -> 7 ago 10:30
  await page.evaluate(()=>document.querySelector('[data-nv-copy="stop:s1"]')?.click()); await wait(800);
  i=await info();
  ok("form copia con giorno/ora e Gruppo", i.text.includes("Copia in un altro giorno") && i.text.includes("Congresso") && i.text.includes("Gruppo"), i.text.slice(0,400));
  await shot("390-copia-form");
  await page.evaluate(()=>{const f=document.querySelector('[data-nv-form]');f.querySelector('[name="day"]').value="2027-08-07";f.querySelector('[name="time"]').value="10:30";f.requestSubmit();});
  await wait(1600);
  const copies = trip.stops.filter(s=>s.title==="Congresso");
  ok("copia salvata nuovo giorno/ora originale intatto",
    copies.length===2 && copies.some(s=>s.day==="2027-08-06"&&s.time==="09:10") &&
    copies.some(s=>s.day==="2027-08-07"&&s.time==="10:30"&&s.id!=="s1"&&/Sports Stadium/.test(s.address||"")),
    JSON.stringify(copies));
  i=await info();
  ok("conferma copia con Annulla", i.text.includes("Copiato") && i.text.includes("Annulla"), i.text.slice(0,400));
  await shot("390-copia-fatta");
  // annulla copia (undo)
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Annulla");b?.click();}); await wait(1600);
  ok("Annulla rimuove solo la copia", trip.stops.filter(s=>s.title==="Congresso").length===1, JSON.stringify(trip.stops.map(s=>s.title)));

  // Budget: barra, anno, movimenti richiudibili
  await section("soldi"); i=await info();
  ok("Budget anno scadenza e movimenti richiudibili",
    /2027/.test(i.text) && await page.evaluate(()=>Boolean(document.querySelector(".pv-nv-savings details.pv-nv-fold:not([open])"))),
    i.text.slice(0,400));
  const barH = await page.evaluate(()=>document.querySelector(".pv-nv-savings .pv-nv-bar")?.getBoundingClientRect().height||0);
  ok("Budget barra grande", barH>=16, String(barH));
  // indice Budget tap Risparmio
  await page.evaluate(()=>document.querySelector('[data-nv-index="risparmio"]')?.click()); await wait(900);
  i=await info();
  ok("indice Budget attivo Risparmio", i.indexCurrent.includes("Risparmio"), JSON.stringify(i.indexCurrent));
  await shot("390-budget-indice");

  // Spesa form: nome capitalizzato, data dentro, tastiera nasconde menu, Salva una volta
  await section("spese");
  await page.evaluate(()=>document.querySelector('[data-nv="add-expense"]')?.click()); await wait(800);
  const formInfo = await page.evaluate(()=>{
    const f=document.querySelector('[data-nv-form]');
    const date=f?.querySelector('input[type="date"]');
    const fr=f?.getBoundingClientRect(), dr=date?.getBoundingClientRect();
    return { payer:[...f.querySelector('[name="payer"]').options].map(o=>o.textContent),
      dateInside: Boolean(fr&&dr&&dr.left>=fr.left-1&&dr.right<=fr.right+1),
      salvaCount:[...f.querySelectorAll('button[type="submit"]')].length,
      salvaPos:getComputedStyle(f.querySelector('button[type="submit"]').closest(".pv-nv-row")).position };
  });
  ok("form spesa nome capitalizzato", formInfo.payer.includes("Andrea"), JSON.stringify(formInfo.payer));
  ok("form spesa data dentro card, Salva una volta non sticky",
    formInfo.dateInside && formInfo.salvaCount===1 && formInfo.salvaPos!=="sticky", JSON.stringify(formInfo));
  await page.evaluate(()=>{document.body.classList.add("pv-keyboard-open");}); await wait(300);
  const kb = await page.evaluate(()=>getComputedStyle(document.querySelector(".pv-nv-bottomnav")).display);
  ok("tastiera aperta menu nascosto", kb==="none", kb);
  await shot("390-spesa-tastiera");
  await page.evaluate(()=>{document.body.classList.remove("pv-keyboard-open");
    const f=document.querySelector('[data-nv-form]');f.querySelector('[name="title"]').value="QA spesa";f.querySelector('[name="amount"]').value="12,50";f.requestSubmit();});
  await wait(1600);
  ok("fittizio spesa salvata", trip.expenses.some(e=>e.title==="QA spesa"));
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Cancella");b?.click();}); await wait(1600);
  ok("fittizio spesa cancellata", !trip.expenses.some(e=>e.title==="QA spesa"));

  // hero menu chiudi
  await section("panoramica");
  await page.evaluate(()=>{document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0);}); await wait(500);
  await page.evaluate(()=>document.querySelector('[data-nv="hero-menu"]')?.click()); await wait(600);
  const heroMenu = await page.evaluate(()=>[...document.querySelectorAll(".pv-nv-hero-menu button")].map(b=>b.textContent.trim()));
  ok("hero menu con Chiudi", heroMenu.some(x=>x.includes("Chiudi")), JSON.stringify(heroMenu));
  await shot("390-hero-menu-chiudi");
  await page.evaluate(()=>document.querySelector('[data-nv="hero-menu-close"]')?.click()); await wait(500);
  ok("hero menu chiuso", await page.evaluate(()=>!document.querySelector(".pv-nv-hero-menu")));

  // viaggio fittizio cancellato, nessun residuo
  await page.evaluate(()=>document.querySelector("#pv-nav-home")?.click()); await wait(1400);
  await page.evaluate(()=>document.querySelector("#pv-nav-trips")?.click()); await wait(1200);
  await page.evaluate(()=>{const b=document.querySelector(".pv-trip-manage-row [data-del],.pv-trip-card [data-del],[data-del]");b?.click();}); await wait(1000);
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/^(Elimina|Cancella|Conferma)/.test(x.textContent.trim()));b?.click();}); await wait(1800);
  i=await page.evaluate(()=>({recent:localStorage.getItem("viavia-recent-links-v1")||"",local:localStorage.getItem("viavia-local-trips-v1")||""}));
  ok("viaggio fittizio cancellato nessun residuo", trip===null&&!i.recent.includes("qa-trip-1")&&!i.local.includes("qa-trip-1"), JSON.stringify(i).slice(0,250));
} catch (err) {
  ok("QA semplice+colori senza eccezioni", false, String(err?.message || err).slice(0, 600));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA semplice+colori+copia: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk} in ${SHOTS}`);
await browser.close();
process.exit(failed ? 1 : 0);
