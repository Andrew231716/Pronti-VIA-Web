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
const ux = readFileSync("ux-suite.js", "utf8");
const plat = readFileSync("pv-platform.js", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");

ok("text size key + map", /TEXT_KEY/.test(accountJs) && /TEXT_SIZES/.test(accountJs) && /Piccolo/.test(accountJs));
ok("apply/read helpers", /function applyTextSize/.test(accountJs) && /function readTextSize/.test(accountJs));
ok("window API", /__pvApplyTextSize/.test(accountJs) && /__pvGetTextSize/.test(accountJs));
ok("css zoom var", /--pv-text-zoom/.test(accountCss) && /data-pv-text/.test(accountCss));
ok("settings UI block", /textSizeControlsHtml/.test(ux) && /wireTextSizeControls/.test(ux) && /Grandezza del carattere/.test(ux));
ok("settings wired on mount", /wireTextSizeControls\(body\)/.test(ux));
ok("hub aspetto select", /id="pv-text-size"/.test(plat) && /setTextSize: applyTextSize/.test(plat));
ok(
  "stamp coerenti (index/sw/assets)",
  queryWired("account.js") &&
    queryWired("account.css") &&
    assetWired("ux-suite") &&
    assetWired("pv-platform") &&
    cacheVersionata()
);
ok(
  "assets",
  assetWired("ux-suite") &&
    assetWired("pv-platform") &&
    assetMirrors("ux-suite", "ux-suite.js") &&
    assetMirrors("pv-platform", "pv-platform.js")
);

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
