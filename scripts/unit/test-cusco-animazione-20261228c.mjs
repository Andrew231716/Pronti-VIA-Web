#!/usr/bin/env node
// Animazione vera personaggio Cusco (20261228l): braccio/testa/orecchie/occhi
// a strati dalla stessa immagine Ghana, parti mobili cancellate sotto
// (niente doppione/ghost), pallino fermo, etichetta intera, tastiera iOS
// senza menu/pallini in mezzo allo schermo.
import { readFileSync, existsSync } from "node:fs";
let failed=0; const ok=(n,c,e="")=>{console.log(`${c?"PASS":"FAIL"}  ${n}${c?"":" "+e}`); if(!c)failed++;};
const read=p=>readFileSync(p,"utf8");
const nv=read("nuovo-viaggio.js"), magic=read("magic-extras.js"), acc=read("account.js"), css=read("account.css"), sw=read("sw.js");
ok("personaggio a strati braccio testa orecchie", ["pv-cusco-char","pv-cusco-arm","pv-cusco-head","pv-cusco-ear","cuscoCharacterHtml"].every(x=>nv.includes(x)) && ["pv-cusco-arm","pv-cusco-head"].every(x=>magic.includes(x)));
ok("parti mobili mascherate sotto (alfa reale, niente poligoni bianchi), zaino e camicia fermi", /polygon points="\$\{ARM\}" fill="#000"/.test(nv) && !/<polygon points="\$\{ARM\}" fill="#fff"\/>/.test(nv) && /layer\("pack"\)/.test(nv) && /layer\("shirt"\)/.test(nv));
ok("un solo personaggio, niente ghost float contenitore", !nv.includes("pv-cusco-float") && !magic.includes("pv-fab-float") && !/\.pv-nv-cusco-bubble\{[^}]*animation:/.test(nv));
ok("occhi sulle pupille vere", /cx="190" cy="133"/.test(nv) && /cx="239" cy="135"/.test(nv) && !nv.includes("pv-nv-cusco-lid"));
ok("stati saluto pensa felice sul personaggio", /\[data-mood="greeting"\] \.pv-cusco-arm/.test(nv) && /\[data-mood="thinking"\] \.pv-cusco-head/.test(nv) && /\[data-mood="happy"\] \.pv-cusco-body/.test(nv));
ok("etichetta intera dentro il pulsante, non assoluta tagliata", /\.pv-nv-cusco-name\{position:relative;z-index:2;margin-top:-11px/.test(nv) && !/\.pv-nv-cusco-name\{position:absolute/.test(nv) && !/\.pv-cusco-name\{position:absolute/.test(magic));
ok("tastiera: visualViewport e nascondimento menu/pallini", /visualViewport/.test(acc) && /pv-keyboard-open/.test(acc) && /body\.pv-keyboard-open #pv-primary-nav/.test(css) && /body\.pv-keyboard-open \.pv-nv-cusco-bubble/.test(nv));
ok("reduced motion ferma ogni parte", /prefers-reduced-motion:reduce\)\{\.pv-cusco-body,\.pv-cusco-head,\.pv-cusco-arm,\.pv-cusco-ear,\.pv-cusco-lid/.test(nv));
ok("stamp e copia servita con precedente ripiego", /const STAMP = "20261229c"/.test(nv) && read("assets/nuovo-viaggio-20261229c.js")===nv && existsSync("assets/nuovo-viaggio-20261228i.js"));
ok("offline avatar stamp nuovo", /cusco-ghana\.svg\?v=20261229c/.test(sw));
ok("dati non cancellati", !/localStorage\.clear|indexedDB\.deleteDatabase/.test(nv));
console.log(`\nCusco animazione vera 20261228l ${failed?"FAIL "+failed:"ok"}`); process.exit(failed?1:0);
