// + Spesa fuori dal menu sezioni (20261228l): segnalazione Andrea,
// il pulsante arancione nella barra tab nascondeva la scheda Spese.
import { readFileSync, existsSync } from "node:fs";
let failed = 0;
const ok = (n, c) => { console.log(`${c ? "PASS" : "FAIL"} ${n}`); if (!c) failed++; };
const read = (f) => readFileSync(f, "utf8");
const nv = read("nuovo-viaggio.js");
const navStart = nv.indexOf('<nav class="pv-nv-bottomnav"');
const nav = nv.slice(navStart, nv.indexOf("</nav>", navStart));
ok("menu sezioni senza + Spesa", nav.includes("pv-nv-sections") && !nav.includes("add-expense"));
ok("nessun fab nel menu", !nv.includes('class="pv-nv-fab"') && !nv.includes("showFab"));
ok("+ Spesa in Spese e Panoramica", (nv.match(/pv-nv-add-expense" data-nv="add-expense"/g) || []).length === 2);
ok("+ Spesa solo chi puo modificare", (nv.match(/canEdit\(\) \? `<button type="button" class="pv-nv-add-expense"/g) || []).length === 1 &&
  nv.includes('${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-add-expense"'));
ok("form spesa 3 tocchi intatto", nv.includes("Spesa in 3 tocchi") && nv.includes('action === "add-expense"'));
ok("tab scorrevoli dito", nv.includes("touch-action:pan-x pan-y") && nv.includes("data-nv-tabscroll"));
ok("stamp g copia servita", read("lib/architettura.mjs").includes('STAMP = "20261229c"') &&
  existsSync("assets/nuovo-viaggio-20261229c.js") &&
  read("assets/nuovo-viaggio-20261229c.js") === nv &&
  existsSync("assets/nuovo-viaggio-20261228i.js"));
console.log(`\nspesa fuori menu 20261228l: ${failed ? `FAIL ${failed}` : "tutto ok"}`);
process.exit(failed ? 1 : 0);
