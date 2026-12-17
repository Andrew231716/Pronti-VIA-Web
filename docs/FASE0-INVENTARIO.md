# Fase 0 — Inventario e rete di sicurezza (2026-12-17)

Rifacimento graduale di Pronti? VIA!: nuova schermata viaggio a fianco
della vecchia. Regola fissa: **i dati già inseriti non si cancellano
mai**. Nessuna migrazione distruttiva, nessuna chiave vecchia rimossa,
nessuna riscrittura silenziosa.

## Come si entra e si esce

- Interruttore `pv-nuova-esperienza-v1` in localStorage, spento di
  default: la vecchia esperienza resta quella normale.
- Nel viaggio aperto compare la pillola «Prova nuova schermata».
- Dentro la nuova schermata, «Torna alla vecchia schermata» spegne
  l'interruttore e chiude subito: ripiego immediato, dati invariati.
- Se l'interruttore è acceso, la nuova schermata si apre sul viaggio
  aperto; la barra in basso (Inizio/Viaggio/Gruppo/Altro) resta
  visibile e utilizzabile sopra di essa.

## Dati: dove stanno e come li tocca la Fase 1

- Viaggio: oggetto `trip` esistente (title, destination, start, end,
  members, stops, bookings, expenses, transfers, checklist, notes,
  meta, più eventuali campi sconosciuti). Lettura via
  `GET /api/trips/:id`, scrittura solo via `PUT /api/trips/:id` con
  revisione corrente, come già fanno le suite esistenti.
- Tappe: `trip.stops[]` con id, title, day (ISO oppure vecchio
  «Giorno N»), time, category, address, notes, lat, lng. La nuova
  schermata modifica solo title/day/time/category/address/notes e
  conserva ogni altro campo della tappa e del viaggio.
- Prenotazioni: `trip.bookings[]`, mostrate nella linea del tempo in
  sola lettura in Fase 1 (modifica in Fase 2).
- Chiavi locali esistenti: elenco completo in
  `lib/nuovo-viaggio.mjs` (`LOCAL_KEYS_INVENTORY`). In Fase 0/1 sono
  solo lette, a parte la nuova chiave dell'interruttore.
- Conteggi prima/dopo (tappe, prenotazioni, spese, trasferimenti,
  lista, compagni) verificati in logica pura prima di salvare: se un
  conteggio non torna, il salvataggio si blocca con messaggio semplice.

## Copia di sicurezza

- Gruppo → Copia di sicurezza esiste già (scarica/ripristina un
  viaggio in JSON, formato `pronti-via-backup` schema 1).
- La nuova schermata aggiunge «Scarica copia di sicurezza» per il
  viaggio aperto, stesso formato, con foglio di condivisione su iPhone
  quando disponibile (salva in File dove scegli tu) e spiegazione in
  italiano semplice di dove va il file.
- Il file contiene il link di accesso del viaggio: va conservato in
  un posto sicuro, come già avvisa la copia esistente.

## Funzioni esistenti e fase di ingresso

Elenco macchina in `lib/nuovo-viaggio.mjs` (`FUNCTION_INVENTORY`).
Fase 1 integra: itinerario, mappa, prenotazioni in linea del tempo,
Pronty contestuale, Esplora, luoghi salvati, note. Tutto il resto
resta raggiungibile dalla vecchia esperienza e da Altri strumenti,
senza nuove doppie entrate.

## Giro di prova fisso

Script: `scripts/qa-nuova-schermata.mjs` (Chrome di sistema, dati di
prova popolati, nessuna credenziale vera). Copre: apertura con
interruttore spento/acceso, Elenco/Mappa, scheda luogo, aggiunta,
modifica e riordino tappa, conteggi prima/dopo, ritorno alla vecchia
schermata con gli stessi dati, chiaro/scuro, testo grande, larghezze
390 e 360 px, nessuno scorrimento orizzontale.
Non prova: iPhone reale, foglio di condivisione iOS, tastiera iOS,
modalità aereo vera. Quelli li conferma Andrea dall'anteprima.

## Fase 2 (2026-12-17, stamp 20261217b)

Nella nuova schermata, sezioni Itinerario / Spese / Gruppo / Lista /
Soldi / Documenti, con «+ Spesa» sempre visibile:

- Prenotazioni condivise aggiungibili e modificabili nella linea del
  tempo (formato esistente, campi extra preservati). Le prenotazioni
  personali sul telefono si vedono in sola lettura e si modificano
  nella vecchia schermata. Nessuna cancellazione dalla nuova schermata.
- Spesa rapida: importo, chi ha pagato, divisione equa tra compagni
  scelti, formato spese esistente (centesimi EUR + quote). Valuta
  diversa solo con cambio scritto da Andrea, salvato nel tag titolo
  che la vecchia schermata spese già legge; niente tassi inventati.
- Saldi, «chi deve a chi» e registrazione rimborsi (transfers).
- Gruppo: compagni con saldi, invito con link, votazioni esistenti
  votabili se Andrea è riconosciuto tra i compagni; creazione
  votazioni e gestione compagni restano nella vecchia schermata.
- Lista/valigia personale: doppioni nascosti solo in lettura, spunta
  coerente su tutte le copie, aggiunta voci. Svuotare tutta la lista
  o cancellare voci resta nella vecchia schermata, perché una lista
  vuota via salvataggio non deve svuotare la copia personale.
- Soldi: preventivo salvato, budget personale, confronto con spese
  reali, risparmio manuale (meta.savings) senza collegamento banca.
  Preventivo completo resta nella vecchia schermata.
- Documenti: polizza (meta.insurance) in lettura, documenti e link
  collegati, scarica calendario .ics con partenza/ritorno/
  prenotazioni/tappe. Caricamento file e certificato PDF restano
  nella vecchia schermata.

## Fase 3 (2026-12-17, stamp 20261217c)

Affidabilità nella nuova schermata, riusando coda e conflitto esistenti
di api-shim (`viavia-platform-outbox-v1`): «Prepara per offline» voce
per voce (dati, sezioni, documenti, mappa max 96 tessere zoom 13–14),
tre stati di salvataggio dichiarati dai dati veri (coda/connessione/
prova), coda visibile con invio al ritorno online senza doppioni,
conflitto con scelta guidata (tieni le mie / ricarica online) e copia
locale conservata finché Andrea non sceglie, prova senza account
dichiarata, copia di sicurezza, riepilogo PDF e versioni locali con
ripristino confermato. Nessuna chiave rimossa, nessun dato cancellato.
Prova iPhone Fase 2 ancora pendente (merge comunque su scelta di Andrea).

## Fase 4 preparata, NON attiva (2026-12-17, stamp 20261217g)

Passaggio definitivo pronto ma spento: interruttore «Usa la nuova
schermata come predefinita» in Ricordi, spento di default
(`pv-nuova-predefinita-v1`); senza la scelta di Andrea si apre la
vecchia schermata e «← Vecchia schermata» resta sempre disponibile.
Sezione Ricordi: numeri del viaggio dai dati veri, diario e ricordi
(`meta.archive`, stesso formato), archivia/togli dall'archivio
reversibile con indice locale esistente, aspetto (tema destinazione,
Chiaro/Scuro/Automatico e grandezza testo con le chiavi di sempre),
«Prossima cosa da fare» dai dati reali. Pulizia sicura: doppie
entrate copia/PDF rimosse nella nuova schermata, asset storico
20261217b rimosso (restano live d + precedente c). Nessuna funzione,
chiave dati o vecchia esperienza rimossa; nessun dato cancellato.
Prove iPhone Fase 2 e 3 ancora pendenti: attivazione predefinita
solo dopo conferma di Andrea sul suo iPhone.

## Revisione immersiva: solo schermata nuova (2026-12-17, stamp 20261217i)

Scelta di Andrea: il viaggio si apre diretto nella schermata nuova,
dinamica e immersiva. Niente pillola «Prova», niente «Vecchia
schermata», niente interruttore predefinita nella UX; «← Viaggi»
torna alla lista. Il codice vecchio resta interno come motore della
lista/account e ripiego tecnico non visibile; nessuna chiave dati
rimossa, nessun dato cancellato.

Migrate qui dentro: Esplora/Pronty, Luoghi salvati, Note, crea
votazione, aggiungi compagno, cancella prenotazione e voce lista
(con conferma), preventivo/confronto in Soldi, assicurazione e
documenti in Documenti. Ancora da portare, dichiarate in Strumenti:
preventivo generale e voci dettagliate, caricamento certificato PDF,
caricamento nuovi file, carica copia di sicurezza, import da file e
modelli viaggio.

## Pacchetto A: navigazione e sicurezza link (2026-12-17, stamp 20261217j)

Sopra la revisione immersiva (PR #168), senza mergiare: hero solo
nella home Itinerario, testata compatta nelle altre sezioni, barra
fissa a una riga con ordine menu fisso (Prepara/Durante non lo
riordina), contenuto subito sotto il menu dopo ogni tocco, moduli
visibili con focus e spazio tastiera, «+ Spesa» contestuale nel
flusso (non copre contenuti, contrasto almeno 4,5:1), doppie
entrate principali rimosse, lista viaggi non tagliata con
destinazione/date/prossima cosa, cancellazione voce lista corretta
anche per doppioni e ultima voce.

Sicurezza condivisione: «Invita compagni» in Gruppo crea solo link
personali con permesso sola lettura e voto (predefinito) oppure
modifica scelta esplicitamente, scadenza 7/30/90 giorni, revoca
visibile, collegamento al compagno per il voto; landing personale
dichiara il permesso prima di entrare; viewer vota davvero e non
modifica altro (controllo anche sul server). Niente chiave totale
nel link principale, niente snapshot automatico, niente nuove
pubblicazioni su servizi terzi, record pubblico minimo senza
chiavi ne' revokeToken, codice invito a 6 caratteri rimosso dalla
UX e rifiutato dal server (410). Limite dichiarato: i vecchi link
con chiave totale gia' distribuiti restano tecnicamente validi e
non revocabili da Gruppo; la landing vecchia li dichiara prima di
entrare. Nessuna chiave dati rimossa, nessun dato cancellato.
