#!/usr/bin/env node
// QA contrasto+sticker Cusco (20261229b): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/home/hatch/workspace/pronti-via-qa-contrasto-sticker-20261229";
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


const contrasto = {};
try {
  const section = async (sec) => { await page.evaluate((x)=>{const b=document.querySelector(`[data-nv-section="${x}"]`); if(b) b.click(); else {document.querySelector('[data-nv="nav-more"]')?.click(); setTimeout(()=>document.querySelector(`[data-nv-section="${x}"]`)?.click(),50);} },sec); await wait(900); };
  // Misura renderizzata: testo visibile contro fondo effettivo (antenati
  // compositi; gradienti = fermata peggiore; foto = velo su foto bianca).
  const measure = async (key) => {
    const rows = await page.evaluate(() => {
      const parse = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null;
        const p = m[1].split(",").map((x) => parseFloat(x)); return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3]]; };
      const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const over = (fg, bg) => fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
      const bgOf = (el) => {
        // Sopra foto: fondo peggiore = velo/chip/credito su foto bianca.
        if (el.closest(".pv-nv-hero-txt,.pv-home-dest,.pv-home-chips,#pv-account-chip")) {
          let a = 0.78;
          if (el.closest(".pv-nv-cover-credit,.pv-account-chip-who,#pv-theme-toggle") || el.tagName === "SMALL") a = 0.85;
          if (el.closest(".pv-home-sheet")) a = null;
          if (a !== null) return { bg: [7, 51, 47].map((d) => a * d + (1 - a) * 255), photo: true };
        }
        let layers = [], node = el;
        while (node && node !== document.documentElement) {
          const cs = getComputedStyle(node);
          const img = cs.backgroundImage;
          if (img && img !== "none") {
            const stops = [...img.matchAll(/rgba?\([^)]+\)/g)].map((m) => parse(m[0])).filter(Boolean);
            if (/url\(/.test(img)) return { bg: null, photo: true };
            if (stops.length) layers.push({ stops });
          }
          const c = parse(cs.backgroundColor);
          if (c && c[3] > 0) layers.push({ stops: [c] });
          if (layers.some((l) => l.stops.every((s) => s[3] >= 0.99))) break;
          node = node.parentElement;
        }
        let candidates = [[255, 255, 255]];
        for (const l of layers.reverse()) {
          const next = [];
          for (const base of candidates) for (const s of l.stops) next.push(over(s, base));
          candidates = next.slice(0, 24);
        }
        return { bg: candidates, photo: false };
      };
      const out = [];
      for (const el of document.querySelectorAll("body *")) {
        const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ");
        if (!text) continue;
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || cs.visibility === "hidden" || cs.display === "none") continue;
        const color = parse(cs.color); if (!color) continue;
        const { bg, photo } = bgOf(el);
        if (!bg) { out.push({ text: text.slice(0, 50), cls: el.className?.toString().slice(0, 40), skipped: "foto-senza-velo" }); continue; }
        const bgs = Array.isArray(bg[0]) ? bg : [bg];
        const worst = Math.min(...bgs.map((b) => ratio(over([color[0], color[1], color[2], color[3] * parseFloat(cs.opacity || 1)], b), b)));
        const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight) || 400;
        const need = size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5;
        out.push({ text: text.slice(0, 50), cls: el.className?.toString().slice(0, 40), color: cs.color,
          ratio: Math.round(worst * 100) / 100, need, photo, pass: worst >= need,
          disabled: el.disabled === true || el.getAttribute("aria-disabled") === "true" });
      }
      return out;
    });
    contrasto[key] = rows;
    const fails = rows.filter((r) => r.pass === false && !r.disabled);
    console.log(`CONTRASTO ${key}: ${rows.length} testi, ${fails.length} sotto soglia` +
      (fails.length ? " :: " + fails.slice(0, 6).map((f) => `${f.ratio} ${f.cls} "${f.text}"`).join(" | ") : ""));
    return fails;
  };
  const combos = [[390, 844, "light", "1"], [390, 844, "dark", "1"],
    [360, 800, "light", "1.1875"], [360, 800, "dark", "1.1875"],
    [862, 825, "light", "1"], [862, 825, "dark", "1"]];
  let totalFails = 0;
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-home-resume", { timeout: 20000 }); await wait(1200);
  for (const [w, h, theme, zoom] of combos) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(([th, z]) => { document.documentElement.dataset.pvTheme = th;
      document.documentElement.style.setProperty("--pv-text-zoom", z); }, [theme, zoom]);
    await wait(400);
    const tag = `${w}-${theme}${zoom !== "1" ? "-extra" : ""}`;
    totalFails += (await measure(`${tag}/inizio`)).length;
    await shot(`${tag}-inizio-dopo`);
    // Foglio I tuoi viaggi + X
    await page.evaluate(() => document.querySelector("#pv-nav-trips")?.click()); await wait(900);
    totalFails += (await measure(`${tag}/viaggi`)).length;
    await shot(`${tag}-viaggi-dopo`);
    await page.evaluate(() => document.querySelector(".pv-ux-close")?.click()); await wait(500);
  }
  // Dentro il viaggio fittizio: hero + ogni sezione
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 }); await wait(1000);
  for (const [w, h, theme, zoom] of combos) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(([th, z]) => { document.documentElement.dataset.pvTheme = th;
      document.documentElement.style.setProperty("--pv-text-zoom", z); }, [theme, zoom]);
    const tag = `${w}-${theme}${zoom !== "1" ? "-extra" : ""}`;
    for (const sec of ["panoramica", "itinerario", "lista", "spese", "gruppo", "cibo", "soldi", "documenti", "ricordi", "strumenti", "pronty"]) {
      await section(sec);
      totalFails += (await measure(`${tag}/${sec}`)).length;
      if (sec === "panoramica" || sec === "cibo") await shot(`${tag}-${sec}-dopo`);
    }
  }
  ok("0 testi sotto soglia fondo pieno e foto luminosa (tutte sezioni/temi/larghezze)", totalFails === 0, `fails=${totalFails}`);
  // Foto luminosa e scura: hero con immagine bianca/nera forzata
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [theme, col] of [["light", "#ffffff"], ["light", "#000000"], ["dark", "#ffffff"]]) {
    await page.evaluate((th) => { document.documentElement.dataset.pvTheme = th;
      document.documentElement.style.setProperty("--pv-text-zoom", "1"); }, theme);
    await section("panoramica");
    await page.evaluate((c) => { const img = document.querySelector(".pv-nv-hero-img");
      if (img) { img.removeAttribute("srcset"); img.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='800' height='600' fill='${c}'/></svg>`); }
      scrollTo(0,0); document.querySelector("#pv-nuova-schermata")?.scrollTo(0,0); }, col);
    await wait(600);
    const fails = await measure(`foto-${col === "#ffffff" ? "luminosa" : "scura"}-${theme}`);
    ok(`hero foto ${col} tema ${theme} leggibile`, fails.length === 0, JSON.stringify(fails.slice(0, 3)));
    await shot(`390-hero-foto-${col === "#ffffff" ? "luminosa" : "scura"}-${theme}-dopo`);
  }
  // Sticker + bubble: DOM senza poligoni bianchi, fondo trasparente/carta
  const sticker = await page.evaluate(() => {
    const st = document.querySelector(".pv-cusco-sticker");
    const bub = document.querySelector(".pv-nv-cusco-bubble");
    const ring = document.querySelector(".pv-nv-cusco-ring");
    return { sticker: Boolean(st), bubble: Boolean(bub),
      whitePoly: Boolean(document.querySelector('.pv-cusco-sticker polygon[fill="#fff"],.pv-nv-cusco-bubble polygon[fill="#fff"]')),
      charBg: bub ? getComputedStyle(bub.querySelector(".pv-cusco-char")).backgroundColor : "",
      ringBg: ring ? getComputedStyle(ring).backgroundColor : "",
      armOrigin: bub ? getComputedStyle(bub.querySelector(".pv-cusco-arm")).transformOrigin : "" };
  });
  ok("bubble presente, niente poligoni bianchi, char trasparente", sticker.bubble && !sticker.whitePoly && /rgba\(0, 0, 0, 0\)/.test(sticker.charBg), JSON.stringify(sticker));
  const bubEl = await page.$(".pv-nv-cusco-bubble");
  if (bubEl) await bubEl.screenshot({ path: `${SHOTS}/bubble-cerchio-dopo.png` });
  // Sticker in sezione con stato vuoto (Documenti/Ricordi) o Pronty
  let stEl = null;
  for (const sec of ["documenti", "ricordi", "pronty", "lista"]) { await section(sec); stEl = await page.$(".pv-cusco-sticker"); if (stEl) break; }
  ok("sticker Cusco presente in una sezione", Boolean(stEl));
  if (stEl) { await stEl.evaluate((e)=>e.scrollIntoView({block:"center"})); await wait(500);
    const box = await stEl.boundingBox();
    if (box) await page.screenshot({ path: `${SHOTS}/sticker-elemento-dopo.png`,
      clip: { x: Math.max(0, box.x - 30), y: Math.max(0, box.y - 30), width: box.width + 60, height: box.height + 60 } }); }
  // Viaggio fittizio cancellato e verificato senza residui
  await page.evaluate(() => document.querySelector("#pv-nav-home")?.click()); await wait(1200);
  await page.evaluate(() => document.querySelector("#pv-nav-trips")?.click()); await wait(1000);
  await page.evaluate(() => { const b = document.querySelector(".pv-trip-manage-row [data-del],[data-del]"); b?.click(); }); await wait(900);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^(Elimina|Cancella|Conferma)/.test(x.textContent.trim())); b?.click(); }); await wait(1600);
  const info = await page.evaluate(() => ({ recent: localStorage.getItem("viavia-recent-links-v1") || "", local: localStorage.getItem("viavia-local-trips-v1") || "" }));
  ok("viaggio fittizio cancellato nessun residuo", trip === null && !info.recent.includes("qa-trip-1") && !info.local.includes("qa-trip-1"), JSON.stringify(info).slice(0, 200));
} catch (err) {
  ok("QA contrasto+sticker senza eccezioni", false, String(err?.message || err).slice(0, 600));
  await shot("99-errore");
}
writeFileSync(`${SHOTS}/contrasto-dopo.json`, JSON.stringify(contrasto, null, 1));
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA contrasto+sticker: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk} in ${SHOTS}`);
await browser.close();
process.exit(failed ? 1 : 0);
