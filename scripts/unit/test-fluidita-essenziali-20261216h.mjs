import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { capList, primaryActionFor, needsExtraSuites, moreStateKey, LIST_PAGE, MAX_MUTATION_OBSERVERS, MIN_INTERVAL_MS } from "../../lib/perf-helpers.mjs";

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n += 1; };
const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const size = (p) => statSync(new URL(`../../${p}`, import.meta.url)).size;

// Liste lunghe a blocchi
const items = Array.from({ length: 80 }, (_, i) => i);
ok(capList(items).visible.length === LIST_PAGE && capList(items).hiddenCount === 50, "lista a blocchi");
ok(capList(items, { expanded: true }).visible.length === 80, "mostra tutti");
ok(capList(items).showAllLabel === "Mostra tutti (80)", "etichetta mostra tutti");
ok(capList([1, 2]).showAllLabel === null, "lista corta senza pulsante");

// Una azione principale per schermata chiave
for (const s of ["inizio", "itinerario", "preventivo", "prenotazioni", "valigia", "spese", "gruppo"]) {
  ok(Boolean(primaryActionFor(s)), `azione principale ${s}`);
}
ok(needsExtraSuites("Cusco") && needsExtraSuites("Pronty") && needsExtraSuites("Assicurazione") && !needsExtraSuites("Inizio"), "intenti suite pesanti");
ok(moreStateKey("Valigia") === "pv-mostra-altro-valigia", "mostra altro ricordato");

// Budget observer/polling: niente nuovi controlli continui veloci
const suites = ["account.js", "api-shim.js", "app-suite.js", "assicurazione.js", "destination-theme.js",
  "expense-suite.js", "expense-splitwise.js", "magic-extras.js", "preventivo-islanda.js", "pv-platform.js", "ux-suite.js"];
let observers = 0;
for (const f of suites) {
  const s = read(f);
  observers += (s.match(/new MutationObserver/g) || []).length;
  for (const m of s.matchAll(/setInterval\([\s\S]{0,120}?,\s*(\d+)\)/g)) {
    ok(Number(m[1]) >= MIN_INTERVAL_MS, `${f} polling lento ${m[1]}ms`);
  }
}
ok(observers <= MAX_MUTATION_OBSERVERS, `observer ${observers} <= ${MAX_MUTATION_OBSERVERS}`);

// Caricamento a pezzi: nucleo leggero, pesanti in idle/intento
const account = read("account.js");
ok(account.includes("CORE_SCRIPTS") && account.includes("EXTRA_SCRIPTS"), "nucleo ed extra separati");
ok(account.includes("requestIdleCallback") && account.includes("scheduleExtraSuites"), "extra in idle");
ok(account.includes("ensureExtraSuites"), "extra al primo tocco utile");
const coreBytes = size("ux-suite.js") + size("pv-platform.js") + size("destination-theme.js");
const extraBytes = ["magic-extras.js", "expense-suite.js", "expense-splitwise.js", "app-suite.js",
  "preventivo-islanda.js", "assicurazione.js", "places-suggest.js", "trip-notifications.js"]
  .reduce((a, f) => a + size(f), 0);
ok(coreBytes < 560_000, `nucleo ${coreBytes} byte`);
ok(extraBytes > 700_000, `extra rinviati ${extraBytes} byte`);

// Schermate essenziali e animazioni
const css = read("account.css");
ok(css.includes("prefers-reduced-motion: reduce") && css.includes("scroll-behavior: auto"), "riduci movimento");
ok(css.includes("overscroll-behavior: contain"), "niente scroll a catena");
ok(css.includes("backdrop-filter: none"), "niente blur pesanti in scroll mobile");
ok(account.includes("pvCapLongLists") && account.includes("Mostra tutti"), "liste a blocchi nel DOM");
ok(account.includes("pvDuplicateEntrance") && account.includes("condividi viaggio|aggiungi da file"), "doppie entrate note nascoste");
ok(account.includes('img.loading = "lazy"'), "immagini pigre");
ok(read("index.html").includes("20261228a"), "stamp corrente");
ok(read("assets/ux-suite-20261216b.js") === read("ux-suite.js"), "copia live ux identica");
ok(read("assets/assicurazione-20261120w.js") === read("assicurazione.js"), "copia live assicurazione identica");
ok(read("assets/destination-theme-20261119u.js") === read("destination-theme.js"), "copia live tema identica");
ok(read("assets/api-shim-20261119f.js") === read("api-shim.js"), "copia live api identica");
ok(!read("assets/ux-suite-20261216b.js").includes('import("./lib/offline-ghana'), "import lib da assets sicuro");

console.log(`PASS test-fluidita-essenziali-20261216h (${n} controlli, nucleo ${Math.round(coreBytes / 1024)} KB, extra rinviati ${Math.round(extraBytes / 1024)} KB, observer ${observers})`);
