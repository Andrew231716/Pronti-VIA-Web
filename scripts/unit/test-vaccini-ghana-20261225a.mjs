// Vaccini Ghana 20261228l: info Gruppo in Lista -> Da preparare,
// spunte solo sul telefono, nessun dato personale nel viaggio.
import { readFileSync, existsSync, statSync } from "node:fs";
import { VACCINI_GHANA, vacciniGhanaView, vacciniGhanaHtml } from "../../lib/vaccini-ghana.mjs";
import { friendPreviewTrip, invitePreview, ENTITY_VISIBILITY } from "../../lib/nuovo-viaggio.mjs";
import { stripPersonalTrip, sanitizeGuestBody } from "../../netlify/functions/_trip-access.mjs";
import { DATI_CONDIVISI } from "../../lib/architettura.mjs";

let failed = 0, n = 0;
const ok = (name, cond, detail = "") => { n++; console.log(`${cond ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); if (!cond) failed++; };
const read = (p) => readFileSync(p, "utf8");
const nv = read("nuovo-viaggio.js");

ok("sei voci azionabili con id unici", VACCINI_GHANA.length === 6
  && new Set(VACCINI_GHANA.map((x) => x.id)).size === 6
  && VACCINI_GHANA.every((x) => x.title && x.note));
const all = JSON.stringify(VACCINI_GHANA);
ok("contenuti richiesti", [
  "libretto o PDF", "Counseling viaggiatori internazionali", "31 luglio–13 agosto 2027",
  "4–6 settimane", "via delle Magnolie 1, Rozzano", "02 999 599", "800 638 638",
  "febbre gialla", "certificato internazionale", "10 giorni", "tutta la vita",
  "Tifo", "epatite A", "epatite B", "difterite-tetano-pertosse", "più di 10 anni",
  "morbillo-parotite-rosolia", "meningococco ACWY", "antimalarica", "farmacia con ricetta",
  "tessera sanitaria", "elenco delle medicine", "co-pagamento",
].every((x) => all.toLowerCase().includes(x.toLowerCase())));
ok("link PrenotaSalute e telefoni toccabili", all.includes("https://prenotasalute.regione.lombardia.it/sito/Home-page-items/In-Evidenza/Prenota-Vaccinazioni-e-Counseling-viaggiatori")
  && all.includes("tel:+3902999599") && all.includes("tel:+39800638638"));
ok("nessun nome farmaco o dose", !/(malarone|doxiciclina|meflochina|atovaquone|proguanil|\bmg\b)/i.test(all));

const view = vacciniGhanaView({ "febbre-gialla": true, estranea: true });
ok("vista Gruppo e conteggio spunte locali", view.total === 6 && view.done === 1
  && view.items.every((x) => x.visibility === "gruppo"));
const html = vacciniGhanaHtml({ "febbre-gialla": true }, {
  vis: (k) => `[${k}]`,
});
ok("HTML Da preparare Gruppo, spunta telefono, link", html.includes("Da preparare · Vaccini Ghana [gruppo]")
  && html.includes("Fatto per me") && html.includes("[telefono]")
  && html.includes('data-nv-vaccino="febbre-gialla"')
  && html.includes('aria-pressed="true"')
  && html.includes('href="https://prenotasalute.regione.lombardia.it/')
  && html.includes('href="tel:+3902999599"'));

const trip = {
  title: "Congresso Ghana", destination: "Accra, Ghana", budget: 123,
  checklist: [{ id: "personale", title: "Voce personale segreta" }],
  meta: { ghanaReflux: { jollof: { note: "NOTA-REFLUSSO-SEGRETA" } }, savings: { savedEur: 1 } },
};
const friend = friendPreviewTrip(trip);
ok("anteprima amico: viaggio Ghana resta, personali via", friend.title === "Congresso Ghana"
  && friend.checklist.length === 0 && !("ghanaReflux" in friend.meta)
  && trip.checklist.length === 1 && trip.meta.ghanaReflux);
const stripped = stripPersonalTrip(trip);
const guest = JSON.parse(sanitizeGuestBody(JSON.stringify({ trip, canEdit: false, personalRole: "viewer" })));
const editor = JSON.parse(sanitizeGuestBody(JSON.stringify({ trip, canEdit: true, personalRole: "editor" })));
ok("payload viewer/editor senza reflusso e lista personale",
  !JSON.stringify(guest).includes("NOTA-REFLUSSO-SEGRETA")
  && !JSON.stringify(editor).includes("NOTA-REFLUSSO-SEGRETA")
  && guest.trip.checklist.length === 0 && editor.trip.checklist.length === 0
  && !("ghanaReflux" in stripped.meta));
ok("classificazione e anteprima invito Gruppo",
  ENTITY_VISIBILITY.some(([label, kind]) => label.includes("Vaccini Ghana") && kind === "gruppo")
  && DATI_CONDIVISI.some((x) => x.includes("vaccini Ghana"))
  && invitePreview("Prova", "viewer", 30).vedra.some((x) => x.includes("Vaccini Ghana in Lista")));
ok("UI in Lista, caricamento e spunta locale", nv.includes("vacciniGhanaHtml(trip)")
  && nv.includes('importExtraLib("vaccini-ghana.mjs")')
  && nv.includes("pv-vaccini-ghana-v1:") && nv.includes("state.vacciniPreviewDone")
  && nv.includes("[data-nv-vaccino]") && nv.includes("lib/vaccini-ghana.mjs?v=${STAMP}"));
ok("stamp e copia servita", read("lib/architettura.mjs").includes('STAMP = "20261229c"')
  && existsSync("assets/nuovo-viaggio-20261229c.js")
  && existsSync("assets/nuovo-viaggio-20261228i.js")
  && read("assets/nuovo-viaggio-20261229c.js") === nv
  && statSync("nuovo-viaggio.js").size < 378000 /* + indice sezioni, colori e copia evento 20261229c */,
  `${statSync("nuovo-viaggio.js").size} byte`);

console.log(`\nvaccini Ghana 20261228l: ${n} controlli${failed ? ` FAIL ${failed}` : " ok"}`);
if (failed) process.exit(1);
