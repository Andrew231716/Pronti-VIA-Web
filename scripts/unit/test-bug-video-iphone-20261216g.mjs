import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { collectBookings, dedupePackingItems, simpleLabel, withTimeout, PREVENTIVO_TIMEOUT_MESSAGE } from "../../lib/bugfix-helpers.mjs";
import { nextActionForTrip } from "../../lib/next-action.mjs";

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n += 1; };
const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

// 5. Home guidata: prenotazioni personali e condivise contano
const base = { title: "Viaggio prova", destination: "Citta prova", start: "2027-08-01", end: "2027-08-10", stops: [], members: [{ id: "a" }], meta: {} };
ok(nextActionForTrip({ ...base, bookings: [] }, "2026-12-16").kind === "bookings", "senza prenotazioni lo dice");
ok(nextActionForTrip({ ...base, bookings: [{ id: "b1", title: "Hotel prova" }] }, "2026-12-16").kind !== "bookings", "condivisa conta");
ok(nextActionForTrip({ ...base, bookings: [], __personalBookings: [{ id: "pb-1", title: "Volo prova" }] }, "2026-12-16").kind !== "bookings", "personale conta");
ok(nextActionForTrip({ ...base, bookings: [], personalBookings: [{ id: "pb-2" }] }, "2026-12-16").kind !== "bookings", "personale nel viaggio conta");
ok(collectBookings({ bookings: [{ id: "x" }] }, [{ id: "x" }, { id: "y" }]).length === 2, "dedupe per id");

// 4. Valigia dedupe
const pack = dedupePackingItems([
  { title: "Caricabatterie e cavi", section: "Elettronica" },
  { title: "Elettronica", section: "Elettronica" },
  { title: "Elettronica", section: "Elettronica" },
  { title: "Elettronica", section: "" },
  { title: "Power bank", section: "Elettronica" },
  { title: "Power bank", section: "Elettronica" },
  { title: "Power bank", section: "Elettronica", done: true },
]);
ok(pack.visible.length === 4 && pack.hiddenCount === 3, `valigia dedupe ${pack.visible.length}/${pack.hiddenCount}`);

// 7. Nomi semplici
ok(simpleLabel("Esporta KML per Google My Maps") === "Scarica luoghi per Google Maps", "KML semplice");
ok(simpleLabel("MAX €/PAX (FILTRO)") === "Prezzo massimo a persona (€)", "PAX semplice");
ok(simpleLabel("Cerca voli live") === "Cerca voli", "live semplice");

// 6. Preventivo timeout
await assert.rejects(withTimeout(new Promise(() => {}), 20, PREVENTIVO_TIMEOUT_MESSAGE), /Riprova/); n += 1;
ok(await withTimeout(Promise.resolve(7), 1000, "x") === 7, "timeout non blocca ok");

// Strutturali: barra/pannelli/etichette/sticker/prompt
const css = read("account.css");
const ux = read("ux-suite.js");
const account = read("account.js");
const magic = read("magic-extras.js");
const dest = read("destination-theme.js");
ok(css.includes("--pv-nav-h: 96px"), "altezza barra reale");
ok(css.includes("padding-bottom: calc(var(--pv-nav-h) + var(--pv-nav-gap) + 24px"), "padding sopra barra");
ok(ux.includes("padding-bottom:calc(128px + env(safe-area-inset-bottom,0px))"), "ultimo contenuto sopra barra");
ok(ux.includes("min-width:max-content!important") && ux.includes("white-space:nowrap!important"), "etichette sezioni intere");
ok(ux.includes("mask-image:linear-gradient(90deg,#000 88%,transparent 100%)"), "scorrimento evidente");
ok(ux.includes("max-height:calc(100dvh - 24px"), "pannelli con scroll interno");
ok(ux.includes(".pv-section-stickers{display:none!important}"), "niente file emoji");
ok(dest.includes("niente file di emoji ripetute"), "sticker non iniettati");
ok(!account.includes("window.prompt"), "niente prompt nativo account");
ok(account.includes("pvAskInApp") && account.includes("Annulla") && account.includes("Salva"), "pannello in-app");
ok(magic.includes("Il preventivo ci mette troppo") && magic.includes('id="pv-tp-retry"'), "preventivo timeout+Riprova");
ok(magic.includes("La tua quota del preventivo") && magic.includes("Diverso dal risparmio") || magic.includes("una cosa diversa"), "numeri chiariti");
ok(ux.includes("__personalBookings: readPrivateBookings"), "home legge personali");
ok(ux.includes("data-pv-dupe") || ux.includes("pvDupe"), "dedupe valigia DOM");
ok(read("index.html").includes("20261219a"), "stamp corrente");
ok(read("assets/ux-suite-20261216b.js") === ux, "copia live ux identica");
ok(read("assets/magic-extras-20261120s.js") === magic, "copia live magic identica");
ok(read("assets/destination-theme-20261119u.js") === dest, "copia live dest identica");


// Audit 2-16 guardie
const appSuite = read("app-suite.js");
const notif = read("trip-notifications.js");
ok(!ux.includes('import("./lib/offline-ghana'), "niente import lib rotto da assets");
ok(ux.includes("pvImportLib") && ux.includes("../lib/${name}"), "import lib con fallback assets");
ok(read("assets/ux-suite-20261216b.js").includes("../lib/${name}"), "copia assets import corretto");
ok(appSuite.includes('role="dialog"') && appSuite.includes("dock chiuso"), "dock non copre crea viaggio");
ok(ux.includes("Prova senza account NON"), "prova non share-lock");
ok(account.includes("pv-trial-dismiss"), "banner prova chiudibile");
ok(css.includes("position: sticky") && css.includes("#pv-trial-banner"), "banner prova in flusso");
ok(ux.includes("recentLinks.push"), "home si aggiorna coi viaggi locali");
ok(notif.includes("nome gia") || notif.includes("Nome gia"), "nome non richiesto due volte");
ok(!notif.includes("su Vercel"), "niente testo tecnico Vercel");
ok(ux.includes("<strong>Soldi, Documenti, Ricordi, Strumenti</strong>Preventivo"), "guida cita sezioni nuove");
ok(ux.includes("Connessione non riuscita"), "Failed to fetch tradotto");
ok(ux.includes("#pv-more-panel{background:#fff!important}"), "Altro opaco");
ok(ux.includes("pv-nav-item.is-active{color:#0b2c2e"), "scuro etichetta attiva leggibile");
ok(!magic.includes("AI del viaggio") && !ux.includes("Road trip") && !ux.includes("networking"), "vecchi nomi rimossi");
ok(ux.includes("Scrivi a Pronty"), "placeholder Pronty corto");
ok(ux.includes("Rimuovi viaggio"), "cestino con etichetta");

console.log(`PASS test-bug-video-iphone-20261216h (${n} controlli)`);
