#!/usr/bin/env node
// QA layout iPhone (20261229b): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/home/hatch/workspace/pronti-via-qa-layout-iphone";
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
  const section = async (sec) => { await page.evaluate((x)=>{const b=document.querySelector(`[data-nv-section="${x}"]`); if(b) b.click(); else {document.querySelector('[data-nv="nav-more"]')?.click(); setTimeout(()=>document.querySelector(`[data-nv-section="${x}"]`)?.click(),50);} },sec); await wait(1000); };
  const measure = async () => page.evaluate(() => {
    const r=(e)=>e?e.getBoundingClientRect():null;
    const navBtns=[...document.querySelectorAll(".pv-nv-nav-mobile button")];
    const hero=r(document.querySelector(".pv-nv-hero"));
    const bub=r(document.querySelector(".pv-nv-cusco-bubble"));
    const nav=r(document.querySelector(".pv-nv-bottomnav"));
    const sticky=document.querySelector(".pv-nv-sticky");
    return {overflow:document.documentElement.scrollWidth-innerWidth,
      labels:navBtns.map(b=>b.textContent.trim()),
      btnW:navBtns.map(b=>Math.round(b.getBoundingClientRect().width)),
      btnH:navBtns.map(b=>Math.round(b.getBoundingClientRect().height)),
      labelH:navBtns.map(b=>Math.round(b.querySelector("span")?.getBoundingClientRect().height||0)),
      heroH:hero?Math.round(hero.height):0, bubbleW:bub?Math.round(bub.width):0, bubbleH:bub?Math.round(bub.height):0,
      bubbleName:Boolean(document.querySelector(".pv-nv-cusco-name")),
      stickyBg:sticky?getComputedStyle(sticky).backgroundColor:"",
      text:document.querySelector("#pv-nuova-schermata")?.textContent.replace(/\s+/g," ").slice(0,5000)};
  });
  const scrollShots=async(prefix)=>{await page.evaluate(()=>{scrollTo(0,0);document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0);});await wait(350);await shot(prefix+"-inizio");await page.evaluate(()=>{const r=document.querySelector("#pv-nuova-schermata");scrollTo(0,document.body.scrollHeight/2);r?.scrollTo(0,r.scrollHeight/2);});await wait(350);await shot(prefix+"-meta");await page.evaluate(()=>{const r=document.querySelector("#pv-nuova-schermata");scrollTo(0,document.body.scrollHeight);r?.scrollTo(0,r.scrollHeight);});await wait(350);await shot(prefix+"-fine");await page.evaluate(()=>{scrollTo(0,0);document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0);});await wait(300);};
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(1000);
  for (const [w,h,theme,zoom] of [[390,844,"dark","1"],[360,800,"light","1.1875"],[862,825,"dark","1"]]) {
    await page.setViewportSize({width:w,height:h});
    await page.evaluate(([th,z])=>{document.documentElement.dataset.pvTheme=th;document.documentElement.style.setProperty("--pv-text-zoom",z);},[theme,zoom]);
    await section("panoramica"); let info=await measure();
    ok(`${w} menu 5 voci Home Piano Lista Spese Altro`, JSON.stringify(info.labels)===JSON.stringify(["Home","Piano","Lista","Spese","Altro"]), JSON.stringify(info.labels));
    ok(`${w} menu pulsanti larghi parole intere`, w>=760 || (info.btnW.every(x=>x>=58)&&info.labelH.every(x=>x<=22)), JSON.stringify({w:info.btnW,h:info.labelH}));
    ok(`${w} hero 300-340 bubble piccola senza nome`, info.heroH>=295&&info.heroH<=345&&info.bubbleW<=60&&!info.bubbleName, JSON.stringify({hero:info.heroH,bubble:info.bubbleW}));
    ok(`${w} fasi brevi Prima Durante Ricordi`, info.text.includes("Prima")&&info.text.includes("Durante")&&info.text.includes("Ricordi")&&!info.text.includes("Prima di partire"), info.text.slice(0,250));
    ok(`${w} barra superiore opaca`, !/rgba\(0, 0, 0, 0\)|transparent/.test(info.stickyBg), info.stickyBg);
    await scrollShots(`${w}-panoramica-${theme}`);
    for (const sec of ["itinerario","lista","spese","gruppo","cibo","soldi","documenti","ricordi","strumenti","pronty"]) {
      await section(sec); info=await measure(); await scrollShots(`${w}-${sec}-${theme}`);
      ok(`${w} sezione ${sec} senza overflow`, info.overflow<=1, `overflow=${info.overflow}`);
    }
  }
  // hero menu azioni
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{document.documentElement.dataset.pvTheme="dark";document.documentElement.style.setProperty("--pv-text-zoom","1");});
  await section("panoramica"); await page.evaluate(()=>{scrollTo(0,0);document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0);}); await wait(500);
  await page.evaluate(()=>document.querySelector('[data-nv="hero-menu"]')?.click()); await wait(600);
  let info=await page.evaluate(()=>({menu:[...document.querySelectorAll(".pv-nv-hero-menu button")].map(b=>b.textContent.trim()),expanded:document.querySelector('[data-nv="hero-menu"]')?.getAttribute("aria-expanded")}));
  ok("hero menu ⋯ azioni complete", info.expanded==="true"&&info.menu.join("|").includes("Modifica")&&info.menu.join("|").includes("Condividi")&&info.menu.join("|").includes("Archivia")&&info.menu.join("|").includes("Foto copertina"), JSON.stringify(info));
  await shot("390-hero-menu-azioni");
  await page.evaluate(()=>document.querySelector('[data-nv="hero-menu"]')?.click()); await wait(400);
  // bubble ritraibile allo scroll
  await page.evaluate(()=>{scrollTo(0,700);document.querySelector("#pv-nuova-schermata")?.scrollTo(0,700);}); await wait(250);
  info=await page.evaluate(()=>({retracted:document.querySelector(".pv-nv-cusco-bubble")?.classList.contains("pv-retracted")}));
  ok("bubble si ritrae allo scroll", info.retracted, JSON.stringify(info));
  await shot("390-bubble-ritratta");
  await wait(1100);
  // Altro contiene Gruppo
  await page.evaluate(()=>scrollTo(0,0)); await wait(300);
  await page.evaluate(()=>document.querySelector('[data-nv="nav-more"]')?.click()); await wait(600);
  info=await page.evaluate(()=>({altro:[...document.querySelectorAll(".pv-nv-altro-panel button")].map(b=>b.textContent.trim())}));
  ok("Gruppo dentro Altro", info.altro.includes("Gruppo"), JSON.stringify(info));
  await shot("390-altro-gruppo");
  await section("gruppo"); info=await measure();
  ok("Gruppo apribile da Altro", info.text.includes("Compagni"), info.text.slice(0,200));
  // fittizio: spesa salvata/cancellata, poi viaggio cancellato
  await section("spese"); await page.evaluate(()=>document.querySelector('[data-nv="add-expense"]')?.click()); await wait(700);
  await page.evaluate(()=>{const f=document.querySelector('[data-nv-form]'); if(f){f.querySelector('[name="title"]').value="QA spesa"; f.querySelector('[name="amount"]').value="12,50"; f.requestSubmit();}}); await wait(1400);
  ok("fittizio spesa salvata", trip.expenses.some(e=>e.title==="QA spesa"));
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Cancella"); b?.click();}); await wait(1400);
  ok("fittizio spesa cancellata", !trip.expenses.some(e=>e.title==="QA spesa"));
  await page.evaluate(()=>document.querySelector("#pv-nav-home")?.click()); await wait(1400);
  await page.evaluate(()=>document.querySelector("#pv-nav-trips")?.click()); await wait(1200);
  await page.evaluate(()=>{const b=document.querySelector(".pv-trip-manage-row [data-del],.pv-trip-card [data-del],[data-del]");b?.click();}); await wait(1000);
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/^(Elimina|Cancella|Conferma)/.test(x.textContent.trim()));b?.click();}); await wait(1800);
  info=await page.evaluate(()=>({recent:localStorage.getItem("viavia-recent-links-v1")||"",local:localStorage.getItem("viavia-local-trips-v1")||""}));
  ok("viaggio fittizio cancellato nessun residuo", trip===null&&!info.recent.includes("qa-trip-1")&&!info.local.includes("qa-trip-1"), JSON.stringify(info).slice(0,250));
} catch (err) {
  ok("QA layout iPhone senza eccezioni", false, String(err?.message || err).slice(0, 600));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA layout iPhone: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk} in ${SHOTS}`);
await browser.close();
process.exit(failed ? 1 : 0);
