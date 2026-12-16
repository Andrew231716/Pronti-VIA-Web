/**
 * Correzioni bug video iPhone (16/12/2026): logica pura testabile.
 * Nessun dato utente: solo regole di lettura/presentazione.
 */

const CATEGORY_TITLES = new Set([
  "documenti", "abbigliamento", "igiene", "farmaci", "elettronica", "altro",
  "bagaglio principale", "bagaglio a mano",
]);

export function normalizeTitle(value) {
  return String(value || "").replace(/\s+/g, " ").trim().toLowerCase();
}

/** Tutte le fonti prenotazioni reali: condivise nel viaggio + personali. */
export function collectBookings(trip, personalBookings) {
  const out = [];
  const seen = new Set();
  const pushAll = (rows) => {
    if (!Array.isArray(rows)) return;
    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const key = String(row.id || `${normalizeTitle(row.title)}|${row.date || ""}|${row.reference || row.pnr || ""}`);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(row);
    }
  };
  pushAll(trip?.bookings);
  pushAll(trip?.personalBookings);
  pushAll(trip?.meta?.personalBookings);
  pushAll(trip?.meta?.bookings);
  pushAll(personalBookings);
  return out;
}

export function hasAnyBooking(trip, personalBookings) {
  return collectBookings(trip, personalBookings).length > 0;
}

/**
 * Dedupe valigia in lettura: duplicati esatti (titolo+categoria+stato)
 * mostrati una volta. Le voci il cui titolo è solo il nome della categoria
 * (generate dai modelli) sono tenute una volta sola per categoria.
 * Non cancella dati: ritorna { visible, hiddenCount }.
 */
export function dedupePackingItems(items) {
  const rows = Array.isArray(items) ? items : [];
  const seen = new Set();
  const visible = [];
  let hiddenCount = 0;
  for (const item of rows) {
    const title = normalizeTitle(item?.title ?? item);
    const section = normalizeTitle(item?.section || item?.bag || "");
    if (!title) { hiddenCount += 1; continue; }
    const categoryOnly = CATEGORY_TITLES.has(title) && (!section || section === title);
    const key = categoryOnly
      ? `cat:${title}`
      : `${title}|${section}|${item?.done || item?.checked ? "done" : "open"}`;
    if (seen.has(key)) { hiddenCount += 1; continue; }
    seen.add(key);
    visible.push(item);
  }
  return { visible, hiddenCount };
}

export function isCategoryOnlyTitle(title, section) {
  const t = normalizeTitle(title);
  const s = normalizeTitle(section);
  return CATEGORY_TITLES.has(t) && (!s || s === t);
}

/** Nomi tecnici residui -> italiano semplice. */
const SIMPLE_LABELS = [
  [/^Esporta KML per Google My Maps$/i, "Scarica luoghi per Google Maps"],
  [/^Esporta KML$/i, "Scarica luoghi"],
  [/^Esporta calendario$/i, "Scarica calendario"],
  [/^MAX\s*€\s*\/\s*PAX\s*\(FILTRO\)$/i, "Prezzo massimo a persona (€)"],
  [/^MAX\s*SCALI$/i, "Scali massimi"],
  [/^AEROPORTO PARTENZA$/i, "Aeroporto di partenza"],
  [/^BAGAGLI$/i, "Bagagli"],
  [/^Risultati live$/i, "Voli trovati"],
  [/^Cerca voli live$/i, "Cerca voli"],
  [/^PNR$/i, "Numero prenotazione"],
];

export function simpleLabel(text) {
  const raw = String(text || "").trim();
  for (const [re, label] of SIMPLE_LABELS) if (re.test(raw)) return label;
  return raw
    .replace(/\bEsporta\b/g, "Scarica")
    .replace(/\bKML\b/g, "luoghi")
    .replace(/\blive\b/gi, "aggiornati");
}

/** Preventivo: mai bloccato su «Caricamento…»: timeout con errore chiaro. */
export function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export const PREVENTIVO_TIMEOUT_MS = 8000;
export const PREVENTIVO_TIMEOUT_MESSAGE =
  "Il preventivo ci mette troppo. Controlla la connessione e tocca Riprova.";
