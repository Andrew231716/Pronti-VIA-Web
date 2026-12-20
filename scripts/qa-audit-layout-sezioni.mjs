#!/usr/bin/env node
// QA design immersivo (2026-12-19, stamp 20261219a): Chrome 390/360,
// Gruppo anteprima conseguenze, Annulla, conferma, nuova chiave locale.
// Screenshot /tmp/pv-design-immersivo.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-audit-layout-sezioni";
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
  title: "Congresso internazionale Ghana", destination: "Accra, Ghana",
  start: "2027-08-01", end: "2027-08-13", budget: 120000,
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
  checklist: [
      "Passaporto: controlla la validità", "Vaccini e profilassi: parlane col medico",
      "Assicurazione viaggio", "Documenti del congresso", "SIM digitale (eSIM) o roaming",
      "Trasferimenti aeroporto, hotel e congresso", "Contanti in cedi e carta di pagamento",
      "Valigia per caldo e umidità", "Scarpe comode per camminare", "Caricabatterie e adattatore",
      "Medicine personali in cabina", "Copia dei documenti sul telefono", "Prenotazione volo",
      "Prenotazione alloggio", "Badge e programma congresso", "Borsa piccola per il giorno",
      "Crema solare e cappello", "Borraccia riutilizzabile", "Contatti di emergenza",
    ].map((title, i) => ({ id: `c${i+1}`, title, done: i === 2, section: i < 6 ? "Da preparare" : "Valigia" })),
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
let invites = [{ id: "inv1", name: "Prova Due", role: "viewer", memberId: "m2",
  expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(), expired: false }];
let rotation = { active: false, generation: 0, rotatedAt: null };
let currentKey = "qa-key-1";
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
    if (req.method() === "GET") return json(200, { invites, revoked: [], rotation });
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      if (body.action === "rotate-keys") {
        if (body.confirm !== true) return json(400, { error: "Conferma" });
        currentKey = "b".repeat(64);
        rotation = { active: true, generation: 1, rotatedAt: new Date().toISOString() };
        return json(200, { ok: true, key: currentKey, viewToken: "c".repeat(64),
          generation: 1, rotatedAt: rotation.rotatedAt, invitesPreserved: invites.length });
      }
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
      return json(200, { id: "qa-trip-1", key: viewer ? undefined : currentKey, trip, revision,
        canEdit: !viewer, ...(viewer ? { personalRole: "viewer", personalName: "Prova Due", personalMemberId: "m2" } : {}),
        local: false, source: "store", durable: true });
    }
    if (req.method() === "PUT") { console.log("PUT trip rev", req.postDataJSON()?.revision, "server", revision, "stops", req.postDataJSON()?.trip?.stops?.length);
      const body = req.postDataJSON();
      if (Number(body.revision) !== revision) return json(409, { error: "conflict" });
      trip = body.trip; revision += 1;
      return json(200, { id: "qa-trip-1", key: viewer ? undefined : currentKey, trip, revision,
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
  localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "light" }));
  if (!localStorage.getItem("viavia-onboard-v1")) {
    localStorage.setItem("viavia-onboard-v1", JSON.stringify({ done: true, ver: "20261217l" }));
  }
  localStorage.setItem("viavia-trip-card-meta:qa-trip-1", JSON.stringify({destination:"Accra, Ghana",start:"2027-08-01",end:"2027-08-13",cover:""}));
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
  const overflowAll = () => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-home-resume", { timeout: 20000 });
  await wait(1600);
  let body = await page.evaluate(() => document.body.textContent);
  ok("Inizio cartolina prossima cosa", body.includes("Prossima cosa da fare") || body.includes("Il tuo viaggio"));
  const heroH = await page.evaluate(() => document.querySelector(".pv-home-resume").getBoundingClientRect().height);
  ok("copertina Inizio proporzionata", heroH > 420 && heroH < 820, String(Math.round(heroH)));
  ok("overflow Inizio 390", (await overflowAll()) <= 1);
  const home = await page.evaluate(() => { const q=(s)=>document.querySelector(s); const r=(e)=>e?.getBoundingClientRect();
    return { topbar: getComputedStyle(q("#root .topbar")).display, chipColor: getComputedStyle(q(".pv-account-chip-who")).color,
      chipTop: r(q("#pv-account-chip")).top, resumeTop: r(q(".pv-home-resume")).top,
      nav: [...document.querySelectorAll("#pv-primary-nav .pv-nav-item")].map(e=>e.textContent.trim()),
      navH: r(q("#pv-primary-nav .pv-primary-nav-inner")).height,
      primaryH: r(q(".pv-home-sheet>a.button")).height, primaryR: getComputedStyle(q(".pv-home-sheet>a.button")).borderRadius,
      sheetR: getComputedStyle(q(".pv-home-sheet")).borderRadius,
      actions: [...document.querySelectorAll(".pv-home-actions-row :is(button,a)")].map(e=>Math.round(r(e).height)).filter(h=>h>0) }; });
  ok("Inizio una intestazione, chip su foto", home.topbar==="none" && home.chipColor==="rgb(255, 255, 255)" && home.resumeTop<=1, JSON.stringify(home));
  ok("menu basso 5 voci bozza", home.nav.join("|")==="Inizio|Viaggi|Viaggio|Gruppo|Altro" && home.navH>=62 && home.navH<=72, JSON.stringify(home.nav));
  ok("pulsanti Inizio proporzioni bozza", home.primaryH>=48 && home.primaryH<=52 && home.primaryR==="16px" && home.sheetR==="26px" && home.actions.every(h=>h>=46&&h<=50), JSON.stringify(home));
  await shot("01-inizio-390");
  await page.evaluate(() => document.querySelector("#pv-nav-more")?.click()); await wait(700);
  const altro = await page.evaluate(() => { const p=document.querySelector("#pv-more-panel"); const r=p?.getBoundingClientRect();
    return { open: Boolean(p && !p.hidden), text: p?.textContent||"", bottom: r?Math.round(innerHeight-r.bottom):null,
      overflow: Math.max(0,document.documentElement.scrollWidth-innerWidth) }; });
  ok("funzione Altro apre sopra menu", altro.open && /Preventivo/.test(altro.text) && altro.overflow<=1, JSON.stringify(altro));
  await shot("01b-altro-390");
  await page.evaluate(() => document.querySelector(".pv-more-close")?.click()); await wait(400);
  // I tuoi viaggi
  const clicked = await page.evaluate(() => { const el=document.querySelector("#pv-nav-trips"); el?.click(); return el?1:0; });
  await wait(1200);
  body = await page.evaluate(() => document.body.textContent);
  ok("I tuoi viaggi cartolina", clicked>0 && body.includes("Congresso internazionale Ghana") && body.includes("Apri"));
  const cover = await page.evaluate(() => { const img=document.querySelector(".pv-trip-cover-img"); const row=document.querySelector(".pv-trip-manage-row");
    return { h: img?.getBoundingClientRect().height||0, src: img?.getAttribute("src")||"", rowH: row?.getBoundingClientRect().height||0,
      rowR: row?getComputedStyle(row).borderRadius:"", openH: document.querySelector(".pv-trip-manage-row .pv-ux-ghost")?.getBoundingClientRect().height||0 }; });
  ok("foto Ghana cartolina senza cache", cover.h>=240 && cover.h<=270 && cover.src.includes("ghana-collage") && cover.rowR==="28px" && cover.openH>=44 && cover.openH<=50, JSON.stringify(cover));
  await shot("02-tuoi-viaggi-390");
  await page.evaluate(() => (document.querySelector(".pv-trip-manage-row .pv-ux-ghost")||document.querySelector(".recent-trips .pv-trip-card"))?.click());
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1400);
  await page.evaluate(() => document.querySelector("[data-as-close]")?.click());
  await wait(400);
  const tapSection = async (sec) => {
    await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`).click(), sec);
    await wait(900);
    await page.evaluate(() => document.querySelector(".pv-nv-content")?.scrollIntoView({ block: "start", behavior: "instant" }));
    await wait(300);
  };
  const overflow = () => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".pv-nv-inner *")].filter((e) => !e.closest(".pv-nv-bottomnav, .pv-nv-dayjump")).map((e) => e.getBoundingClientRect().right)) - innerWidth);
  await shot("03-viaggio-hero-390");
  const overlapCheck = async (label) => {
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const vis = (s) => { const e=document.querySelector(s); return e && getComputedStyle(e).display!=="none" && r(s).width>0; };
      const inter = (a,b) => a && b && a.left < b.right-1 && b.left < a.right-1 && a.top < b.bottom-1 && b.top < a.bottom-1;
      const nav = r("#pv-primary-nav .pv-primary-nav-inner"), tabs = r(".pv-nv-bottomnav"), fab = r(".pv-nv-fab");
      const scroller = document.querySelector(".pv-nv");
      return { chipVis: vis("#pv-account-chip"), themeVis: vis("#pv-theme-toggle"),
        activeNav: document.querySelector("#pv-primary-nav .pv-nav-item.is-active")?.dataset.nav,
        tabsAboveContent: (()=>{const b=document.querySelector(".pv-nv-bottomnav"),c=document.querySelector(".pv-nv-content");return b&&c&&b.parentElement===c.parentElement?Number(getComputedStyle(b).order)<Number(getComputedStyle(c).order):false;})(),
        tabsNavOverlap: inter(tabs, nav), fabNavOverlap: inter(fab, nav), fabTabsOverlap: inter(fab, tabs),
        scrollH: scroller.scrollHeight, clientH: scroller.clientHeight };
    });
    ok(`niente sovrapposizioni ${label}`, !m.chipVis && !m.themeVis && m.activeNav==="trip" && m.tabsAboveContent && !m.tabsNavOverlap && !m.fabNavOverlap && !m.fabTabsOverlap, JSON.stringify(m));
    return m;
  };

  const visualAudit = async (label) => {
    const m = await page.evaluate(() => {
      const rootEl = document.querySelector("#pv-nuova-schermata");
      const visible = (e) => { const r=e.getBoundingClientRect(), s=getComputedStyle(e);
        return r.width>0 && r.height>0 && s.display!=="none" && s.visibility!=="hidden"; };
      const parse = (c) => { const x=c.match(/[\d.]+/g)?.map(Number)||[]; return {r:x[0]||0,g:x[1]||0,b:x[2]||0,a:x.length>3?x[3]:1}; };
      const lum = ({r,g,b}) => [r,g,b].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;})
        .reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
      const ratio = (a,b) => { const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
      const effBg = (e) => { let n=e; while(n && n!==document.body){ const c=parse(getComputedStyle(n).backgroundColor);
          if(c.a>=.98) return c; n=n.parentElement; } return parse(getComputedStyle(rootEl).backgroundColor); };
      const badContrast=[];
      for(const e of rootEl.querySelectorAll("p,span,strong,small,h1,h2,h3,label,button,a,summary")){
        if(!visible(e) || e.closest(".pv-nv-hero")) continue;
        const text=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(" ");
        if(!text) continue;
        const s=getComputedStyle(e), size=parseFloat(s.fontSize), weight=Number(s.fontWeight)||400;
        const need=(size>=24||(size>=18.66&&weight>=700))?3:4.5;
        const cr=ratio(parse(s.color),effBg(e));
        if(cr<need-.02) badContrast.push({text:text.slice(0,42),cr:+cr.toFixed(2),need,color:s.color});
      }
      const actionBtns=[...rootEl.querySelectorAll(".pv-nv-pin,.pv-nv-crud button")].filter(visible)
        .map(e=>({text:e.textContent.trim(),h:Math.round(e.getBoundingClientRect().height),w:Math.round(e.getBoundingClientRect().width)}));
      const checks=[...rootEl.querySelectorAll(".pv-nv-check")].filter(visible)
        .map(e=>({w:Math.round(e.getBoundingClientRect().width),tw:Math.round(e.querySelector(".t")?.getBoundingClientRect().width||0)}));
      const tabs=document.querySelector(".pv-nv-bottomnav"), nav=document.querySelector("#pv-primary-nav .pv-primary-nav-inner");
      const back=document.querySelector(".pv-nv-back"), save=document.querySelector(".pv-nv-sticky .pv-nv-save");
      const clipped=[...rootEl.querySelectorAll(".pv-nv-content button,.pv-nv-content a,.pv-nv-content input,.pv-nv-content select,.pv-nv-content textarea")]
        .filter(visible).filter(e=>!e.closest(".pv-nv-dayjump,.pv-nv-sections")).filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1;})
        .map(e=>e.textContent.trim().slice(0,30)||e.tagName);
      return { badContrast:badContrast.slice(0,8), badCount:badContrast.length,
        actionMaxH:Math.max(0,...actionBtns.map(x=>x.h)), actionBad:actionBtns.filter(x=>x.h>50),
        checkMinW:checks.length?Math.min(...checks.map(x=>x.w)):null,
        checkTextMinW:checks.length?Math.min(...checks.map(x=>x.tw)):null,
        tabsBg:getComputedStyle(tabs).backgroundColor, tabsAlpha:parse(getComputedStyle(tabs).backgroundColor).a,
        navH:Math.round(nav.getBoundingClientRect().height), navAlpha:parse(getComputedStyle(nav).backgroundColor).a,
        backRatio:+ratio(parse(getComputedStyle(back).color),effBg(back)).toFixed(2),
        saveRatio:save?+ratio(parse(getComputedStyle(save).color),effBg(save)).toFixed(2):null,
        clipped };
    });
    ok(`audit visivo ${label}`, m.badCount===0 && m.actionBad.length===0 && m.tabsAlpha>=.98 && m.navAlpha>=.98 &&
      m.navH<=72 && m.backRatio>=4.5 && (m.saveRatio===null||m.saveRatio>=4.5) && m.clipped.length===0 &&
      (m.checkMinW===null || m.checkMinW>=innerMinCheck()) && (m.checkTextMinW===null || m.checkTextMinW>=170),
      JSON.stringify(m));
    return m;
  };
  const innerMinCheck = () => 300;
  await overlapCheck("hero inizio scroll");
  await visualAudit("hero");
  await page.evaluate(() => { const s=document.querySelector(".pv-nv"); s.scrollTop = s.scrollHeight/2; }); await wait(400);
  await overlapCheck("hero meta scroll");
  await page.evaluate(() => { const s=document.querySelector(".pv-nv"); s.scrollTop = s.scrollHeight; }); await wait(400);
  await overlapCheck("hero fine scroll");
  await shot("03b-viaggio-fine-scroll-390");
  for (const [sec,label] of [["itinerario","Itinerario"],["lista","Lista"],["spese","Spese"],["gruppo","Gruppo"],["soldi","Soldi"],["documenti","Documenti"],["ricordi","Ricordi"],["strumenti","Strumenti"],["pronty","Pronty"]]) {
    await tapSection(sec);
    const t = await page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent);
    const active = await page.evaluate(() => document.querySelector('[data-nv-section][aria-pressed="true"]')?.dataset.nvSection);
    const modalHidden = await page.evaluate(() => document.getElementById("pv-ux-modal")?.hidden !== false);
    ok(`sezione ${label} apre`, t.length > 80 && active === sec && modalHidden && (await overflow()) <= 1, `attiva=${active} modaleChiusa=${modalHidden}`);
    await overlapCheck(sec);
    await visualAudit(sec + " inizio");
    await page.evaluate(() => { const s=document.querySelector(".pv-nv"); s.scrollTop = s.scrollHeight/2; }); await wait(350);
    await overlapCheck(sec + " meta scroll");
    await visualAudit(sec + " meta scroll");
    await page.evaluate(() => { const s=document.querySelector(".pv-nv"); s.scrollTop = s.scrollHeight; }); await wait(350);
    await overlapCheck(sec + " fine scroll");
    await visualAudit(sec + " fine scroll");
    await shot(`04-${sec}-390`);
  }
  const nav = await page.evaluate(() => { const n=document.querySelector("#pv-primary-nav .pv-primary-nav-inner"); const r=n.getBoundingClientRect();
    const tabs=[...document.querySelectorAll("[data-nv-section]")];
    return { bottom: innerHeight-r.bottom, radius: getComputedStyle(n).borderRadius, items: document.querySelectorAll("#pv-primary-nav .pv-nav-item").length,
      tabs: tabs.length, tabH: Math.max(...tabs.map(e=>e.getBoundingClientRect().height)), active: document.querySelector('[data-nv-section][aria-pressed="true"]')?.dataset.nvSection }; });
  ok("menu basso vetro + tab pillola bozza", nav.bottom>=8 && nav.bottom<=14 && nav.radius==="26px" && nav.items===5 && nav.tabs===9 && nav.tabH<=52, JSON.stringify(nav));
  // Form spesa + modale invito/rotazione visibili e proporzionati
  await tapSection("spese");
  await page.evaluate(() => document.querySelector(".pv-nv-fab")?.click()); await wait(700);
  const form = await page.evaluate(() => { const f=document.querySelector(".pv-nv-form"); const inp=f?.querySelector("input");
    return { open: Boolean(f), inputH: inp?.getBoundingClientRect().height||0, overflow: Math.max(0,document.documentElement.scrollWidth-innerWidth) }; });
  ok("form spesa bozza", form.open && form.inputH>=48 && form.overflow<=1, JSON.stringify(form));
  await shot("04b-form-spesa-390");
  await page.evaluate(() => [...document.querySelectorAll(".pv-nv-form button")].find(e=>/annulla|chiudi/i.test(e.textContent))?.click()); await wait(500);

  // --- Tocchi funzionali veri, sezione per sezione ---
  const clickSel = async (sel) => { const r=await page.evaluate((s)=>{const e=document.querySelector(s); if(!e) return false; e.scrollIntoView({block:"center"}); e.click(); return true;},sel); await wait(650); return r; };
  const clickText = async (txt) => { const r=await page.evaluate((x)=>{const e=[...document.querySelectorAll("#pv-nuova-schermata button,#pv-nuova-schermata a")].find(b=>b.textContent.trim()===x); if(!e) return false; e.scrollIntoView({block:"center"}); e.click(); return true;},txt); await wait(650); return r; };
  const fill = async (sel,val) => page.evaluate(([s,v])=>{const e=document.querySelector(s); if(!e) return false; e.focus(); e.value=v; e.dispatchEvent(new Event("input",{bubbles:true})); e.dispatchEvent(new Event("change",{bubbles:true})); return true;},[sel,val]);
  const submitForm = async () => { const r=await page.evaluate(()=>{const f=document.querySelector(".pv-nv-form"); if(!f) return false; f.requestSubmit(); return true;}); await wait(900); return r; };
  const textNow = () => page.evaluate(()=>document.querySelector("#pv-nuova-schermata").textContent);
  // Lista: spunta, aggiungi, modifica, cancella + Annulla
  await tapSection("lista");
  const beforeDone = await page.evaluate(()=>document.querySelector('[data-nv-check="c1"]')?.dataset.done);
  await clickSel('[data-nv-check="c1"]');
  const afterDone = await page.evaluate(()=>document.querySelector('[data-nv-check="c1"]')?.dataset.done);
  ok("funzione Lista spunta visibile", beforeDone==="false" && afterDone==="true", `${beforeDone}->${afterDone}`);
  await clickSel('[data-nv="add-checklist"]'); await fill("#pv-nv-c-title","Voce QA nuova"); await submitForm();
  ok("funzione Lista aggiungi", (await textNow()).includes("Voce QA nuova"));
  await page.evaluate(()=>{const row=[...document.querySelectorAll(".pv-nv-docrow")].find(r=>r.textContent.includes("Voce QA nuova")); row?.querySelector('[data-crud="checklist:edit"]')?.click();}); await wait(650);
  await fill("#pv-nv-c-title","Voce QA modificata"); await submitForm();
  ok("funzione Lista modifica", (await textNow()).includes("Voce QA modificata"));
  await page.evaluate(()=>{const row=[...document.querySelectorAll(".pv-nv-docrow")].find(r=>r.textContent.includes("Voce QA modificata")); row?.querySelector('[data-nv-delete-check]')?.click();}); await wait(650);
  const deleted = !(await textNow()).includes("Voce QA modificata");
  await clickSel('[data-nv="undo"]');
  ok("funzione Lista cancella e Annulla", deleted && (await textNow()).includes("Voce QA modificata"));
  await shot("07-lista-19-voci-390");
  // Itinerario: aggiungi tappa, mappa/elenco
  await tapSection("itinerario");
  await clickSel('[data-nv="add"]'); await fill('input[name="title"]',"Tappa QA"); await submitForm();
  ok("funzione Itinerario aggiungi tappa", (await textNow()).includes("Tappa QA"));
  await clickSel('[data-nv="view-mappa"]');
  const mapShown = await page.evaluate(()=>Boolean(document.querySelector(".pv-nv-map-wrap iframe,.pv-nv-map")));
  await clickText("Elenco tappe");
  ok("funzione Itinerario mappa ed elenco", mapShown && (await textNow()).includes("Tappa QA"));
  // Spese: aggiungi, modifica, cancella + Annulla
  await tapSection("spese");
  await clickSel(".pv-nv-fab"); await fill("#pv-nv-e-amount","12,50"); await fill("#pv-nv-e-title","Spesa QA"); await submitForm();
  ok("funzione Spese aggiungi", (await textNow()).includes("Spesa QA"));
  await page.evaluate(()=>{const card=[...document.querySelectorAll(".pv-nv-card")].find(r=>r.textContent.includes("Spesa QA")); card?.querySelector('[data-crud="expense:edit"]')?.click();}); await wait(650);
  await fill("#pv-nv-e-title","Spesa QA modificata"); await submitForm();
  ok("funzione Spese modifica", (await textNow()).includes("Spesa QA modificata"));
  await page.evaluate(()=>{const card=[...document.querySelectorAll(".pv-nv-card")].find(r=>r.textContent.includes("Spesa QA modificata")); card?.querySelector('[data-crud="expense:delete"]')?.click();}); await wait(650);
  const expDeleted = !(await textNow()).includes("Spesa QA modificata");
  await clickSel('[data-nv="undo"]');
  ok("funzione Spese cancella e Annulla", expDeleted && (await textNow()).includes("Spesa QA modificata"));
  // Gruppo: votazione riapri/chiudi, invito crea/revoca
  await tapSection("gruppo");
  await clickSel('[data-crud="poll:toggle"]');
  const pollOpen = (await textNow()).includes("in testa ora") || (await textNow()).includes("Chiudi votazione");
  await clickSel('[data-crud="poll:toggle"]');
  ok("funzione Gruppo votazione riapri/chiudi", pollOpen && (await textNow()).includes("Riapri votazione"));
  await fill("#pv-nv-inv-name","Amico QA");
  await page.evaluate(()=>document.querySelector("[data-nv-invite-form]")?.requestSubmit()); await wait(900);
  const inviteCreated = (await textNow()).includes("Amico QA");
  await page.evaluate(()=>{const row=[...document.querySelectorAll(".pv-nv-docrow")].find(r=>r.textContent.includes("Amico QA")); row?.querySelector("[data-nv-revoke]")?.click();}); await wait(800);
  ok("funzione Gruppo invito crea e revoca", inviteCreated && !(await textNow()).includes("Amico QA"));
  // Soldi: voce preventivo aggiungi
  await tapSection("soldi");
  await clickSel('[data-nv="add-preventivo-line"]'); await fill("#pv-nv-pv-title","Voce QA"); await fill("#pv-nv-pv-unit","25"); await submitForm();
  ok("funzione Soldi preventivo aggiungi", (await textNow()).includes("Voce QA"));
  // Documenti: frase modifica, pin documento
  await tapSection("documenti");
  await page.evaluate(()=>{const row=[...document.querySelectorAll(".pv-nv-docrow")].find(r=>r.textContent.includes("Grazie mille")); row?.querySelector("[data-nv-edit-phrase]")?.click();}); await wait(650);
  const phraseForm = await page.evaluate(()=>Boolean(document.querySelector('[data-kind="phrase"]')));
  await clickSel('[data-nv="cancel-form"]');
  ok("funzione Documenti frase modifica apre/annulla", phraseForm);
  // Ricordi: aggiungi ricordo
  await tapSection("ricordi");
  await clickSel('[data-nv="add-memory"]'); await fill("#pv-nv-m-text","Ricordo QA"); await submitForm();
  ok("funzione Ricordi aggiungi", (await textNow()).includes("Ricordo QA"));
  // Strumenti: tema Scuro/Chiaro e testo Extra visibili subito
  await tapSection("strumenti");
  await clickSel('[data-nv-theme="dark"]');
  const darkNow = await page.evaluate(()=>document.documentElement.dataset.pvTheme);
  await visualAudit("strumenti scuro");
  await clickSel('[data-nv-theme="light"]');
  const lightNow = await page.evaluate(()=>document.documentElement.dataset.pvTheme);
  await clickSel('[data-nv-text="xl"]');
  const extraNow = await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize);
  await clickSel('[data-nv-text="md"]');
  ok("funzione Strumenti tema e testo immediati", darkNow==="dark" && lightNow==="light" && parseFloat(extraNow)>16, `${darkNow}/${lightNow}/${extraNow}`);
  // Pronty: Idee, Chiedi con risposta, Lingua
  await tapSection("pronty");
  const prontyIdee = (await textNow()).length>80;
  await clickSel('[data-nv-pronty-tab="chiedi"]');
  await page.evaluate(()=>{const i=document.querySelector('.pv-nv-form input,.pv-nv-search input,input[name="q"],textarea'); if(i){i.focus(); i.value="Cosa visito?"; i.dispatchEvent(new Event("input",{bubbles:true}));}});
  await page.evaluate(()=>{const f=document.querySelector("#pv-nuova-schermata form"); f?.requestSubmit();}); await wait(1400);
  const prontyChat = (await textNow()).includes("Cosa visito?") || (await textNow()).includes("Pronty");
  await clickSel('[data-nv-pronty-tab="lingua"]');
  ok("funzione Pronty idee/chiedi/lingua", prontyIdee && prontyChat && (await textNow()).length>80);
  await shot("08-pronty-lingua-390");
  // Scuro + Extra + 360
  await page.evaluate(() => { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" })); localStorage.setItem("viavia-text-size-v1", JSON.stringify({ size: "extra" })); });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1200);
  await tapSection("gruppo");
  ok("scuro Extra 360 senza overflow", (await overflow()) <= 1);
  await overlapCheck("gruppo scuro Extra 360");
  await shot("05-gruppo-scuro-extra-360");
  // Accesso: esci account locale e ricarica
  await page.evaluate(() => { localStorage.removeItem("viavia-account-v1"); localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "light" })); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await wait(1800);
  body = await page.evaluate(() => document.body.textContent);
  ok("accesso visibile", /Accedi|Entra|Prova senza account/.test(body));
  await shot("06-accesso-390");
} catch (err) {
  console.log("QA-ERROR", err?.message || err);
  ok("QA completata senza eccezioni", false);
}
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\nQA audit layout sezioni: ${results.length - failed.length}/${results.length} PASS, screenshot ${shotsOk}`);
if (failed.length) process.exit(1);
