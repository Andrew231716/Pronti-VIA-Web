#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { assetWired, assetMirrors, liveAssetSource, queryWired, shellVerCoerente, styleVerPresente, cacheVersionata, spaBundleWired } from "./stamp-helpers.mjs";

function ok(label, cond) {
  if (!cond) {
    console.error(`FAIL: ${label}`);
    process.exitCode = 1;
    return;
  }
  console.log(`ok - ${label}`);
}

const account = readFileSync("account.js", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");
const ux = readFileSync("ux-suite.js", "utf8");
const ins = readFileSync("assicurazione.js", "utf8");
const spaPath = "assets/index-loadfix-20261120w.js";
const spa = readFileSync(spaPath, "utf8");

ok(
  "stamp coerenti (index/sw/assets)",
  shellVerCoerente(account) &&
    !account.includes("index-loadfix") &&
    queryWired("account.js") &&
    assetWired("ux-suite") &&
    assetWired("assicurazione") &&
    cacheVersionata() &&
    !account.includes("index-loadfix") &&
    assetWired("ux-suite") &&
    assetWired("assicurazione") &&
    existsSync(spaPath) &&
    assetWired("ux-suite") &&
    assetWired("assicurazione") &&
    assetMirrors("ux-suite", "ux-suite.js") &&
    assetMirrors("assicurazione", "assicurazione.js")
);

ok(
  "SPA empty home when prefer-home + recent trips",
  spa.includes("hasRecent") &&
    spa.includes("h&&hasRecent") &&
    spa.includes("I tuoi viaggi") &&
    spa.includes("pv-prefer-home-v1")
);

ok(
  "ux hides Creta demo under real resume",
  styleVerPresente(ux) &&
    /pv-home-real-only/.test(ux) &&
    /syncHomeDemoVisibility/.test(ux) &&
    /main\.app-shell\.pv-home-real-only:not\(\.pv-demo-open\) > \.demo-notice/.test(ux) &&
    /main\.app-shell\.pv-home-real-only:not\(\.pv-demo-open\) > \.trip-cover/.test(ux) &&
    /main\.app-shell\.pv-home-real-only:not\(\.pv-demo-open\) > \.footer/.test(ux)
);

ok(
  "assicurazione restores all hidden SPA panels",
  styleVerPresente(ins) &&
    /hiddenByInsurance/.test(ins) &&
    /restoreHiddenSpaPanels/.test(ins) &&
    /tickTimer/.test(ins) &&
    !/other\.style\.display = "none"/.test(ins) &&
    /mo\.observe\(document\.documentElement, \{ childList: true, subtree: true \}\)/.test(ins)
);

if (process.exitCode) process.exit(1);
console.log("fix-post-assicura 20261120w ok");
