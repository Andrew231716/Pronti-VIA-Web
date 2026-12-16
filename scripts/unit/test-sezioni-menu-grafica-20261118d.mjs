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
const stamped = liveAssetSource("ux-suite");
const diary = readFileSync("travel-diary.css", "utf8");
const index = readFileSync("index.html", "utf8");
const sw = readFileSync("sw.js", "utf8");

const iconKeys = [
  "itinerary",
  "explore",
  "places",
  "preventivo",
  "bookings",
  "spese",
  "docs",
  "packing",
  "notes",
];

ok(
  "every trip tab has an icon meta",
  /icon: "itinerary"/.test(ux) &&
    /icon: "explore"/.test(ux) &&
    /icon: "places"/.test(ux) &&
    /icon: "preventivo"/.test(ux) &&
    /icon: "bookings"/.test(ux) &&
    /icon: "spese"/.test(ux) &&
    /icon: "docs"/.test(ux) &&
    /icon: "packing"/.test(ux) &&
    /icon: "notes"/.test(ux)
);
ok(
  "ICON_SVG covers all section icons",
  iconKeys.every((key) => new RegExp(`${key}:\\s*'<svg`).test(ux))
);
ok("decorate section heading", /function decorateSectionHeading\(/.test(ux) && /pv-section-icon/.test(ux));
ok("section panel data attr", /dataset\.pvSection/.test(ux));
ok("guide accent style", /border-inline-start:3px solid/.test(ux));
ok(
  "diary section panel polish",
  /data-pv-section/.test(diary) &&
    /#root \.primary-panel \.day-strip > button/.test(diary) &&
    /#root \.primary-panel \.check-row/.test(diary) &&
    /#root \.primary-panel \.money-stats/.test(diary) &&
    /#root \.primary-panel \.notes-paper/.test(diary)
);
ok("toolbar not forced full-width share", /min-width: 8\.5rem/.test(diary));
ok(
  "stamp coerenti (index/sw/assets)",
  assetWired("ux-suite") &&
    queryWired("travel-diary.css") &&
    assetWired("ux-suite") &&
    cacheVersionata()
);
ok(
  "asset mirrors source",
  assetWired("ux-suite") &&
    styleVerPresente(stamped) &&
    stamped.includes("decorateSectionHeading")
);
ok("style ver presente", styleVerPresente(ux));

if (failed) {
  console.log(`\n${failed} FAIL`);
  process.exit(1);
}
console.log("\nOK");
