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

const ux = readFileSync("ux-suite.js", "utf8");
const diary = readFileSync("travel-diary.css", "utf8");
const magic = readFileSync("magic-extras.js", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");

ok(
  "day strip is primary navigator (select visually hidden)",
  /day strip is the only day navigator/i.test(ux) &&
    /clip:rect\(0,0,0,0\)/.test(ux) &&
    /scrollIntoView/.test(ux)
);

ok(
  "itinerary CSS keeps horizontal day strip (no 3-col grid)",
  /data-pv-section="itinerary"\] \.day-strip/.test(diary) &&
    /display: flex !important/.test(diary) &&
    /grid-template-columns: none !important/.test(diary)
);

ok(
  "compact weather + stop cards",
  /\.pv-day-weather/.test(ux) &&
    /stop-card \.pv-stop-media/.test(ux) &&
    /width:92px/.test(ux)
);

ok(
  "no nested & itinerary block left broken",
  !/#root \.primary-panel > \[role="tabpanel"\]\[data-pv-section="itinerary"\] \{\s*& /.test(diary)
);

ok(
  "stamp coerenti (index/sw/assets)",
  assetWired("ux-suite") &&
    assetWired("magic-extras") &&
    queryWired("travel-diary.css") &&
    cacheVersionata() &&
    assetWired("ux-suite") &&
    assetWired("magic-extras") &&
    styleVerPresente(ux) &&
    /dataset\.pvReady = "20261120s"/.test(magic)
);

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");

