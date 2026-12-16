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

const diary = readFileSync("travel-diary.css", "utf8");
const magic = readFileSync("magic-extras.js", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");

ok(
  "title in meta strip (not absolute overlay)",
  /Title lives in the green meta strip/.test(diary) &&
    /position:\s*static/.test(diary) &&
    /color:\s*#f4fbf7/.test(diary)
);
ok(
  "no title edge clip rules",
  !/max-height:\s*38%/.test(diary) &&
    !/inset:\s*auto 0 100%/.test(diary.match(/trip-cover\[data-pv-trip-cover\] \.cover-content h1 \{[\s\S]*?\n\}/g)?.join("\n") || "")
);
ok(
  "magic forces static title",
  /position:static!important/.test(magic) && /color:#f4fbf7!important/.test(magic)
);
ok(
  "stamp coerenti (index/sw/assets)",
  assetWired("magic-extras") &&
    assetWired("ux-suite") &&
    queryWired("travel-diary.css") &&
    cacheVersionata()
);
ok(
  "assets",
  assetWired("magic-extras") &&
    assetWired("ux-suite") &&
    liveAssetSource("magic-extras").includes('dataset.pvReady = "20261120s"')
);

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
