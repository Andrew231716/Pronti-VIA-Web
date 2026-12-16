// Controlli di coerenza degli "stamp" (versioni nei nomi file e nelle query).
//
// Prima ogni test fissava la data esatta dello stamp del suo giorno: al
// cambio successivo il test diventava rosso anche se l'app era corretta.
// Qui verifichiamo invece la coerenza attuale, che è ciò che conta per
// l'utente: il file caricato da index.html esiste, è nella precache del
// service worker e la copia live in assets/ è identica al sorgente in root.
import { existsSync, readFileSync } from "node:fs";

export const indexHtml = readFileSync("index.html", "utf8");
export const swJs = readFileSync("sw.js", "utf8");

// Percorso live di un modulo stampato, es. liveAsset("ux-suite")
// -> "assets/ux-suite-20261216b.js" (letto da index.html, non fissato).
export function liveAsset(name) {
  const m = indexHtml.match(new RegExp(`assets/(${name}-[\\w-]+\\.js)`));
  return m ? `assets/${m[1]}` : null;
}

// Il modulo è caricato da index.html, esiste su disco ed è precachato in sw.js.
export function assetWired(name) {
  const p = liveAsset(name);
  return Boolean(p && existsSync(p) && swJs.includes(p.split("/").pop()));
}

// La copia live in assets/ è byte per byte uguale al sorgente in root:
// niente più funzioni presenti nel sorgente ma assenti sul sito.
export function assetMirrors(name, rootFile) {
  const p = liveAsset(name);
  return Boolean(p && existsSync(p) && readFileSync(p, "utf8") === readFileSync(rootFile, "utf8"));
}

// Contenuto della copia live di un modulo (per asserzioni sul suo contenuto).
export function liveAssetSource(name) {
  const p = liveAsset(name);
  return p && existsSync(p) ? readFileSync(p, "utf8") : "";
}

// Riferimento versionato attuale di un file root, es. "account.js?v=20261216b".
export function liveQuery(file) {
  const m = indexHtml.match(new RegExp(`${file.replace(".", "\\.")}\\?v=[\\w-]+`));
  return m ? m[0] : null;
}

// File root con query di versione (es. account.js?v=...): lo stesso
// riferimento deve stare in index.html e nella precache di sw.js.
export function queryWired(file) {
  const ref = liveQuery(file);
  return Boolean(ref && swJs.includes(ref));
}

// Bundle SPA caricato dinamicamente da account.js: il file citato esiste
// ed è nella precache di sw.js (stesso nome in entrambi i posti).
export function spaBundleWired(accountSource) {
  const m = accountSource.match(/index-loadfix-[\w-]+\.js/);
  return Boolean(m && existsSync(`assets/${m[0]}`) && swJs.includes(m[0]));
}

// SHELL_VER in account.js, query di account.js e nome cache SW allineati:
// se uno cambia senza gli altri, iPhone resta sulla versione vecchia.
export function shellVerCoerente(accountSource) {
  const m = accountSource.match(/SHELL_VER = "([\w-]+)"/);
  return Boolean(
    m &&
      indexHtml.includes(`account.js?v=${m[1]}`) &&
      swJs.includes(`account.js?v=${m[1]}`) &&
      swJs.includes(m[1])
  );
}

// La costante di versione degli stili esiste (il valore esatto non conta:
// conta che il guard dataset.pvReady possa distinguere le versioni).
export function styleVerPresente(source) {
  return /STYLE_VER = "[\w-]+"/.test(source);
}

// Nome cache del service worker versionato (cambia a ogni rilascio shell).
export function cacheVersionata() {
  return /const CACHE = `\$\{CACHE_PREFIX\}[\w-]+`/.test(swJs);
}
