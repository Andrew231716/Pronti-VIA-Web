# Pacchetto F — dati e architettura (2026-12-18)

## Una sola copia servita
- Sorgenti uniche: i file root (`nuovo-viaggio.js`, suite, `account.js`).
- `assets/` contiene solo la copia servita generata da
  `node scripts/build-servita.mjs` (elenco in `lib/architettura.mjs`),
  la precedente di `nuovo-viaggio` come ripiego e foto/icone.
- Guard: `node scripts/build-servita.mjs --check` in CI (`npm test`):
  fallisce se copia servita e sorgente divergono, se lo stamp non e'
  unico o se ricompaiono asset storici.
- Rimossi 10 asset storici non riferiti (~1,9 MB): la storia Git li
  conserva. Il vecchio motore resta solo per account, lista viaggi e
  funzioni server: la schermata nuova e' l'unica visibile nel viaggio.

## Hosting canonico
- **Vercel**: sito principale da usare/provare.
- **GitHub Pages**: specchio statico, stessa versione; il workflow ora
  genera anche le icone PNG e copia `nuovo-viaggio.js`/`invito-personale.html`.
- **Netlify**: funzioni server (account/viaggi/inviti, a cui Vercel
  inoltra `/api`). Diagnosi pagina indietro: le anteprime PR su Netlify
  si aggiornano, la produzione no (stamp 20261217j il 18/12): il deploy
  di produzione Netlify non avanza, da verificare nelle impostazioni
  Netlify (branch di produzione e log build) con accesso Andrea.
  Non dichiarare live Netlify finche' non serve lo stamp corrente.

## Dati
- Personali (solo telefono): documenti personali, pin, modelli tuoi,
  prova senza account. Condivisi: tappe, prenotazioni, spese, lista,
  compagni/votazioni, documenti condivisi, note/ricordi.
- Conflitti/import: `lib/architettura.mjs` `diffConteggi`/
  `conflittoRiepilogo` mostrano cosa cambia prima di scrivere.
- Chiavi locali preservate, nessuna migrazione, dati mai cancellati
  senza conferma/anteprima/copia. Mai rimuovere/riaggiungere la web app.
