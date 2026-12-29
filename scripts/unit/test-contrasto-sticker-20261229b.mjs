#!/usr/bin/env node
// Contrasto superfici + sticker Cusco alfa reale (20261229b).
// Audit 29/12: saluto/titoli bianchi su crema 1,06-1,31:1, hero Chiaro
// velo crema testo bianco, foglio I tuoi viaggi quasi-bianco su bianco,
// X bianca su chiaro, sticker con alone bianco strutturale (poligoni su
// sorgente opaca). Qui: coppie superficie/testo dichiarate insieme,
// velo scuro hero sempre, sorgente Cusco trasparente verificata dai byte.
import { readFileSync, existsSync } from "node:fs";
let failed = 0;
const ok = (n, c, e = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${c ? "" : " " + e}`); if (!c) failed++; };
const read = (p) => readFileSync(p, "utf8");
const account = read("account.css"), diary = read("travel-diary.css");
const ux = read("ux-suite.js"), nv = read("nuovo-viaggio.js"), magic = read("magic-extras.js");
const app = read("app-suite.js"), exp = read("expense-suite.js"), sw = read("sw.js");

const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
const veil = (al) => [7, 51, 47].map((d) => Math.round(al * d + (1 - al) * 255)); // su foto bianca

ok("misure: kicker/save/muted su crema e scuro >=4,5",
  ratio(hex("9a3d16"), hex("efdfc0")) >= 4.5 && ratio(hex("f0a35e"), hex("152420")) >= 4.5 &&
  ratio(hex("0b4f4a"), hex("efdfc0")) >= 4.5 && ratio(hex("7fd1c0"), hex("152420")) >= 4.5 &&
  ratio(hex("3d564d"), hex("efdfc0")) >= 4.5 && ratio(hex("c9dcd2"), hex("152420")) >= 4.5);
ok("misure: velo/chip .78 e credito .85 su foto bianca, bianco >=4,5",
  ratio([255, 255, 255], veil(0.78)) >= 4.5 && ratio([255, 255, 255], veil(0.85)) >= 4.5 &&
  ratio(hex("ffd9a0"), veil(0.78)) >= 4.5 && ratio(hex("ffd9a0"), veil(0.85)) >= 4.5);
ok("Inizio: saluto su pillola scura, tema .9, sheet crema/scura con testo suo",
  [account, diary, ux].every((s) => s.includes("Contrasto superfici (20261229b)") &&
    s.includes(".pv-account-chip-who{background:rgba(7,51,47,.86)") &&
    s.includes("#pv-theme-toggle{background:rgba(7,51,47,.9)") &&
    s.includes(".pv-home-sheet{background:#efdfc0!important;color:#17302c!important") &&
    s.includes(".pv-home-sheet .pv-next-kicker{color:#9a3d16!important") &&
    s.includes('html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet{background:#152420!important')));
ok("niente titolo bianco su sheet in ux/account",
  !ux.includes(".pv-home-sheet h3{font-size:1.18rem!important;line-height:1.25!important;color:#fff!important}"));
ok("foglio I tuoi viaggi/Novita e X: superficie+testo insieme, entrambi temi",
  [account, ux].every((s) => s.includes(".pv-ux-modal .pv-ux-sheet{background:#efdfc0!important;color:#17302c!important}") &&
    s.includes(".pv-ux-modal .pv-ux-close{background:#dde8d2!important;color:#17302c!important") &&
    s.includes("#pv-as-portal,#pv-es-portal{background:#efdfc0!important;color:#17302c!important}")) &&
  app.includes('#pv-as-portal{background:#efdfc0!important') &&
  exp.includes('#pv-es-portal{background:#efdfc0!important') &&
  app.includes('width:44px;height:44px') && exp.includes('width:44px;height:44px'));
ok("hero viaggio: velo scuro anche Chiaro, chip .78, credito pillola .85",
  nv.includes(".pv-nv-hero-txt{background:linear-gradient(180deg,rgba(7,51,47,.62) 0,rgba(7,51,47,.85) 52%,rgba(7,51,47,.97) 100%)!important}") &&
  nv.includes(".pv-nv-hero .pv-nv-chip{background:rgba(7,51,47,.78)!important") &&
  nv.includes(".pv-nv-hero .pv-nv-cover-credit{display:inline-block") &&
  nv.includes("background:rgba(7,51,47,.85)!important"));
ok("link Cibo e Giorno libero colore tema >=4,5",
  nv.includes(".pv-nv-cibo-credit a,.pv-nv-cibo-credit a:visited{color:#0b4f4a!important") &&
  nv.includes('html[data-pv-theme="dark"] .pv-nv-cibo-credit a,html[data-pv-theme="dark"] .pv-nv-cibo-credit a:visited{color:#7fd1c0!important}') &&
  nv.includes(".pv-nv-day-empty .pv-nv-free{color:#3d564d!important") &&
  ratio(hex("0b4f4a"), hex("dfe9d2")) >= 4.5 && ratio(hex("7fd1c0"), hex("2d4a3c")) >= 4.5);

// Sorgente Cusco: WebP con alfa, angoli trasparenti (VP8L/VP8X alpha chunk).
const webp = (p) => {
  const m = read(p).match(/base64,([A-Za-z0-9+/=]+)/);
  return Buffer.from(m[1], "base64");
};
const hasAlpha = (buf) => buf.includes(Buffer.from("ALPH")) || buf.includes(Buffer.from("VP8L"));
ok("brand Cusco 384+192: WebP con canale alfa incorporato",
  hasAlpha(webp("brand/cusco-ghana.svg")) && hasAlpha(webp("brand/cusco-ghana-192.svg")) &&
  existsSync("scripts/genera-cusco-trasparente.py"));
ok("strati animati mascherati, niente poligoni bianchi, corpo senza sil clip",
  [nv, magic].every((s) => !/<polygon points="\$\{(ARM|HEAD|EARL|EARR)\}" fill="#fff"\/>/.test(s) &&
    s.includes('mask="url(#pv-cusco-') && s.includes('fill="#000"')) &&
  !nv.includes("-sil") && !nv.includes('clip("body",BODY)'));
ok("geometria mano PR206/207 invariata: perno 160,190, manica sopra giunto",
  [nv, magic].every((s) => s.includes("transform-origin:160px 190px") &&
    s.indexOf('layer("arm")') < s.indexOf('layer("sleeve")')));
ok("bubble/sticker: fondo trasparente o carta tema, ombra solo scura morbida",
  nv.includes(".pv-cusco-char{background:transparent!important}") &&
  nv.includes(".pv-cusco-sticker{filter:drop-shadow(0 6px 10px rgba(7,51,47,.35))}") &&
  nv.includes(".pv-nv-cusco-ring{background:var(--bozza-card,#fff)!important") &&
  magic.includes(".pv-cusco-char{width:100%;height:100%;display:block;background:transparent}"));
ok("stamp b, copia servita identica, precedente a ripiego",
  nv.includes('const STAMP = "20261229b"') &&
  read("assets/nuovo-viaggio-20261229b.js") === nv &&
  existsSync("assets/nuovo-viaggio-20261229a.js") &&
  sw.includes("cusco-ghana.svg?v=20261229b"));
ok("dati non cancellati", !/localStorage\.clear|indexedDB\.deleteDatabase/.test(nv));
console.log(`\nContrasto+sticker 20261229b ${failed ? "FAIL " + failed : "ok"}`);
process.exit(failed ? 1 : 0);
