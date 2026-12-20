#!/usr/bin/env node
// Correzione bug struttura 4 aree + pulizia interna (2026-12-16, stamp j).
// Guardie: Inizio pulita, attiva barra, prossima cosa dopo creazione,
// niente cascata nome/notifiche, Gruppo Saldi, mappa funzioni, copie
// identiche, import lib da assets, helper condivisi, Leaflet rinviato.
import { readFileSync } from "node:fs";
import { FUNCTION_MAP } from "../../lib/structure-4aree.mjs";
import { escapeHtml, readJson, libImportCandidates, dedupeRowKey, saveStateChip, simpleLabel } from "../../lib/shared-helpers.mjs";
import { assetMirrors, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (f) => readFileSync(f, "utf8");
const account = read("account.js");
const accountCss = read("account.css");
const ux = read("ux-suite.js");
const plat = read("pv-platform.js");
const magic = read("magic-extras.js");
const diary = read("travel-diary.css");
const notif = read("trip-notifications.js");
const sw = read("sw.js");

// 1. Inizio pulita: demo nascosta sempre, aperta solo come demo dichiarata
ok("Inizio pulita anche senza viaggi", /host\.classList\.add\("pv-home-real-only"\)/.test(ux) && !/syncHomeDemoVisibility\(host, false\);\n\s+resume\.classList/.test(ux));
ok("demo solo da pulsante dichiarato", /Guarda un viaggio di esempio/.test(ux) && /pv-demo-open/.test(ux) && /pv-home-real-only:not\(\.pv-demo-open\) > \.trip-cover/.test(ux));
ok("Inizio ha Nuovo viaggio", /pv-home-new-btn/.test(ux) && /\+ Nuovo viaggio/.test(ux));

// 2. Attiva barra corretta all'apertura e con modali generiche
ok("Inizio attiva nel markup", /pv-nav-item is-active" data-nav="home"/.test(account) && /setNavCurrent\("home"\)/.test(account));
ok("modale generica non segna Altro", /menuOpen\.dataset\.pvMenu === "settings" \|\| menuOpen\.dataset\.pvMenu === "profile"/.test(ux) && !/pvMenu === "settings" \? "settings" : "profile"/.test(ux));

// 3. Prossima cosa aggiornata / rimossa dentro il viaggio
ok("scheda Inizio rimossa in viaggio a ogni tick", /run\(renderHomeResume\); \/\/ in viaggio rimuove/.test(ux));

// 4. Niente cascata nome+notifiche, rimando corretto
ok("nome noto riusato in prova", /session\?\.trial \|\| !guest \? currentDisplayName\(\)/.test(account));
ok("notifiche non si aprono da sole dopo creazione", !/__pvNotificationJoined[\s\S]{0,200}openPreferences/.test(notif) && /Niente modale a cascata/.test(notif));
ok("rimando Altro Impostazioni", /Altro → Impostazioni/.test(notif) && !/Gruppo → Impostazioni/.test(notif + ux + plat));

// 5. Gruppo chiaro con Saldi visibile
ok("Gruppo titolo semplice", /<strong>Gruppo<\/strong>/.test(plat) && !/Solo ciò che manca altrove/.test(plat));
ok("Saldi e rimborsi visibile in Gruppo", (plat.match(/Saldi e rimborsi/g) || []).length >= 2 && /saldi e rimborsi/.test(plat));

// 6. Sovrapposizioni e leggibilita'
ok("barra account opaca chiaro/scuro", /#pv-account-chip \{[\s\S]*?background: #ffffff;/.test(accountCss) && /html\[data-pv-theme="dark"\] #pv-account-chip \{\n  background: #16282c;/.test(accountCss));
ok("intestazione su foto anche nel tema Gruppo", /#pv-account-chip\{[\s\S]*?background: linear-gradient\(180deg,rgba\(7,51,47/.test(plat));
ok("riquadro partenza a destra opaco, non sul titolo", /#root \.pv-cover-countdown \{[\s\S]*?right: \.75rem;[\s\S]*?background: rgb\(8 24 22 \/ \.88\);/.test(diary));
ok("countdown CSS una copia sola", !/\.pv-cover-countdown\{/.test(magic) && /#root \.pv-cover-countdown/.test(diary));
ok("titolo copertina con velo e ombra", /cover-content \{\n  \/\* Velo scuro/.test(diary) && /text-shadow: 0 1px 4px/.test(diary));

// Pulizia interna: helper condivisi veri e usati
ok("escapeHtml condiviso", escapeHtml('<a x="1">&') === "&lt;a x=&quot;1&quot;&gt;&amp;");
ok("readJson condiviso", readJson({ getItem: () => '{"a":1}' }, "k", null).a === 1 && readJson({ getItem: () => "{" }, "k", 7) === 7);
ok("candidati import da assets", libImportCandidates("offline-ghana.mjs", "https://x.test/", "20261220d")[0] === "../lib/offline-ghana.mjs?v=20261220d");
ok("dedupe condiviso", dedupeRowKey(" Documenti ", "", false) === "cat:documenti" && dedupeRowKey("Maglietta", "abbigliamento", true) === "maglietta|abbigliamento|done");
ok("chip salvataggio condivisa", saveStateChip("Salvato online").state === "online" && saveStateChip("").state === "waiting");
ok("rinomine semplici condivise", simpleLabel("Valigia") === "Lista" && simpleLabel("Spese di gruppo") === "Spese");
ok("account espone condivisi prima delle suite", /window\.__pvShared = shared/.test(account) && /pvImportLib\("structure-4aree\.mjs"\)/.test(ux));
ok("suite delegano agli helper", /__pvShared\?\.escapeHtml/.test(ux) && /__pvShared\?\.escapeHtml/.test(plat) && /__pvShared\?\.escapeHtml/.test(magic) && /__pvShared\?\.dedupeRowKey/.test(ux) && /__pvStructure\?\.SECONDARY_SECTIONS/.test(ux));
ok("import lib robusto da assets", /\.\.\/lib\//.test(read("lib/shared-helpers.mjs")) && /libImportCandidates/.test(ux));
ok("Leaflet solo in map.html rinviata", !/leaflet/i.test(account) && /Leaflet vive solo qui/.test(read("map.html")));

// Mappa funzioni completa (26) e stamp/copie
ok("mappa 26 funzioni senza doppioni", FUNCTION_MAP.length === 26 && new Set(FUNCTION_MAP.map((f) => f.id)).size === 26, `${FUNCTION_MAP.length} funzioni`);
ok("stamp j coerenti", shellVerCoerente(account) && read("index.html").includes("20261220d") && sw.includes("20261220d") && !read("index.html").includes("20261216i"));
ok("lib nuovi in precache e offline", sw.includes("lib/shared-helpers.mjs?v=20261220d") && ux.includes("lib/structure-4aree.mjs?v=20261220d"));
for (const [name, root] of [["ux-suite", "ux-suite.js"], ["pv-platform", "pv-platform.js"], ["destination-theme", "destination-theme.js"], ["magic-extras", "magic-extras.js"]]) {
  ok(`copia live ${name} identica`, assetMirrors(name, root));
}
// Budget fase 1: nessun nuovo polling/observer
ok("niente nuovi setInterval nelle suite core", !/setInterval/.test(ux) && !/setInterval/.test(plat));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\nTutti i controlli correzione 4 aree + pulizia superati.");
