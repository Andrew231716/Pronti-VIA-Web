import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(f)=>readFileSync(new URL(`../../${f}`,import.meta.url),"utf8");
const nv=read("nuovo-viaggio.js"),css=read("account.css"),map=read("map.html"),lib=await import("../../lib/nuovo-viaggio.mjs");
assert.ok(nv.indexOf("Compagni")<nv.indexOf("${invitesHtml(trip)}"));
assert.match(nv,/pv-nv-docnav/);assert.match(nv,/pv-nv-day-empty/);assert.match(nv,/data-nv-navmore/);
assert.ok(lib.visBadge("gruppo").startsWith(" <span"));
assert.match(map,/leaflet-bar a\{width:44px/);assert.match(css,/min-width:900px/);
console.log("test audit C struttura PASS");
