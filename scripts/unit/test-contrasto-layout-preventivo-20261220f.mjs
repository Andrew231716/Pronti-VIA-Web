// Contrasto riquadri + layout alto + Preventivo 20261228l
// Segnalazioni iPhone Scuro (stamp e): barra scura rettangolare in alto,
// «+» viaggi sopra il testo, Preventivo da Altro che non apriva nulla,
// «+ Spesa» sopra tab/testi, riquadri quasi uguali allo sfondo ovunque.
import { readFileSync, existsSync, statSync } from "node:fs";
let failed = 0;
const ok = (n, c) => { console.log(`${c ? "PASS" : "FAIL"} ${n}`); if (!c) failed++; };
const read = (f) => readFileSync(f, "utf8");
const nv = read("nuovo-viaggio.js");
const ux = read("ux-suite.js");
const css = read("account.css");
const prev = read("preventivo-islanda.js");
const magic = read("magic-extras.js");
const account = read("account.js");

// 1. Intestazione viaggio trasparente anche in Scuro (sole pillole solide)
ok("sticky trasparente scuro", nv.includes('html[data-pv-theme="dark"] .pv-nv-sticky{background:transparent!important'));
ok("pillole indietro/salvato solide", nv.includes(".pv-nv-back{width:44px") && nv.includes("background:#07332f!important"));

// 2. «+» viaggi: titolo e sottotitolo riservano lo spazio dei pulsanti
ok("titolo viaggi spazio pulsanti", css.includes(".pv-ux-sheet:has(.pv-trips-sheet-actions) #pv-ux-title{padding-right:128px"));
ok("sottotitolo viaggi spazio pulsanti", css.includes("#pv-ux-body>.pv-trips-sheet-note:first-of-type{padding-right:128px"));
ok("pulsante nuovo viaggio presente", ux.includes('class="button pv-trips-new" data-ux-new-trip'));

// 3. Preventivo apre davvero: livello sopra schermata viaggio/menu,
//    uid con ripiego, apertura mai silenziosa
ok("preventivo sopra viaggio e menu", prev.includes("z-index:100030") && !prev.includes("z-index:90;display:none"));
ok("uid ripiego senza randomUUID", prev.includes('typeof crypto.randomUUID === "function"') && prev.includes("pv-${Date.now().toString(36)}"));
ok("apertura preventivo con ripiego visibile", prev.includes("openPreventivoInner") && prev.includes("Non sono riuscito a caricare il preventivo salvato"));
ok("preventivo in viaggio va a Soldi", account.includes('openSection("soldi")') && account.includes("pv-nv-open"));
ok("altro modale con velo", account.includes('classList.toggle("pv-more-open"') && css.includes("body.pv-more-open #pv-more-panel{box-shadow:0 0 0 100vmax"));
ok("hero compatta", nv.includes(".pv-nv-hero .pv-nv-chip{min-height:32px") && nv.includes(".pv-nv-hero .pv-nv-row button{min-height:40px"));

// 4. «+ Spesa» fuori dal menu sezioni (segnalazione Andrea stamp g):
//    dentro Spese in alto e azione rapida in Panoramica
ok("spesa fuori dal menu sezioni", !/pv-nv-bottomnav[\s\S]{0,600}data-nv="add-expense"/.test(nv.split("pv-nv-bottomnav")[1] || ""));
ok("spesa in Spese e Panoramica", (nv.match(/pv-nv-add-expense" data-nv="add-expense"/g) || []).length === 2);
ok("spesa non fissa", nv.includes(".pv-nv-add-expense{min-height:50px") && !nv.includes('class="pv-nv-fab"'));

// 5. Contrasto riquadri ogni sezione, Chiaro e Scuro
ok("token carta scura distinta", nv.includes("--bozza-paper:#07110e;--bozza-card:#21382e") && css.includes("--bozza-paper:#07110e;--bozza-card:#21382e"));
ok("token carta chiara distinta", nv.includes("--bozza-paper:#efdfc0;--bozza-card:#ffffff") && css.includes("--bozza-paper:#efdfc0;--bozza-card:#ffffff"));
ok("bordo riquadri netto", nv.includes("border:1.5px solid var(--bozza-line)!important") && css.includes("--bozza-line:rgba(238,243,236,.45)"));
ok("schede annidate tono diverso", nv.includes("--bozza-card-2:#2d4a3c") && nv.includes(":is(.pv-nv-sheet,.pv-nv-card) :is(.pv-nv-card"));
ok("fogli ux contrastati", ux.includes(".pv-ux-modal .pv-ux-sheet{background:#efdfc0!important") && ux.includes('html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet{background:#07110e!important'));
ok("preventivo schede scure", prev.includes('html[data-pv-theme="dark"] #${ROOT_ID} :is(.pv-prev-card'));
ok("preventivo viaggio schede scure", magic.includes('html[data-pv-theme="dark"] #pv-trip-preventivo-panel .pv-tp-sheet{background:#07110e'));
ok("altro e menu contrastati", css.includes("#pv-more-panel .pv-more-item{background:var(--bozza-card);border:1.5px") && css.includes("#pv-primary-nav .pv-primary-nav-inner{background:var(--bozza-card)!important"));

// Stamp e copia servita
ok("stamp g precedente f e storico e via budget",
  read("lib/architettura.mjs").includes('STAMP = "20261229c"') &&
  existsSync("assets/nuovo-viaggio-20261229c.js") &&
  existsSync("assets/nuovo-viaggio-20261228i.js") &&
  !existsSync("assets/nuovo-viaggio-20261220e.js") &&
  read("assets/nuovo-viaggio-20261229c.js") === nv &&
  statSync("nuovo-viaggio.js").size < 378000 /* + indice sezioni, colori e copia evento 20261229c */);
console.log(`\ncontrasto layout preventivo 20261228l: ${failed ? `FAIL ${failed}` : "tutto ok"}`);
process.exit(failed ? 1 : 0);
