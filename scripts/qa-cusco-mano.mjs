#!/usr/bin/env node
// QA mano di Cusco attaccata (20261228l): frame reali del saluto a tempi
// cercati (estremi inclusi), 390/360 Chiaro/Scuro, dati generici.
// Screenshot /tmp/pv-cusco-mano. Non prova: iPhone reale, tastiera iOS.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-cusco-mano";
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
  await wait(600);
  const info = () => page.evaluate(() => {
    const b = document.querySelector(".pv-nv-cusco-bubble");
    const ring = b?.querySelector(".pv-nv-cusco-ring");
    const arm = b?.querySelector(".pv-cusco-arm");
    const name = b?.querySelector(".pv-nv-cusco-name");
    const nav = [...document.querySelectorAll(".pv-nv-bottomnav, #pv-primary-nav")].find((e) => e.getBoundingClientRect().height > 0);
    const r = b?.getBoundingClientRect(), rr = ring?.getBoundingClientRect(),
      nr = nav?.getBoundingClientRect(), lab = name?.getBoundingClientRect();
    const layers = [...(b?.querySelectorAll(".pv-cusco-char image") || [])]
      .map((i) => (i.getAttribute("clip-path") || "base").replace(/.*-([a-z]+)\)/, "$1"));
    return { exists: Boolean(b), mood: b?.dataset.mood, x: r?.x, y: r?.y, w: r?.width, h: r?.height,
      bottom: r?.bottom, right: r?.right, ringW: rr?.width, navTop: nr?.top,
      labelBottom: lab?.bottom, labelLeft: lab?.left, labelRight: lab?.right, labelText: name?.textContent,
      armAnim: arm ? getComputedStyle(arm).animationName : "",
      origin: arm ? getComputedStyle(arm).transformOrigin : "",
      chars: document.querySelectorAll(".pv-nv-cusco-bubble .pv-cusco-char").length,
      layers,
      overflow: document.getElementById("pv-nuova-schermata").scrollWidth -
        document.getElementById("pv-nuova-schermata").clientWidth };
  });
  let i0 = await info();
  ok("pallino saluta, un personaggio, strati braccio poi manica ferma sopra la base",
    i0.exists && i0.mood === "greeting" && i0.chars === 1 && /pv-cusco-wave/.test(i0.armAnim) &&
    i0.layers.indexOf("arm") > -1 && i0.layers.indexOf("sleeve") === i0.layers.indexOf("arm") + 1 &&
    i0.labelText === "Cusco" && i0.labelBottom <= i0.bottom + 1 && i0.overflow <= 1,
    JSON.stringify(i0));
  // Anteprima grande dello stesso SVG/CSS per vedere mano e giunto nei frame.
  await page.evaluate(() => {
    const svg = document.querySelector(".pv-nv-cusco-bubble .pv-cusco-char").outerHTML;
    const d = document.createElement("div");
    d.id = "qa-cusco-grande"; d.dataset.mood = "greeting";
    d.style.cssText = "position:fixed;left:8px;top:70px;width:300px;height:300px;z-index:999999;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35)";
    d.innerHTML = svg; document.body.appendChild(d);
  });
  await wait(300);
  const frameAt = async (t, name) => {
    const m = await page.evaluate((ms) => {
      const root = document.getElementById("qa-cusco-grande");
      for (const a of root.getAnimations({ subtree: true })) {
        a.pause();
        const dur = a.effect?.getTiming?.().duration || 0;
        a.currentTime = dur && dur <= 700 ? ms : 0;
      }
      const arm = root.querySelector(".pv-cusco-arm");
      const cs = getComputedStyle(arm);
      const mat = new DOMMatrixReadOnly(cs.transform);
      const angle = Math.atan2(mat.b, mat.a) * 180 / Math.PI;
      const bb = arm.getBBox();
      return { angle, origin: cs.transformOrigin, bbox: { x: bb.x, y: bb.y, w: bb.width, h: bb.height } };
    }, t);
    await wait(120);
    const box = await page.evaluate(() => {
      const r = document.getElementById("qa-cusco-grande").getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    });
    const buf = await page.screenshot({ path: `${SHOTS}/${name}.png`, clip: box, timeout: 10000 });
    shotsOk++;
    console.log(`FRAME ${name} t=${t} angolo=${m.angle.toFixed(1)} origine=${m.origin}`);
    return { ...m, buf };
  };
  const frames = [];
  for (const [t, name] of [[0, "frame-1-estremo-fuori"], [145, "frame-2-meta"], [290, "frame-3-estremo-dentro"], [435, "frame-4-meta"], [579, "frame-5-ritorno"]]) {
    frames.push(await frameAt(t, name));
  }
  ok("frame saluto: angoli estremi e intermedi veri, perno fisso nella manica",
    Math.abs(frames[0].angle + 10) < 1.5 && Math.abs(frames[2].angle - 9) < 1.5 &&
    Math.abs(frames[1].angle) < 3 && frames.every((f) => f.origin === frames[0].origin) &&
    !frames[0].buf.equals(frames[1].buf) && !frames[1].buf.equals(frames[2].buf) && !frames[2].buf.equals(frames[3].buf),
    frames.map((f) => f.angle.toFixed(1)).join(",") + " " + frames[0].origin);
  await page.evaluate(() => document.getElementById("qa-cusco-grande")?.remove());
  // 390 Scuro e Chiaro, 360 Scuro e Chiaro: pallino intero sopra il menu.
  for (const [w, theme] of [[390, "dark"], [390, "light"], [360, "dark"], [360, "light"]]) {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 800 });
    await page.evaluate((t) => { document.documentElement.dataset.pvTheme = t; }, theme);
    await wait(500);
    const inf = await info();
    ok(`${w} ${theme === "dark" ? "Scuro" : "Chiaro"}: pallino ed etichetta interi nello schermo sopra area menu`,
      inf.right <= w && inf.bottom <= (w === 390 ? 844 : 800) - 80 && inf.labelBottom <= inf.bottom + 1 &&
      inf.labelLeft >= inf.x - 1 && inf.labelRight <= inf.right + 1 && inf.overflow <= 1,
      JSON.stringify({ right: inf.right, bottom: inf.bottom, navTop: inf.navTop }));
    await shot(`pallino-${w}-${theme}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  // Tap: apre Cusco (Idee), secondo tap felice che saluta.
  await page.evaluate(() => document.querySelector(".pv-nv-cusco-bubble")?.click());
  await page.waitForSelector(".pv-nv-idea", { timeout: 15000 });
  await wait(400);
  let tabs = await page.evaluate(() =>
    [...document.querySelectorAll("[data-nv-pronty-tab]")].map((x) => x.textContent.trim()));
  ok("tap pallino apre Cusco Idee/Chiedi/Lingua", tabs.join(",") === "Idee,Chiedi,Lingua", tabs.join(","));
  await page.evaluate(() => document.querySelector(".pv-nv-cusco-bubble")?.click());
  await wait(300);
  i0 = await info();
  ok("tap in Cusco: felice, braccio saluta", i0.mood === "happy" && /pv-cusco-wave/.test(i0.armAnim), JSON.stringify({ mood: i0.mood, armAnim: i0.armAnim }));
  await shot("pallino-felice-390");
  // Riduci movimento: personaggio fermo.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".pv-nv-cusco-bubble", { timeout: 20000 });
  await wait(500);
  i0 = await info();
  ok("Riduci movimento: braccio fermo", i0.armAnim === "none", JSON.stringify({ armAnim: i0.armAnim }));
  await shot("pallino-movimento-ridotto");
  ok("dati di prova intatti", trip.stops.length === 8 && trip.checklist.length === 2, `stops ${trip.stops.length}`);
} catch (err) {
  ok("QA mano Cusco senza eccezioni", false, String(err?.message || err).slice(0, 400));
  await shot("99-errore");
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\nQA mano Cusco: ${results.length - failed}/${results.length} PASS, screenshot ${shotsOk}`);
await browser.close();
process.exit(failed ? 1 : 0);
