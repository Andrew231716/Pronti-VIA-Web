// Login "account aggiornato" (20261228g): se un altro dispositivo
// aggiorna l'account durante la verifica password, il servizio
// rilegge e riprova da solo invece di rispondere 409 all'utente.
import { readFileSync, existsSync } from "node:fs";
let failed = 0;
const ok = (name, pass) => { console.log(`${pass ? "ok" : "FAIL"} ${name}`); if (!pass) failed++; };
const read = (f) => readFileSync(f, "utf8");
const handler = read("api/recovery-account.mjs");
ok("stamp 20261228g", read("lib/architettura.mjs").includes('STAMP = "20261228g"'));
ok("asset servito identico", existsSync("assets/nuovo-viaggio-20261228g.js") &&
  read("assets/nuovo-viaggio-20261228g.js") === read("nuovo-viaggio.js"));
ok("riprova automatico su conflitto", handler.includes("accountConflict") &&
  handler.includes("attempt < 5") && handler.includes("throw accountConflict"));
ok("niente 409 immediato all'utente", !handler.includes('error(409, "L’account è stato aggiornato. Riprova.")'));
ok("messaggio finale chiaro in italiano", handler.includes("si sta aggiornando su un altro dispositivo"));
ok("riverifica a ogni tentativo", handler.indexOf("for (let attempt") < handler.indexOf("await verify(password, user)"));
console.log(`\nlogin account aggiornato 20261228g: 6 controlli${failed ? ` FAIL ${failed}` : ""}`);
process.exit(failed ? 1 : 0);
