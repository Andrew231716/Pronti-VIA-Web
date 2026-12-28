#!/usr/bin/env node
// QA animazione vera personaggio Cusco (20261228e): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-cusco-pallino.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-cusco-animazione";
mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let revision = 2;
let trip = {
  title: "Viaggio di prova Accra", destination: "Accra, Ghana",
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
    insurance: { product: "Polizza di prova", provider: "Compagnia Prova" },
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
  await page.waitForSelector(".pv-nv-cusco-bubble", { timeout: 10000 });
  await page.evaluate(() => { document.documentElement.dataset.pvTheme = "dark"; });
  await wait(500);
  const bubbleInfo = () => page.evaluate(() => {
    const b = document.querySelector(".pv-nv-cusco-bubble");
    const ring = b?.querySelector(".pv-nv-cusco-ring");
    const arm = b?.querySelector(".pv-cusco-arm");
    const head = b?.querySelector(".pv-cusco-head");
    const lid = b?.querySelector(".pv-cusco-lid");
    const name = b?.querySelector(".pv-nv-cusco-name");
    const nav = document.getElementById("pv-primary-nav");
    const r = b?.getBoundingClientRect(), rr = ring?.getBoundingClientRect(), nr = nav?.getBoundingClientRect(), lab = name?.getBoundingClientRect();
    const cs = b ? getComputedStyle(b) : null;
    const acs = arm ? getComputedStyle(arm) : null, hcs = head ? getComputedStyle(head) : null, lcs = lid ? getComputedStyle(lid) : null;
    return { exists: Boolean(b), mood: b?.dataset.mood, label: b?.getAttribute("aria-label"),
      x: r?.x, y: r?.y, w: r?.width, h: r?.height, bottom: r?.bottom, right: r?.right,
      ringW: rr?.width, ringH: rr?.height, navTop: nr?.top, navBottom: nr?.bottom,
      labelTop: lab?.top, labelBottom: lab?.bottom, labelLeft: lab?.left, labelRight: lab?.right, labelText: name?.textContent,
      anim: cs?.animationName, armAnim: acs?.animationName, headAnim: hcs?.animationName, lidAnim: lcs?.animationName,
      transform: cs?.transform, armTransform: acs?.transform, headTransform: hcs?.transform, lidTransform: lcs?.transform,
      dots: b ? getComputedStyle(b.querySelector(".pv-nv-cusco-dots")).display : "",
      count: document.querySelectorAll(".pv-nv-cusco").length,
      chars: document.querySelectorAll(".pv-nv-cusco-bubble .pv-cusco-char").length,
      overflow: document.getElementById("pv-nuova-schermata").scrollWidth - document.getElementById("pv-nuova-schermata").clientWidth };
  });
  let info = await bubbleInfo();
  ok("pallino fermo sopra menu, personaggio saluta con braccio e testa, etichetta intera",
    info.exists && Math.abs(info.ringW - info.ringH) <= 1 && info.ringW >= 64 && info.bottom + 4 <= info.navTop &&
    info.anim === "none" && /pv-cusco-wave/.test(info.armAnim) && /pv-cusco-head-wave/.test(info.headAnim) &&
    /pv-cusco-blink/.test(info.lidAnim) && info.mood === "greeting" && info.chars === 1 &&
    info.labelText === "Cusco" && info.labelBottom <= info.bottom + 1 && info.labelLeft >= info.x && info.labelRight <= info.right && info.overflow <= 1,
    JSON.stringify(info));
  // Frame reali: trasformazioni diverse nel tempo + clip screenshot diversi
  const frames = [], clips = [];
  for (let i = 0; i < 3; i++) {
    const f = await bubbleInfo(); frames.push(`${f.armTransform}|${f.headTransform}|${f.lidTransform}`);
    const clip = { x: Math.max(0, f.x - 18), y: Math.max(0, f.y - 18), width: f.w + 36, height: f.h + 48 };
    const buf = await page.screenshot({ path: `${SHOTS}/frame-${i + 1}.png`, clip, timeout: 10000 });
    clips.push(buf); shotsOk++;
    await wait(520);
  }
  ok("animazione visiva: frame e trasformazioni cambiano davvero",
    new Set(frames).size >= 2 && !clips[0].equals(clips[1]) && !clips[1].equals(clips[2]),
    frames.join(" // "));
  await shot("01-pallino-itinerario-scuro-390");
  // Scroll fino in fondo: pallino resta, ultima scheda non resta sotto pallino/menu
  await page.evaluate(() => { const el = document.getElementById("pv-nuova-schermata"); el.scrollTop = el.scrollHeight; window.scrollTo(0, document.body.scrollHeight); });
  await wait(700);
  info = await page.evaluate(() => {
    const b = document.querySelector(".pv-nv-cusco-bubble").getBoundingClientRect();
    const nav = document.getElementById("pv-primary-nav").getBoundingClientRect();
    const cards = [...document.querySelectorAll("#pv-nuova-schermata .pv-nv-card, #pv-nuova-schermata .pv-nv-sheet")];
    const last = cards[cards.length - 1]?.getBoundingClientRect();
    return { bubbleBottom: b.bottom, navTop: nav.top, lastBottom: last?.bottom, innerHeight };
  });
  ok("scroll in fondo: pallino visibile sopra menu, contenuto raggiungibile",
    info.bubbleBottom + 4 <= info.navTop && info.lastBottom <= info.navTop + 2, JSON.stringify(info));
  await shot("02-pallino-scroll-fondo-390");
  const tapSection = async (sec) => {
    await page.evaluate((x) => document.querySelector(`[data-nv-section="${x}"]`)
      .scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }), sec);
    await wait(300);
    const pt = await page.evaluate((x) => { const r = document.querySelector(`[data-nv-section="${x}"]`).getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sec);
    await page.touchscreen.tap(pt.x, pt.y); await wait(700);
  };
  for (const sec of ["spese", "lista", "gruppo"]) {
    await tapSection(sec);
    info = await bubbleInfo();
    ok(`pallino visibile in sezione ${sec}`, info.exists && info.bottom + 4 <= info.navTop, JSON.stringify({mood:info.mood,bottom:info.bottom,navTop:info.navTop}));
  }
  // Tap pallino da Gruppo: apre Cusco Idee, durante ricerca pensa con puntini
  await page.evaluate(() => document.querySelector(".pv-nv-cusco-bubble")?.click());
  await wait(450);
  info = await bubbleInfo();
  ok("tap pallino apre Cusco e pensa durante Idee", info.mood === "thinking" && info.dots === "flex" &&
    await page.evaluate(() => document.querySelector('[data-nv-section="pronty"]')?.getAttribute("aria-pressed") === "true"),
    JSON.stringify(info));
  await shot("03-pallino-pensa-idee-390");
  await page.waitForSelector(".pv-nv-idea", { timeout: 15000 });
  await wait(500);
  info = await page.evaluate(() => ({
    cuscoCount: document.querySelectorAll(".pv-nv-cusco").length,
    headImg: Boolean(document.querySelector(".pv-nv-pronty-head img")),
    tabs: [...document.querySelectorAll("[data-nv-pronty-tab]")].map((x) => x.textContent.trim()),
    text: document.querySelector("#pv-nuova-schermata").textContent.replace(/\s+/g, " "),
  }));
  ok("sezione Cusco: niente doppione grande, Idee Chiedi Lingua presenti",
    info.cuscoCount === 1 && !info.headImg && info.tabs.join(",") === "Idee,Chiedi,Lingua", JSON.stringify(info.tabs));
  await page.evaluate(() => document.querySelector(".pv-nv-cusco-bubble")?.click());
  await wait(350);
  info = await bubbleInfo();
  const hello = await page.evaluate(() => document.querySelector(".pv-nv-pronty-head")?.textContent.replace(/\s+/g, " "));
  ok("tap pallino in Cusco: felice e saluta", info.mood === "happy" && /Ciao Andrea! Pronto a partire/.test(hello), hello);
  await shot("04-pallino-cusco-idee-390");
  // Chiedi: pensa poi risponde
  await page.evaluate(() => document.querySelector('[data-nv-pronty-tab="chiedi"]')?.click());
  await wait(400);
  await page.fill("#pv-nv-pronty-input", "Dove mangiare di tipico?");
  await page.evaluate(() => document.querySelector("[data-nv-pronty-chat]")?.requestSubmit());
  await wait(450);
  info = await bubbleInfo();
  ok("Chiedi: pallino pensa con puntini", info.mood === "thinking" && info.dots === "flex", JSON.stringify(info));
  await page.waitForFunction(() => document.querySelector("#pv-nuova-schermata").textContent.includes("Consiglio di prova da Cusco"), null, { timeout: 10000 });
  await wait(350);
  info = await bubbleInfo();
  ok("Chiedi: risposta arrivata, Cusco felice", info.mood === "happy", JSON.stringify({mood:info.mood}));
  await shot("05-pallino-chiedi-390");
  await page.evaluate(() => document.querySelector('[data-nv-pronty-tab="lingua"]')?.click());
  await page.waitForFunction(() => document.querySelector("#pv-nuova-schermata").textContent.includes("Thank you"), null, { timeout: 15000 }).catch(() => {});
  info = await page.evaluate(() => ({ text: document.querySelector("#pv-nuova-schermata").textContent.replace(/\s+/g, " ") }));
  ok("Lingua funziona col pallino presente", /Thank you/.test(info.text) && /Grazie/.test(info.text), info.text.slice(0, 160));
  // Tastiera iOS simulata: visualViewport si restringe, menu e pallino spariscono
  await page.evaluate(() => document.querySelector('[data-nv-pronty-tab="chiedi"]')?.click());
  await wait(400);
  await page.evaluate(() => {
    const vv = { height: window.innerHeight - 320, offsetTop: 0, addEventListener() {}, removeEventListener() {} };
    try { Object.defineProperty(window, "visualViewport", { value: vv, configurable: true }); } catch { /* resta vero */ }
    document.querySelector("#pv-nv-pronty-input")?.focus();
    document.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  });
  await wait(500);
  info = await page.evaluate(() => ({
    kb: document.body.classList.contains("pv-keyboard-open"),
    bubble: getComputedStyle(document.querySelector(".pv-nv-cusco-bubble")).display,
    nav: getComputedStyle(document.getElementById("pv-primary-nav")).display,
    focused: document.activeElement?.id,
  }));
  ok("tastiera aperta: menu principale e pallino nascosti, campo attivo", info.kb && info.bubble === "none" && info.nav === "none" && info.focused === "pv-nv-pronty-input", JSON.stringify(info));
  await shot("05b-tastiera-senza-menu-pallino");
  await page.evaluate(() => {
    try { Object.defineProperty(window, "visualViewport", { value: { height: window.innerHeight, offsetTop: 0, addEventListener() {}, removeEventListener() {} }, configurable: true }); } catch { /* ok */ }
    document.activeElement?.blur();
    document.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  });
  await wait(500);
  info = await bubbleInfo();
  ok("tastiera chiusa: pallino e menu tornano", info.exists && info.bottom + 4 <= info.navTop, JSON.stringify({bottom:info.bottom,navTop:info.navTop}));
  // Trascinamento: si sposta, non apre/chiude per sbaglio, posizione salvata
  const before = await bubbleInfo();
  await page.mouse.move(before.x + before.w / 2, before.y + before.h / 2);
  await page.mouse.down();
  await page.mouse.move(before.x - 150, before.y - 220, { steps: 12 });
  await page.mouse.up();
  await wait(600);
  info = await bubbleInfo();
  const savedPos = await page.evaluate(() => localStorage.getItem("pv-cusco-pallino-pos-v1"));
  const stillCusco = await page.evaluate(() => document.querySelector('[data-nv-section="pronty"]')?.getAttribute("aria-pressed") === "true");
  ok("pallino trascinabile, posizione salvata, niente tap accidentale",
    before.x - info.x > 80 && before.y - info.y > 120 && Boolean(savedPos) && stillCusco,
    JSON.stringify({before:{x:before.x,y:before.y},after:{x:info.x,y:info.y},savedPos,stillCusco}));
  await shot("06-pallino-trascinato-390");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-nv-cusco-bubble", { timeout: 20000 });
  await wait(700);
  const afterReload = await bubbleInfo();
  ok("posizione pallino resta dopo riapertura", Math.abs(afterReload.x - info.x) <= 3 && Math.abs(afterReload.y - info.y) <= 3,
    JSON.stringify({before:{x:info.x,y:info.y},after:{x:afterReload.x,y:afterReload.y}}));
  // Form: pallino nascosto per non coprire pulsanti essenziali, torna dopo Annulla
  await page.evaluate(() => document.querySelector('[data-nv="add"]')?.click());
  await wait(700);
  info = await page.evaluate(() => ({ bubble: Boolean(document.querySelector(".pv-nv-cusco-bubble")),
    form: Boolean(document.querySelector(".pv-nv-form")) }));
  ok("form aperto: pallino nascosto, pulsanti liberi", info.form && !info.bubble, JSON.stringify(info));
  await shot("07-form-senza-pallino-390");
  await page.evaluate(() => document.querySelector('[data-nv="cancel-form"]')?.click());
  await wait(700);
  info = await bubbleInfo();
  ok("dopo Annulla il pallino torna", info.exists, JSON.stringify({mood:info.mood}));
  // Chiaro 390, poi 360 scuro testo Extra: dentro schermo, sopra menu, niente overflow
  await page.evaluate(() => { localStorage.removeItem("pv-cusco-pallino-pos-v1"); document.documentElement.dataset.pvTheme = "light"; });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-nv-cusco-bubble", { timeout: 20000 });
  await page.evaluate(() => { document.documentElement.dataset.pvTheme = "light"; });
  await wait(700);
  info = await bubbleInfo();
  ok("chiaro 390: pallino dentro schermo sopra menu", info.right <= 390 && info.bottom + 4 <= info.navTop && info.overflow <= 1, JSON.stringify(info));
  await shot("08-pallino-chiaro-390");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.evaluate(() => { document.documentElement.dataset.pvTheme = "dark";
    document.documentElement.style.setProperty("--pv-text-zoom", "1.25"); });
  await wait(800);
  info = await bubbleInfo();
  ok("360 scuro testo Extra: cerchio 64px sopra menu, etichetta intera, niente overflow",
    info.ringW <= 66 && info.right <= 360 && info.bottom + 4 <= info.navTop && info.labelBottom <= info.bottom + 1 && info.overflow <= 1, JSON.stringify(info));
  await shot("09-pallino-360-scuro-extra");
  // Movimento ridotto: animazioni ferme davvero
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-nv-cusco-bubble", { timeout: 20000 });
  await wait(600);
  info = await bubbleInfo();
  ok("Riduci movimento: personaggio fermo", info.armAnim === "none" && info.headAnim === "none" && info.lidAnim === "none", JSON.stringify(info));
  await shot("10-pallino-movimento-ridotto");
  ok("dati di prova intatti", trip.stops.length === 8 && trip.checklist.length === 2, `stops ${trip.stops.length}`);
} catch (err) {
  ok("QA Cusco animazione senza eccezioni", false, String(err?.message || err).slice(0, 400));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA Cusco animazione: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed ? 1 : 0);
