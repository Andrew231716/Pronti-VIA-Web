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
- **GitHub Pages**: specchio statico, stessa versione; per generare anche le icone PNG va aggiunto
  `node scripts/genera-icone.mjs` a `.github/workflows/pages.yml`
  (push workflow rifiutato 403 permesso workflows: da aggiungere a mano
  da Andrea o con permesso dedicato) e copiati `nuovo-viaggio.js`/
  `invito-personale.html` nell'elenco del workflow.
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

## Rotazione chiave vecchi link (2026-12-19, stamp 20261219a)
- Gruppo → «Cambia chiave e revoca i vecchi link»: anteprima conseguenze,
  Annulla prima, conferma esplicita. Solo proprietario con chiave corrente;
  bloccata con modifiche in attesa o conflitto da risolvere.
- Server: livello di rotazione sopra archivio nativo/store/Supabase.
  Nuova chiave totale e nuova chiave di sola lettura; le vecchie ricevono
  401 `LINK_REVOKED`, anche ripubblicazione offline e landing `/invito/:id`.
  Dati e revisione intatti. Inviti personali aggiornati alla nuova chiave
  (permessi/scadenze invariati); se l'aggiornamento inviti fallisce, la
  rotazione viene annullata (rollback) e tutto resta come prima.
- Questo telefono viene aggiornato da solo (hash, copia locale, lista
  recenti/account locale). Altro telefono: aprire dall'account dopo la
  sincronizzazione; vecchi link e copie di sicurezza con la vecchia chiave
  non aprono piu' il viaggio online. Senza connessione una copia gia' sul
  telefono di chi aveva il vecchio link puo' restare leggibile offline:
  la revoca vale per l'accesso online.
- Attivazione Andrea dopo il merge: aprire il viaggio su Vercel, Gruppo →
  «Cambia chiave e revoca i vecchi link», leggere l'anteprima, confermare,
  verificare di restare dentro e che un invito personale funzioni ancora.
  Mai rimuovere/riaggiungere la web app: chiudere e riaprire per aggiornare.

## GitHub Pages icone PNG: passo manuale preciso
Il push di `.github/workflows/pages.yml` e' rifiutato (403 permesso
workflows). Andrea, da github.com → repository Pronti-VIA-Web →
`.github/workflows/pages.yml` → matita (Edit):
1. Nello step «Prepare static site», prima di `mkdir -p site`, aggiungere:
   `node scripts/genera-icone.mjs`
2. Nell'elenco `for f in ...` aggiungere `nuovo-viaggio.js invito-personale.html`
   (dopo `account.js account.css`).
3. Commit su `main`, poi Actions → «Deploy GitHub Pages» → verificare verde
   e che `assets/pronti-via-icon-512.png` risponda 200 su Pages.
Finche' non fatto, Pages puo' servire PNG icona vecchi; Vercel li rigenera
gia' in build (`buildCommand` in `vercel.json`).
