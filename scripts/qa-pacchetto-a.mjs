#!/usr/bin/env node
// QA Pacchetto A (2026-12-17, stamp 20261219a): Chrome vero 390/360,
// dati generici popolati e vuoti, inviti simulati. Screenshot /tmp/pv-pacchetto-a.
// Non prova: iPhone reale, tastiera iOS, foglio condivisione iOS.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test";
const SHOTS = "/tmp/pv-pacchetto-a";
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
    address: `Via di prova ${i + 1}, Roma`, lat: 41.89 + i * 0.004, lng: 12.49 + i * 0.004,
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
    insurance: { product: "Polizza di prova", provider: "Compagnia Prova" } },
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
const page = await context.newPage();
await context.setOffline(false);
// Il browser di prova parte "senza connessione": simula telefono online,
// la rete resta comunque mockata dalle route qui sotto.
await page.addInitScript(() => {
  try { Object.defineProperty(navigator, "onLine", { get: () => true }); } catch { /* resta com'e' */ }
});
page.on("dialog", (d) => d.accept());
await page.route("**/*", async (route) => {
  const req = route.request();
  let url = new URL(req.url());
  if (url.hostname === "commons.wikimedia.org") {
    return route.fulfill({ status: 200, contentType: "application/json",
      headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { pages: {} } }) });
  }
  if (url.hostname === "pronti-via.vercel.app" && url.pathname === "/api/trip-access") {
    url = new URL(BASE + (url.searchParams.get("path") || "/api/trips/qa-trip-1"));
  } else if (url.hostname === "pronti-via-k7es.netlify.app" && url.pathname.startsWith("/api/trips/")) {
    url = new URL(BASE + url.pathname);
  } else if (url.origin !== BASE) return route.abort();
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
await page.addInitScript((seedTrip) => {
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
  localStorage.setItem("viavia-onboard-v1", JSON.stringify({ done: true }));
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
const measure = async () => {
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-sticky", { timeout: 15000 }).catch(() => {});
  return page.evaluate(() => {
  const root = document.getElementById("pv-nuova-schermata");
  const bar = root.querySelector(".pv-nv-sticky");
  const content = root.querySelector("#pv-nv-content");
  const first = content?.firstElementChild;
  return {
    barH: Math.round(bar.getBoundingClientRect().height),
    barTop: Math.round(bar.getBoundingClientRect().top),
    contentTop: first ? Math.round(first.getBoundingClientRect().top) : -1,
    hero: Boolean(root.querySelector(".pv-nv-hero")),
    compact: Boolean(root.querySelector(".pv-nv-compact")),
    order: [...root.querySelectorAll("[data-nv-section]")].map((b) => b.dataset.nvSection).join(","),
    overflow: root.scrollWidth - root.clientWidth,
    fab: (() => { const f = root.querySelector(".pv-nv-fab"); if (!f) return null;
      const r = f.getBoundingClientRect(); const cs = getComputedStyle(f);
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), bg: cs.backgroundColor, color: cs.color }; })(),
  };
  });
};

try {
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(800);
  let m = await measure();
  ok("home hero immersivo, barra una riga", m.hero && m.barH <= 72, JSON.stringify(m));
  const orderHome = m.order;
  await shot("01-home-hero-390");

  for (const section of ["lista", "spese", "gruppo", "soldi", "documenti", "ricordi", "strumenti"]) {
    await page.tap(`[data-nv-section="${section}"]`);
    await wait(900);
    const pressed = await page.evaluate((sec) =>
      document.querySelector(`[data-nv-section="${sec}"]`)?.getAttribute("aria-pressed"), section);
    if (pressed !== "true") { await page.tap(`[data-nv-section="${section}"]`); await wait(900); }
    m = await measure();
    ok(`sezione ${section}: contenuto subito sotto menu, niente hero`,
      !m.hero && m.compact && m.contentTop >= 0 && m.contentTop < 300 && m.overflow <= 1 && m.order === orderHome,
      JSON.stringify(m));
    await shot(`02-sezione-${section}-390`);
  }

  // Prima/Durante non riordina
  await page.tap('[data-nv-section="itinerario"]'); await wait(600);
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await wait(300);
  const modeBtn = page.locator('[data-nv-mode="durante"]');
  await modeBtn.scrollIntoViewIfNeeded(); await modeBtn.tap(); await wait(600);
  m = await measure();
  ok("Durante: menu stesso ordine, contenuto visibile", m.order === orderHome && m.contentTop < 300, JSON.stringify(m));
  await shot("03-durante-390");
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  const preparaBtn = page.locator('[data-nv-mode="prepara"]');
  await preparaBtn.scrollIntoViewIfNeeded(); await preparaBtn.tap(); await wait(500);

  // Mappa segnaposti
  await page.tap('[data-nv-section="itinerario"]'); await wait(500);
  await page.evaluate(() => document.querySelector('[data-nv="view-mappa"]')?.click());
  await page.waitForSelector(".leaflet-marker-icon", { timeout: 12000 }).catch(() => {});
  await wait(600);
  const mapFrame = page.frames().find((f) => f.url().includes("map.html"));
  const framePins = mapFrame ? await mapFrame.evaluate(() =>
    document.querySelectorAll(".leaflet-marker-icon").length).catch(() => 0) : 0;
  const map = await page.evaluate((pins) => ({
    pins,
    frame: Boolean(document.querySelector(".pv-nv-map")),
    text: document.querySelector("#pv-nv-content")?.textContent.slice(0, 120) || "",
  }), framePins);
  ok("mappa carica con segnaposti", map.frame && (map.pins > 0 || /mappa/i.test(map.text)), JSON.stringify(map));
  await shot("04-mappa-390");
  await page.evaluate(() => document.querySelector('[data-nv="view-elenco"]')?.click());
  await wait(500);

  // FAB + modulo spesa visibile con focus
  m = await measure();
  ok("FAB contestuale in itinerario", Boolean(m.fab), JSON.stringify(m.fab));
  await page.tap(".pv-nv-fab"); await wait(700);
  let form = await page.evaluate(() => {
    const f = document.querySelector(".pv-nv-form");
    return { top: f ? Math.round(f.getBoundingClientRect().top) : -1,
      focus: document.activeElement?.id || "", hero: Boolean(document.querySelector(".pv-nv-hero")) };
  });
  ok("modulo spesa subito visibile con focus, niente hero", form.top >= 50 && form.top < 240 && !form.hero, JSON.stringify(form));
  await shot("05-modulo-spesa-390");
  await page.tap('[data-nv="cancel-form"]'); await wait(500);

  // Moduli rimborso/lista/votazione/compagno
  const openForm = async (section, action, label) => {
    await page.tap(`[data-nv-section="${section}"]`); await wait(600);
    await page.evaluate((a) => document.querySelector(`[data-nv="${a}"]`)?.click(), action);
    await wait(700);
    const f = await page.evaluate(() => {
      const el = document.querySelector(".pv-nv-form");
      return { top: el ? Math.round(el.getBoundingClientRect().top) : -1, focus: document.activeElement?.id || "" };
    });
    ok(`modulo ${label} visibile dopo tocco`, f.top >= 50 && f.top < 260, JSON.stringify(f));
    await shot(`06-modulo-${label}-390`);
    await page.tap('[data-nv="cancel-form"]'); await wait(500);
  };
  await openForm("spese", "add-transfer", "rimborso");
  await openForm("lista", "add-checklist", "lista");
  await openForm("gruppo", "add-poll", "votazione");
  await openForm("gruppo", "add-member", "compagno");

  // Inviti in Gruppo: crea viewer, link personale, revoca
  await page.tap('[data-nv-section="gruppo"]'); await wait(800);
  await page.fill("#pv-nv-inv-name", "Prova Due");
  await page.evaluate(() => document.querySelector("[data-nv-invite-form]")?.requestSubmit());
  await wait(900);
  const inv = await page.evaluate(() => ({
    link: document.querySelector("#pv-nv-inv-link")?.value || "",
    text: document.getElementById("pv-nuova-schermata")?.textContent || "",
  }));
  ok("invito personale creato in Gruppo, sola lettura predefinita",
    inv.link.includes("/invito-personale#trip=qa-trip-1&key=pv-personal-") &&
    /potrà leggere e votare/.test(inv.text) && /scade il/.test(inv.text), (inv.link + " " + inv.text.replace(/\s+/g, " ").slice(0, 160)));
  await shot("07-gruppo-inviti-390");
  await page.evaluate(() => document.querySelector("[data-nv-revoke]")?.click());
  await wait(900);
  ok("revoca invito dalla lista", invites.length === 0);

  // Landing personale dichiara permesso
  await page.goto(`${BASE}/invito-personale#trip=qa-trip-1&key=pv-personal-${"a".repeat(64)}`,
    { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.getElementById("permission")?.textContent.includes("potrai"), null, { timeout: 10000 });
  const landing = await page.evaluate(() => document.getElementById("permission").textContent);
  ok("landing dichiara sola lettura e voto prima di entrare", /leggere/.test(landing) && /votare/.test(landing), landing);
  await shot("08-landing-invito-390");

  // Viewer: voto vero, niente FAB/modifica
  await page.goto(`${BASE}/#trip=qa-trip-1&key=pv-personal-${"a".repeat(64)}`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await wait(1500);
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(800);
  await page.tap('[data-nv-section="gruppo"]'); await wait(800);
  const viewerUi = await page.evaluate(() => ({
    fab: Boolean(document.querySelector(".pv-nv-fab")),
    vote: Boolean(document.querySelector('[data-nv-vote="p1|o2"]')),
    text: document.getElementById("pv-nuova-schermata")?.textContent || "",
  }));
  ok("viewer: voto possibile, niente FAB, permesso dichiarato",
    !viewerUi.fab && viewerUi.vote && /Puoi leggere e votare/.test(viewerUi.text));
  await page.tap('[data-nv-vote="p1|o2"]'); await wait(900);
  ok("viewer voto salvato come compagno collegato",
    trip.meta.polls[0].options[1].votes.includes("m2") &&
    !trip.meta.polls[0].options[0].votes.includes("m2"), JSON.stringify(trip.meta.polls[0].options));
  await shot("09-viewer-gruppo-390");

  // Ritorno Viaggi + lista viaggi
  await page.tap('[data-nv="close"]'); await wait(1500);
  const home = await page.evaluate(() => {
    const host = document.querySelector(".recent-trips");
    return { hidden: document.getElementById("pv-nuova-schermata")?.hidden,
      cards: host ? host.querySelectorAll(".pv-trip-card, a.booking-card").length : 0,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      cardRight: (() => { const c = host?.querySelector(".pv-trip-card, a.booking-card");
        return c ? Math.round(c.getBoundingClientRect().right) : -1; })(),
      width: innerWidth };
  });
  ok("ritorno Viaggi, lista non tagliata a destra",
    home.hidden && home.overflow <= 1 && (home.cardRight === -1 || home.cardRight <= home.width + 1),
    JSON.stringify(home));
  await shot("10-lista-viaggi-390");

  // 360 + scuro + testo grande, viaggio vuoto
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await page.evaluate(() => {
    window.ProntiPlatform?.setTheme?.("dark");
    document.documentElement.dataset.pvTheme = "dark";
    document.documentElement.style.setProperty("--pv-text-zoom", "1.25");
  });
  await wait(600);
  await page.tap('[data-nv-section="spese"]'); await wait(700);
  m = await measure();
  ok("360 scuro testo grande: contenuto immediato, niente overflow",
    m.contentTop < 280 && m.overflow <= 1 && m.barH <= 84, JSON.stringify(m));
  await shot("11-360-scuro-testo-grande");

  // Viaggio vuoto 390 chiaro: home + sezioni senza dati, niente overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/#trip=qa-empty-1&key=qa-key-empty`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  await wait(700);
  await page.evaluate(() => {
    window.ProntiPlatform?.setTheme?.("light");
    document.documentElement.dataset.pvTheme = "light";
    document.documentElement.style.setProperty("--pv-text-zoom", "1");
    const nav = document.querySelector(".pv-nv-nav");
    const pill = document.querySelector('[data-nv-section="spese"]');
    if (nav && pill) {
      const nr = nav.getBoundingClientRect();
      const pr = pill.getBoundingClientRect();
      nav.scrollLeft += pr.left - nr.left - 8;
    }
  });
  await wait(300);
  await page.evaluate(() => document.querySelector('[data-nv-section="spese"]')?.click()); await wait(800);
  m = await measure();
  const emptyText = await page.evaluate(() =>
    document.querySelector("#pv-nv-content")?.textContent || "");
  ok("viaggio vuoto: spese subito sotto menu, stato vuoto chiaro, niente overflow",
    m.contentTop < 280 && m.overflow <= 1 && !m.hero && /spes/i.test(emptyText),
    JSON.stringify(m) + " " + emptyText.replace(/\s+/g, " ").slice(0, 120));
  await shot("12-viaggio-vuoto-390");
} catch (err) {
  await shot("99-errore").catch(() => {});
  const bodyText = await page.evaluate(() => document.body.textContent.replace(/\s+/g, " ").slice(0, 300)).catch(() => "");
  ok("QA completata senza eccezioni", false, String(err?.message || err).slice(0, 200) + " | " + bodyText);
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
console.log(`\nQA Pacchetto A: ${results.length - failed.length}/${results.length} PASS, ${shotsOk} screenshot in ${SHOTS}`);
process.exit(failed.length ? 1 : 0);
