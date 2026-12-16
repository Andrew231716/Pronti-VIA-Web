#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { assetWired, assetMirrors, liveAssetSource, queryWired, shellVerCoerente, styleVerPresente, cacheVersionata } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else {
    failed++;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const diary = readFileSync("travel-diary.css", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");
const account = readFileSync("account.js", "utf8");

const moneyBlock = diary.match(
  /#root \.primary-panel \.money-stats > div \{[\s\S]*?\n\}/
)?.[0] || "";
const firstBlock = diary.match(
  /#root \.primary-panel \.money-stats > div:first-child \{[\s\S]*?\n\}/
)?.[0] || "";

ok(
  "money-stats first-child keeps teal bg + white ink",
  /--pv-dest-teal-deep/.test(firstBlock) &&
    /color: #fff !important/.test(firstBlock) &&
    /background: var\(--pv-dest-teal-deep/.test(firstBlock)
);
ok(
  "money-stats siblings use paper + diary ink (no sand wash)",
  /background: var\(--diary-paper\)/.test(moneyBlock) &&
    /color: var\(--diary-ink\)/.test(moneyBlock) &&
    !/background: var\(--diary-wash\)/.test(moneyBlock)
);
ok(
  "stamp coerenti (index/sw/assets)",
  queryWired("travel-diary.css") &&
    queryWired("travel-diary.css") &&
    cacheVersionata() &&
    shellVerCoerente(account) &&
    queryWired("account.js")
);

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
