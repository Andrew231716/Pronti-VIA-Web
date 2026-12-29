#!/usr/bin/env node
// Cusco flottante a pallino (20261228l): sempre nel viaggio, sopra menu
// principale/safe-area, trascinabile con posizione salvata, tap apre
// Idee/Chiedi/Lingua, niente doppione grande nella sezione Cusco.
import { readFileSync, existsSync } from "node:fs";
let failed=0; const ok=(n,c,e="")=>{console.log(`${c?"PASS":"FAIL"}  ${n}${c?"":" "+e}`); if(!c)failed++;};
const read=p=>readFileSync(p,"utf8");
const nv=read("nuovo-viaggio.js"), magic=read("magic-extras.js"), sw=read("sw.js");
ok("pallino fisso sopra menu e safe-area, cerchio 68px", /\.pv-nv-cusco-bubble\{position:fixed;right:max\(12px,env\(safe-area-inset-right,0px\)\);bottom:calc\(92px \+ env\(safe-area-inset-bottom,0px\)\);z-index:99994;width:74px/.test(nv) && /\.pv-nv-cusco-ring\{position:relative;width:68px;height:68px;[^}]*border-radius:50%/.test(nv));
ok("avatar Ghana pieno nel pallino senza etichetta permanente", /pv-nv-cusco-ring/.test(nv) && /brand\/cusco-ghana\.svg\?v=\$\{STAMP\}/.test(nv) && !/pv-nv-cusco-name[^<]*>Cusco</.test(nv));
ok("animazioni personaggio saluto occhi idle pensa felice, niente float contenitore", ["pv-cusco-wave","pv-cusco-blink","pv-cusco-arm-idle","pv-cusco-think","pv-cusco-happy","pv-cusco-dot","pv-cusco-spark"].every(x=>nv.includes(x)) && !nv.includes("pv-cusco-float"));
ok("tap fuori sezione apre Cusco, dentro saluta felice", /action === "cusco-bubble"/.test(nv) && /openPronty\(state\.prontyTab \|\| "idee"\)/.test(nv) && /state\.cuscoMood = "happy"/.test(nv));
ok("trascinabile con posizione salvata e click dopo drag bloccato", /CUSCO_BUBBLE_POS_KEY/.test(nv) && /setPointerCapture/.test(nv) && /cuscoBubbleDraggedUntil/.test(nv) && /localStorage\.setItem\(CUSCO_BUBBLE_POS_KEY/.test(nv));
ok("nodo pallino preservato tra render per animazione continua", /restoreBubble/.test(nv) && /fresh\.replaceWith\(oldBubble\)/.test(nv));
ok("Cusco una volta in sezione Cusco: testa, niente pallino", /pv-nv-cusco-head/.test(nv) && /state\.section==="pronty"\|\|state\.navMoreOpen\)return ""/.test(nv));
ok("form aperto niente pallino sopra pulsanti essenziali", /if\(state\.form\|\|state\.section==="pronty"\|\|state\.navMoreOpen\)return ""/.test(nv));
ok("reduced motion ferma personaggio", /prefers-reduced-motion:reduce\)\{\.pv-cusco-body,\.pv-cusco-head,\.pv-cusco-arm/.test(nv) && /pv-cusco-blink/.test(magic));
ok("vecchio ingresso flottante allineato a pallino", /pv-cusco-ring/.test(magic) && /pv-cusco-name/.test(magic) && /cusco-ghana\.svg\?v=20261229c/.test(magic));
ok("stamp e copia servita", /const STAMP = "20261229c"/.test(nv) && read("assets/nuovo-viaggio-20261229c.js")===nv && existsSync("assets/nuovo-viaggio-20261228i.js"));
ok("offline avatar stamp nuovo", /cusco-ghana\.svg\?v=20261229c/.test(sw) && /cusco-ghana-192\.svg\?v=20261229c/.test(sw));
ok("dati non cancellati", !/localStorage\.clear|indexedDB\.deleteDatabase/.test(nv));
console.log(`\nCusco pallino 20261228l ${failed?"FAIL "+failed:"ok"}`); process.exit(failed?1:0);
