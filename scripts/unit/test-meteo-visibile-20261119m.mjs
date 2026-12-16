#!/usr/bin/env node
import { readFileSync, existsSync } from "node:fs";
import { assetWired, assetMirrors, liveAssetSource, queryWired, shellVerCoerente, styleVerPresente, cacheVersionata } from "./stamp-helpers.mjs";
let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const magic = readFileSync("magic-extras.js", "utf8");
const dest = readFileSync("destination-theme.js", "utf8");
const sw = readFileSync("sw.js", "utf8");
const account = readFileSync("account.js", "utf8");
const index = readFileSync("index.html", "utf8");
ok("sticker in meteo title", /titleEl\.innerHTML = `.*pv-weather-sticker/.test(magic) || /pv-block-title.*pv-weather-sticker/.test(magic));
ok("ghana contrast in dest-theme (wins cascade)", /html\[data-pv-dest="gh"\] body\.pv-account-ready/.test(dest) && /#d4c07a/.test(dest) && /background:#fff !important/.test(dest));
ok("navigate network-first", /HTML\/navigate: network-first/.test(sw) && /req\.mode === "navigate"/.test(sw));
ok("shell ver coerente", shellVerCoerente(account) && queryWired("account.js"));
ok("stamp coerenti (index/sw/assets)", assetWired("magic-extras") && assetWired("destination-theme") && cacheVersionata() && assetWired("magic-extras") && assetWired("destination-theme"));
if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nOK");
