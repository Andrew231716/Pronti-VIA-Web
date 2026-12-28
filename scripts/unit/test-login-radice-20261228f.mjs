// Login radice (20261228j): sessione separata dall'account e sync
// viaggi idempotente, cosi' l'aggiornamento continuo non blocca l'accesso.
import { readFileSync, existsSync } from "node:fs";
let failed = 0;
const ok = (name, pass) => { console.log(`${pass ? "ok" : "FAIL"} ${name}`); if (!pass) failed++; };
const read = (f) => readFileSync(f, "utf8");
const handler = read("api/recovery-account.mjs");
const client = read("account.js");
ok("stamp 20261228j", read("lib/architettura.mjs").includes('STAMP = "20261228j"'));
ok("asset servito identico", existsSync("assets/nuovo-viaggio-20261228j.js") &&
  read("assets/nuovo-viaggio-20261228j.js") === read("nuovo-viaggio.js"));
ok("sessione in record separato", handler.includes("account-sessions-v1:") &&
  handler.includes("async function createSession"));
ok("login non scrive account", /action === "login"[\s\S]*?createSession\(user\)[\s\S]*?readAccess\(slot\)/.test(handler) &&
  !/action === "login"[\s\S]{0,400}?await save\(user\)/.test(handler));
ok("vecchie sessioni compatibili", handler.includes("legacyActive"));
ok("reset revoca sessioni separate", handler.includes("authEpoch: authEpoch(user) + 1"));
ok("save-trips idempotente", handler.includes("sameTrips(user.trips, incoming)"));
ok("conflitto viaggi unisce", handler.includes("mergeTripLists(user.trips, incoming)"));
ok("sync client canonica", client.includes("canonicalTripsForSync") && client.includes("syncInFlight"));
console.log(`\nlogin radice 20261228j: 9 controlli${failed ? ` FAIL ${failed}` : ""}`);
process.exit(failed ? 1 : 0);
