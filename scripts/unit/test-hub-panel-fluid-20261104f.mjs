#!/usr/bin/env node
/**
 * Hub panel: tab switches must not re-run enter animation / collapse height.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (e) {
    failed += 1;
    console.error(`FAIL  ${name}: ${e.message}`);
  }
}

const plat = readFileSync("pv-platform.js", "utf8");
const index = readFileSync("index.html", "utf8");
// Suite pigre: agganciate in account.js dopo l'accesso, non piu' in index.html.
const wiring = index + readFileSync("account.js", "utf8");
const ux = readFileSync("ux-suite.js", "utf8");

test("stamp pv-platform wired", () => {
  assert.match(wiring, /pv-platform-20261118c\.js/);});

test("enter animation is opt-in (pv-plat-entering)", () => {
  assert.match(plat, /pv-plat-entering/);
  assert.match(plat, /playPanelEnter/);
  assert.match(plat, /#pv-plat-panel\.open\.pv-plat-entering/);
});

test("tab switch reuses chrome and awaits content before swap", () => {
  assert.match(plat, /ensurePanelChrome/);
  assert.match(plat, /tabSwitch:\s*true/);
  assert.match(plat, /renderTabHtml/);
  assert.match(plat, /panelRenderSeq/);
  assert.doesNotMatch(plat, /pv-plat-body"><p class="pv-plat-muted">Caricamento/);
});

test("same-tab click is ignored", () => {
  assert.match(plat, /if \(btn\.dataset\.tab === activeTab\) return/);
});

test("Hub labels are speakable (Collaborazione / Panoramica)", () => {
  assert.match(plat, /Hub di gruppo|Solo ciò che manca altrove|Hub · Collabora/);
  assert.match(plat, /\["dash", "Panoramica"(?:,\s*"[^"]+")?\]/);
  const account = readFileSync("account.js", "utf8");
  assert.match(account, /id="pv-hub-nav"/);
  assert.match(ux, /pv-hub-nav|ProntiPlatform/);
  assert.match(ux, /__pvNavHome|__pvNavTrips|__pvNavAi/);
});

test("Hub flat group-only tabs", () => {
  assert.match(plat, /HUB_TABS/);
  assert.match(plat, /flat-v1/);
  assert.doesNotMatch(plat, /HUB_GROUPS/);
  assert.doesNotMatch(plat, /data-plat-group/);
  assert.match(plat, /syncTabButtons/);
  assert.match(plat, /jumpToTripSection/);
});

test("Home cards + compact local banner in ux-suite", () => {
  assert.match(ux, /enhanceHomeTripCards/);
  assert.match(ux, /pv-home-seg/);
  assert.match(ux, /polishLocalOnlyBanner/);
  assert.match(ux, /pv-banner-compact/);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
