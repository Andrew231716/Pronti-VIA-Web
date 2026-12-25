#!/usr/bin/env node
// QA contrasto riquadri + layout alto + Preventivo (2026-12-20, stamp 20261225a):
// Chrome 390/360, Chiaro/Scuro/testo Extra, ogni sezione, tocchi reali
// «+» viaggi, «+ Spesa» fuori dalle tab, in Panoramica e Spese, Preventivo da Altro/pannello/Inizio.
// Screenshot /tmp/pv-spesa-fuori-menu.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-spesa-fuori-menu";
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
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce", serviceWorkers: "block" });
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
  localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" }));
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



page.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 200)));
const inter = (a, b) => a && b && a[0] < b[0] + b[2] - 1 && b[0] < a[0] + a[2] - 1 && a[1] < b[1] + b[3] - 1 && b[1] < a[1] + a[3] - 1;
const rectOf = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null;
  const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, sel);
const tapReal = async (sel) => {
  const box = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null;
    e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const hit = document.elementFromPoint(cx, cy);
    return { cx, cy, hitOk: Boolean(hit && (hit === e || e.contains(hit))),
      hit: hit ? `${hit.tagName}.${String(hit.className).slice(0, 40)}` : null,
      rect: [r.left, r.top, r.width, r.height].map(Math.round) }; }, sel);
  if (box) { await page.touchscreen.tap(box.cx, box.cy); await wait(1100); }
  return box;
};
const tapSection = async (sec) => { await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`)?.click(), sec); await wait(850); };
const overflow = () => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));

// Contrasto riquadri: fondo scheda vs pagina + bordo vs pagina, testi, tagli
const auditSection = async (label) => {
  const m = await page.evaluate(() => {
    const rootEl = document.querySelector("#pv-nuova-schermata");
    const visible = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden"; };
    const parse = (c) => { const x = c.match(/[\d.]+/g)?.map(Number) || []; return { r: x[0]||0, g: x[1]||0, b: x[2]||0, a: x.length > 3 ? x[3] : 1 }; };
    const lum = ({r,g,b}) => [r,g,b].map(v => { v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; })
      .reduce((s,v,i) => s + v*[.2126,.7152,.0722][i], 0);
    const ratio = (a,b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
    const blend = (fg, bg) => ({ r: fg.r*fg.a + bg.r*(1-fg.a), g: fg.g*fg.a + bg.g*(1-fg.a), b: fg.b*fg.a + bg.b*(1-fg.a), a: 1 });
    const pageBg = parse(getComputedStyle(rootEl).backgroundColor);
    const cards = [...rootEl.querySelectorAll(".pv-nv-card,.pv-nv-sheet,.pv-nv-stat,.pv-nv-check,.pv-nv-empty")]
      .filter(visible).slice(0, 14).map(e => { const s = getComputedStyle(e); const bg = parse(s.backgroundColor);
        const border = blend(parse(s.borderTopColor), pageBg);
        return { cls: String(e.className).slice(0, 28), bgRatio: +ratio(bg, pageBg).toFixed(2),
          borderRatio: +ratio(border, pageBg).toFixed(2), borderW: parseFloat(s.borderTopWidth) }; });
    const weakCards = cards.filter(c => c.bgRatio < 1.18 && c.borderRatio < 2.4);
    const effBg = (e) => { let n = e; while (n && n !== document.body) { const c = parse(getComputedStyle(n).backgroundColor);
        if (c.a >= .98) return c; n = n.parentElement; } return pageBg; };
    const badText = [];
    for (const e of rootEl.querySelectorAll("p,span,strong,small,h1,h2,h3,label,button,a,summary,li")) {
      if (!visible(e) || e.closest(".pv-nv-hero")) continue;
      const text = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ");
      if (!text) continue;
      const s = getComputedStyle(e), size = parseFloat(s.fontSize), weight = Number(s.fontWeight) || 400;
      const need = (size >= 24 || (size >= 18.66 && weight >= 700)) ? 3 : 4.5;
      const cr = ratio(parse(s.color), effBg(e));
      if (cr < need - .02) badText.push({ text: text.slice(0, 36), cr: +cr.toFixed(2), need });
    }
    const clipped = [...rootEl.querySelectorAll(".pv-nv-content button,.pv-nv-content a,.pv-nv-content input,.pv-nv-content select,.pv-nv-content textarea")]
      .filter(visible).filter(e => !e.closest(".pv-nv-dayjump,.pv-nv-sections")).filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; })
      .map(e => e.textContent.trim().slice(0, 30));
    return { pageBg: getComputedStyle(rootEl).backgroundColor, cards: cards.length,
      minBg: cards.length ? Math.min(...cards.map(c => c.bgRatio)) : null,
      minBorder: cards.length ? Math.min(...cards.map(c => c.borderRatio)) : null,
      weakCards, badText: badText.slice(0, 6), badTextCount: badText.length, clipped };
  });
  ok(`riquadri+testi ${label}`, m.weakCards.length === 0 && m.badTextCount === 0 && m.clipped.length === 0 && (await overflow()) <= 1, JSON.stringify(m));
  return m;
};
const preventivoVisible = async (label) => {
  const m = await page.evaluate(() => { const root = document.querySelector("#pv-preventivo-root");
    const shell = root?.querySelector(".pv-prev-shell"); const r = shell?.getBoundingClientRect();
    const cx = innerWidth / 2, cy = innerHeight / 2;
    const hit = document.elementFromPoint(cx, cy);
    const nv = document.querySelector("#pv-nuova-schermata");
    return { open: Boolean(root?.classList.contains("open")), shell: r ? [r.left, r.top, r.width, r.height].map(Math.round) : null,
      hitInRoot: Boolean(hit && root?.contains(hit)), text: root?.textContent.trim().replace(/\s+/g, " ").slice(0, 120),
      soldi: nv?.textContent.includes("Preventivo dettagliato") &&
        document.querySelector('[data-nv-section="soldi"]')?.getAttribute("aria-pressed") === "true",
      moreHidden: document.querySelector("#pv-more-panel")?.hidden }; });
  ok(`preventivo visibile ${label}`, ((m.open && m.hitInRoot && /Preventivo/.test(m.text || "")) || m.soldi) && m.moreHidden, JSON.stringify(m));
  return m;
};
const closePreventivo = async () => {
  if (await page.evaluate(() => document.querySelector("#pv-preventivo-root")?.classList.contains("open"))) {
    await tapReal('#pv-preventivo-root.open .pv-prev-top [data-act="close"]'); await wait(500);
  }
};

try {
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nav-home", { timeout: 20000 });
  await page.evaluate(() => document.querySelector("#pv-nav-home")?.click());
  await page.waitForSelector(".pv-home-resume", { timeout: 20000 });
  await wait(1500);
  ok("tema scuro attivo", await page.evaluate(() => document.documentElement.dataset.pvTheme) === "dark");
  await shot("01-inizio-scuro-390");

  // --- I tuoi viaggi: «+» non copre titolo/sottotitolo, tocco reale apre
  await tapReal("#pv-nav-trips");
  await shot("02-viaggi-scuro-390");
  const textRect = (sel) => page.evaluate((x) => { const e=document.querySelector(x); if(!e) return null;
    const range=document.createRange(); range.selectNodeContents(e);
    const rs=[...range.getClientRects()]; const left=Math.min(...rs.map(r=>r.left)), top=Math.min(...rs.map(r=>r.top));
    const right=Math.max(...rs.map(r=>r.right)), bottom=Math.max(...rs.map(r=>r.bottom));
    return [left,top,right-left,bottom-top].map(Math.round); }, sel);
  const titleR = await textRect("#pv-ux-title");
  const noteR = await textRect("#pv-ux-body>.pv-trips-sheet-note");
  const plusR = await rectOf(".pv-trips-new");
  const closeR = await rectOf(".pv-ux-close");
  ok("plus non copre titolo", !inter(titleR, plusR) && !inter(titleR, closeR), JSON.stringify({ titleR, plusR, closeR }));
  ok("plus non copre sottotitolo", !inter(noteR, plusR), JSON.stringify({ noteR, plusR }));
  const plusTap = await tapReal(".pv-trips-new");
  ok("plus toccabile in centro", plusTap?.hitOk, JSON.stringify(plusTap));
  const afterPlus = await page.evaluate(() => document.body.innerText.slice(0, 900));
  ok("plus apre aggiunta viaggio", /Nuovo viaggio|Dove|destinazione|Crea/i.test(afterPlus), afterPlus.replace(/\n+/g, " | ").slice(0, 300));
  await shot("03-nuovo-viaggio-scuro-390");
  await page.evaluate(() => { document.querySelector("#pv-ux-modal.pv-open .pv-ux-close")?.click();
    [...document.querySelectorAll("button")].find(b => /annulla|chiudi|indietro/i.test(b.textContent) && b.getBoundingClientRect().width > 0)?.click(); });
  await wait(800);

  // --- Apri viaggio
  await page.evaluate(() => document.querySelector("#pv-nav-trips")?.click());
  await wait(900);
  await page.evaluate(() => (document.querySelector(".pv-trip-manage-row .pv-ux-ghost") || document.querySelector(".recent-trips .pv-trip-card"))?.click());
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1400);
  await page.evaluate(() => document.querySelector("[data-as-close]")?.click());
  await wait(400);
  const sticky = await page.evaluate(() => { const e = document.querySelector(".pv-nv-sticky");
    return { bg: getComputedStyle(e).backgroundColor, shadow: getComputedStyle(e).boxShadow }; });
  ok("barra alto trasparente scuro", /rgba\(0, 0, 0, 0\)|transparent/.test(sticky.bg), JSON.stringify(sticky));
  await shot("04-viaggio-scuro-390");

  // --- + Spesa fuori dal menu sezioni: tab libere, pulsante in Panoramica
  await page.evaluate(() => document.querySelector(".pv-nv")?.scrollTo(0, 700));
  await wait(700);
  const tabsR = await rectOf(".pv-nv-bottomnav");
  const navR = await rectOf("#pv-primary-nav .pv-primary-nav-inner");
  const menuState = await page.evaluate(() => { const nav = document.querySelector(".pv-nv-bottomnav");
    const secs = document.querySelector(".pv-nv-sections");
    const spese = document.querySelector('[data-nv-section="spese"]');
    const r = spese?.getBoundingClientRect();
    return { addInMenu: Boolean(nav?.querySelector('[data-nv="add-expense"]')),
      tabsScrollable: secs ? secs.scrollWidth > secs.clientWidth : false,
      speseTab: r ? [r.left, r.top, r.width, r.height].map(Math.round) : null }; });
  ok("menu sezioni senza + Spesa", !menuState.addInMenu && menuState.tabsScrollable, JSON.stringify({ menuState, tabsR }));
  ok("scheda Spese nel menu", Boolean(menuState.speseTab), JSON.stringify(menuState));
  await page.evaluate(() => document.querySelector(".pv-nv-add-expense")?.scrollIntoView({ block: "center" }));
  await wait(500);
  const fabR = await rectOf(".pv-nv-add-expense");
  ok("spesa Panoramica non sopra menu basso", fabR && !inter(fabR, navR) && !inter(fabR, tabsR), JSON.stringify({ fabR, tabsR, navR }));
  await shot("05-spesa-panoramica-scuro-390");
  const fabTap = await tapReal(".pv-nv-add-expense");
  ok("spesa toccabile in centro", fabTap?.hitOk, JSON.stringify(fabTap));
  const spesaForm = await page.evaluate(() => document.querySelector("#pv-nuova-schermata")?.textContent || "");
  ok("spesa apre form", /Spesa in 3 tocchi|Importo/.test(spesaForm));
  await page.evaluate(() => document.querySelector('[data-nv="cancel-form"]')?.click());
  await wait(700);

  // --- Ogni sezione scuro 390
  const secs = ["itinerario", "lista", "spese", "gruppo", "soldi", "documenti", "ricordi", "strumenti", "pronty"];
  for (const sec of secs) {
    await tapSection(sec);
    await auditSection(`${sec} scuro 390 inizio`);
    await page.evaluate(() => { const r=document.querySelector(".pv-nv"); r.scrollTo(0,(r.scrollHeight-r.clientHeight)/2); }); await wait(300);
    await auditSection(`${sec} scuro 390 meta`);
    await page.evaluate(() => { const r=document.querySelector(".pv-nv"); r.scrollTo(0,r.scrollHeight); }); await wait(300);
    await auditSection(`${sec} scuro 390 fine`);
    await page.evaluate(() => document.querySelector(".pv-nv")?.scrollTo(0,0)); await wait(250);
    await shot(`06-sez-${sec}-scuro-390`);
  }

  // --- Preventivo da Altro sopra Gruppo (caso Andrea)
  await tapSection("gruppo");
  await tapReal("#pv-nav-more");
  await shot("07-altro-gruppo-scuro-390");
  const prevTap = await tapReal("#pv-nav-budget");
  ok("preventivo toccabile in centro", prevTap?.hitOk, JSON.stringify(prevTap));
  await wait(900);
  await preventivoVisible("da Altro sopra Gruppo");
  await shot("08-preventivo-gruppo-scuro-390");
  await closePreventivo();
  ok("preventivo chiuso torna viaggio", await page.evaluate(() =>
    !document.querySelector("#pv-preventivo-root")?.classList.contains("open") &&
    Boolean(document.querySelector("#pv-nuova-schermata .pv-nv-hero, #pv-nuova-schermata .pv-nv-compact"))));

  // --- Preventivo da Soldi e form voce
  await tapSection("soldi");
  await preventivoVisible("da tab Soldi");
  await page.evaluate(() => document.querySelector('[data-nv="add-preventivo-line"]')?.click()); await wait(700);
  ok("form voce preventivo visibile", await page.evaluate(() =>
    document.querySelector("#pv-nuova-schermata")?.textContent.includes("Nuova voce preventivo")));
  await shot("09-form-voce-preventivo-scuro-390");
  await page.evaluate(() => document.querySelector('[data-nv="cancel-form"]')?.click()); await wait(500);

  // --- Chiaro 390: sezioni nel viaggio + Preventivo da Altro
  await page.evaluate(() => { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "light" })); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1300);
  ok("tema chiaro attivo", await page.evaluate(() => document.documentElement.dataset.pvTheme) === "light");
  const stickyLight = await page.evaluate(() => getComputedStyle(document.querySelector(".pv-nv-sticky")).backgroundColor);
  ok("barra alto trasparente chiaro", /rgba\(0, 0, 0, 0\)|transparent/.test(stickyLight), stickyLight);
  const heroBtns = await page.evaluate(() => [...document.querySelectorAll(".pv-nv-hero .pv-nv-row button")]
    .map(b => ({ text: b.textContent.trim(), bg: getComputedStyle(b).backgroundColor, color: getComputedStyle(b).color })));
  ok("pulsanti hero chiaro leggibili", heroBtns.length > 0 && heroBtns.every(b => b.bg !== "rgb(255, 255, 255)"), JSON.stringify(heroBtns));
  await shot("10-viaggio-chiaro-390");
  for (const sec of secs) {
    await tapSection(sec);
    await auditSection(`${sec} chiaro 390 inizio`);
    await page.evaluate(() => { const r=document.querySelector(".pv-nv"); r.scrollTo(0,r.scrollHeight); }); await wait(300);
    await auditSection(`${sec} chiaro 390 fine`);
    await page.evaluate(() => document.querySelector(".pv-nv")?.scrollTo(0,0)); await wait(250);
  }
  await tapSection("gruppo");
  await shot("11-gruppo-chiaro-390");
  await tapReal("#pv-nav-more");
  await tapReal("#pv-nav-budget");
  await wait(900);
  await preventivoVisible("da Altro chiaro nel viaggio");
  await shot("10b-preventivo-chiaro-390");

  // --- Scuro + testo Extra 360
  await page.evaluate(() => { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" }));
    localStorage.setItem("viavia-text-size-v1", JSON.stringify({ size: "extra" })); });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1300);
  for (const sec of secs) {
    await tapSection(sec);
    await auditSection(`${sec} scuro Extra 360`);
  }
  await tapSection("spese");
  await page.evaluate(() => document.querySelector(".pv-nv-add-expense")?.scrollIntoView({ block: "center" }));
  await wait(500);
  const fab360 = await rectOf(".pv-nv-add-expense");
  const nav360 = await rectOf("#pv-primary-nav .pv-primary-nav-inner");
  ok("spesa 360 Extra senza overlap menu", fab360 && !inter(fab360, nav360), JSON.stringify({ fab360, nav360 }));
  const spesa360Tap = await tapReal(".pv-nv-add-expense");
  ok("spesa Spese 360 toccabile e apre form", spesa360Tap?.hitOk && /Spesa in 3 tocchi|Importo/.test(await page.evaluate(() => document.querySelector("#pv-nuova-schermata")?.textContent || "")), JSON.stringify(spesa360Tap));
  await page.evaluate(() => document.querySelector('[data-nv="cancel-form"]')?.click()); await wait(600);
  await shot("12-spese-scuro-extra-360");
  // Altro modale, Impostazioni, Profilo, form e stato vuoto
  await tapSection("gruppo");
  await tapReal("#pv-nav-more");
  const moreState = await page.evaluate(() => ({ open: document.body.classList.contains("pv-more-open"),
    scrim: getComputedStyle(document.querySelector("#pv-more-panel")).boxShadow }));
  ok("Altro modale con velo scuro Extra", moreState.open && /rgba\(4, 18, 15, 0\.55\)/.test(moreState.scrim), JSON.stringify(moreState));
  await tapReal("#pv-nav-settings"); await wait(900);
  ok("Impostazioni da Altro visibile", /impostazioni|aspetto|tema|testo/i.test(await page.evaluate(() => document.body.innerText)));
  await shot("14-impostazioni-scuro-extra-360");
  await page.keyboard.press("Escape"); await wait(400);
  await page.evaluate(() => { document.querySelector(".pv-ux-close")?.click(); document.querySelector("#pv-nav-more")?.click(); }); await wait(500);
  await tapReal("#pv-account-menu"); await wait(900);
  ok("Profilo da Altro visibile", /profilo|account|prova/i.test(await page.evaluate(() => document.body.innerText)));
  await shot("15-profilo-scuro-extra-360");
  await page.keyboard.press("Escape"); await wait(400);
  await tapSection("documenti");
  await page.evaluate(() => document.querySelector('[data-nv="add-document"]')?.click()); await wait(700);
  ok("form documento visibile scuro Extra", await page.evaluate(() => document.querySelector("#pv-nuova-schermata")?.textContent.includes("Solo per me")));
  await shot("16-form-documento-scuro-extra-360");
  await page.evaluate(() => document.querySelector('[data-nv="cancel-form"]')?.click()); await wait(500);
  await page.goto(`${BASE}/#trip=qa-empty-1&key=qa-key-empty`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(1000);
  for (const sec of ["lista", "spese", "documenti", "ricordi"]) { await tapSection(sec); await auditSection(`vuoto ${sec} scuro Extra 360`); }
  await shot("17-stato-vuoto-scuro-extra-360");
  // Automatico risolto scuro e chiaro
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.evaluate(() => localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "auto" })));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(900);
  ok("automatico risolto scuro", await page.evaluate(() => document.documentElement.dataset.pvTheme) === "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(900);
  const autoLight = await page.evaluate(() => document.documentElement.dataset.pvTheme);
  ok("automatico risolto chiaro", autoLight !== "dark", autoLight);
  await shot("18-automatico-chiaro-360");
  await page.evaluate(() => { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" })); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(900);
  // Viaggi 360 Extra: plus senza coprire
  await page.evaluate(() => document.querySelector(".pv-nv-back")?.click());
  await wait(800);
  await tapReal("#pv-nav-trips");
  const textRect360 = (sel) => page.evaluate((x) => { const e=document.querySelector(x); if(!e) return null;
    const range=document.createRange(); range.selectNodeContents(e); const rs=[...range.getClientRects()];
    const left=Math.min(...rs.map(r=>r.left)), top=Math.min(...rs.map(r=>r.top));
    const right=Math.max(...rs.map(r=>r.right)), bottom=Math.max(...rs.map(r=>r.bottom));
    return [left,top,right-left,bottom-top].map(Math.round); }, sel);
  const t360 = await textRect360("#pv-ux-title"); const n360 = await textRect360("#pv-ux-body>.pv-trips-sheet-note");
  const p360 = await rectOf(".pv-trips-new");
  ok("plus 360 Extra non copre titolo/nota", !inter(t360, p360) && !inter(n360, p360), JSON.stringify({ t360, n360, p360 }));
  await shot("13-viaggi-scuro-extra-360");
} catch (err) {
  console.log("QA-ERROR", err?.stack || err);
  ok("QA completata senza eccezioni", false);
}
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\nQA contrasto layout preventivo: ${results.length - failed.length}/${results.length} PASS, screenshot ${shotsOk}`);
if (failed.length) process.exit(1);
