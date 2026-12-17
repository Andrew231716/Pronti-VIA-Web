#!/usr/bin/env node
// Giro di prova fisso Fase 0+1+2+3+4 preparata non attiva (2026-12-17): Chrome vero, misura iPhone,
// dati di prova popolati, nessuna credenziale vera. Screenshot in
// /tmp/pv-fase01/. Richiede playwright-core (npm install --no-save
// playwright-core) e un Chrome di sistema (PV_CHROME per indicarlo).
// Non prova: iPhone reale, foglio di condivisione iOS, tastiera iOS,
// modalita' aereo vera.
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "http://pv.test"; // servito via intercettazione, niente rete vera
const SHOTS = "/tmp/pv-immersiva";
mkdirSync(SHOTS, { recursive: true });

const results = [];
function ok(name, pass, detail = "") {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

let revision = 2;
let trip = {
  title: "Viaggio di prova Roma", destination: "Roma, Italia",
  start: "2027-06-01", end: "2027-06-03", budget: 120000,
  campoSconosciuto: { resta: true },
  members: [{ id: "m1", name: "Prova Uno", username: "prova" }, { id: "m2", name: "Prova Due" }],
  stops: Array.from({ length: 12 }, (_, i) => ({
    id: `s${i + 1}`,
    title: ["Colosseo", "Foro Romano", "Pantheon", "Trastevere", "Vaticano", "Castel Sant'Angelo", "Piazza Navona", "Campo de' Fiori", "Aventino", "Testaccio", "Villa Borghese", "Idea senza giorno"][i],
    day: i === 11 ? "" : `2027-06-0${1 + Math.floor(i / 4)}`,
    time: `${String(9 + (i % 4) * 2).padStart(2, "0")}:00`,
    category: "Visita", address: `Via di prova ${i + 1}, Roma`, notes: i === 0 ? `Foto: ${BASE}/assets/accra-golden-hour.jpg\nBiglietto online` : "",
    lat: 41.89 + i * 0.004, lng: 12.49 + i * 0.004,
  })),
  bookings: [
    { id: "b1", title: "Hotel di prova", type: "Hotel", date: "2027-06-01", time: "14:00", reference: "PROVA-1" },
    { id: "b2", title: "Treno di prova", type: "Treno", date: "2027-06-03", time: "09:30" },
  ],
  expenses: [{ id: "e1", title: "Caffe'", amount: 1200, payer: "m1", date: "2027-06-01", category: "Cibo", shares: [{ member: "m1", amount: 600 }, { member: "m2", amount: 600 }] }],
  transfers: [], checklist: [
    { id: "c1", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c2", title: "Passaporto", done: false, section: "Documenti" },
    { id: "c3", title: "Caricabatterie", done: true, section: "Elettronica" },
  ],
  notes: "Note di prova", meta: { roles: { m1: "owner", m2: "member" }, prep: [], reminders: [],
    preventivo: { totals: { groupCents: 120000 } },
    savings: { savedEur: 500, goalEur: 2250, deadline: "2027-06-01" },
    insurance: { product: "Polizza di prova", provider: "Compagnia Prova", policyNumber: "P-1", emergencyPhone: "+39 000 000" },
    preparation: { docs: [{ id: "d1", title: "Voucher hotel", url: "https://example.com/voucher", category: "voucher" }] },
    archive: { diary: "Diario di prova", memories: [{ text: "Ricordo di prova", day: "2027-06-01", at: "2027-06-01T10:00:00Z" }] },
    polls: [{ id: "p1", title: "Cena insieme?", status: "open", options: [
      { id: "o1", label: "Sì", votes: ["m2"] }, { id: "o2", label: "No", votes: [] }] }],
  },
};
const counts = (t) => ({
  stops: t.stops.length, bookings: t.bookings.length, expenses: t.expenses.length,
  checklist: t.checklist.length, members: t.members.length,
});
const initialCounts = counts(trip);

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon" };

let browser;
const auditRuntime = "/opt/muse/assets/artifacts/scripts/browser_audit_runtime.mjs";
if (!process.env.PV_CHROME && existsSync(auditRuntime)) {
  // Ambiente Muse: Chromium di sistema richiede le opzioni del runtime
  // di audit condiviso. Fuori da qui si usa playwright-core normale.
  const { loadBrowserAuditRuntime } = await import(auditRuntime);
  const { audit, playwright, executablePath } = await loadBrowserAuditRuntime();
  browser = await playwright.chromium.launch(
    audit.buildLaunchOptions(executablePath, null, null, null, [ROOT])
  );
} else {
  let chromium;
  try {
    ({ chromium } = await import("playwright-core"));
  } catch {
    console.error("Manca playwright-core: npm install --no-save playwright-core");
    process.exit(2);
  }
  browser = await chromium.launch({
    executablePath: process.env.PV_CHROME || undefined,
    args: ["--no-sandbox"],
  });
}
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on("dialog", (d) => d.accept());
await page.route("**/*", async (route) => {
  const req = route.request();
  const url = new URL(req.url());
  // Copertina automatica: Commons simulata con foto pertinenti Roma/Italia
  // e immagini Wikimedia servite da file locali (niente rete vera in QA).
  if (url.hostname === "commons.wikimedia.org") {
    const q = url.searchParams.get("gsrsearch") || "";
    if (q !== "Rome Italy") {
      return route.fulfill({ status: 200, contentType: "application/json",
        headers: { "access-control-allow-origin": "*" },
        body: JSON.stringify({ query: { pages: {} } }) });
    }
    const mk = (title, index) => ({
      title, index,
      imageinfo: [{
        mime: "image/jpeg", width: 3000, height: 2000,
        thumburl: `https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/roma-${index}.jpg/1280px-roma-${index}.jpg`,
        descriptionurl: `https://commons.wikimedia.org/wiki/File:Roma-${index}.jpg`,
        extmetadata: {
          LicenseShortName: { value: "CC BY-SA 4.0" },
          Artist: { value: "Fotografo Prova" },
        },
      }],
    });
    return route.fulfill({ status: 200, contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ query: { pages: {
        1: mk("File:Rome Italy Colosseum.jpg", 1),
        2: mk("File:Trastevere Rome Italy.jpg", 2),
        3: mk("File:Paris France.jpg", 3),
      } } }) });
  }
  if (url.hostname === "thumb.wikimedia.org" || url.hostname === "upload.wikimedia.org") {
    const local = url.pathname.includes("roma-2") ? "assets/accra-golden-hour.jpg" : "coast.jpg";
    return route.fulfill({ status: 200, contentType: "image/jpeg",
      headers: { "access-control-allow-origin": "*" },
      body: readFileSync(join(ROOT, local)) });
  }
  if (url.origin !== BASE) return route.abort();
  if (url.pathname === "/api/trips/qa-trip-1") {
    if (req.method() === "GET") {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "qa-trip-1", key: "qa-key-1", trip, revision, canEdit: true, local: false, source: "store", durable: true }) });
    }
    if (req.method() === "PUT") {
      const body = req.postDataJSON();
      if (Number(body.revision) !== revision) {
        return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: "conflict" }) });
      }
      trip = body.trip;
      revision += 1;
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "qa-trip-1", key: "qa-key-1", trip, revision, canEdit: true, local: false, source: "store", durable: true }) });
    }
  }
  if (url.pathname.startsWith("/api/")) {
    return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "non trovato" }) });
  }
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(ROOT, path.replace(/^\//, "")));
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
    return route.fulfill({ status: 404, contentType: "text/plain", body: "not found" });
  }
  const prodHeaders = {
    "x-frame-options": "SAMEORIGIN",
    "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; worker-src 'self' blob:; frame-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'",
  };
  return route.fulfill({ status: 200, contentType: MIME[extname(file)] || "application/octet-stream", headers: prodHeaders, body: readFileSync(file) });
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
async function syncTrip() {
  trip = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-local-trips-v1"))["qa-trip-1"].trip);
  return trip;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function shot(name) {
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
  console.log(`SHOT  ${SHOTS}/${name}.png`);
}
async function noOverflow(label) {
  const m = await page.evaluate(() => {
    const root = document.getElementById("pv-nuova-schermata");
    return {
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overlay: root ? root.scrollWidth - root.clientWidth : 0,
    };
  });
  ok(`niente scorrimento orizzontale ${label}`, m.doc <= 1 && m.overlay <= 1, JSON.stringify(m));
}

try {
  await page.goto(`${BASE}/#trip=qa-trip-1&key=qa-key-1`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  ok("apertura diretta solo schermata nuova immersiva", true);
  const noOld = await page.evaluate(() => ({
    pill: Boolean(document.getElementById("pv-nv-launch")),
    oldText: /Vecchia schermata|Prova nuova schermata/.test(document.getElementById("pv-nuova-schermata").textContent),
    heroH: document.querySelector(".pv-nv-hero").getBoundingClientRect().height,
    chips: document.querySelectorAll(".pv-nv-chip").length,
    quick: document.querySelectorAll(".pv-nv-quick button").length,
  }));
  ok("niente pillola ne vecchia, hero immersivo con chip senza doppie entrate",
    !noOld.pill && !noOld.oldText && noOld.heroH > 340 && noOld.chips >= 3 && noOld.quick === 0,
    JSON.stringify(noOld));
  await shot("01-immersiva-hero-390");
  const hero = await page.textContent("#pv-nuova-schermata .pv-nv-hero");
  ok("nuova schermata con dati esistenti", /Viaggio di prova Roma/.test(hero) && /12 tappe/.test(hero) && /2 prenotazioni/.test(hero), hero.replace(/\s+/g, " ").slice(0, 120));
  ok("salvataggio dichiarato uno dei tre stati", /^(Salvato online|Salvato solo qui|In attesa di connessione)$/.test((await page.textContent("#pv-nuova-schermata .pv-nv-save")).trim()));
  ok("prenotazione nella linea del tempo", /Hotel di prova/.test(await page.textContent("#pv-nuova-schermata")));
  const cover = await page.evaluate(() => {
    const img = document.querySelector("#pv-nuova-schermata .pv-nv-hero-img");
    return img ? { src: img.getAttribute("src"), h: img.getBoundingClientRect().height, complete: img.complete, natural: img.naturalWidth } : null;
  });
  ok("immagine iniziale copertina visibile", Boolean(cover && cover.h > 120 && cover.natural > 0), JSON.stringify(cover));
  await page.waitForFunction(() => {
    const img = document.querySelector("#pv-nuova-schermata .pv-nv-hero-img");
    return img && img.src.includes("thumb.wikimedia.org") && img.naturalWidth > 0;
  }, null, { timeout: 10000 });
  const autoCover = await page.evaluate(() => ({
    src: document.querySelector("#pv-nuova-schermata .pv-nv-hero-img")?.src || "",
    credit: document.querySelector(".pv-nv-cover-credit")?.textContent || "",
    alt: document.querySelector("#pv-nuova-schermata .pv-nv-hero-img")?.alt || "",
  }));
  ok("copertina automatica Roma Italia con attribuzione",
    autoCover.src.includes("roma-1") && /Foto di Roma, Italia/.test(autoCover.credit) &&
    /CC BY-SA 4.0/.test(autoCover.credit) && /Wikimedia Commons/.test(autoCover.credit) &&
    /Foto di Roma, Italia/.test(autoCover.alt), JSON.stringify(autoCover));
  await shot("02b-copertina-automatica-roma");
  await page.tap('[data-nv="cover-another"]');
  await page.waitForFunction(() =>
    document.querySelector("#pv-nuova-schermata .pv-nv-hero-img")?.src.includes("roma-2"),
    null, { timeout: 10000 });
  ok("cerca un'altra foto cambia copertina subito", true);
  await shot("02c-copertina-altra-foto");
  // Bug3 Andrea: copertina stabile, menu sempre visibile, vecchia ok.
  const bug3 = await page.evaluate(async () => {
    const root = document.getElementById("pv-nuova-schermata");
    const img = root.querySelector(".pv-nv-hero-img");
    img.dataset.qaMark = "same-node";
    const src0 = img.getAttribute("src");
    root.querySelector('[data-nv-section="spese"]').click();
    root.querySelector('[data-nv-section="itinerario"]').click();
    window.dispatchEvent(new CustomEvent("pv-outbox-changed", { detail: { count: 0 } }));
    await new Promise((r) => setTimeout(r, 300));
    const img2 = root.querySelector(".pv-nv-hero-img");
    root.scrollTop = 1200;
    await new Promise((r) => setTimeout(r, 300));
    const menu = root.querySelector(".pv-nv-sticky");
    const back = root.querySelector('[data-nv="close"]');
    const mr = menu.getBoundingClientRect();
    const br = back.getBoundingClientRect();
    const elAtBack = document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2);
    return {
      sameNode: img2?.dataset.qaMark === "same-node",
      sameSrc: img2?.getAttribute("src") === src0,
      opacity: getComputedStyle(img2).opacity,
      menuTop: Math.round(mr.top), menuVisible: mr.top <= 2 && mr.bottom > 60,
      backVisible: br.top >= 0 && br.bottom <= innerHeight,
      backTappable: Boolean(elAtBack?.closest('[data-nv="close"]')),
      sections: root.querySelectorAll("[data-nv-section]").length,
    };
  });
  ok("bug3 copertina stesso nodo e src tra sezioni/scroll",
    bug3.sameNode && bug3.sameSrc && bug3.opacity === "1", JSON.stringify(bug3));
  ok("menu e tasto Viaggi visibili e toccabili dopo scroll",
    bug3.menuVisible && bug3.backVisible && bug3.backTappable && bug3.sections >= 5,
    JSON.stringify(bug3));
  await shot("02d-bug3-menu-sticky-scroll");
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  ok("sezione preparazione prima della partenza",
    /Preparazione prima della partenza/.test(await page.textContent("#pv-nuova-schermata")));
  const tapMs = await page.evaluate(async () => {
    const btn = document.querySelector('[data-nv-mode="durante"]');
    const t0 = performance.now();
    btn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    const tapped = btn.classList.contains("pv-nv-tapped");
    btn.click();
    const switched = /Utile durante il viaggio/.test(document.getElementById("pv-nuova-schermata").textContent);
    return { tapped, switched, ms: Math.round(performance.now() - t0) };
  });
  ok("pulsante reattivo subito + sezione durante il viaggio", tapMs.tapped && tapMs.switched, JSON.stringify(tapMs));
  await page.tap('[data-nv-mode="prepara"]');
  await wait(200);
  await shot("02-nuova-elenco-390");
  await noOverflow("390 elenco");

  const scrolled = await page.evaluate(() => {
    const root = document.getElementById("pv-nuova-schermata");
    root.scrollTop = 900;
    return root.scrollTop;
  });
  await wait(300);
  ok("scorrimento itinerario fluido (un contenitore)", scrolled > 400, `scrollTop=${scrolled}`);
  await shot("03-nuova-scorrimento");
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });

  await page.tap('[data-nv="view-mappa"]');
  await page.waitForSelector("#pv-nuova-schermata iframe.pv-nv-map", { timeout: 10000 });
  const mapState = await page.evaluate(async () => {
    const frame = document.querySelector("#pv-nuova-schermata iframe.pv-nv-map");
    for (let i = 0; i < 40; i += 1) {
      const doc = frame.contentDocument;
      const pins = doc ? doc.querySelectorAll(".leaflet-marker-icon, .pin").length : 0;
      const loading = Boolean(document.querySelector("[data-nv-map-loading]"));
      if (doc && doc.querySelector(".leaflet-container") && pins > 0 && !loading) {
        return { container: true, pins, loading };
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    const doc = frame.contentDocument;
    return { container: Boolean(doc?.querySelector(".leaflet-container")),
      pins: doc ? doc.querySelectorAll(".leaflet-marker-icon, .pin").length : 0,
      loading: Boolean(document.querySelector("[data-nv-map-loading]")),
      body: doc?.body?.textContent?.slice(0, 120) || "" };
  });
  ok("mappa carica davvero con header produzione e segnaposti",
    mapState.container && mapState.pins > 0 && !mapState.loading, JSON.stringify(mapState));
  await shot("04-nuova-mappa");
  await page.tap('[data-nv="view-elenco"]');
  await wait(300);

  await page.tap('[data-nv-stop="s1"]');
  await page.waitForSelector(".pv-nv-sheet", { timeout: 5000 });
  ok("scheda luogo aperta", await page.evaluate(() =>
    [...document.querySelectorAll(".pv-nv-sheet h3")].some((e) => e.textContent.includes("Colosseo"))));
  await shot("05-scheda-luogo");

  await page.tap('[data-nv="edit"]');
  await page.fill("#pv-nv-title", "Colosseo e Fori");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => [...document.querySelectorAll(".pv-nv-sheet h3")].some((e) => e.textContent.includes("Colosseo e Fori")), null, { timeout: 10000 });
  await syncTrip();
  ok("modifica tappa salvata", trip.stops.find((s) => s.id === "s1").title === "Colosseo e Fori");
  const privatePacking = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-private-packing-v1") || "{}"));
  ok("conteggi dopo modifica (lista nella chiave personale esistente)", counts(trip).stops === initialCounts.stops && counts(trip).bookings === initialCounts.bookings && JSON.stringify(privatePacking).includes("Passaporto"), JSON.stringify(counts(trip)) + " " + JSON.stringify(privatePacking).slice(0,120));
  ok("campo sconosciuto preservato", trip.campoSconosciuto?.resta === true);

  await page.tap('[data-nv="down"]');
  await wait(800);
  await syncTrip();
  ok("riordino tappa salvato", trip.stops.find((s) => s.id === "s1").time === "11:00", trip.stops.find((s) => s.id === "s1").time);

  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await page.tap('[data-nv="add"]');
  await page.fill("#pv-nv-title", "Pantheon al tramonto");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Pantheon al tramonto"), null, { timeout: 10000 });
  await syncTrip();
  ok("aggiunta tappa salvata", counts(trip).stops === initialCounts.stops + 1 && counts(trip).bookings === initialCounts.bookings);
  await shot("06-dopo-aggiunta");


  // Fase 2: prenotazione aggiungi/modifica
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await page.tap('[data-nv="add-booking"]');
  await page.fill("#pv-nv-b-title", "Volo di prova");
  await page.selectOption("#pv-nv-b-type", "Volo");
  await page.fill("#pv-nv-b-date", "2027-06-01");
  await page.fill("#pv-nv-b-ref", "VOLO-1");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => [...document.querySelectorAll(".pv-nv-sheet h3")].some((e) => e.textContent.includes("Volo di prova")), null, { timeout: 10000 });
  await syncTrip();
  ok("prenotazione aggiunta salvata", counts(trip).bookings === initialCounts.bookings + 1, JSON.stringify(counts(trip)));
  await page.tap('[data-nv="edit-booking"]');
  await page.fill("#pv-nv-b-title", "Volo di prova andata");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Volo di prova andata"), null, { timeout: 10000 });
  ok("prenotazione modificata", true);
  await shot("10-prenotazione");

  // Fase 2: spesa rapida sempre visibile + saldi
  await page.tap('[data-nv="add-expense"]');
  await page.fill("#pv-nv-e-title", "Cena di prova");
  await page.fill("#pv-nv-e-amount", "30,00");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Chi deve a chi"), null, { timeout: 10000 });
  await syncTrip();
  ok("spesa rapida salvata e saldi", counts(trip).expenses === initialCounts.expenses + 1 &&
    /deve dare|deve ricevere/.test(await page.textContent("#pv-nuova-schermata")), JSON.stringify(counts(trip)));
  await shot("11-spese-saldi");
  await noOverflow("390 spese");

  // Rimborso suggerito
  await page.tap('[data-nv="add-transfer"]');
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Rimborsi registrati"), null, { timeout: 10000 });
  await syncTrip();
  ok("rimborso registrato", (trip.transfers || []).length === 1);
  await shot("12-rimborso");

  // Gruppo e votazione
  await page.tap('[data-nv-section="gruppo"]');
  await page.waitForFunction(() => document.body.textContent.includes("Cena insieme?"), null, { timeout: 10000 });
  await page.tap('[data-nv-vote="p1|o1"]');
  await wait(900);
  await syncTrip();
  ok("voto salvato senza doppioni", trip.meta.polls[0].options[0].votes.filter((v) => v === "prova").length === 1);
  await shot("13-gruppo-votazioni");

  // Lista senza doppioni visibili, spunta e aggiunta
  await page.tap('[data-nv-section="lista"]');
  await page.waitForFunction(() => document.body.textContent.includes("Lista e valigia"), null, { timeout: 10000 });
  const passCount = await page.evaluate(() =>
    [...document.querySelectorAll("#pv-nuova-schermata .pv-nv-check .t")].filter((e) => e.textContent.includes("Passaporto")).length);
  ok("lista doppioni nascosti in lettura", passCount === 1, `passaporti visibili=${passCount}`);
  await page.tap('[data-nv-check="c1"]');
  await wait(900);
  const packing = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-private-packing-v1") || "{}"));
  ok("spunta salvata nella lista personale", JSON.stringify(packing).includes('"done":true'));
  await page.tap('[data-nv="add-checklist"]');
  await page.fill("#pv-nv-c-title", "Adattatore di prova");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Adattatore di prova"), null, { timeout: 10000 });
  ok("voce lista aggiunta", true);
  await shot("14-lista");

  // Soldi: confronto, budget, risparmio
  await page.tap('[data-nv-section="soldi"]');
  await page.waitForFunction(() => document.body.textContent.includes("Confronto preventivo e spese"), null, { timeout: 10000 });
  ok("preventivo confronto e risparmio", /Preventivo salvato/.test(await page.textContent("#pv-nuova-schermata")) &&
    /500/.test(await page.textContent("#pv-nuova-schermata")));
  await shot("15-soldi");
  await page.tap('[data-nv="edit-savings"]');
  await page.fill("#pv-nv-s-saved", "650");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("650"), null, { timeout: 10000 });
  await syncTrip();
  ok("risparmio aggiornato salvato", trip.meta.savings.savedEur === 650);

  // Documenti, assicurazione, calendario
  await page.tap('[data-nv-section="documenti"]');
  await page.waitForFunction(() => document.body.textContent.includes("Polizza di prova"), null, { timeout: 10000 });
  ok("assicurazione e documenti visibili", /Voucher hotel/.test(await page.textContent("#pv-nuova-schermata")) &&
    /Scarica per il calendario/.test(await page.textContent("#pv-nuova-schermata")));
  await shot("16-documenti");
  await noOverflow("390 documenti");

  // Fase 3: prepara offline voce per voce (rete esterna bloccata nel QA:
  // documenti/tessere possono fallire, esito deve restare onesto)
  ok("affidabilita visibile in Documenti", /Senza connessione e copie/.test(await page.textContent("#pv-nuova-schermata")) &&
    /Versioni locali/.test(await page.textContent("#pv-nuova-schermata")) &&
    /Riepilogo PDF/.test(await page.textContent("#pv-nuova-schermata")));
  await page.tap('[data-nv="offline-prep"]');
  await page.waitForFunction(() => /Pronto: puoi partire senza connessione|Preparazione incompleta|Non è ancora tutto pronto/.test(document.body.textContent), null, { timeout: 30000 });
  const prepText = await page.textContent("#pv-nuova-schermata");
  ok("prepara offline esito voce per voce", /Dati del viaggio aggiornati/.test(prepText) &&
    /Sezioni del viaggio sul telefono/.test(prepText) && /Documenti collegati/.test(prepText) &&
    /Mappa attorno alle tappe/.test(prepText) && /Preparazione al \d+%/.test(prepText));
  await shot("17-prepara-offline");
  await noOverflow("390 offline");

  // Fase 3: coda visibile (simulata in localStorage, formato api-shim)
  await page.evaluate(() => {
    localStorage.setItem("viavia-platform-outbox-v1", JSON.stringify([
      { id: "qa-op-1", type: "trip-put", tripId: "qa-trip-1", key: "qa-key-1", revision: 2, payload: {}, attempts: 1 },
    ]));
    window.dispatchEvent(new CustomEvent("pv-outbox-changed", { detail: { count: 1 } }));
  });
  await wait(500);
  ok("coda offline visibile con stato attesa", /In attesa di connessione/.test(await page.textContent("#pv-nuova-schermata")) &&
    /Invia adesso/.test(await page.textContent("#pv-nuova-schermata")));
  await shot("18-coda-attesa");

  // Fase 3: conflitto guidato (copia locale conservata, scelta esplicita)
  await page.evaluate(() => {
    localStorage.setItem("viavia-platform-outbox-v1", JSON.stringify([
      { id: "qa-op-2", type: "trip-put", tripId: "qa-trip-1", key: "qa-key-1", revision: 2, payload: {}, attempts: 1, lastError: "conflict" },
    ]));
    window.dispatchEvent(new CustomEvent("pv-outbox-changed", { detail: { count: 1 } }));
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  ok("dopo ricarica riapre diretta la schermata immersiva", true);
  await wait(800);
  const conflictText = await page.textContent("#pv-nuova-schermata");
  ok("conflitto guidato senza sovrascrittura", /cambiato anche online/.test(conflictText) &&
    /Tieni le mie modifiche/.test(conflictText) && /Ricarica la versione online/.test(conflictText));
  await shot("19-conflitto-guidato");
  await page.evaluate(() => localStorage.removeItem("viavia-platform-outbox-v1"));
  await page.tap('[data-nv-section="itinerario"]');
  await wait(400);

  // Fase 4: Ricordi, numeri, archivio, aspetto, interruttore predefinita
  await page.tap('[data-nv-section="ricordi"]');
  await page.waitForFunction(() => document.body.textContent.includes("Ricordi e numeri"), null, { timeout: 10000 });
  const ricordiText = await page.textContent("#pv-nuova-schermata");
  ok("ricordi numeri diario visibili", /Spesa registrata/.test(ricordiText) &&
    /Diario di prova/.test(ricordiText) && /Ricordo di prova/.test(ricordiText) &&
    /Archivio su questo telefono/.test(ricordiText) && /Tema destinazione/.test(ricordiText));
  ok("niente interruttore predefinita in Ricordi", await page.evaluate(() => !document.querySelector('[data-nv="toggle-default"]')));
  await shot("20-ricordi-numeri");
  await noOverflow("390 ricordi");
  await page.tap('[data-nv="add-memory"]');
  await page.fill("#pv-nv-m-text", "Tramonto di prova");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Tramonto di prova"), null, { timeout: 10000 });
  await syncTrip();
  ok("ricordo aggiunto salvato, vecchi conservati",
    trip.meta.archive.memories.some((m) => m.text === "Tramonto di prova") &&
    trip.meta.archive.memories.some((m) => m.text === "Ricordo di prova"));
  await page.tap('[data-nv="toggle-archive"]');
  await page.waitForFunction(() => document.body.textContent.includes("Viaggio archiviato"), null, { timeout: 10000 });
  await syncTrip();
  const archiveIndex = await page.evaluate(() => JSON.parse(localStorage.getItem("viavia-archive-index-v1") || "[]"));
  ok("archivio reversibile con indice locale", trip.meta.archive.archived === true &&
    archiveIndex.some((a) => a.id === "qa-trip-1"));
  await shot("21-archiviato");
  await page.tap('[data-nv="toggle-archive"]');
  await page.waitForFunction(() => document.body.textContent.includes("tolto dall'archivio"), null, { timeout: 10000 });
  await syncTrip();
  ok("togli da archivio senza cancellare ricordi", trip.meta.archive.archived === false &&
    trip.meta.archive.memories.length >= 2);

  // Aspetto dai pulsanti: effetto visibile subito, stesse chiavi
  await page.tap('[data-nv-theme="dark"]');
  await wait(300);
  const themeKey = await page.evaluate(() => localStorage.getItem("viavia-theme-v1"));
  ok("tema scuro dal pulsante, chiave esistente", /dark/.test(themeKey || ""), themeKey);
  await page.tap('[data-nv-text="xl"]');
  await wait(300);
  const textKey = await page.evaluate(() => localStorage.getItem("viavia-text-size-v1"));
  ok("testo extra dal pulsante, chiave esistente", /xl/.test(textKey || ""), textKey);

  await shot("22-scuro-prima-ricarica");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-nuova-schermata .pv-nv-hero", { timeout: 20000 });
  const bg = await page.evaluate(() => getComputedStyle(document.getElementById("pv-nuova-schermata")).backgroundColor);
  ok("tema scuro applicato alla nuova schermata", bg === "rgb(13, 32, 38)", bg);
  ok("riapertura automatica sempre, solo schermata nuova", true);
  await shot("07-scuro-testo-grande");
  await noOverflow("scuro testo grande");

  await page.setViewportSize({ width: 360, height: 740 });
  await wait(400);
  await shot("08-larghezza-360");
  await noOverflow("360");

  await page.setViewportSize({ width: 390, height: 844 });
  // Strumenti: esplora, luoghi, note, mancanti dichiarati + crea votazione/compagno
  await page.tap('[data-nv-section="strumenti"]');
  await wait(400);
  const toolsText = await page.textContent("#pv-nuova-schermata");
  ok("strumenti esplora luoghi note mancanti onesti",
    /Esplora/.test(toolsText) && /Luoghi salvati/.test(toolsText) &&
    /Note del viaggio/.test(toolsText) && /Ancora da portare qui/.test(toolsText) &&
    /caricamento nuovi file/.test(toolsText));
  await shot("23-strumenti");
  await noOverflow("390 strumenti");
  await page.tap('[data-nv="add-place"]');
  await page.fill("#pv-nv-pl-title", "Lungotevere di prova");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Lungotevere di prova"), null, { timeout: 10000 });
  ok("luogo salvato in Strumenti", true);
  await page.tap('[data-nv-section="gruppo"]');
  await wait(300);
  await page.tap('[data-nv="add-poll"]');
  await page.fill("#pv-nv-poll-title", "Gelato dopo cena?");
  await page.fill("#pv-nv-poll-options", "Si\nNo");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Gelato dopo cena?"), null, { timeout: 10000 });
  ok("votazione creata nella nuova schermata", true);
  await page.tap('[data-nv="add-member"]');
  await page.fill("#pv-nv-member-name", "Prova Tre");
  await page.tap('[data-nv-form] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes("Prova Tre"), null, { timeout: 10000 });
  ok("compagno aggiunto nella nuova schermata", true);
  await shot("24-gruppo-nuovo");
  // Chiusura: torna alla lista Viaggi, nessuna vecchia schermata viaggio
  await page.evaluate(() => { document.getElementById("pv-nuova-schermata").scrollTop = 0; });
  await page.tap('[data-nv="close"]');
  await wait(800);
  const closed = await page.evaluate(() => ({
    hidden: document.getElementById("pv-nuova-schermata")?.hidden,
    hash: location.hash,
    pill: Boolean(document.getElementById("pv-nv-launch")),
  }));
  ok("ritorno alla lista Viaggi, niente pillola", closed.hidden && !closed.hash.includes("trip=") && !closed.pill,
    JSON.stringify(closed));
  await shot("09-ritorno-viaggi");
  await syncTrip();
  ok("dati finali integri sul telefono di prova", counts(trip).stops === 13 && counts(trip).expenses === 2 && counts(trip).bookings === 3 && counts(trip).members === 3 && trip.campoSconosciuto.resta === true, JSON.stringify(counts(trip)) + " " + JSON.stringify(privatePacking).slice(0,120));
} catch (err) {
  ok("giro di prova completato senza eccezioni", false, err.message);
  await shot("99-errore").catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} controlli superati. Screenshot in ${SHOTS}/`);
if (failed.length) process.exit(1);
