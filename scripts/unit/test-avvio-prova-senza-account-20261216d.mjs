#!/usr/bin/env node
// Avvio e prova senza account (2026-12-16): splash immediato con tema
// prima del primo disegno, accesso pulito, prova locale distinta
// dall'ospite del link condiviso, conversione senza perdite/duplicati.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { shellVerCoerente, cacheVersionata } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const index = readFileSync("index.html", "utf8");
const notFound = readFileSync("404.html", "utf8");
const account = readFileSync("account.js", "utf8");
const css = readFileSync("account.css", "utf8");

// --- Splash inline in index e 404, senza script esterni pesanti ---
for (const [name, html] of [["index", index], ["404", notFound]]) {
  ok(
    `splash immediato in ${name}.html con logo, nome e caricamento`,
    html.includes('id="pv-splash"') &&
      html.includes("Pronti? VIA!") &&
      html.includes("pv-splash-spin") &&
      html.indexOf('id="pv-splash"') < html.indexOf('id="root"')
  );
  ok(
    `splash ${name}: timeout con messaggio italiano e Riprova`,
    html.includes("__pvSplashTimer") &&
      html.includes("12000") &&
      html.includes("i tuoi viaggi sono al sicuro") &&
      html.includes("Riprova")
  );
}
ok(
  "splash rimosso quando accesso o home sono pronti",
  /function hideSplash\(\)/.test(account) &&
    (account.match(/hideSplash\(\);/g) || []).length >= 2
);

// --- Tema inline prima del primo disegno: eseguito davvero ---
const themeScript = index.match(/<script>\s*\/\* Tema subito[\s\S]*?<\/script>/)?.[0]
  .replace(/<\/?script>/g, "");
function runTheme(mode, systemDark) {
  const root = { dataset: {}, style: {}, classList: { toggle() {} } };
  const meta = { content: "", setAttribute(k, v) { this.content = v; } };
  const ctx = {
    localStorage: { getItem: () => JSON.stringify({ mode }) },
    window: { matchMedia: () => ({ matches: systemDark }) },
    document: { documentElement: root, querySelector: () => meta },
  };
  vm.runInNewContext(themeScript, ctx);
  return { theme: root.dataset.pvTheme, color: meta.content };
}
ok("tema scuro salvato applicato subito, theme-color scuro",
  runTheme("dark", false).theme === "dark" && runTheme("dark", false).color === "#10262c");
ok("tema chiaro salvato vince sul sistema scuro",
  runTheme("light", true).theme === "light" && runTheme("light", true).color === "#007d82");
ok("tema sistema segue il telefono",
  runTheme("system", true).theme === "dark" && runTheme("system", false).theme === "light");
ok(
  "splash coerente chiaro/scuro e safe-area",
  /html\[data-pv-theme="dark"\] #pv-splash/.test(index) &&
    index.includes("env(safe-area-inset-top")
);

// --- Accesso pulito ---
ok(
  "pulsante Prova senza account con spiegazione breve",
  account.includes('id="pv-trial-start"') &&
    account.includes("Prova senza account") &&
    account.includes("Crea un viaggio subito, senza registrarti. Resta solo su questo telefono")
);
ok(
  "niente Password dimenticata in Crea account, suffisso @via in creazione",
  /data-mode=reset.*hidden = reset \|\| supportReset \|\| register/.test(account) &&
    account.includes('id="pv-username-suffix"') &&
    /suffix\.hidden = !register/.test(account)
);
ok(
  "campi allineati, placeholder leggibile, recupero secondario",
  /#pv-account-gate \.pv-account-form,[\s\S]*?box-sizing: border-box;/.test(css) &&
    /input::placeholder \{ color: #4d666f/.test(css) &&
    css.includes(".pv-account-recovery")
);
ok(
  "pulsante tema visibile e pieno in accesso",
  /#pv-theme-toggle\.pv-theme-toggle--float \{ min-height: 44px/.test(css)
);

// --- Prova locale distinta dall'ospite condiviso ---
ok(
  "sessione prova distinta: guest+trial, token solo locale",
  /function makeTrialSession\(\)/.test(account) &&
    /trial: true/.test(account) &&
    /token: `local:\$\{username\}`/.test(account) &&
    account.includes('const TRIAL_KEY = "pv-trial-v1"')
);
ok(
  "la prova resta dopo chiusura, ospite condiviso no",
  /session\.guest && !session\.trial && !hashHasSharedTrip\(\)/.test(account) &&
    /session\?\.guest && !session\?\.trial/.test(account)
);
ok(
  "avviso prova con crea account ed esci, senza cancellare",
  account.includes("Stai provando senza account: Salvato solo qui, i viaggi sono solo su questo telefono.") &&
    account.includes("Crea account per ritrovarli ovunque") &&
    account.includes("Continua la prova senza account") &&
    /Uscire dalla prova non cancella nulla/.test(account)
);
ok(
  "funzioni cloud in prova: messaggio onesto, niente finzioni",
  account.includes("Per condividere serve un account") &&
    /condividi viaggio\|copia link\|invita/.test(account)
);

// --- Conversione senza perdite e senza duplicati ---
const mergeSrc = account.match(/function mergeTrips[\s\S]*?\n}\n/)?.[0] || "";
const mergeTrips = vm.runInNewContext(`${mergeSrc}; mergeTrips;`);
const merged = mergeTrips(
  [{ id: "a", key: "k1", title: "Account" }],
  [{ id: "a", key: "k1", title: "Prova" }, { id: "b", key: "k2", title: "Ghana" }, { id: "b", key: "k2", title: "Ghana bis" }]
);
ok(
  "migrazione dedupe per id, nessun duplicato a doppio tentativo",
  merged.length === 2 && merged.map((t) => t.id).sort().join(",") === "a,b",
  JSON.stringify(merged.map((t) => t.id))
);
ok(
  "conversione porta tutti i viaggi locali e rimuove il flag solo dopo successo",
  /wasTrial = Boolean\(readTrial\(\) && !data\.guest\)/.test(account) &&
    /if \(!previousOwner \|\| wasTrial\) carry\.push\(\.\.\.prevTrips\)/.test(account) &&
    /if \(wasTrial && !migrationFailed\) \{[\s\S]*?writeTrial\(null\)/.test(account)
);
ok(
  "migrazione fallita: flag e viaggi restano, Riprova vero",
  /migrationFailed = true/.test(account) &&
    /pendingFor: data\.user/.test(account) &&
    /async function retryTrialMigration\(\)/.test(account) &&
    account.includes("Non hai perso nulla")
);

// --- Stamp coerenti ---
ok("stamp shell coerenti e cache versionata",
  shellVerCoerente(account) && cacheVersionata());

if (failed) {
  console.error(`\n${failed} controlli falliti`);
  process.exit(1);
}
console.log("\nTutti i controlli avvio/prova passati");
