// Audit layout sezioni 20261220e: azioni compatte, tab/menu opachi,
// indietro/salvato leggibili, stamp e copia servita coerenti.
import { readFileSync, existsSync } from "node:fs";
let failed=0; const ok=(n,c)=>{console.log(`${c?"PASS":"FAIL"}  ${n}`); if(!c)failed++;};
const read=(f)=>readFileSync(f,"utf8");
const nv=read("nuovo-viaggio.js"), acc=read("account.css"), td=read("travel-diary.css");
ok("stamp 20261220e", read("lib/architettura.mjs").includes('STAMP = "20261220e"'));
ok("asset servito identico", existsSync("assets/nuovo-viaggio-20261220e.js") && read("assets/nuovo-viaggio-20261220e.js")===nv);
ok("precedente 20261220b ripiego, storico a rimosso", existsSync("assets/nuovo-viaggio-20261220d.js") && !existsSync("assets/nuovo-viaggio-20261220a.js"));
ok("scheda lista tutta larghezza azioni sotto", nv.includes(".pv-nv-docrow>:is(.pv-nv-check") && nv.includes("flex:1 1 100%!important"));
ok("Modifica Cancella compatti 44px", nv.includes(".pv-nv-docrow>.pv-nv-pin{") && nv.includes("height:44px;min-height:44px"));
ok("crud compatti", nv.includes(".pv-nv-crud button{") && nv.includes("height:44px"));
ok("tab sticky opache", nv.includes(".pv-nv-bottomnav{margin:10px -2px 2px") && nv.includes("background:var(--bozza-paper)!important"));
ok("indietro e salvato scuri leggibili", nv.includes(".pv-nv-back{width:44px") && nv.includes("background:#07332f!important"));
ok("menu basso opaco attivo bianco", nv.includes("#pv-primary-nav .pv-primary-nav-inner{border-radius:26px!important;background:#fbf7ee!important") && nv.includes(".pv-nav-item.is-active{background:#0b4f4a!important;color:#fff!important}"));
ok("pulsanti globali 50px", acc.includes("Audit layout 20261220b") && acc.includes("min-height:50px;padding:11px 16px"));
ok("cartolina viaggi 260px", td.includes("min-height:260px!important"));
ok("QA audit presente", existsSync("scripts/qa-audit-layout-sezioni.mjs") && read("scripts/qa-audit-layout-sezioni.mjs").includes("Voce QA modificata"));
console.log(`\naudit layout sezioni 20261220e: 12 controlli${failed?` FAIL ${failed}`:""}`);
if(failed)process.exit(1);
