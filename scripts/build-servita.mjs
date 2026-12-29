#!/usr/bin/env node
// Pacchetto F: UNA sola copia servita, generata dalle sorgenti root.
// Uso: node scripts/build-servita.mjs          genera/sincronizza assets/
//      node scripts/build-servita.mjs --check  verifica senza scrivere (guard CI)
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { MODULI_SERVITI, STAMP } from "../lib/architettura.mjs";
const check = process.argv.includes("--check");
let fail = 0;
for (const [src, dst] of MODULI_SERVITI) {
  const a = readFileSync(src);
  if (check) {
    const ok = existsSync(dst) && readFileSync(dst).equals(a);
    console.log(`${ok ? "OK " : "DIFF"} ${src} -> ${dst}`);
    if (!ok) fail++;
  } else { writeFileSync(dst, a); console.log(`generata ${dst} da ${src} (${a.length} byte)`); }
}
// Stamp unico nei file serviti
for (const f of ["index.html", "sw.js", "account.js"]) {
  const t = readFileSync(f, "utf8");
  const ok = t.includes(STAMP) && !/20261220[ab]/.test(t);
  console.log(`${ok ? "OK " : "STAMP?"} ${f} stamp ${STAMP}`);
  if (!ok) fail++;
}
// Nessun asset storico non riferito oltre la precedente di nuovo-viaggio
const keep = new Set(MODULI_SERVITI.map(([, d]) => d.split("/")[1]));
keep.add("nuovo-viaggio-20261229b.js"); keep.add("nuovo-viaggio-20261229a.js"); keep.add("nuovo-viaggio-20261228l.js"); keep.add("nuovo-viaggio-20261228k.js"); keep.add("nuovo-viaggio-20261228i.js"); // precedenti ripiego
const storici = readdirSync("assets").filter((f) => /-\d{8}[a-z]*\.js$/.test(f) && !keep.has(f) && f !== "index-loadfix-20261120w.js" && f !== "index-loadfix-20261120v.js");
console.log(storici.length ? `STORICI: ${storici.join(", ")}` : "OK  nessun asset storico oltre la precedente");
if (storici.length) fail++;
const bytes = readdirSync("assets").reduce((s, f) => s + statSync(`assets/${f}`).size, 0);
console.log(`assets: ${readdirSync("assets").length} file, ${(bytes/1048576).toFixed(2)} MB`);
if (fail) { console.error(`build-servita: ${fail} problemi`); process.exit(1); }
console.log("build-servita: copia servita allineata alle sorgenti");
