import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const read=(f)=>readFileSync(new URL(`../../${f}`,import.meta.url),"utf8");
const nv=read("nuovo-viaggio.js"), account=read("account.js"), css=read("account.css"), ux=read("ux-suite.js");
const lib=await import("../../lib/nuovo-viaggio.mjs");
let n=0; const ok=(name,cond)=>{assert.ok(cond,name);n++;console.log("PASS",name)};
ok("Panoramica prima sezione", lib.NAV_ORDER[0]==="panoramica" && lib.NAV_ORDER[1]==="itinerario");
const pv=lib.preventivoLinesView({members:[{id:"1"},{id:"2"},{id:"3"},{id:"4"}],start:"2027-08-01",end:"2027-08-05",meta:{preventivo:{params:{travelers:1,days:5},lines:[{id:"a",title:"Volo",qty:4,unitCents:10000}]}}});
ok("preventivo persone dai compagni, non parametro vecchio", pv.travelers===4 && pv.perPersonCents===10000);
const ideas=lib.prontyIdeasView({title:"Viaggio Ghana",destination:"Accra, Ghana",start:"2027-08-01",end:"2027-08-05",stops:[]},[
 {title:"Accra",kind:"city"},{title:"Ghana",kind:"region"},{title:"Aeroporto internazionale Kotoka",kind:"aerodrome"},
 {title:"Volo per Accra",kind:"flight"},{title:"Regione di Accra",kind:"region"},{title:"Mercato Makola",kind:"marketplace",lat:5.54,lng:-0.2},
 {title:"Spiaggia Labadi",kind:"beach",lat:5.56,lng:-0.13}]);
ok("Idee filtrate niente città/regione/volo/aeroporto", ideas.map(x=>x.title).join("|")==="Mercato Makola|Spiaggia Labadi");
ok("Idee senza giorno automatico", ideas.every(x=>x.day===""));
ok("una intestazione: vecchia topbar nascosta", /#root\.topbar|topbar/.test(css) && css.includes("Interfaccia unica"));
ok("vecchia pagina nascosta nel viaggio", css.includes("body.pv-nv-open :is(#root"));
ok("tema nella intestazione unica", account.includes("Automatico") && !account.includes('id="pv-nav-trip"'));
ok("Inizio esce davvero senza pre-cancellare hash", nv.includes("__pvNavHome") && nv.includes("dataset.pvView"));
ok("Itinerario senza preparazione prima", nv.includes('state.section === "panoramica"') && nv.includes("Preparazione prima della partenza"));
ok("freccia menu solo se serve", nv.includes("nav-more") && nv.includes("pv-nv-altro-panel"));
ok("Cusco pallino non duplicato in Cusco", nv.includes('state.section==="pronty"') || nv.includes('state.section === "pronty"') && nv.includes("cuscoBubbleHtml"));
ok("Idee una sola azione aggiungi", !nv.includes("data-nv-idea-check") && nv.includes("Aggiungi all'itinerario (Gruppo)"));
ok("Soldi e Spese distinti", nv.includes("Spese registrate") && nv.includes("Budget") && nv.includes("Dividi spese"));
ok("ambiti Solo tu Gruppo Solo telefono", nv.includes("Solo questo telefono") && nv.includes("Solo tu") && nv.includes("Gruppo"));
ok("Rimuovi delicato Gruppo", nv.includes("pv-nv-danger-quiet"));
ok("Viaggi senza Chiudi duplicato", !ux.includes(">Chiudi</button>") || ux.includes("pv-trip-manage"));
ok("sticker decorativi senza sfondo", nv.includes("pv-cusco-sticker") && nv.includes("background:transparent") && nv.includes('aria-hidden="true"') && nv.includes("pointer-events:none"));
ok("sticker azioni diverse", ["map","suitcase","coin","camera","happy","point","think"].every(a=>nv.includes(`cuscoStickerHtml("${a}")`)));
ok("sticker Riduci movimento fermi", nv.includes(".pv-cusco-sticker *{animation:none!important}"));
ok("stamp e asset servito", nv.includes("20261229b") && existsSync(new URL("../../assets/nuovo-viaggio-20261229b.js",import.meta.url)));
console.log(`test interfaccia unica 20261228l PASS ${n}/${n}`);
