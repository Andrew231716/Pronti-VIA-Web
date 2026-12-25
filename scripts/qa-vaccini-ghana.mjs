#!/usr/bin/env node
// QA Vaccini Ghana (2026-12-25, stamp 20261225a): Chrome 390/360,
// Chiaro/Scuro/testo Extra, Lista -> Da preparare, link, spunta locale,
// Vedi come un amico Gruppo senza reflusso/personali.
// Screenshot /tmp/pv-vaccini-ghana. Non prova: iPhone reale.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-vaccini-ghana";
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
    ghanaReflux: { jollof: { level: "cautela", note: "NOTA-REFLUSSO-SEGRETA-QA" } },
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
  if (url.hostname === "thumb.wikimedia.org" || url.hostname === "upload.wikimedia.org") {
    // Browser QA offline: foto locale vera per provare che le immagini si dipingono;
    // gli URL Wikimedia sono verificati a parte (HEAD 200) fuori dal browser.
    return route.fulfill({ status: 200, contentType: "image/jpeg",
      headers: { "access-control-allow-origin": "*" }, body: readFileSync(join(ROOT, "coast.jpg")) });
  }
  if (url.hostname === "tile.openstreetmap.org") {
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
      const need = (size >= 32 || (size >= 18.66 && weight >= 700)) ? 3 : 4.5;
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
  await page.evaluate(() => document.querySelector("#pv-nav-trips")?.click());
  await wait(900);
  await page.evaluate(() => (document.querySelector(".pv-trip-manage-row .pv-ux-ghost") || document.querySelector(".recent-trips .pv-trip-card"))?.click());
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1500);
  await page.evaluate(() => document.querySelector("[data-as-close]")?.click());
  await tapSection("lista");
  await page.waitForSelector(".pv-nv-vaccino", { timeout: 20000 });
  await wait(900);
  const state1 = await page.evaluate(() => {
    const text = document.querySelector("#pv-nuova-schermata")?.textContent || "";
    const links = [...document.querySelectorAll(".pv-nv-vaccino a")].map((a) => a.href);
    return { cards: document.querySelectorAll(".pv-nv-vaccino").length,
      heading: text.includes("Da preparare · Vaccini Ghana"), gruppo: text.includes("Gruppo"),
      telefono: text.includes("Solo questo telefono"),
      contents: ["Prenota il Counseling", "via delle Magnolie 1", "Febbre gialla", "meningococco ACWY", "antimalarica", "co-pagamento"].every((x) => text.includes(x)),
      links, personal: text.includes("Passaporto: controlla la validità"),
      reflux: text.includes("NOTA-REFLUSSO-SEGRETA-QA") };
  });
  ok("sei voci Gruppo in Lista Da preparare", state1.cards === 6 && state1.heading && state1.gruppo && state1.telefono && state1.contents, JSON.stringify(state1));
  ok("link PrenotaSalute e telefoni", state1.links.some((x) => x.startsWith("https://prenotasalute.regione.lombardia.it/"))
    && state1.links.includes("tel:+3902999599") && state1.links.includes("tel:+39800638638"), JSON.stringify(state1.links));
  ok("lista personale resta, reflusso assente in Lista", state1.personal && !state1.reflux);
  await auditSection("vaccini scuro 390");
  await shot("01-vaccini-scuro-390");
  const tap = await tapReal('[data-nv-vaccino="febbre-gialla"]');
  ok("spunta toccabile in centro", tap?.hitOk, JSON.stringify(tap));
  await wait(500);
  const ticked = await page.evaluate(() => ({
    pressed: document.querySelector('[data-nv-vaccino="febbre-gialla"]')?.getAttribute("aria-pressed"),
    text: document.querySelector("#pv-nuova-schermata")?.textContent.includes("1 di 6 fatte per te"),
    stored: localStorage.getItem("pv-vaccini-ghana-v1:qa-trip-1") || "",
  }));
  ok("spunta visibile e salvata solo telefono", ticked.pressed === "true" && ticked.text && ticked.stored.includes("febbre-gialla"), JSON.stringify(ticked));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1000);
  await tapSection("lista");
  await page.waitForSelector(".pv-nv-vaccino", { timeout: 20000 });
  ok("spunta resta dopo riapertura", await page.evaluate(() =>
    document.querySelector('[data-nv-vaccino="febbre-gialla"]')?.getAttribute("aria-pressed") === "true"));
  await shot("02-vaccini-spunta-scuro-390");
  // Vedi come un amico: info Gruppo sì, personali/reflusso no, spunta anteprima non salva
  await tapSection("gruppo");
  await wait(600);
  await page.evaluate(() => document.querySelector('[data-nv="preview-viewer"]')?.click());
  await wait(900);
  await tapSection("lista");
  await page.waitForSelector(".pv-nv-vaccino", { timeout: 20000 });
  await wait(700);
  const friend = await page.evaluate(() => {
    const t = document.querySelector("#pv-nuova-schermata")?.textContent || "";
    return { cards: document.querySelectorAll(".pv-nv-vaccino").length,
      vaccini: t.includes("Da preparare · Vaccini Ghana") && t.includes("Febbre gialla"),
      gruppo: t.includes("Gruppo"), reflux: t.includes("NOTA-REFLUSSO-SEGRETA-QA"),
      personal: t.includes("Passaporto: controlla la validità"),
      pressed: document.querySelector('[data-nv-vaccino="febbre-gialla"]')?.getAttribute("aria-pressed") };
  });
  ok("Vedi come amico: vaccini Gruppo senza personali/reflusso",
    friend.cards === 6 && friend.vaccini && friend.gruppo && !friend.reflux && !friend.personal && friend.pressed === "false",
    JSON.stringify(friend));
  await tapReal('[data-nv-vaccino="prenota-counseling"]');
  await wait(500);
  const previewTick = await page.evaluate(() => ({
    pressed: document.querySelector('[data-nv-vaccino="prenota-counseling"]')?.getAttribute("aria-pressed"),
    stored: localStorage.getItem("pv-vaccini-ghana-v1:qa-trip-1") || "",
  }));
  ok("spunta anteprima visibile ma non salvata", previewTick.pressed === "true"
    && !previewTick.stored.includes("prenota-counseling"), JSON.stringify(previewTick));
  await shot("03-vaccini-amico-scuro-390");
  await page.evaluate(() => document.querySelector('[data-nv="preview-exit"]')?.click());
  await wait(700);
  // Chiaro 390
  await page.evaluate(() => localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "light" })));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1000);
  await tapSection("lista");
  await page.waitForSelector(".pv-nv-vaccino", { timeout: 20000 });
  await wait(800);
  await auditSection("vaccini chiaro 390");
  await shot("04-vaccini-chiaro-390");
  // Scuro Extra 360
  await page.evaluate(() => { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: "dark" }));
    localStorage.setItem("viavia-text-size-v1", JSON.stringify({ size: "extra" })); });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(1000);
  await tapSection("lista");
  await page.waitForSelector(".pv-nv-vaccino", { timeout: 20000 });
  await wait(800);
  await auditSection("vaccini scuro Extra 360");
  ok("overflow 360 Extra", (await overflow()) <= 1);
  await shot("05-vaccini-scuro-extra-360");
  ok("dati fixture intatti", trip.stops.length === 3 && trip.expenses.length === 2 && trip.checklist.length === 19);
} catch (err) {
  console.log("QA-ERROR", err?.stack || err);
  ok("QA completata senza eccezioni", false);
}
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\nQA vaccini Ghana: ${results.length - failed.length}/${results.length} PASS, screenshot ${shotsOk}`);
if (failed.length) process.exit(1);
