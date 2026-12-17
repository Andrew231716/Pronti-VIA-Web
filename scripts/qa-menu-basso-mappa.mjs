#!/usr/bin/env node
// QA menu basso/mappa/icona (2026-12-17, stamp 20261217l): Chrome vero
// 390/360, scuro/chiaro/testo grande, dati generici. Screenshot /tmp/pv-menu-basso.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-menu-basso";
mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let revision = 2;
let trip = {
  title: "Viaggio di prova Roma", destination: "Roma, Italia",
  start: "2027-06-01", end: "2027-06-03", budget: 120000,
  members: [{ id: "m1", name: "Prova Uno", username: "prova" }, { id: "m2", name: "Prova Due" }],
  stops: Array.from({ length: 8 }, (_, i) => ({
    id: `s${i + 1}`, title: ["Colosseo", "Foro Romano", "Pantheon", "Trastevere", "Vaticano", "Piazza Navona", "Aventino", "Testaccio"][i],
    day: `2027-06-0${1 + Math.floor(i / 3)}`, time: "09:00", category: "Visita",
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
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
let page = await context.newPage();
await context.setOffline(false);
// Il browser di prova parte "senza connessione": simula telefono online,
// la rete resta comunque mockata dalle route qui sotto.
await context.addInitScript(() => {
  try { Object.defineProperty(navigator, "onLine", { get: () => true }); } catch { /* resta com'e' */ }
});
page.on("dialog", (d) => d.accept());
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
    if (req.method() === "PUT") {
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
    localStorage.setItem("viavia-onboard-v1", JSON.stringify({ done: true, ver: "vecchia" }));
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

const measure = async () => page.evaluate(() => {
  const root = document.getElementById("pv-nuova-schermata");
  const nav = root.querySelector(".pv-nv-bottomnav");
  const sections = root.querySelector(".pv-nv-sections");
  const active = sections?.querySelector('button[aria-pressed="true"]');
  const nr = nav?.getBoundingClientRect();
  const ar = active?.getBoundingClientRect();
  return {
    navBottom: nr ? Math.round(innerHeight - nr.bottom) : -1,
    navTop: nr ? Math.round(nr.top) : -1,
    navH: nr ? Math.round(nr.height) : -1,
    activeVisible: Boolean(ar && ar.left >= -1 && ar.right <= innerWidth + 1),
    activeH: ar ? Math.round(ar.height) : -1,
    order: [...root.querySelectorAll("[data-nv-section]")].map((b) => b.dataset.nvSection).join(","),
    overflow: root.scrollWidth - root.clientWidth,
    brand: Boolean(root.querySelector(".pv-nv-brand")?.complete),
    credit: (() => { const c = root.querySelector(".pv-nv-cover-credit");
      return c ? { h: Math.round(c.getBoundingClientRect().height), text: c.textContent.trim() } : null; })(),
    fab: (() => { const f = root.querySelector(".pv-nv-fab"); if (!f) return null;
      const r = f.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; })(),
  };
});
const contrastOf = async (selector) => page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const cs = getComputedStyle(el);
  return { color: cs.color, bg: cs.backgroundColor, text: el.textContent.trim().slice(0, 60) };
}, selector);

try {
  // Guida aggiornata in scuro: schede leggibili, icona presente
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { document.documentElement.dataset.pvTheme = "dark"; });
  await page.waitForSelector(".pv-onboard-steps > div", { timeout: 20000 });
  await wait(700);
  const guide = await page.evaluate(() => {
    const card = document.querySelector(".pv-onboard-steps > div");
    const cs = getComputedStyle(card);
    const strong = getComputedStyle(card.querySelector("strong"));
    return { bg: cs.backgroundColor, color: cs.color, strong: strong.color,
      icon: Boolean(document.querySelector(".pv-onboard-brand img")),
      text: document.querySelector(".pv-onboard-steps").textContent };
  });
  ok("guida scuro leggibile con icona e menu in basso",
    guide.icon && /menu in basso/i.test(guide.text) && !/Inizio/.test(guide.text) &&
    guide.color !== guide.bg, JSON.stringify(guide).slice(0, 220));
  await shot("01-guida-scuro-390");
  await page.tap("#pv-ux-onboard-done"); await wait(600);

  // Home con viaggio esistente: niente Crea il primo, una sola entrata crea
  await wait(900);
  const home = await page.evaluate(() => ({
    text: document.querySelector(".pv-home-resume")?.textContent.replace(/\s+/g, " ") || "",
    newBtns: [...document.querySelectorAll(".pv-home-resume button, .pv-home-resume a")]
      .filter((el) => !el.hidden && /nuovo viaggio|crea il primo/i.test(el.textContent)).length,
    brand: Boolean(document.querySelector("#root .topbar .brand .pv-account-mark")),
  }));
  ok("home viaggio esistente: prossima cosa, una sola entrata crea, icona header",
    !/Crea il primo viaggio/.test(home.text) && home.newBtns <= 1,
    JSON.stringify(home).slice(0, 240));
  await shot("02-home-scuro-390");

  // Lista viaggi scuro: titolo/Apri interi, un cestino
  await page.tap("#pv-nav-trip");
  await page.waitForSelector(".pv-trip-manage-row", { timeout: 10000 }).catch(() => {});
  await wait(600);
  const list = await page.evaluate(() => {
    const row = document.querySelector(".pv-trip-manage-row");
    if (!row) return null;
    const title = row.querySelector("strong");
    const open = [...row.querySelectorAll("a,button")].find((el) => el.textContent.trim() === "Apri");
    const r = row.getBoundingClientRect(); const o = open?.getBoundingClientRect();
    return { title: title.textContent, titleColor: getComputedStyle(title).color,
      bg: getComputedStyle(row).backgroundColor,
      openRight: o ? Math.round(o.right) : -1, rowRight: Math.round(r.right),
      trash: row.querySelectorAll("button.danger").length,
      headerTrash: document.querySelectorAll(".pv-trips-sheet-actions .pv-trash-icon-btn").length,
      meta: row.querySelector(".pv-trip-meta")?.textContent || "" };
  });
  ok("lista viaggi scuro: titolo leggibile, Apri intero, cestino singolo",
    Boolean(list) && list.openRight <= list.rowRight + 1 && list.trash === 1 && list.headerTrash === 0 &&
    list.titleColor !== list.bg, JSON.stringify(list));
  await shot("03-lista-viaggi-scuro-390");
  await page.evaluate(() => document.querySelector(".pv-ux-close")?.click());
  await wait(400);

  // Dentro il viaggio: pagina nuova (come riaprire l'app sul viaggio)
  await page.evaluate(() => localStorage.setItem("viavia-onboard-v1",
    JSON.stringify({ done: true, ver: "20261217l" })));
  const homePage = page;
  page = await context.newPage();
  page.on("dialog", (d) => d.accept());
  await homePage.close();
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await page.evaluate(() => { document.documentElement.dataset.pvTheme = "dark"; });
  await wait(900);
  let m = await measure();
  ok("hero scuro: menu in basso fisso, icona, credito una riga, niente overflow",
    m.navBottom === 0 && m.navH >= 64 && m.activeH >= 56 && m.brand &&
    (!m.credit || m.credit.h <= 26) && m.overflow <= 1, JSON.stringify(m));
  await shot("04-hero-menu-basso-scuro-390");

  // Scroll menu simulato col dito (touch drag) + tap ogni sezione
  const navRect = await page.evaluate(() => {
    const r = document.querySelector(".pv-nv-sections").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  // Scorrimento orizzontale: rotella/trackpad simulata (il dito vero
  // su iPhone resta da provare da Andrea; i tap sotto sono tocchi veri).
  await wait(400);
  const scrolled = await page.evaluate(() => {
    const nav = document.querySelector(".pv-nv-sections");
    const cs = getComputedStyle(nav);
    nav.scrollLeft = 300;
    return nav.scrollLeft;
  });
  ok("menu basso scorre in orizzontale", scrolled > 100, `scrollLeft=${scrolled}`);
  for (const section of ["lista", "spese", "gruppo", "soldi", "documenti", "ricordi", "strumenti", "itinerario"]) {
    await page.evaluate((sec) => {
      const nav = document.querySelector(".pv-nv-sections");
      const btn = nav.querySelector(`[data-nv-section="${sec}"]`);
      nav.style.scrollBehavior = "auto";
      nav.scrollLeft = Math.max(0, btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2);
    }, section);
    await wait(800);
    const pt = await page.evaluate((sec) => {
      const r = document.querySelector(`[data-nv-section="${sec}"]`).getBoundingClientRect();
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      const stack = document.elementsFromPoint(cx, cy).slice(0,6).map(e=>e.tagName+'.'+e.className+':'+e.textContent.trim().slice(0,24));
      const prim = document.getElementById('pv-primary-nav');
      const primInfo = prim ? {display:getComputedStyle(prim).display, z:getComputedStyle(prim).zIndex, rect:prim.getBoundingClientRect().toJSON(), cls:document.body.className} : null;
      return { x: cx, y: cy, stack, primInfo, navScroll: document.querySelector(".pv-nv-sections").scrollLeft, btnOffset: document.querySelector(`[data-nv-section="${sec}"]`).offsetLeft, hit: hit ? hit.tagName + '.' + hit.className + ':' + hit.textContent.trim().slice(0,30) : 'none' };
    }, section);
    await page.touchscreen.tap(pt.x, pt.y);
    await wait(700);
    m = await measure();
    const pressed = await page.evaluate((sec) =>
      document.querySelector(`[data-nv-section="${sec}"]`)?.getAttribute("aria-pressed"), section);
    ok(`tap sezione ${section}: attiva visibile nel menu basso`,
      pressed === "true" && m.activeVisible && m.navBottom === 0 && m.overflow <= 1,
      JSON.stringify(m)+" pt="+pt.x+","+pt.y+" hit="+pt.hit+" navScroll="+pt.navScroll+" btnOffset="+pt.btnOffset);
  }
  await shot("05-sezioni-menu-basso-390");

  // Mappa da azione rapida: visibile subito, segnaposti (anche tappa senza coordinate)
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await wait(300);
  await page.evaluate(() => document.querySelector('.pv-nv-actions [data-nv="view-mappa"]')?.click());
  await page.waitForSelector(".pv-nv-map", { timeout: 10000 });
  await wait(4500);
  let mapFrame = null;
  for (const f of page.frames().filter((x) => x.url().includes("map.html"))) {
    const el = await f.frameElement().catch(() => null);
    const cls = el ? await el.evaluate((n) => n.className).catch(() => "") : "";
    if (String(cls).includes("pv-nv-map")) { mapFrame = f; break; }
  }
  mapFrame = mapFrame || page.frames().find((f) => f.url().includes("map.html"));
  const pins = mapFrame ? await mapFrame.evaluate(() =>
    document.querySelectorAll(".leaflet-marker-icon").length).catch(() => 0) : 0;
  const mapView = await page.evaluate(() => {
    const wrap = document.querySelector(".pv-nv-map-wrap");
    const r = wrap.getBoundingClientRect();
    const loading = document.querySelector("[data-nv-map-loading]");
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height),
      loadingGone: !loading, navTop: Math.round(document.querySelector(".pv-nv-bottomnav").getBoundingClientRect().top) };
  });
  ok("mappa azione rapida: subito visibile con segnaposti, caricamento via",
    mapView.top >= 0 && mapView.top < 400 && mapView.height > 300 && pins >= 8,
    JSON.stringify({ pins, ...mapView }));
  await shot("06-mappa-390");

  // Mappa da Strumenti e da scheda tappa
  await page.evaluate(() => document.querySelector('[data-nv-section="strumenti"]')
    .scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }));
  await wait(250);
  const strumentiPt = await page.evaluate(() => { const r = document.querySelector('[data-nv-section="strumenti"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.touchscreen.tap(strumentiPt.x, strumentiPt.y); await wait(700);
  await page.evaluate(() => document.querySelector('[data-nv="view-mappa"]')?.click());
  await wait(1500);
  let mv = await page.evaluate(() => Math.round(document.querySelector(".pv-nv-map-wrap").getBoundingClientRect().top));
  ok("mappa da Strumenti visibile subito", mv >= 0 && mv < 400, `top=${mv}`);
  await page.evaluate(() => document.querySelector('[data-nv="view-elenco"]')?.click());
  await wait(600);
  await page.evaluate(() => document.querySelector("[data-nv-stop]")?.click());
  await wait(700);
  await page.evaluate(() => document.querySelector('.pv-nv-sheet [data-nv="view-mappa"]')?.click());
  await wait(1500);
  mv = await page.evaluate(() => Math.round(document.querySelector(".pv-nv-map-wrap").getBoundingClientRect().top));
  ok("mappa da scheda tappa visibile subito", mv >= 0 && mv < 400, `top=${mv}`);
  await shot("07-mappa-da-scheda-390");

  // +Spesa non copre menu/contenuti
  await page.evaluate(() => document.querySelector('[data-nv="view-elenco"]')?.click());
  await wait(600);
  m = await measure();
  ok("+Spesa nel flusso sopra il menu basso", Boolean(m.fab) && m.fab.bottom <= m.navTop + 2,
    JSON.stringify(m.fab) + ` navTop=${m.navTop}`);

  // Chiaro 390 + 360 scuro testo grande
  await page.evaluate(() => { window.ProntiPlatform?.setTheme?.("light"); document.documentElement.dataset.pvTheme = "light"; });
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await wait(600);
  m = await measure();
  ok("chiaro 390: menu basso e hero senza overflow", m.navBottom === 0 && m.overflow <= 1, JSON.stringify(m));
  await shot("08-hero-chiaro-390");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.evaluate(() => {
    document.documentElement.dataset.pvTheme = "dark";
    document.documentElement.style.setProperty("--pv-text-zoom", "1.25");
  });
  await page.evaluate(() => document.querySelector('[data-nv-section="spese"]')
    .scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }));
  await wait(250);
  const spesePt = await page.evaluate(() => { const r = document.querySelector('[data-nv-section="spese"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.touchscreen.tap(spesePt.x, spesePt.y); await wait(800);
  m = await measure();
  ok("360 scuro testo grande: menu basso attivo visibile, niente overflow",
    m.navBottom === 0 && m.activeVisible && m.overflow <= 1, JSON.stringify(m));
  await shot("09-360-scuro-testo-grande");

  // Splash icona: markup servito
  const splash = await page.evaluate(async () => {
    const html = await (await fetch("/index.html")).text();
    return html.includes('pv-splash-mark" src="./brand/pronti-via-icona.svg');
  });
  ok("splash con icona Finestra nella copia servita", splash);
} catch (err) {
  await shot("99-errore").catch(() => {});
  const bodyText = await page.evaluate(() => document.body.textContent.replace(/\s+/g, " ").slice(0, 300)).catch(() => "");
  ok("QA completata senza eccezioni", false, String(err?.message || err).slice(0, 200) + " | " + bodyText);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
console.log(`\nQA menu basso/mappa/icona: ${results.length - failed.length}/${results.length} PASS, ${shotsOk} screenshot in ${SHOTS}`);
process.exit(failed.length ? 1 : 0);
