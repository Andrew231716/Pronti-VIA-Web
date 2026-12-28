#!/usr/bin/env node
import { readFileSync, existsSync } from "node:fs";
import { assetWired, assetMirrors, liveAssetSource, queryWired, shellVerCoerente, styleVerPresente, cacheVersionata } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const accountJs = readFileSync("account.js", "utf8");
const accountCss = readFileSync("account.css", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");

ok("home sole header helper", /pv-account-chip-main/.test(accountJs) && /pv-theme-toggle--home/.test(accountJs));
ok("places in sole header", /pv-account-chip-hint/.test(accountJs) && /setMode\("home"\)/.test(accountJs) && /insertAdjacentElement\("beforebegin"/.test(accountJs));
ok("trip still uses topbar", /setMode\("topbar"\)/.test(accountJs) && /#root \.topbar/.test(accountJs));
ok("gate still floats", /setMode\("float"\)/.test(accountJs));
ok("home header css", /body\.pv-account-ready #root \.topbar\{display:none!important\}/.test(accountCss) && /pv-theme-toggle--home/.test(accountCss));
ok("home toggle static", /pv-theme-toggle--home[\s\S]*position:\s*static/.test(accountCss));
ok(
  "stamp coerenti (index/sw/assets)",
  queryWired("account.js") &&
    queryWired("account.css") &&
    queryWired("account.js") &&
    cacheVersionata()
);
ok("shell ver coerente", shellVerCoerente(accountJs));
ok("files exist", existsSync("account.js") && existsSync("account.css"));

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
