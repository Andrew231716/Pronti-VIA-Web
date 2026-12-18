#!/usr/bin/env node
// Pacchetto C sistema visivo (stamp 20261218c), fixture generiche.
import { readFileSync, existsSync } from "node:fs";
let failed=0; const ok=(n,c)=>{console.log(`${c?"PASS":"FAIL"}  ${n}`); if(!c)failed++;};
const read=p=>readFileSync(p,"utf8");
const suite=read("nuovo-viaggio.js"), ux=read("ux-suite.js"), acc=read("account.css"), map=read("map.html");
ok("icone SVG menu basso", suite.includes("ICON_PATHS") && suite.includes("pv-nv-icon") && !suite.includes('pronty: "✨'));
ok("avatar gruppo e voti", suite.includes("pv-nv-avatar") && suite.includes("pv-nv-votebar") && suite.includes("pv-nv-voters"));
ok("focus visibile e conservato", suite.includes(":focus-visible") && suite.includes("focusKey"));
ok("h1 viaggio", suite.includes("<h1>") && suite.includes("pv-nv-compact\"><h1>"));
ok("timeline ora miniature prenotazioni", suite.includes("pv-nv-tl-time") && suite.includes("pv-nv-thumb") && suite.includes('data-kind="booking"'));
ok("documenti prima offline dopo", suite.indexOf("Documenti rapidi fissati") < suite.indexOf("${reliabilityHtml(trip)}"));
ok("ricordi foto prima", suite.includes("pv-nv-memory-photo"));
ok("mappa legenda pin padding", suite.includes("pv-nv-map-legend") && map.includes("padding: [56, 56]"));
ok("lista viaggi copertine", ux.includes("pv-trip-cover-img") && ux.includes("coverSrc") && ux.includes("pv-trip-thumb-photo"));
ok("accesso foglio basso immersivo", acc.includes("Pacchetto C: accesso immersivo") && acc.includes("92dvh"));
ok("copia servita identica stamp o", existsSync("assets/nuovo-viaggio-20261218c.js") && read("assets/nuovo-viaggio-20261218c.js")===suite && suite.includes('STAMP = "20261218c"'));
ok("ux servita identica", read("assets/ux-suite-20261216b.js")===ux);
console.log(`\npacchetto C 20261218c ${failed?"FAIL "+failed:"ok"}`);
process.exit(failed?1:0);
