#!/usr/bin/env node
// Cusco animato al posto di Pronty (20261228b): nome visibile, avatar
// Ghana esatto ottimizzato, animazioni, ingressi vecchi, dati intatti.
import { readFileSync, existsSync, statSync } from "node:fs";
let failed=0; const ok=(n,c,e="")=>{console.log(`${c?"PASS":"FAIL"}  ${n}${c?"":" "+e}`); if(!c)failed++;};
const read=p=>readFileSync(p,"utf8");
const nv=read("nuovo-viaggio.js"), lib=read("lib/nuovo-viaggio.mjs"), magic=read("magic-extras.js");
const ux=read("ux-suite.js"), app=read("app-suite.js"), plat=read("pv-platform.js"), sw=read("sw.js");
ok("menu e sezione Cusco, chiave interna pronty preservata", /pronty: "Cusco"/.test(nv) && /aria-label="Cusco"/.test(nv) && /state\.section === "pronty"/.test(nv));
ok("avatar Ghana leggero presente", existsSync("brand/cusco-ghana.svg") && existsSync("brand/cusco-ghana-192.svg") && statSync("brand/cusco-ghana.svg").size<40000 && statSync("brand/cusco-ghana-192.svg").size<20000);
ok("avatar in menu, pallino e chat", /pv-nv-cusco-nav/.test(nv) && /cuscoBubbleHtml/.test(nv) && /cusco-ghana-192\.svg/.test(nv));
ok("animazioni saluto occhi idle pensa felice", ["pv-cusco-wave","pv-cusco-blink","pv-cusco-idle","pv-cusco-think","pv-cusco-happy"].every(x=>nv.includes(x)));
ok("tap pallino reazione visibile", /cusco-bubble/.test(nv) && /Ciao Andrea! Pronto a partire/.test(nv));
ok("pensiero durante attese", /prontyBusy\|\|state\.prontyChatBusy\|\|state\.prontyPhraseBusy/.test(nv) && /pv-nv-cusco-dots/.test(nv));
ok("reduced motion ferma animazioni", /prefers-reduced-motion:reduce/.test(nv) && /pv-nv-cusco img/.test(nv) && /pv-cusco-fab/.test(magic));
ok("Idee Chiedi Lingua intatte", ["Idee","Chiedi","Lingua"].every(x=>nv.includes(`"${x}"`)) && /data-nv-pronty-tab/.test(nv));
ok("ingressi contestuali Cusco", /Chiedi a Cusco/.test(ux) && /Chiedi a Cusco/.test(app) && /Chiedi a Cusco/.test(plat) && /__pvOpenProntyContextual/.test(magic));
ok("vecchio pannello avatar Cusco", /AI_NAME = "Cusco"/.test(magic) && /cusco-ghana-192\.svg/.test(magic) && !/pvProntyGlow/.test(magic));
ok("nessun Pronty visibile nelle sorgenti principali", ![nv,lib,magic,ux,app,plat].some(s=>/\bPronty\b/.test(s)));
ok("offline avatar in precache", /cusco-ghana\.svg\?v=20261228b/.test(sw) && /cusco-ghana-192\.svg\?v=20261228b/.test(sw));
ok("copia servita identica e precedenti ripiego", read("assets/nuovo-viaggio-20261228b.js")===nv && existsSync("assets/nuovo-viaggio-20261228a.js") && !existsSync("assets/nuovo-viaggio-20261225a.js"));
ok("nuove note firmate Cusco, dati vecchi non riscritti", /Suggerito da Cusco/.test(lib) && !/localStorage\.clear|indexedDB\.deleteDatabase/.test(nv));
console.log(`\nCusco animato 20261228b ${failed?"FAIL "+failed:"ok"}`); process.exit(failed?1:0);
