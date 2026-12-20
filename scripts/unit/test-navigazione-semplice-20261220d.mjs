// Pacchetto B navigazione semplice 20261220d
import { readFileSync, existsSync, statSync } from "node:fs";
let failed=0; const ok=(n,c)=>{console.log(`${c?"PASS":"FAIL"} ${n}`); if(!c)failed++;};
const nv=readFileSync("nuovo-viaggio.js","utf8"), ux=readFileSync("ux-suite.js","utf8"), css=readFileSync("travel-diary.css","utf8");
ok("filtri viaggi Tutti/In arrivo/Conclusi", ["Tutti","In arrivo","Conclusi"].every(s=>ux.includes(s)) && ux.includes("data-ux-trip-filter"));
ok("etichetta Solo tu/Condiviso criterio dichiarato", ux.includes('"Condiviso" : "Solo tu"') && ux.includes("ci sono compagni o inviti personali"));
ok("tab scorrevoli indicatore attiva", nv.includes("data-nv-tabscroll") && nv.includes("scrollActiveNav") && nv.includes("mask-image:linear-gradient"));
ok("ricerca conteggio e evidenzia", nv.includes("tocca per andare alla voce, la evidenzio") && nv.includes("highlightPending"));
ok("Oggi tre schede", nv.includes("pv-nv-tre") && nv.includes("Le tre cose utili adesso"));
ok("Mostra tutte presente", nv.includes("Mostra tutte"));
ok("menu basso 5 voci account", readFileSync("account.js","utf8").includes("pv-primary-nav"));
ok("stamp d precedente c storico b via budget", readFileSync("lib/architettura.mjs","utf8").includes('STAMP = "20261220d"') && existsSync("assets/nuovo-viaggio-20261220d.js") && existsSync("assets/nuovo-viaggio-20261220c.js") && !existsSync("assets/nuovo-viaggio-20261220b.js") && readFileSync("assets/nuovo-viaggio-20261220d.js","utf8")===nv && statSync("nuovo-viaggio.js").size<300000);
console.log(`\nnavigazione semplice 20261220d: ${failed?`FAIL ${failed}`:"tutto ok"}`); process.exit(failed?1:0);
