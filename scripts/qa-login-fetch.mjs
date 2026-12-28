#!/usr/bin/env node
// QA login Failed to fetch (20261228f): origine Vercel principale simulata,
// account fixture, rete interrotta / 401 / successo. 390/360/desktop,
// Chiaro/Scuro. Screenshot /tmp/pv-login-fetch.
import { existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const BASE = "https://pronti-via-andreapozzi408-6917.vercel.app";
const SHOTS = "/tmp/pv-login-fetch";
mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (name, pass, detail = "") => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`); };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
let mode = "abort"; // abort | wrong | ok | updated
const seen = [];
let browser;
const auditRuntime = "/opt/muse/assets/artifacts/scripts/browser_audit_runtime.mjs";
if (!process.env.PV_CHROME && existsSync(auditRuntime)) {
  const { loadBrowserAuditRuntime } = await import(auditRuntime);
  const { audit, playwright, executablePath } = await loadBrowserAuditRuntime();
  browser = await playwright.chromium.launch(audit.buildLaunchOptions(executablePath, null, null, null, [ROOT]));
} else {
  const { chromium } = await import("playwright-core");
  browser = await chromium.launch({ executablePath: process.env.PV_CHROME || undefined, args: ["--no-sandbox"] });
}
async function newPage(viewport, theme) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: viewport.width < 600, hasTouch: viewport.width < 600, colorScheme: theme });
  await context.addInitScript((t) => {
    try { Object.defineProperty(navigator, "onLine", { get: () => true }); } catch {}
    localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: t }));
  }, theme);
  const page = await context.newPage();
  page.on("dialog", (d) => d.accept());
  await context.route("**/*", async (route) => {
    const req = route.request(); const url = new URL(req.url());
    if (url.pathname === "/api/recovery-account") {
      seen.push(url.origin + url.pathname);
      if (mode === "abort") return route.abort("failed");
      if (mode === "wrong") return route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "Nome utente o password non corretti." }) });
      if (mode === "updated") return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: "L’account si sta aggiornando su un altro dispositivo. Aspetta qualche secondo e riprova." }) });
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "pvacct:prova@via:" + "a".repeat(40), user: { username: "prova@via", displayName: "prova" }, trips: [] }) });
    }
    if (url.origin !== BASE) {
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
      return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ ok: true, trips: [], places: [], results: [] }) });
    }
    if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, trips: [] }) });
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(ROOT, path.replace(/^\//, "")));
    if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) return route.fulfill({ status: 404, body: "not found" });
    return route.fulfill({ status: 200, contentType: MIME[extname(file)] || "application/octet-stream", body: await import("node:fs").then((fs) => fs.readFileSync(file)) });
  });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pv-account-form", { timeout: 15000 });
  return { context, page };
}
async function tryLogin(page) {
  await page.fill("#pv-username", "prova@via");
  await page.fill("#pv-password", "password-fixture-1");
  await page.click(".pv-account-submit");
  await page.waitForTimeout(900);
  return (await page.textContent("#pv-account-error").catch(() => "")) || "";
}
// 390 Chiaro: rete interrotta -> italiano, niente Failed to fetch
{
  const { context, page } = await newPage({ width: 390, height: 844 }, "light");
  mode = "abort"; seen.length = 0;
  const err = await tryLogin(page);
  ok("390 chiaro rete interrotta messaggio italiano", err.includes("Non riesco a raggiungere il servizio di accesso"), err);
  ok("390 chiaro niente Failed to fetch", !/failed to fetch/i.test(err) && !(await page.content()).includes("Failed to fetch"));
  ok("chiamata stessa origine Vercel", seen.length > 0 && seen.every((u) => u === BASE + "/api/recovery-account"), seen.join(","));
  await page.screenshot({ path: `${SHOTS}/390-chiaro-rete.png` });
  // credenziali errate fixture
  mode = "wrong";
  const err2 = await tryLogin(page);
  ok("390 chiaro credenziali errate italiano", err2.includes("Nome utente o password non corretti"), err2);
  await context.close();
}
// 360 Scuro: successo fixture, gate si chiude
{
  const { context, page } = await newPage({ width: 360, height: 780 }, "dark");
  mode = "ok"; seen.length = 0;
  await tryLogin(page);
  await page.waitForTimeout(1500);
  const gateHidden = await page.evaluate(() => { const g = document.getElementById("pv-account-gate"); return !g || g.hidden || getComputedStyle(g).display === "none"; });
  ok("360 scuro login fixture riuscito gate chiuso", gateHidden);
  ok("360 scuro chiamata stessa origine", seen.every((u) => u === BASE + "/api/recovery-account"), seen.join(","));
  await page.screenshot({ path: `${SHOTS}/360-scuro-dentro.png` });
  await context.close();
}
// 390 Scuro: conflitto persistente dopo i riprova automatici -> messaggio chiaro
{
  const { context, page } = await newPage({ width: 390, height: 844 }, "dark");
  mode = "updated";
  const err = await tryLogin(page);
  ok("390 scuro account in aggiornamento messaggio chiaro", err.includes("si sta aggiornando su un altro dispositivo"), err);
  ok("390 scuro niente vecchio messaggio", !err.includes("è stato aggiornato. Riprova"));
  await page.screenshot({ path: `${SHOTS}/390-scuro-aggiornamento.png` });
  await context.close();
}
// Desktop Chiaro + Scuro: login visibile, contrasto errore, niente overflow
for (const theme of ["light", "dark"]) {
  const { context, page } = await newPage({ width: 1280, height: 825 }, theme);
  mode = "abort";
  const err = await tryLogin(page);
  const m = await page.evaluate(() => {
    const e = document.getElementById("pv-account-error");
    const cs = getComputedStyle(e);
    return { overflow: document.documentElement.scrollWidth - innerWidth, color: cs.color, font: parseFloat(cs.fontSize) };
  });
  ok(`desktop ${theme} errore italiano leggibile`, err.includes("riprova") && m.font >= 13, `${err} ${m.color} ${m.font}px`);
  ok(`desktop ${theme} niente overflow orizzontale`, m.overflow <= 1, String(m.overflow));
  await page.screenshot({ path: `${SHOTS}/desktop-${theme}.png` });
  await context.close();
}
await browser.close();
const failed = results.filter((r) => !r).length;
console.log(`\nQA login fetch: ${results.length - failed}/${results.length}`);
process.exit(failed ? 1 : 0);
