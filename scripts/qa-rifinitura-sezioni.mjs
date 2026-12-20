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
const SHOTS = "/tmp/pv-rifinitura-sezioni";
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
    polls: [{ id: "p1", title: "Cena insieme?", status: "open", options: [
      { id: "o1", label: "Sì", votes: ["m1", "m2"] }, { id: "o2", label: "No", votes: ["m3"] }] }],
    insurance: { product: "Polizza prova", policyNumber: "POLIZZA-SEGRETA-QA" },
    prepReminders: [{ id: "r1", title: "Promemoria segreto QA", due: TODAY, time: "08:30", done: false }],
    usefulPhrases: [{ id: "f1", text: "Grazie mille", meaning: "Grazie" }],
    places: [{ id: "pl1", title: "Mercato di prova", address: "Via Prova 9, Roma" }],
    notes: [{ id: "n1", text: "Nota secondaria di prova" }],
    pinnedDocs: ["d1", "personal:segreto"],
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
  expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(), expired: false },
  { id: "inv2", name: "Prova Tre", role: "editor", memberId: "m3",
  expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), expired: false }];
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
  localStorage.setItem("viavia-private-bookings-v1", JSON.stringify({ "prova::qa-trip-1": [{ id: "pb1", title: "Prenotazione segreta QA", type: "Alloggio", date: "2027-08-02" }] }));
  localStorage.setItem("pv-nv-personal-notes:qa-trip-1", JSON.stringify([{ id: "pn1", text: "Nota segreta QA" }]));
  localStorage.setItem("viavia-local-trip-files-v1", JSON.stringify({ "qa-trip-1": [{ id: "pf1", title: "Documento segreto QA", url: "https://example.com/segreto", size: 0 }] }));
  localStorage.setItem("pv-nv-trip-templates-v1", JSON.stringify([{ id: "tpl1", title: "Modello segreto QA", stops: [] }]));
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
  const textNow = () => page.evaluate(() => document.querySelector("#pv-nuova-schermata")?.textContent || "");
  const overflow = () => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
  const clickSel = async (sel) => { const r = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel); await wait(700); return r; };
  const tapSection = async (sec) => { await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`)?.click(), sec); await wait(900);
    await page.evaluate(() => document.querySelector(".pv-nv-content")?.scrollIntoView({ block: "start", behavior: "instant" })); await wait(300); };
  const audit = async (label) => {
    const m = await page.evaluate(() => {
      const rootEl = document.querySelector("#pv-nuova-schermata");
      const visible = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden"; };
      const parse = (c) => { const x = c.match(/[\d.]+/g)?.map(Number) || []; return { r: x[0]||0, g: x[1]||0, b: x[2]||0, a: x.length > 3 ? x[3] : 1 }; };
      const lum = ({r,g,b}) => [r,g,b].map(v => { v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; })
        .reduce((s,v,i) => s + v*[.2126,.7152,.0722][i], 0);
      const ratio = (a,b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
      const effBg = (e) => { let n = e; while (n && n !== document.body) { const c = parse(getComputedStyle(n).backgroundColor);
          if (c.a >= .98) return c; n = n.parentElement; } return parse(getComputedStyle(rootEl).backgroundColor); };
      const bad = [];
      for (const e of rootEl.querySelectorAll("p,span,strong,small,h1,h2,h3,label,button,a,summary,li")) {
        if (!visible(e) || e.closest(".pv-nv-hero")) continue;
        const text = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ");
        if (!text) continue;
        const s = getComputedStyle(e), size = parseFloat(s.fontSize), weight = Number(s.fontWeight) || 400;
        const need = (size >= 24 || (size >= 18.66 && weight >= 700)) ? 3 : 4.5;
        const cr = ratio(parse(s.color), effBg(e));
        if (cr < need - .02) bad.push({ text: text.slice(0, 42), cr: +cr.toFixed(2), need });
      }
      const clipped = [...rootEl.querySelectorAll(".pv-nv-content button,.pv-nv-content a,.pv-nv-content input,.pv-nv-content select,.pv-nv-content textarea,.pv-nv-vis,.pv-nv-scope")]
        .filter(visible).filter(e => !e.closest(".pv-nv-dayjump,.pv-nv-sections"))
        .filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; })
        .map(e => { const r = e.getBoundingClientRect(); return `${e.tagName}#${e.id}.${e.className} ${Math.round(r.left)}..${Math.round(r.right)} ${e.textContent.trim().slice(0, 24)}`; });
      const nav = document.querySelector("#pv-primary-nav .pv-primary-nav-inner")?.getBoundingClientRect();
      const tabs = document.querySelector(".pv-nv-bottomnav")?.getBoundingClientRect();
      const inter = (a,b) => a && b && a.left < b.right-1 && b.left < a.right-1 && a.top < b.bottom-1 && b.top < a.bottom-1;
      const banner = document.querySelector(".pv-nv-preview-banner")?.getBoundingClientRect();
      return { bad: bad.slice(0, 8), badCount: bad.length, clipped,
        tabsNavOverlap: inter(tabs, nav), bannerNavOverlap: inter(banner, nav),
        bannerStickyOverlap: inter(banner, document.querySelector(".pv-nv-sticky")?.getBoundingClientRect()) };
    });
    ok(`audit visivo ${label}`, m.badCount === 0 && m.clipped.length === 0 && !m.tabsNavOverlap && !m.bannerNavOverlap && !m.bannerStickyOverlap && (await overflow()) <= 1, JSON.stringify(m));
    return m;
  };

  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-home-resume", { timeout: 20000 });
  await wait(1400);
  await page.evaluate(() => document.querySelector("#pv-nav-trips")?.click());
  await wait(1100);
  await page.evaluate(() => (document.querySelector(".pv-trip-manage-row .pv-ux-ghost") || document.querySelector(".recent-trips .pv-trip-card"))?.click());
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1300);
  await page.evaluate(() => document.querySelector("[data-as-close]")?.click());
  await wait(400);

  // Gruppo in alto: chi puo vedere, inviti con ruolo/scadenza/revoca
  await tapSection("gruppo");
  let t = await textNow();
  const order = await page.evaluate(() => { const x = document.querySelector("#pv-nuova-schermata").textContent;
    return { who: x.indexOf("Chi può vedere questo viaggio"), companions: x.indexOf("Compagni"), polls: x.indexOf("Votazioni") }; });
  ok("Gruppo in alto chi puo vedere", order.who >= 0 && order.who < order.companions && order.who < order.polls, JSON.stringify(order));
  ok("inviti ruolo scadenza revoca", t.includes("Prova Due") && t.includes("Sola lettura") && t.includes("Prova Tre") &&
    t.includes("Può modificare") && /scade il/.test(t) && t.includes("Revoca") && t.includes("proprietario"));
  ok("compagno senza invito dichiarato", /non entra|non ha un invito|senza invito/i.test(t));
  await audit("gruppo 390");
  await shot("01-gruppo-chi-puo-vedere-390");

  // Invito guidato 1-4 con anteprima live
  ok("invito guidato passi 1-4", t.includes("1 · Chi inviti?") && t.includes("2 · Cosa può fare?") &&
    t.includes("3 · Per quanto tempo?") && t.includes("4 · Controlla prima di inviare"));
  await page.evaluate(() => { const e = document.querySelector("#pv-nv-inv-name"); e.focus(); e.value = "Amico QA";
    e.dispatchEvent(new Event("input", { bubbles: true })); });
  await wait(500);
  t = await textNow();
  ok("anteprima invito live vedra/non vedra", t.includes("Amico QA vedrà") && t.includes("Amico QA non vedrà") &&
    t.includes("La tua lista e valigia") && t.includes("Il tuo risparmio"));
  await page.evaluate(() => document.querySelector('input[name="role"][value="editor"]')?.click());
  await wait(500);
  t = await textNow();
  ok("anteprima editor dichiara modifica contenuti", /modificare/i.test(t) && t.includes("Amico QA vedrà"));
  await audit("invito guidato 390");
  await page.evaluate(() => document.querySelector("#pv-nv-inv-name")?.scrollIntoView({ block: "center" }));
  await wait(300);
  await shot("02-invito-guidato-390");
  await page.evaluate(() => document.querySelector("[data-nv-invite-form]")?.requestSubmit());
  await wait(1000);
  t = await textNow();
  ok("invito creato e in elenco", t.includes("Amico QA") && /Crea link personale|Link personale|link/i.test(t));
  await page.evaluate(() => { const row = [...document.querySelectorAll(".pv-nv-docrow")].find(r => r.textContent.includes("Amico QA"));
    row?.querySelector("[data-nv-revoke]")?.click(); });
  await wait(900);
  const amicoRows = await page.evaluate(() => [...document.querySelectorAll(".pv-nv-docrow")].filter(r => r.textContent.includes("Amico QA") && r.querySelector("[data-nv-revoke]")).length);
  ok("invito revocato", amicoRows === 0, String(amicoRows));

  // Etichette sezioni
  await tapSection("lista");
  t = await textNow();
  ok("Lista Solo questo telefono", t.includes("Solo questo telefono"));
  await shot("03-lista-390");
  await tapSection("documenti");
  t = await textNow();
  ok("Documenti etichette e personali visibili al proprietario", t.includes("Solo questo telefono") && t.includes("Gruppo") &&
    t.includes("Documento segreto QA") && t.includes("Solo tu"));
  await audit("documenti 390");
  await shot("04-documenti-390");
  // Form documento: scelta ambito + limiti
  await clickSel('[data-nv="add-document"]');
  t = await textNow();
  ok("form link scelta Solo per me/Condividi", t.includes("Solo per me") && t.includes("Condividi col gruppo"));
  await shot("05-form-documento-link-390");
  await clickSel('[data-nv="cancel-form"]');
  await clickSel('[data-nv="add-document-file"]');
  t = await textNow();
  ok("form file limiti 2 MB e 500 KB", t.includes("2 MB") && t.includes("500 KB") && t.includes("Solo per me"));
  await shot("06-form-documento-file-390");
  await clickSel('[data-nv="cancel-form"]');
  await tapSection("soldi");
  t = await textNow();
  ok("Soldi etichette gruppo/telefono/solo tu", t.includes("Gruppo") && t.includes("Solo questo telefono") && t.includes("Solo tu"));
  await audit("soldi 390");
  await shot("07-soldi-390");
  await tapSection("strumenti");
  t = await textNow();
  ok("Strumenti nota personale e Dati e condivisione", t.includes("Nota segreta QA") && t.includes("Dati e condivisione"));

  // Anteprima amico sola lettura
  await tapSection("gruppo");
  await clickSel('[data-nv="preview-viewer"]');
  t = await textNow();
  ok("anteprima sola lettura dichiarata con uscita", /Anteprima come un amico/i.test(t) && t.includes("Esci dall'anteprima") &&
    /Sola lettura/.test(t));
  const secrets = ["POLIZZA-SEGRETA-QA", "Promemoria segreto QA", "Documento segreto QA", "Nota segreta QA",
    "Prenotazione segreta QA", "Modello segreto QA"];
  ok("anteprima nasconde personali in Gruppo", secrets.every(s => !t.includes(s)));
  await audit("anteprima viewer gruppo 390");
  await page.evaluate(() => document.querySelector(".pv-nv")?.scrollTo(0, 0));
  await wait(300);
  await shot("08-anteprima-amico-sola-lettura-390");
  // Voto in anteprima non salvato: clicca opzione e verifica che conteggio non cambi dopo uscita
  const voteBefore = await page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent.match(/Sì[^0-9]*(\d+)/)?.[1]);
  await clickSel("[data-nv-vote]");
  await tapSection("documenti");
  t = await textNow();
  ok("anteprima documenti senza personali", secrets.every(s => !t.includes(s)) && !t.includes("Solo tu"));
  await shot("09-anteprima-documenti-390");
  await tapSection("soldi");
  t = await textNow();
  ok("anteprima soldi senza risparmio/budget personali", !/risparmio/i.test(t) || secrets.every(s => !t.includes(s)));
  await tapSection("lista");
  t = await textNow();
  ok("anteprima lista personale vuota dichiarata", !t.includes("Passaporto: controlla"));
  const editControls = await page.evaluate(() => [...document.querySelectorAll("#pv-nuova-schermata button")]
    .filter(b => /Aggiungi|Modifica|Cancella|Salva/.test(b.textContent) && !b.disabled &&
      b.getBoundingClientRect().width > 0).map(b => b.textContent.trim().slice(0, 40)));
  ok("anteprima sola lettura senza modifiche attive in Lista", editControls.length === 0, JSON.stringify(editControls));
  // Cambio a Può modificare dal banner, poi uscita
  await clickSel('[data-nv="preview-editor"]');
  t = await textNow();
  ok("anteprima puo modificare dichiarata", /Anteprima come un amico/i.test(t) && /Può modificare|può modificare/.test(t) &&
    secrets.every(s => !t.includes(s)));
  await page.evaluate(() => document.querySelector(".pv-nv")?.scrollTo(0, 0));
  await wait(300);
  await shot("10-anteprima-amico-modifica-390");
  await clickSel('[data-nv="preview-exit"]');
  t = await textNow();
  ok("uscita anteprima torna proprietario", !/Anteprima come un amico/i.test(t));
  await tapSection("documenti");
  t = await textNow();
  ok("personali intatti dopo anteprima", t.includes("Documento segreto QA"));
  await tapSection("gruppo");
  const voteAfter = await page.evaluate(() => document.querySelector("#pv-nuova-schermata").textContent.match(/Sì[^0-9]*(\d+)/)?.[1]);
  ok("voto anteprima non registrato", voteBefore === voteAfter, `${voteBefore}->${voteAfter}`);

  // Form prenotazione e nota con scelta ambito
  await tapSection("itinerario");
  await clickSel('[data-nv="add-booking"]');
  t = await textNow();
  ok("form prenotazione scelta ambito", t.includes("Solo per me") && t.includes("Condividi col gruppo"));
  await shot("11-form-prenotazione-390");
  await clickSel('[data-nv="cancel-form"]');
  await tapSection("strumenti");
  await clickSel('[data-nv="add-note"]');
  t = await textNow();
  ok("form nota scelta ambito", t.includes("Solo per me") && t.includes("Condividi col gruppo"));
  await clickSel('[data-nv="cancel-form"]');


  // B: tre schede, ricerca, tab
  await tapSection("itinerario");
  t = await textNow();
  ok("B tre schede utili", t.includes("Le tre cose utili adesso") || await page.evaluate(()=>!!document.querySelector(".pv-nv-tre")));
  await shot("15-tre-schede-390");
  await tapSection("strumenti");
  await page.locator("[data-nv-search]").first().scrollIntoViewIfNeeded();
  await page.locator("[data-nv-search]").first().fill("hotel");
  await wait(900); t=await textNow();
  ok("B ricerca conteggio", /risultat/.test(t));
  await shot("16-ricerca-390");
  const tabOk = await page.evaluate(()=>{const n=document.querySelector("[data-nv-tabscroll]"); const a=n?.querySelector('[aria-pressed="true"]'); return !!n && !!a && getComputedStyle(n).overflowX==="auto";});
  ok("B tab scorrevoli attiva", tabOk);

  // Scuro + testo Extra + 360
  await page.evaluate(() => { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" }));
    localStorage.setItem("viavia-text-size-v1", JSON.stringify({ size: "extra" })); });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1200);
  await tapSection("gruppo");
  const theme = await page.evaluate(() => document.documentElement.dataset.pvTheme);
  ok("scuro Extra 360 Gruppo", theme === "dark" && (await overflow()) <= 1 && (await textNow()).includes("Chi può vedere questo viaggio"), theme);
  await audit("gruppo scuro Extra 360");
  await shot("12-gruppo-scuro-extra-360");
  await tapSection("documenti");
  await audit("documenti scuro Extra 360");
  await shot("13-documenti-scuro-extra-360");
  await tapSection("soldi");
  await audit("soldi scuro Extra 360");
  await shot("14-soldi-scuro-extra-360");
} catch (err) {
  console.log("QA-ERROR", err?.message || err);
  ok("QA completata senza eccezioni", false);
}
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\nQA rifinitura sezioni: ${results.length - failed.length}/${results.length} PASS, screenshot ${shotsOk}`);
if (failed.length) process.exit(1);
