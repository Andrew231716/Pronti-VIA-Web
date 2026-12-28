#!/usr/bin/env node
// Pulizia asset storici (velocita' e pulizia, 2026-12-16).
//
// assets/ accumulava una copia versionata per ogni rilascio: 276 file,
// ~47,6 MB. Qui teniamo, per ogni modulo, la copia live (riferita da
// index/account/sw/sorgenti root) + la precedente, e cancelliamo le
// copie storiche non riferite. La storia Git conserva tutto: nessun
// file e' perso per sempre, si recupera da un commit precedente.
//
// Uso: node scripts/pulisci-assets-storici.mjs          (solo elenco)
//      node scripts/pulisci-assets-storici.mjs --apply  (cancella)
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const RUNTIME_FILES = [
  "index.html", "404.html", "sw.js", "account.js", "manifest.webmanifest",
  "map.html",
];
const RUNTIME_DIRS = ["lib", "api", "netlify", ".github"];

function runtimeText() {
  let text = "";
  const add = (p) => {
    if (existsSync(p) && statSync(p).isFile()) {
      text += readFileSync(p, "utf8") + "\n";
    }
  };
  RUNTIME_FILES.forEach(add);
  // Sorgenti root (suite, css): possono riferire asset (foto, event-pdf).
  for (const f of readdirSync(".")) {
    if (/\.(js|css|html)$/.test(f)) add(f);
  }
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(js|mjs|html|css|json|yml|yaml|toml)$/.test(f.name)) add(p);
    }
  };
  RUNTIME_DIRS.forEach(walk);
  return text;
}

export function assetKeepSet() {
  const text = runtimeText();
  const assets = readdirSync("assets")
    .filter((f) => statSync(join("assets", f)).isFile())
    .sort();
  const keep = new Set();
  // 1) Ogni file riferito da una parte live resta.
  for (const f of assets) {
    if (text.includes(f)) keep.add(f);
  }
  // 2) Per ogni modulo versionato: live + precedente (le due piu' recenti).
  const groups = new Map();
  for (const f of assets) {
    const m = f.match(/^(.+)-(\d{8}[a-z]*)\.js$/);
    if (!m) continue;
    if (!groups.has(m[1])) groups.set(m[1], []);
    groups.get(m[1]).push([m[2], f]);
  }
  for (const list of groups.values()) {
    list.sort();
    keep.add(list[list.length - 1][1]);
    if (list.length > 1) keep.add(list[list.length - 2][1]);
    // Snapshot GitHub non cancella file: per nuovo-viaggio resta anche
    // la terzultima finche' una cancellazione vera non la rimuove.
    if (list[0][1].startsWith("nuovo-viaggio-") && list.length > 2) keep.add(list[list.length - 3][1]);
  }
  // 3) File non versionati (foto, icone, event-pdf): restano, tranne la
  //    vecchia copia SPA senza versione, duplicato storico non riferito.
  for (const f of assets) {
    if (!/^(.+)-(\d{8}[a-z]*)\.js$/.test(f) && f !== "index-loadfix.js") {
      keep.add(f);
    }
  }
  return { assets, keep };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const apply = process.argv.includes("--apply");
  const { assets, keep } = assetKeepSet();
  const remove = assets.filter((f) => !keep.has(f));
  const bytes = (list) =>
    list.reduce((sum, f) => sum + statSync(join("assets", f)).size, 0);
  console.log(`assets: ${assets.length} file, ${(bytes(assets) / 1048576).toFixed(2)} MB`);
  console.log(`tengo:  ${keep.size} file, ${(bytes([...keep]) / 1048576).toFixed(2)} MB`);
  console.log(`tolgo:  ${remove.length} file, ${(bytes(remove) / 1048576).toFixed(2)} MB`);
  if (apply) {
    for (const f of remove) unlinkSync(join("assets", f));
    console.log("Cancellati. La storia Git li conserva nei commit precedenti.");
  } else {
    console.log("Solo elenco: rilancia con --apply per cancellare.");
  }
}
