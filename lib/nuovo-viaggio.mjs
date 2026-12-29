// Nuova schermata viaggio (Fase 0-4 in preparazione, 2026-12-17).
// Logica pura e non distruttiva: legge il viaggio nel formato esistente,
// non cancella e non riscrive nulla da sola. Le modifiche producono una
// copia nuova del viaggio con gli stessi campi di prima (anche quelli che
// questa schermata non conosce), da salvare con il PUT esistente e la
// revisione corrente. Nessuna chiave dati vecchia viene rimossa.

export const NUOVO_VIAGGIO_STAMP = "20261229c";
export const NEW_EXPERIENCE_KEY = "pv-nuova-esperienza-v1";
// Revisione immersiva (scelta di Andrea): SOLO schermata nuova.
// Le vecchie chiavi restano lette per compatibilita', mai cancellate,
// ma non decidono piu' quale schermata si apre.
export const DEFAULT_EXPERIENCE_KEY = "pv-nuova-predefinita-v1";
export const ONLY_NEW_EXPERIENCE = true;
export function defaultExperienceOn() {
  return true;
}

// Colori per giorno: ciclici, leggibili in chiaro e in scuro.
export const DAY_COLORS = [
  "#007d82", "#e07a3f", "#5b7fd4", "#c2507a",
  "#4d9a51", "#8a63c9", "#c9a227", "#3f9db5",
];

// Inventario Fase 0: funzioni esistenti che restano raggiungibili.
// phase = fase storica; where = dove vive ORA nella sola schermata nuova
// (revisione immersiva). missing dichiara onestamente cio' che manca.
export const FUNCTION_INVENTORY = [
  { id: "itinerario", label: "Itinerario giorno per giorno", phase: 1 },
  { id: "mappa", label: "Mappa delle tappe", phase: 1 },
  { id: "pronty", label: "Cusco contestuale", phase: 1, where: "Pallino Cusco e pannello Altro del viaggio (Idee, Chiedi, Lingua)" },
  { id: "esplora", label: "Esplora", phase: 1, where: "Strumenti + Cusco" },
  { id: "luoghi", label: "Luoghi salvati", phase: 1, where: "Strumenti" },
  { id: "note", label: "Note", phase: 1, where: "Strumenti" },
  { id: "prenotazioni", label: "Prenotazioni nella linea del tempo", phase: 1 },
  { id: "spese", label: "Dividi spese e saldi del gruppo", phase: 2 },
  { id: "gruppo", label: "Compagni, inviti e votazioni", phase: 2, where: "Gruppo (crea votazione e aggiungi compagno inclusi)" },
  { id: "lista", label: "Valigia e lista partenza", phase: 2 },
  { id: "preventivo", label: "Preventivo del viaggio e confronto", phase: 2, where: "Budget (voci dettagliate e confronto)" },
  { id: "risparmio-ghana", label: "Risparmio e modello Congresso Ghana", phase: 2 },
  { id: "assicurazione", label: "Assicurazione", phase: 2, where: "Documenti (certificato PDF dal telefono)" },
  { id: "documenti", label: "Documenti del viaggio", phase: 2, where: "Documenti (cassaforte personale e condivisa)" },
  { id: "calendario", label: "Calendario ICS", phase: 2 },
  { id: "prova-senza-account", label: "Prova senza account", phase: 3 },
  { id: "offline", label: "Prepara per offline", phase: 3 },
  { id: "pdf", label: "Riepilogo stampabile PDF", phase: 3 },
  { id: "backup", label: "Copia di sicurezza scarica e ricarica", phase: 0, where: "Documenti (anteprima prima di scrivere)" },
  { id: "versioni", label: "Versioni locali", phase: 3 },
  { id: "home-guidata", label: "Home guidata: prossima cosa da fare", phase: 3 },
  { id: "cerca", label: "Cerca nel viaggio", phase: 3 },
  { id: "import", label: "Aggiungi da file e modelli viaggio", phase: 3, where: "Strumenti (import con anteprima, modelli pronti e tuoi)" },
  { id: "archivio", label: "Archivio, statistiche e ricordi", phase: 4 },
  { id: "personalizzazione", label: "Tema destinazione, aspetto e grandezza testo", phase: 4 },
];

// Inventario Fase 0: chiavi locali esistenti (solo lettura in questa fase,
// a parte la nuova chiave dell'interruttore). Nessuna viene cancellata.
export const LOCAL_KEYS_INVENTORY = [
  { key: "viavia-local-trips-v1", what: "Viaggi salvati su questo telefono" },
  { key: "viavia-local-trip-files-v1", what: "Documenti locali dei viaggi" },
  { key: "viavia-recent-links-v1", what: "Viaggi recenti e link di accesso" },
  { key: "viavia-account-v1", what: "Sessione account" },
  { key: "viavia-accounts-db-v1", what: "Account locali" },
  { key: "viavia-account-extra-v1", what: "Dati extra account" },
  { key: "pv-trial-v1", what: "Prova senza account" },
  { key: "viavia-private-bookings-v1", what: "Prenotazioni personali" },
  { key: "viavia-private-budget-v1", what: "Budget personale" },
  { key: "viavia-private-packing-v1", what: "Valigia personale" },
  { key: "pv-private-documents-v1", what: "Documenti personali" },
  { key: "viavia-preventivo-v1", what: "Preventivo (vecchio formato, conservato)" },
  { key: "viavia-preventivo-v2", what: "Preventivo" },
  { key: "viavia-platform-outbox-v1", what: "Coda di salvataggio in attesa" },
  { key: "viavia-sync-queue-v1", what: "Coda di sincronizzazione" },
  { key: "viavia-trip-revisions-v1", what: "Versioni locali dei viaggi" },
  { key: "viavia-activity-v1", what: "Attivita' recente" },
  { key: "viavia-archive-index-v1", what: "Indice archivio" },
  { key: "viavia-theme-v1", what: "Tema chiaro/scuro/automatico" },
  { key: "viavia-text-size-v1", what: "Grandezza del testo" },
  { key: NEW_EXPERIENCE_KEY, what: "Prova nuova schermata viaggio" },
  { key: DEFAULT_EXPERIENCE_KEY, what: "Nuova schermata predefinita (spento finche' Andrea non lo accende)" },
];

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

export function isIsoDay(value) {
  const raw = String(value || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const d = new Date(`${raw}T12:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === raw;
}

export function countLabel(n, singular, plural) {
  const count = Number(n) || 0;
  return `${count} ${count === 1 ? singular : plural}`;
}

// Giorni del viaggio da start/end (ISO). Cap di sicurezza: 120 giorni.
export function tripDayList(trip) {
  const days = [];
  if (!isIsoDay(trip?.start) || !isIsoDay(trip?.end)) return days;
  const from = Date.parse(`${trip.start}T12:00:00Z`);
  const to = Date.parse(`${trip.end}T12:00:00Z`);
  if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) return days;
  for (let t = from; t <= to && days.length < 120; t += 864e5) {
    days.push(new Date(t).toISOString().slice(0, 10));
  }
  return days;
}

// Giorno di una tappa nel formato esistente: ISO, oppure il vecchio
// "Giorno N" (N = posizione nel viaggio), oppure vuoto = senza giorno.
export function stopDayKey(stop, days) {
  const raw = String(stop?.day || stop?.date || "").trim();
  if (isIsoDay(raw)) return raw;
  const m = raw.match(/^giorno\s*(\d+)$/i);
  if (m && days.length) {
    const i = Number(m[1]) - 1;
    if (i >= 0 && i < days.length) return days[i];
  }
  return "";
}

export function bookingDayKey(booking) {
  const raw = String(booking?.date || booking?.start || booking?.checkIn || "").slice(0, 10);
  return isIsoDay(raw) ? raw : "";
}

export function itemTime(item) {
  const t = String(item?.time || item?.departureTime || item?.startTime || "").trim();
  return /^\d{1,2}:\d{2}/.test(t) ? t.slice(0, 5).padStart(5, "0") : "";
}

export function stopPhoto(stop) {
  const direct = [stop?.image, stop?.photo, stop?.imageUrl, stop?.img]
    .find((v) => typeof v === "string" && /^https?:\/\//i.test(v.trim()));
  if (direct) return direct.trim();
  const m = String(stop?.notes || "").match(/Foto:\s*(https?:\/\/\S+)/i);
  return m ? m[1] : "";
}

export function stopHours(stop) {
  return String(stop?.openingHours || stop?.hours || stop?.orari || "").trim();
}

export function stopCoords(stop) {
  const rawLat = stop?.lat ?? stop?.latitude;
  const rawLng = stop?.lng ?? stop?.lon ?? stop?.longitude;
  // Number(null) vale 0: senza questa guardia una tappa senza coordinate
  // finiva in mezzo all'oceano (0,0) e la mappa sembrava vuota.
  if (rawLat == null || rawLng == null || rawLat === "" || rawLng === "") return null;
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

// Linea del tempo: giorni in ordine, dentro ogni giorno tappe e
// prenotazioni insieme, ordinate per ora (senza ora in fondo, ordine
// originale stabile). Duplicati conservati: qui si legge, non si pulisce.
export function groupTimeline(trip) {
  const days = tripDayList(trip);
  const stops = Array.isArray(trip?.stops) ? trip.stops : [];
  const bookings = Array.isArray(trip?.bookings) ? trip.bookings : [];
  const byDay = new Map();
  const ensure = (key) => {
    if (!byDay.has(key)) byDay.set(key, []);
    return byDay.get(key);
  };
  stops.forEach((stop, index) => {
    ensure(stopDayKey(stop, days)).push({ kind: "stop", item: stop, index, time: itemTime(stop) });
  });
  bookings.forEach((booking, index) => {
    ensure(bookingDayKey(booking)).push({ kind: "booking", item: booking, index, time: itemTime(booking) });
  });
  const orderedKeys = [
    ...days,
    ...[...byDay.keys()].filter((k) => k && !days.includes(k)).sort(),
    ...(byDay.has("") ? [""] : []),
  ];
  return orderedKeys.map((key, i) => ({
    key,
    color: DAY_COLORS[(key ? Math.max(days.indexOf(key), i) : i) % DAY_COLORS.length],
    items: (byDay.get(key) || []).slice().sort((a, b) => {
      if (a.time && b.time) return a.time.localeCompare(b.time) || a.index - b.index;
      if (a.time) return -1;
      if (b.time) return 1;
      return a.index - b.index;
    }),
  }));
}

// Conteggi per la verifica prima/dopo: niente deve sparire in silenzio.
export function tripCounts(trip) {
  const len = (v) => (Array.isArray(v) ? v.length : 0);
  const bookingDocs = trip?.meta?.bookingDocuments && typeof trip.meta.bookingDocuments === "object"
    ? Object.values(trip.meta.bookingDocuments).reduce((n, v) => n + len(v), 0) : 0;
  return {
    stops: len(trip?.stops),
    bookings: len(trip?.bookings),
    expenses: len(trip?.expenses),
    transfers: len(trip?.transfers),
    checklist: len(trip?.checklist),
    members: len(trip?.members),
    // Pacchetto B: anche le raccolte in meta contano, cosi' una
    // cancellazione legittima dichiara il suo delta e nient'altro
    // puo' sparire in silenzio.
    polls: len(trip?.meta?.polls),
    reminders: len(trip?.meta?.prepReminders),
    phrases: len(trip?.meta?.usefulPhrases),
    memories: len(trip?.meta?.archive?.memories),
    documents: len(trip?.meta?.preparation?.docs) + bookingDocs +
      len(trip?.meta?.eventDocumentLinks),
    places: len(trip?.places) + len(trip?.meta?.places) + len(trip?.meta?.savedPlaces),
    notes: (typeof trip?.notes === "string" && trip.notes.trim() ? 1 : 0) +
      len(trip?.meta?.notes),
  };
}

export const COUNT_DELTA_KEYS = {
  stops: "stopsDelta", bookings: "bookingsDelta", expenses: "expensesDelta",
  transfers: "transfersDelta", checklist: "checklistDelta", members: "membersDelta",
  polls: "pollsDelta", reminders: "remindersDelta", phrases: "phrasesDelta",
  memories: "memoriesDelta", documents: "documentsDelta", places: "placesDelta",
  notes: "notesDelta",
};

export function countsPreserved(before, after, deltas = {}) {
  return Object.entries(COUNT_DELTA_KEYS).every(([field, deltaKey]) =>
    (Number(after?.[field]) || 0) ===
      (Number(before?.[field]) || 0) + (Number(deltas[deltaKey]) || 0));
}

// Delta completi tra due versioni: solo per Annulla e ripristino
// versione, dove la destinazione e' uno snapshot noto.
export function countsDeltas(before, after) {
  const out = {};
  for (const [field, deltaKey] of Object.entries(COUNT_DELTA_KEYS)) {
    out[deltaKey] = (Number(after?.[field]) || 0) - (Number(before?.[field]) || 0);
  }
  return out;
}

const EDITABLE_STOP_FIELDS = ["title", "day", "time", "category", "address", "notes", "lat", "lng"];

export function addStop(trip, input, id) {
  const next = clone(trip) || {};
  if (!Array.isArray(next.stops)) next.stops = [];
  const stop = {
    id: String(id || `stop-${Date.now().toString(36)}`),
    title: String(input?.title || "").trim().slice(0, 120),
    day: isIsoDay(input?.day) ? input.day : "",
    time: itemTime(input),
    category: String(input?.category || "Visita").slice(0, 40),
    address: String(input?.address || "").trim().slice(0, 300),
    notes: String(input?.notes || "").trim().slice(0, 3000),
    lat: Number.isFinite(Number(input?.lat)) && input?.lat != null ? Number(input.lat) : null,
    lng: Number.isFinite(Number(input?.lng)) && input?.lng != null ? Number(input.lng) : null,
  };
  if (!stop.title) throw new Error("Scrivi il nome della tappa.");
  const duplicate = next.stops.some((x) =>
    String(x?.title || "").trim().toLowerCase() === stop.title.toLowerCase() &&
    stopDayKey(x, tripDayList(next)) === stop.day && itemTime(x) === stop.time);
  if (duplicate) return { trip: next, stop: null, duplicate: true };
  next.stops = [...next.stops, stop];
  return { trip: next, stop };
}

// Modifica solo i campi noti della tappa; tutti gli altri campi della
// tappa e del viaggio restano identici.
export function editStop(trip, stopId, patch) {
  const next = clone(trip) || {};
  const stops = Array.isArray(next.stops) ? next.stops : [];
  const i = stops.findIndex((s) => String(s?.id) === String(stopId));
  if (i < 0) throw new Error("Tappa non trovata. Ricarica e riprova.");
  const updated = { ...stops[i] };
  for (const field of EDITABLE_STOP_FIELDS) {
    if (!(field in (patch || {}))) continue;
    if (field === "day") updated.day = isIsoDay(patch.day) ? patch.day : "";
    else if (field === "time") updated.time = itemTime(patch);
    else if (field === "lat" || field === "lng") {
      const v = patch[field];
      updated[field] = v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null;
    }
    else updated[field] = String(patch[field] || "").trim().slice(0, field === "notes" ? 3000 : 300);
  }
  if (!String(updated.title || "").trim()) throw new Error("Il nome della tappa non puo' essere vuoto.");
  stops[i] = updated;
  next.stops = stops;
  return { trip: next, stop: updated };
}

// Riordina dentro lo stesso giorno scambiando con la tappa vicina
// nell'ordine mostrato. Le prenotazioni non si spostano.
export function moveStop(trip, stopId, direction) {
  const next = clone(trip) || {};
  const stops = Array.isArray(next.stops) ? next.stops : [];
  const days = tripDayList(next);
  const i = stops.findIndex((s) => String(s?.id) === String(stopId));
  if (i < 0) throw new Error("Tappa non trovata. Ricarica e riprova.");
  const day = stopDayKey(stops[i], days);
  const sameDay = stops
    .map((s, index) => ({ s, index }))
    .filter(({ s }) => stopDayKey(s, days) === day)
    .sort((a, b) => {
      const ta = itemTime(a.s);
      const tb = itemTime(b.s);
      if (ta && tb) return ta.localeCompare(tb) || a.index - b.index;
      if (ta) return -1;
      if (tb) return 1;
      return a.index - b.index;
    });
  const pos = sameDay.findIndex(({ index }) => index === i);
  const target = sameDay[pos + (direction < 0 ? -1 : 1)];
  if (!target) return { trip: next, moved: false };
  const a = stops[i];
  const b = stops[target.index];
  // Se entrambe hanno un'ora, lo scambio visibile e' l'ora; altrimenti
  // si scambia la posizione nell'elenco. In entrambi i casi nessun
  // altro campo cambia e il numero di tappe resta uguale.
  if (itemTime(a) && itemTime(b)) {
    const t = a.time;
    a.time = b.time;
    b.time = t;
  } else {
    stops[i] = b;
    stops[target.index] = a;
  }
  next.stops = stops;
  return { trip: next, moved: true };
}

/* ---------- Fase 2: prenotazioni, spese, gruppo, lista, soldi ----------
 * Stesse regole: formato esistente, campi sconosciuti preservati,
 * nessuna cancellazione. Importi spese in centesimi come gia' fa
 * l'app (amount + shares[].amount). */

export const BOOKING_TYPES = ["Volo", "Treno", "Alloggio", "Trasporto", "Ristorante", "Traghetto", "Attività", "Altro"];
const EDITABLE_BOOKING_FIELDS = ["title", "type", "date", "time", "checkOut", "address", "reference", "url", "notes"];

function cleanBooking(input, base = {}) {
  const out = { ...base };
  out.title = String(input?.title ?? base.title ?? "").trim().slice(0, 120);
  out.type = BOOKING_TYPES.includes(input?.type) ? input.type : (base.type || "Altro");
  out.date = isIsoDay(String(input?.date || "").slice(0, 10)) ? String(input.date).slice(0, 10) : (input?.date === "" ? "" : String(base.date || "").slice(0, 32));
  if ("time" in (input || {})) out.time = itemTime(input);
  out.checkOut = isIsoDay(String(input?.checkOut || "").slice(0, 10)) ? String(input.checkOut).slice(0, 10) : (input?.checkOut === "" ? "" : String(base.checkOut || "").slice(0, 32));
  for (const f of ["address", "reference", "url", "notes"]) {
    if (f in (input || {})) out[f] = String(input[f] || "").trim().slice(0, f === "notes" ? 1500 : f === "url" ? 500 : 300);
  }
  if (out.url && !/^https?:\/\//i.test(out.url)) out.url = "";
  if (!out.title) throw new Error("Scrivi il nome della prenotazione.");
  if (!isIsoDay(out.date)) throw new Error("Scegli la data della prenotazione dal calendario: serve per salvarla anche nella vecchia schermata.");
  if (out.checkOut && isIsoDay(out.checkOut) && out.checkOut < out.date) {
    throw new Error("La data di fine è prima della data di inizio: controllala e riprova.");
  }
  return out;
}

export function addBooking(trip, input, id) {
  const next = clone(trip) || {};
  if (!Array.isArray(next.bookings)) next.bookings = [];
  const booking = cleanBooking(input, { id: String(id || `book-${Date.now().toString(36)}`) });
  next.bookings = [...next.bookings, booking];
  return { trip: next, booking };
}

export function editBooking(trip, bookingId, patch) {
  const next = clone(trip) || {};
  const bookings = Array.isArray(next.bookings) ? next.bookings : [];
  const i = bookings.findIndex((b) => String(b?.id) === String(bookingId));
  if (i < 0) throw new Error("Prenotazione non trovata. Ricarica e riprova.");
  const allowed = {};
  for (const f of EDITABLE_BOOKING_FIELDS) if (f in (patch || {})) allowed[f] = patch[f];
  bookings[i] = cleanBooking({ ...bookings[i], ...allowed }, bookings[i]);
  next.bookings = bookings;
  return { trip: next, booking: bookings[i] };
}

// Numero scritto in italiano: "1.234,56", "12,50", "12.50", "1.234.567".
// Con virgola e punto insieme il punto e' delle migliaia; con la sola
// virgola e' decimale; con un solo punto e' decimale (12.50).
export function parseItalianDecimal(value) {
  let raw = String(value ?? "").trim().replace(/[\s€]/g, "");
  if (!/^-?\d[\d.,]*$/.test(raw)) return NaN;
  const hasComma = raw.includes(",");
  const dots = (raw.match(/\./g) || []).length;
  if (hasComma) {
    if ((raw.match(/,/g) || []).length > 1) return NaN;
    raw = raw.replace(/\./g, "").replace(",", ".");
  } else if (dots > 1) {
    raw = raw.replace(/\./g, "");
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : NaN;
}

// Importo scritto da Andrea ("1.234,56", "12,50" o "12.50") -> centesimi.
export function parseAmountCents(value) {
  const n = parseItalianDecimal(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error("Scrivi un importo maggiore di zero, ad esempio 12,50.");
  return Math.round(n * 100);
}

export function formatEuroCents(cents) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format((Number(cents) || 0) / 100);
}

// Divisione equa in centesimi, resto ai primi (come expense-suite).
export function fairShares(totalCents, memberIds) {
  const ids = [...new Set((memberIds || []).map(String).filter(Boolean))];
  if (!ids.length) throw new Error("Scegli almeno una persona con cui dividere.");
  const base = Math.floor(totalCents / ids.length);
  let rem = totalCents - base * ids.length;
  return ids.map((id) => ({ member: id, amount: base + (rem-- > 0 ? 1 : 0) }));
}

// Foto scontrino: solo immagine ridimensionata sul telefono, dataURL
// piccola con limite rigido (circa 120 KB). Oltre, errore semplice:
// niente foto enormi dentro il viaggio condiviso.
export const RECEIPT_MAX_CHARS = 170000;
export function cleanReceiptPhoto(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(raw) ||
      raw.length > RECEIPT_MAX_CHARS) {
    throw new Error("La foto dello scontrino è troppo grande o non è un'immagine: riprova con una foto più piccola, la spesa non è stata salvata.");
  }
  return raw;
}

/**
 * Spesa rapida nel formato esistente. EUR diretto; altra valuta solo
 * con tasso dichiarato da Andrea (1 EUR = rate valuta): amount resta
 * in centesimi EUR e il titolo porta il tag "(120 GHS @ 15,2)" che la
 * vecchia schermata spese gia' sa leggere. Niente tassi inventati.
 */
export function addExpense(trip, input, id) {
  const next = clone(trip) || {};
  const members = Array.isArray(next.members) ? next.members : [];
  const memberIds = new Set(members.map((m) => String(m.id)));
  const payer = String(input?.payer || "");
  if (!memberIds.has(payer)) throw new Error("Scegli chi ha pagato.");
  const participants = [...new Set((input?.participants || []).map(String))].filter((x) => memberIds.has(x));
  if (!participants.length) throw new Error("Scegli almeno una persona con cui dividere.");
  const category = String(input?.category || "Altro").trim().slice(0, 40) || "Altro";
  // Titolo facoltativo (spesa in 3 tocchi): se vuoto vale la categoria.
  const title = String(input?.title || "").trim().slice(0, 120) || category;
  const currency = String(input?.currency || "EUR").toUpperCase().slice(0, 3);
  const localCents = parseAmountCents(input?.amount);
  let amountCents = localCents;
  let finalTitle = title;
  if (currency !== "EUR") {
    const rate = parseItalianDecimal(input?.rate);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error(`Per i ${currency} scrivi il cambio: quanti ${currency} vale 1 euro. Non invento tassi.`);
    }
    amountCents = Math.round(localCents / rate);
    if (amountCents <= 0) throw new Error("Importo troppo piccolo con questo cambio.");
    const plain = (n) => String(Math.round(n * 100) / 100);
    finalTitle = `${title} (${plain(localCents / 100)} ${currency} @ ${plain(rate)})`.slice(0, 160);
  }
  if (!Array.isArray(next.expenses)) next.expenses = [];
  const expense = {
    id: String(id || `exp-${Date.now().toString(36)}`),
    title: finalTitle,
    amount: amountCents,
    payer,
    date: isIsoDay(input?.date) ? input.date : new Date().toISOString().slice(0, 10),
    category,
    shares: fairShares(amountCents, participants),
  };
  const notes = String(input?.notes || "").trim().slice(0, 500);
  if (notes) expense.notes = notes;
  const receipt = cleanReceiptPhoto(input?.receipt);
  if (receipt) expense.receipt = receipt;
  next.expenses = [...next.expenses, expense];
  return { trip: next, expense };
}

// Saldi come lib/money computeShareBalances, in logica pura locale
// per non dipendere da import multipli nella suite.
export function shareBalances(trip) {
  const members = Array.isArray(trip?.members) ? trip.members : [];
  const bal = Object.fromEntries(members.map((m) => [String(m.id), 0]));
  for (const e of trip?.expenses || []) {
    const payer = String(e.payer || e.paidBy || "");
    const cents = Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0);
    if (payer in bal) bal[payer] += cents;
    const shares = Array.isArray(e.shares) ? e.shares : [];
    if (shares.length) {
      for (const s of shares) {
        const mid = String(s.member || s.memberId || "");
        if (mid in bal) bal[mid] -= Math.trunc(Number(s.amount) || 0);
      }
    } else if (members.length) {
      fairShares(cents, members.map((m) => String(m.id))).forEach((s) => { bal[s.member] -= s.amount; });
    }
  }
  for (const t of trip?.transfers || []) {
    const cents = Math.trunc(Number.isFinite(t.amountCents) ? t.amountCents : Number(t.amount) || 0);
    if (String(t.from) in bal) bal[String(t.from)] += cents;
    if (String(t.to) in bal) bal[String(t.to)] -= cents;
  }
  return bal;
}

// Chi deve dare quanto a chi, con il minor numero di rimborsi.
export function settlementSuggestions(trip) {
  const bal = shareBalances(trip);
  const debtors = Object.entries(bal).filter(([, v]) => v < 0).map(([id, v]) => ({ id, amount: -v })).sort((a, b) => b.amount - a.amount);
  const creditors = Object.entries(bal).filter(([, v]) => v > 0).map(([id, v]) => ({ id, amount: v })).sort((a, b) => b.amount - a.amount);
  const out = [];
  let i = 0; let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0) out.push({ from: debtors[i].id, to: creditors[j].id, amount });
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (!debtors[i].amount) i += 1;
    if (!creditors[j].amount) j += 1;
  }
  return out;
}

export function addTransfer(trip, input, id) {
  const next = clone(trip) || {};
  const ids = new Set((next.members || []).map((m) => String(m.id)));
  const from = String(input?.from || "");
  const to = String(input?.to || "");
  if (!ids.has(from) || !ids.has(to) || from === to) throw new Error("Scegli chi rimborsa e chi riceve, persone diverse.");
  if (!Array.isArray(next.transfers)) next.transfers = [];
  const transfer = {
    id: String(id || `tr-${Date.now().toString(36)}`),
    from, to,
    amount: parseAmountCents(input?.amount),
    date: isIsoDay(input?.date) ? input.date : new Date().toISOString().slice(0, 10),
    notes: String(input?.notes || input?.note || "").trim().slice(0, 300),
  };
  next.transfers = [...next.transfers, transfer];
  return { trip: next, transfer };
}

/**
 * Lista/valigia in lettura: deduplica visiva (stesso titolo+categoria)
 * e niente categorie vuote, SENZA cancellare i doppioni salvati.
 * La copia personale resta quella gestita da api-shim.
 */
export function checklistView(trip) {
  const rows = Array.isArray(trip?.checklist) ? trip.checklist : [];
  const seen = new Set();
  const groups = new Map();
  let duplicates = 0;
  for (const row of rows) {
    const title = String(row?.title || row?.text || row?.label || "").trim();
    if (!title) continue;
    const section = String(row?.section || row?.category || "Da preparare").trim() || "Da preparare";
    const key = `${section.toLowerCase()}|${title.toLowerCase()}`;
    if (seen.has(key)) { duplicates += 1; continue; }
    seen.add(key);
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push({ id: String(row.id || key), title, done: Boolean(row.done || row.checked), due: row.due || "", note: row.note || "" });
  }
  const list = [...groups.entries()].filter(([, items]) => items.length)
    .map(([section, items]) => ({ section, items }));
  const total = list.reduce((n, g) => n + g.items.length, 0);
  const done = list.reduce((n, g) => n + g.items.filter((i) => i.done).length, 0);
  return { groups: list, total, done, duplicates, savedTotal: rows.length };
}

export function addChecklistItem(trip, input, id) {
  const next = clone(trip) || {};
  const title = String(input?.title || "").trim().slice(0, 120);
  if (!title) throw new Error("Scrivi cosa aggiungere alla lista.");
  if (!Array.isArray(next.checklist)) next.checklist = [];
  const sectionWanted = String(input?.section || "Da preparare").trim().toLowerCase();
  const duplicate = next.checklist.some((r) =>
    String(r?.title || r?.text || "").trim().toLowerCase() === title.toLowerCase() &&
    String(r?.section || r?.category || "Da preparare").trim().toLowerCase() === sectionWanted);
  if (duplicate) return { trip: next, item: null, duplicate: true };
  const item = {
    id: String(id || `check-${Date.now().toString(36)}`),
    title,
    done: false,
    section: String(input?.section || "Da preparare").trim().slice(0, 40) || "Da preparare",
    ...(isIsoDay(String(input?.due || "").slice(0, 10))
      ? { due: String(input.due).slice(0, 10) } : {}),
  };
  next.checklist = [...next.checklist, item];
  return { trip: next, item };
}

// Spunta/togli spunta a TUTTE le copie con stesso titolo+categoria,
// cosi' i doppioni salvati restano coerenti senza cancellarli.
export function toggleChecklistItem(trip, itemId) {
  const next = clone(trip) || {};
  const rows = Array.isArray(next.checklist) ? next.checklist : [];
  const target = rows.find((r) => String(r?.id || "") === String(itemId)) ||
    rows.find((r) => {
      const t = String(r?.title || r?.text || r?.label || "").trim();
      const sec = String(r?.section || r?.category || "Da preparare").trim() || "Da preparare";
      return t && `${sec.toLowerCase()}|${t.toLowerCase()}` === String(itemId);
    });
  if (!target) throw new Error("Voce della lista non trovata. Ricarica e riprova.");
  const title = String(target.title || target.text || "").trim().toLowerCase();
  const section = String(target.section || target.category || "Da preparare").trim().toLowerCase();
  const done = !Boolean(target.done || target.checked);
  next.checklist = rows.map((r) => {
    const same = String(r?.title || r?.text || "").trim().toLowerCase() === title &&
      String(r?.section || r?.category || "Da preparare").trim().toLowerCase() === section;
    return same ? { ...r, done } : r;
  });
  return { trip: next, done };
}

/**
 * Soldi in lettura: preventivo salvato (meta.preventivo), budget
 * personale (trip.budget centesimi, vista api-shim), spese reali,
 * risparmio manuale (meta.savings). Numeri sempre etichettati.
 */
export function moneyView(trip) {
  const expensesCents = (trip?.expenses || []).reduce(
    (sum, e) => sum + Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0), 0);
  const preventivoCents = Math.trunc(Number(trip?.meta?.preventivo?.totals?.groupCents) || 0);
  const budgetCents = Math.trunc(Number(trip?.budget) || 0);
  const capCents = preventivoCents || budgetCents;
  const savings = trip?.meta?.savings && typeof trip.meta.savings === "object" ? trip.meta.savings : null;
  return {
    expensesCents,
    preventivoCents,
    budgetCents,
    capCents,
    capLabel: preventivoCents ? "Preventivo salvato" : budgetCents ? "Budget impostato da te" : "",
    remainingCents: capCents ? capCents - expensesCents : null,
    usedPct: capCents ? Math.round((expensesCents / capCents) * 100) : null,
    savings: savings ? {
      savedEur: Math.max(0, Number(savings.savedEur) || 0),
      goalEur: Math.max(0, Number(savings.goalEur) || 0),
      deadline: savings.deadline || "",
      movements: Array.isArray(savings.movements) ? savings.movements : [],
    } : null,
  };
}

// Budget personale: api-shim lo tiene sul telefono; 0 non cancella
// il valore salvato, quindi qui si accetta solo un importo positivo.
export function setBudget(trip, amountEur) {
  const cents = parseAmountCents(amountEur);
  const next = clone(trip) || {};
  next.budget = cents;
  return { trip: next, budgetCents: cents };
}

export function setSavings(trip, input) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const prev = next.meta.savings && typeof next.meta.savings === "object" ? next.meta.savings : {};
  const savedEur = Number(String(input?.savedEur ?? prev.savedEur ?? 0).replace(",", "."));
  const goalEur = Number(String(input?.goalEur ?? prev.goalEur ?? 0).replace(",", "."));
  if (!Number.isFinite(savedEur) || savedEur < 0 || !Number.isFinite(goalEur) || goalEur < 0) {
    throw new Error("Scrivi importi validi per il risparmio, ad esempio 150 e 2250.");
  }
  next.meta.savings = {
    ...prev,
    savedEur: Math.round(savedEur * 100) / 100,
    goalEur: Math.round(goalEur * 100) / 100,
    deadline: isIsoDay(input?.deadline) ? input.deadline : (prev.deadline || next.start || ""),
  };
  return { trip: next, savings: next.meta.savings };
}

// Voto in meta.polls: cambia il voto della stessa persona, non
// aggiunge doppioni. Identita' allineata alla vecchia schermata
// (username account); alias id/nome compagno ripuliti dai voti.
export function castPollVote(trip, pollId, optionId, voterId) {
  const next = clone(trip) || {};
  const polls = Array.isArray(next.meta?.polls) ? next.meta.polls : [];
  const i = polls.findIndex((p) => String(p?.id) === String(pollId));
  if (i < 0) throw new Error("Votazione non trovata. Ricarica e riprova.");
  if (polls[i].status && polls[i].status !== "open") throw new Error("Questa votazione è chiusa.");
  const aliases = (Array.isArray(voterId) ? voterId : [voterId]).map((v) => String(v || "")).filter(Boolean);
  if (!aliases.length) throw new Error("Non ti riconosco tra i compagni: vota dalla vecchia schermata Gruppo.");
  const poll = { ...polls[i], options: (polls[i].options || []).map((o) => ({ ...o, votes: (o.votes || []).filter((v) => !aliases.includes(String(v))) })) };
  const opt = poll.options.find((o) => String(o.id) === String(optionId));
  if (!opt) throw new Error("Opzione non trovata.");
  opt.votes = [...opt.votes, aliases[0]];
  polls[i] = poll;
  next.meta = { ...(next.meta || {}), polls };
  return { trip: next, poll };
}

// Copia di sicurezza del viaggio aperto, stesso formato gia' usato da
// Gruppo > Copia di sicurezza (kind/schema/trips), cosi' il ripristino
// esistente la riconosce.
export function buildTripBackup({ id, key, title, revision, trip, viewToken, canEdit }) {
  return {
    kind: "pronti-via-backup",
    schema: 1,
    exportedAt: new Date().toISOString(),
    app: "Pronti? VIA!",
    trips: [{ id, key, revision, trip: clone(trip), viewToken, canEdit }],
    localStores: { recent: [{ id, key, title: title || trip?.title || "Viaggio" }] },
  };
}

/* ---------- Fase 3: affidabilità (offline, coda, conflitti) ----------
 * Logica pura: nessuno stato viene inventato. La coda vera e il
 * conflitto vero restano quelli esistenti di api-shim
 * (viavia-platform-outbox-v1); qui si leggono e si spiegano. */

export const SAVE_LABELS = ["Salvato online", "Salvato solo qui", "In attesa di connessione"];

// Tre soli stati, sempre le stesse parole: coda/offline vince su tutto,
// poi prova/solo locale, poi conferma server.
export function saveStateLabel({ queued = false, online = true, trial = false, localOnly = false, server = false } = {}) {
  if (queued || online === false) return "In attesa di connessione";
  if (trial || localOnly) return "Salvato solo qui";
  if (server) return "Salvato online";
  return "In attesa di connessione";
}

export function trialIsActive(session, trialRecord) {
  return Boolean((session?.guest && session?.trial) || trialRecord?.active);
}

// Voci in coda per questo viaggio (formato esistente api-shim).
export function queueForTrip(outbox, tripId) {
  const rows = (Array.isArray(outbox) ? outbox : []).filter((x) => x && String(x.tripId) === String(tripId));
  return {
    count: rows.length,
    conflict: rows.some((x) => x.lastError === "conflict"),
    attempts: rows.reduce((n, x) => n + (Number(x.attempts) || 0), 0),
  };
}

// Documenti collegati da preparare offline (stesse fonti della
// vecchia preparazione): preparazione, documenti prenotazioni, link.
export function offlineDocUrls(trip) {
  const urls = new Set();
  const add = (u) => { if (/^https?:\/\//i.test(String(u || ""))) urls.add(String(u)); };
  for (const d of trip?.meta?.preparation?.docs || []) add(d?.url);
  for (const list of Object.values(trip?.meta?.bookingDocuments || {})) {
    for (const item of Array.isArray(list) ? list : []) add(item?.url);
  }
  for (const d of trip?.meta?.eventDocumentLinks || []) add(d?.url);
  for (const b of trip?.bookings || []) add(b?.url);
  return [...urls].slice(0, 40);
}

export function offlinePoints(trip) {
  const points = [];
  const add = (x) => {
    const lat = Number(x?.lat ?? x?.latitude);
    const lng = Number(x?.lng ?? x?.lon ?? x?.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) points.push({ lat, lng });
  };
  for (const s of trip?.stops || []) add(s);
  for (const b of trip?.bookings || []) add(b);
  for (const p of trip?.places || trip?.meta?.places || []) add(p);
  return points;
}

// Pronto solo se ogni voce richiesta è riuscita; le voci facoltative
// (mappa senza posizioni, nessun documento) non bloccano il verdetto
// ma restano elencate con la loro spiegazione.
export function offlineVerdict(checks) {
  const list = Array.isArray(checks) ? checks : [];
  const missing = list.filter((c) => c && c.required !== false && !c.ok).map((c) => c.label);
  return { ready: list.length > 0 && missing.length === 0, missing };
}

// Confronto versioni per la scelta guidata: conteggi, niente diff
// tecnici. La copia locale resta finché Andrea non sceglie.
export function conflictSummary(localTrip, serverTrip) {
  const a = tripCounts(localTrip);
  const b = tripCounts(serverTrip);
  const rows = [
    ["tappe", a.stops, b.stops],
    ["prenotazioni", a.bookings, b.bookings],
    ["spese", a.expenses, b.expenses],
    ["rimborsi", a.transfers, b.transfers],
    ["voci in lista", a.checklist, b.checklist],
    ["compagni", a.members, b.members],
  ].map(([label, mine, online]) => ({ label, mine, online, same: mine === online }));
  return { rows, identicalCounts: rows.every((r) => r.same) };
}

// Versioni locali esistenti (viavia-trip-revisions-v1) in lettura.
export function versionsView(list) {
  return (Array.isArray(list) ? list : [])
    .filter((r) => r && r.trip)
    .slice(0, 8)
    .map((r, index) => ({
      index,
      at: r.at || "",
      revision: Number(r.revision) || 0,
      counts: tripCounts(r.trip),
    }));
}


// ---- Fase 4: numeri, ricordi, archivio (stessi dati di sempre) ----

function expenseCentsOf(e) {
  return Math.trunc(Number.isFinite(e?.amountCents) ? e.amountCents : Number(e?.amount) || 0);
}

// Numeri del viaggio calcolati dai dati veri, come la vecchia
// schermata Numeri: spesa, per persona, al giorno, per categoria.
export function tripStats(trip) {
  const expenses = Array.isArray(trip?.expenses) ? trip.expenses : [];
  const spentCents = expenses.reduce((sum, e) => sum + expenseCentsOf(e), 0);
  const people = Math.max(1, (trip?.members || []).length);
  const days = Math.max(1, tripDayList(trip).length);
  const byCat = new Map();
  for (const e of expenses) {
    const cat = String(e?.category || e?.type || "Altro").trim() || "Altro";
    byCat.set(cat, (byCat.get(cat) || 0) + expenseCentsOf(e));
  }
  const categories = [...byCat.entries()]
    .map(([label, cents]) => ({ label, cents }))
    .sort((a, b) => b.cents - a.cents);
  const checklist = Array.isArray(trip?.checklist) ? trip.checklist : [];
  return {
    spentCents,
    perPersonCents: Math.round(spentCents / people),
    perDayCents: Math.round(spentCents / days),
    days,
    people,
    categories,
    counts: tripCounts(trip),
    checklistDone: checklist.filter((c) => c?.done || c?.checked).length,
    checklistTotal: checklist.length,
    memories: memoriesView(trip).memories.length,
    archived: Boolean(trip?.meta?.archive?.archived || trip?.meta?.archived || trip?.archived),
  };
}

// Ricordi esistenti (trip.meta.archive, stesso formato della vecchia
// schermata): diario + ricordi con giorno e link foto, piu' recenti prima.
export function memoriesView(trip) {
  const archive = trip?.meta?.archive && typeof trip.meta.archive === "object" ? trip.meta.archive : {};
  const memories = (Array.isArray(archive.memories) ? archive.memories : [])
    .map((m, index) => ({ m, index }))
    .filter(({ m }) => m && (String(m.text || "").trim() || /^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(m.photo || "")))
    .map(({ m, index }) => ({
      id: String(m.id || `idx-${index}`),
      text: String(m.text || "").trim(),
      photo: /^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(m.photo || "") ? String(m.photo) : "",
      day: isIsoDay(String(m.day || "").slice(0, 10)) ? String(m.day).slice(0, 10)
        : isIsoDay(String(m.at || "").slice(0, 10)) ? String(m.at).slice(0, 10) : "",
      at: String(m.at || ""),
    }))
    .sort((a, b) => (b.day || b.at).localeCompare(a.day || a.at));
  return {
    diary: String(archive.diary || ""),
    memories,
    archived: Boolean(archive.archived || trip?.meta?.archived || trip?.archived),
    archivedAt: String(archive.archivedAt || ""),
  };
}

// Aggiunge un ricordo e/o aggiorna il diario, formato esistente.
// Non cancella ricordi vecchi: il nuovo va in testa, come prima.
export function addMemory(trip, input = {}, atIso = "") {
  const text = String(input.text || "").trim().slice(0, 500);
  const photo = String(input.photo || "").trim();
  const day = isIsoDay(String(input.day || "").slice(0, 10)) ? String(input.day).slice(0, 10) : "";
  const diary = input.diary == null ? null : String(input.diary).slice(0, 20000);
  if (photo && !/^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(photo)) {
    throw new Error("Scegli una foto dal telefono oppure incolla un link https://. Niente è stato salvato.");
  }
  if (photo.startsWith("data:") && photo.length > MEMORY_PHOTO_MAX_CHARS) {
    throw new Error("La foto è troppo grande anche ridotta: riprova con una foto più piccola. Niente è stato salvato.");
  }
  if (!text && !photo && !diary) {
    throw new Error("Scrivi un ricordo, incolla il link di una foto oppure aggiorna il diario.");
  }
  const next = clone(trip) || {};
  next.meta = next.meta && typeof next.meta === "object" ? next.meta : {};
  const archive = next.meta.archive && typeof next.meta.archive === "object" ? next.meta.archive : {};
  if (!Array.isArray(archive.memories)) archive.memories = [];
  if (diary != null) archive.diary = diary;
  if (text || photo) {
    archive.memories.unshift({ ...(input.id ? { id: String(input.id) } : {}),
      text, ...(photo ? { photo } : {}), ...(day ? { day } : {}),
      at: atIso || new Date().toISOString() });
  }
  next.meta.archive = archive;
  return { trip: next };
}

// Archivia / togli dall'archivio: reversibile, nessun dato cancellato.
export function setArchived(trip, on, atIso = "") {
  const next = clone(trip) || {};
  next.meta = next.meta && typeof next.meta === "object" ? next.meta : {};
  const archive = next.meta.archive && typeof next.meta.archive === "object" ? next.meta.archive : {};
  archive.archived = Boolean(on);
  if (on) archive.archivedAt = atIso || new Date().toISOString();
  next.meta.archive = archive;
  next.meta.archived = Boolean(on);
  return { trip: next };
}

// Voce dell'indice archivio locale, stesso formato della vecchia schermata.
export function archiveIndexEntry(trip, id, atIso = "") {
  return {
    id: String(id || ""),
    title: trip?.title || "Viaggio",
    destination: trip?.destination || "",
    start: trip?.start || "",
    end: trip?.end || "",
    spentCents: tripStats(trip).spentCents,
    archivedAt: atIso || new Date().toISOString(),
  };
}

/* ---------- Audit 2026-12-17: copertina, Prepara/Durante, Oggi ----------
 * Segnalazione Andrea su iPhone: niente immagine iniziale, pulsanti
 * non subito reattivi, mappa che non carica. Qui la logica pura per
 * copertina e sezioni per momento del viaggio. */

export const MODE_KEY_PREFIX = "pv-nv-mode:";

// Copertina iniziale: prima i campi espliciti del viaggio, poi le
// immagini locali gia' usate dalla vecchia schermata per destinazione,
// poi la foto della prima tappa, infine la foto generica esistente.
// Restituisce un percorso relativo al sito (o URL https esplicito):
// chi disegna lo risolve rispetto alla pagina, cosi' funziona anche
// sotto /Pronti-VIA-Web/ su GitHub Pages.
export function coverForTrip(trip, autoCover = null) {
  const chosen = trip?.meta?.coverChoice;
  if (typeof chosen === "string" && /^https:\/\//i.test(chosen.trim())) {
    return { src: chosen.trim(), kind: "scelta" };
  }
  const explicit = [
    trip?.cover, trip?.coverImage, trip?.coverUrl, trip?.image, trip?.photo,
    trip?.meta?.cover, trip?.meta?.coverImage, trip?.meta?.image, trip?.meta?.photo,
  ].find((v) => typeof v === "string" && /^(https?:\/\/|\/|\.)/.test(v.trim()));
  if (explicit) return { src: explicit.trim(), kind: "viaggio" };
  // Foto automatica citta'+paese cercata da noi (Wikimedia Commons):
  // vale solo se corrisponde ancora alla destinazione attuale, cosi'
  // cambiando destinazione non resta la foto del viaggio precedente.
  const place = coverPlace(trip);
  const savedAuto = validAutoCover(trip?.meta?.coverAuto, place);
  if (savedAuto) return savedAuto;
  const liveAuto = validAutoCover(autoCover, place);
  if (liveAuto) return liveAuto;
  const dest = `${trip?.destination || ""} ${trip?.title || ""}`;
  if (/\b(accra|ghana)\b/i.test(dest)) return { src: "assets/ghana-collage.webp", kind: "ghana" };
  const stopPhotoUrl = (Array.isArray(trip?.stops) ? trip.stops : [])
    .map((s) => stopPhoto(s)).find(Boolean);
  if (stopPhotoUrl) return { src: stopPhotoUrl, kind: "tappa" };
  if (/islanda|iceland|reykjav|akureyr/i.test(dest)) return { src: "iceland.svg", kind: "islanda" };
  return { src: "coast.jpg", kind: "generica" };
}

// Momento del viaggio dalle date (Pacchetto D): prima = preparazione,
// durante le date = utile in viaggio, dopo la fine = Ricordi.
// Scelta manuale di Andrea vince sempre.
export function tripPhase(trip, todayIso, override = "") {
  if (["prepara", "durante", "ricordi"].includes(override)) return override;
  const today = isIsoDay(todayIso) ? todayIso : "";
  if (today && isIsoDay(trip?.start) && isIsoDay(trip?.end)) {
    if (today > trip.end) return "ricordi";
    if (today >= trip.start) return "durante";
  }
  return "prepara";
}

// Menu viaggio (20261228l): su mobile cinque voci principali piu'
// «Altro»; Cusco vive nel pallino e nel pannello Altro, mai tra le
// principali. Su desktop la UI mostra tutte le voci complete in
// riga/wrap. «cibo» entra tra le secondarie solo per il Ghana.
export const NAV_MAIN = ["panoramica", "itinerario", "lista", "spese"];
export const NAV_MORE = ["gruppo", "soldi", "documenti", "ricordi", "strumenti", "pronty"];
export const NAV_ORDER = [...NAV_MAIN, ...NAV_MORE.filter((id) => id !== "pronty")];
export const PHASE_NAV = { prepara: NAV_ORDER, durante: NAV_ORDER, ricordi: NAV_ORDER };

// Vista "Oggi / prossima cosa" per la sezione durante il viaggio:
// prima voce di oggi o dei giorni successivi, dai dati esistenti.
export function nextUpView(trip, todayIso) {
  const timeline = groupTimeline(trip);
  const today = isIsoDay(todayIso) ? todayIso : "";
  const upcoming = [];
  for (const day of timeline) {
    if (!day.key) continue;
    if (today && day.key < today) continue;
    for (const entry of day.items) upcoming.push({ day: day.key, color: day.color, ...entry });
  }
  const first = upcoming[0] || null;
  const todayItems = today
    ? (timeline.find((d) => d.key === today)?.items || [])
    : [];
  return {
    todayCount: todayItems.length,
    next: first ? {
      kind: first.kind,
      id: String(first.item?.id || ""),
      title: first.item?.title || first.item?.name || (first.kind === "booking" ? "Prenotazione" : "Tappa"),
      day: first.day,
      time: first.time || "",
      isToday: Boolean(today && first.day === today),
    } : null,
  };
}

/* ---------- Proposte 2026-12-17 (stamp 20261217f) ----------
 * Otto proposte nella nuova schermata, stessi dati di sempre:
 * campi nuovi solo facoltativi in meta.*, nessuna chiave rimossa,
 * nessun dato cancellato. Logica pura e testabile. */

// 1) Oggi in viaggio: prossima tappa, prenotazione di oggi, spesa di
// oggi, solo dai dati veri. Vuoto dichiarato, niente inventato.
export function todayView(trip, todayIso) {
  const today = isIsoDay(todayIso) ? todayIso : "";
  const timeline = groupTimeline(trip);
  const todayItems = today ? (timeline.find((d) => d.key === today)?.items || []) : [];
  const nextStopEntry = (() => {
    for (const day of timeline) {
      if (!day.key || (today && day.key < today)) continue;
      const entry = day.items.find((e) => e.kind === "stop");
      if (entry) return { day: day.key, ...entry };
    }
    return null;
  })();
  const bookingToday = todayItems.find((e) => e.kind === "booking") || null;
  const expensesToday = (Array.isArray(trip?.expenses) ? trip.expenses : [])
    .filter((e) => String(e?.date || "").slice(0, 10) === today);
  const spentTodayCents = expensesToday.reduce(
    (sum, e) => sum + Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0), 0);
  const shape = (entry, day) => entry ? {
    id: String(entry.item?.id || ""),
    title: entry.item?.title || entry.item?.name || "Senza nome",
    day: day || today,
    time: entry.time || "",
    isToday: Boolean(today && (day || today) === today),
  } : null;
  return {
    today,
    nextStop: shape(nextStopEntry, nextStopEntry?.day),
    bookingToday: shape(bookingToday, today),
    todayCount: todayItems.length,
    expensesTodayCount: expensesToday.length,
    spentTodayCents,
    empty: !nextStopEntry && !bookingToday && !expensesToday.length,
  };
}

// 2) Spesa in 3 tocchi: ultimo pagante e ultima categoria ricordati
// (solo se ancora validi), importo grande in UI, formato esistente.
export function lastExpenseDefaults(trip, meId = "", saved = null) {
  const members = new Set((trip?.members || []).map((m) => String(m.id)));
  const expenses = Array.isArray(trip?.expenses) ? trip.expenses : [];
  const last = expenses.length ? expenses[expenses.length - 1] : null;
  const lastPayer = last ? String(last.payer || last.paidBy || "") : "";
  const savedPayer = String(saved?.payer || "");
  const savedParticipants = (Array.isArray(saved?.participants) ? saved.participants : [])
    .map(String).filter((x) => members.has(x));
  const lastParticipants = (Array.isArray(last?.shares) ? last.shares : [])
    .map((sh) => String(sh?.member || sh?.memberId || "")).filter((x) => members.has(x));
  const participants = savedParticipants.length ? savedParticipants
    : lastParticipants.length ? lastParticipants : [...members];
  return {
    payer: members.has(savedPayer) ? savedPayer
      : members.has(lastPayer) ? lastPayer
      : (members.has(String(meId)) ? String(meId) : ""),
    category: String(saved?.category || "").trim() ||
      String(last?.category || "").trim() || "Cibo",
    participants,
    currency: /^[A-Z]{3}$/.test(String(saved?.currency || "")) ? saved.currency : "EUR",
    remembered: Boolean(members.has(savedPayer) || (last && members.has(lastPayer))),
  };
}

// 3) Documenti rapidi fissati in cima, anche offline: la scelta sta
// in meta.pinnedDocs (chiavi stabili), i documenti non si toccano.
export function documentsView(trip, personalFiles = [], personalPins = []) {
  const pinned = new Set([...(Array.isArray(trip?.meta?.pinnedDocs) ? trip.meta.pinnedDocs : []),
    ...(Array.isArray(personalPins) ? personalPins : [])].map(String));
  const rows = [];
  const push = (d, source, sourceKey) => {
    if (!d || typeof d !== "object") return;
    const title = String(d.title || d.name || "Documento").trim() || "Documento";
    const url = /^https?:\/\//i.test(String(d.url || "")) ? String(d.url) : "";
    const key = String(d.id || url || `${source}|${title.toLowerCase()}`);
    if (rows.some((r) => r.key === key)) return;
    rows.push({
      key, title, url, source, sourceKey, docId: String(d.id || ""),
      scope: d.shared || d.dataUrl ? "condiviso" : "condiviso",
      personal: false,
      fileName: String(d.fileName || ""), fileType: String(d.fileType || ""),
      fileSize: Math.max(0, Number(d.fileSize) || 0),
      hasFile: Boolean(d.dataUrl), dataUrl: String(d.dataUrl || ""),
      category: String(d.category || source || "").trim(),
      due: isIsoDay(String(d.due || d.expiry || d.expires || "").slice(0, 10))
        ? String(d.due || d.expiry || d.expires).slice(0, 10) : "",
      pinned: pinned.has(key),
    });
  };
  for (const d of trip?.meta?.preparation?.docs || []) push(d, "Preparazione", "preparation");
  const linkedMap = trip?.meta?.bookingDocuments && typeof trip.meta.bookingDocuments === "object"
    ? trip.meta.bookingDocuments : {};
  for (const [bookingKey, list] of Object.entries(linkedMap)) {
    for (const d of Array.isArray(list) ? list : []) push(d, "Prenotazioni", `booking:${bookingKey}`);
  }
  for (const d of trip?.meta?.eventDocumentLinks || []) push(d, d?.dataUrl ? "File condiviso" : "Link", "event");
  for (const f of Array.isArray(personalFiles) ? personalFiles : []) {
    if (!f || typeof f !== "object") continue;
    const key = `personal:${String(f.id || f.name || "")}`;
    if (!key.endsWith(":") && !rows.some((r) => r.key === key)) {
      rows.push({ key, title: String(f.title || f.name || "Documento personale"),
        url: /^https?:\/\//i.test(String(f.url || "")) ? String(f.url) : "",
        source: "Solo su questo telefono", sourceKey: "personal",
        docId: String(f.id || ""), scope: "personale", personal: true,
        fileName: String(f.name || ""), fileType: String(f.type || ""),
        fileSize: Math.max(0, Number(f.size) || 0), hasFile: Boolean(f.dataUrl),
        dataUrl: String(f.dataUrl || ""),
        category: String(f.category || "Personale"),
        due: isIsoDay(String(f.due || "").slice(0, 10)) ? String(f.due).slice(0, 10) : "",
        pinned: pinned.has(key) });
    }
  }
  return {
    pinned: rows.filter((r) => r.pinned),
    others: rows.filter((r) => !r.pinned),
    all: rows,
  };
}

export function togglePinnedDoc(trip, key) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const current = (Array.isArray(next.meta.pinnedDocs) ? next.meta.pinnedDocs : []).map(String);
  const k = String(key || "");
  if (!k) throw new Error("Documento non trovato. Ricarica e riprova.");
  const pinned = current.includes(k) ? current.filter((x) => x !== k) : [...current, k];
  next.meta.pinnedDocs = pinned;
  return { trip: next, pinned: pinned.includes(k) };
}

// 4b) Copertina automatica paese+citta' (richiesta Andrea
// 2026-12-17): «cerca sempre tu una foto che riguarda il paese e la
// citta' del viaggio». Fonte Wikimedia Commons, gratuita e senza
// chiave: foto con licenza libera, autore e licenza dichiarati in
// interfaccia con link alla pagina della foto. Mai foto generiche
// spacciate per la citta': il titolo deve nominare citta' o paese.
const COVER_COUNTRY_ALIASES = {
  italia: "Italy", islanda: "Iceland", francia: "France", spagna: "Spain",
  germania: "Germany", portogallo: "Portugal", grecia: "Greece",
  "regno unito": "United Kingdom", inghilterra: "England", scozia: "Scotland",
  irlanda: "Ireland", olanda: "Netherlands", "paesi bassi": "Netherlands",
  belgio: "Belgium", svizzera: "Switzerland", austria: "Austria",
  croazia: "Croatia", albania: "Albania", turchia: "Turkey", egitto: "Egypt",
  marocco: "Morocco", tunisia: "Tunisia", "stati uniti": "United States",
  giappone: "Japan", cina: "China", india: "India", brasile: "Brazil",
  argentina: "Argentina", messico: "Mexico", perù: "Peru", peru: "Peru",
  norvegia: "Norway", svezia: "Sweden", finlandia: "Finland",
  danimarca: "Denmark", polonia: "Poland", ungheria: "Hungary",
  romania: "Romania", bulgaria: "Bulgaria", serbia: "Serbia",
  "repubblica ceca": "Czech Republic", slovacchia: "Slovakia",
  slovenia: "Slovenia", "bosnia ed erzegovina": "Bosnia and Herzegovina",
  montenegro: "Montenegro", "macedonia del nord": "North Macedonia",
  ucraina: "Ukraine", russia: "Russia", israele: "Israel",
  giordania: "Jordan", emirati: "United Arab Emirates",
  "emirati arabi uniti": "United Arab Emirates", qatar: "Qatar",
  thailandia: "Thailand", vietnam: "Vietnam", indonesia: "Indonesia",
  malesia: "Malaysia", filippine: "Philippines", "corea del sud": "South Korea",
  australia: "Australia", "nuova zelanda": "New Zealand", canada: "Canada",
  cuba: "Cuba", giamaica: "Jamaica", "sudafrica": "South Africa",
  kenya: "Kenya", tanzania: "Tanzania", etiopia: "Ethiopia",
  senegal: "Senegal", "costa d'avorio": "Ivory Coast", nigeria: "Nigeria",
  camerun: "Cameroon", uganda: "Uganda", zambia: "Zambia",
  zimbabwe: "Zimbabwe", mozambico: "Mozambique", madagascar: "Madagascar",
  mauritius: "Mauritius", maldive: "Maldives", "sri lanka": "Sri Lanka",
};
const COVER_CITY_ALIASES = {
  roma: "Rome", milano: "Milan", venezia: "Venice", firenze: "Florence",
  napoli: "Naples", torino: "Turin", genova: "Genoa", londra: "London",
  parigi: "Paris", lisbona: "Lisbon", atene: "Athens", vienna: "Vienna",
  praga: "Prague", varsavia: "Warsaw", budapest: "Budapest",
  reykjavik: "Reykjavik", "reykjavík": "Reykjavik", akureyri: "Akureyri",
  "il cairo": "Cairo", gerusalemme: "Jerusalem", pechino: "Beijing",
  "new york": "New York", "città del capo": "Cape Town",
};
export function coverNormText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
function coverPlacePart(value) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, 80);
}
// Citta' e paese dai dati esistenti: destinazione «Citta', Paese»,
// altrimenti paese noto + citta' da indirizzo/campo tappa, altrimenti
// destinazione singola come citta'. Niente viene inventato.
export function coverPlace(trip) {
  const destination = coverPlacePart(trip?.destination);
  const parts = destination.split(",").map(coverPlacePart).filter(Boolean);
  const stops = Array.isArray(trip?.stops) ? trip.stops : [];
  const stopCity = stops.map((s) => coverPlacePart(s?.city || s?.town || "")).find(Boolean) ||
    stops.map((s) => {
      const bits = String(s?.address || "").split(",").map(coverPlacePart).filter(Boolean);
      return bits.length > 1 ? bits[bits.length - 1] : "";
    }).find(Boolean) || "";
  const stopCountry = stops.map((s) => coverPlacePart(s?.country || "")).find(Boolean) || "";
  let city = "";
  let country = "";
  if (parts.length >= 2) {
    city = parts[0];
    country = parts[parts.length - 1];
  } else if (parts.length === 1) {
    const knownCountry = COVER_COUNTRY_ALIASES[coverNormText(parts[0])] ||
      ["ghana", "iceland", "italy", "france", "spain"].includes(coverNormText(parts[0]));
    if (knownCountry) {
      country = parts[0];
      city = stopCity;
    } else {
      city = parts[0];
      country = stopCountry;
    }
  } else {
    city = stopCity;
    country = stopCountry;
  }
  const label = [city, country].filter(Boolean).join(", ");
  const citySearch = COVER_CITY_ALIASES[coverNormText(city)] || city;
  const countrySearch = COVER_COUNTRY_ALIASES[coverNormText(country)] || country;
  const queries = [
    citySearch && countrySearch ? `${citySearch} ${countrySearch}` : "",
    citySearch,
    countrySearch,
  ].filter((q, i, all) => q && all.indexOf(q) === i);
  return {
    city, country, label, citySearch, countrySearch, queries,
    key: coverNormText(`${citySearch} ${countrySearch}`),
  };
}
export function commonsCoverSearchUrl(query) {
  const p = new URLSearchParams({
    action: "query", generator: "search", gsrsearch: String(query || ""),
    gsrnamespace: "6", gsrlimit: "24", prop: "imageinfo",
    iiprop: "url|extmetadata|mime|size", iiurlwidth: "1280", format: "json",
    origin: "*",
  });
  return `https://commons.wikimedia.org/w/api.php?${p}`;
}
function stripHtmlText(value) {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}
const COVER_BAD_TITLE = /\b(map|maps|diagram|logo|flag|coat of arms|stamp|plan|route|screenshot|document|sign|plaque|interior|ceiling|museum object|coin|banknote|food|foods|dish|dishes|cuisine|recipe|rice|soup|stew|meal|breakfast|lunch|dinner|snack|fruit|vegetable|meat|fish dish|fried|grilled|plate|bowl|restaurant menu|product|products|packaging|bottle|can|ingredient|ingredients|spice|spices|market stall food)\b/i;
const COVER_GOOD_TITLE = /\b(skyline|landmark|city|beach|market|street|harbour|harbor|port|coast|castle|fort|square|avenue|bridge|lighthouse|cathedral|church|mosque|palace|garden|park|view|panorama|aerial|sunset|waterfront|old town|downtown)\b/i;
export const COVER_FILTER_VERSION = 2;
export function parseCommonsCovers(json, place) {
  const pages = Object.values(json?.query?.pages || {})
    .sort((a, b) => (a.index || 99) - (b.index || 99));
  const cityNorm = coverNormText(place?.citySearch || place?.city);
  const countryNorm = coverNormText(place?.countrySearch || place?.country);
  const out = [];
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;
    const title = String(page.title || "").replace(/^File:/i, "").replace(/\.[a-z0-9]+$/i, "");
    const titleNorm = ` ${coverNormText(title)} `;
    const hasCity = Boolean(cityNorm && titleNorm.includes(` ${cityNorm} `));
    const hasCountry = Boolean(countryNorm && titleNorm.includes(` ${countryNorm} `));
    if (!hasCity && !hasCountry) continue;
    if (COVER_BAD_TITLE.test(title)) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(String(info.mime || ""))) continue;
    const width = Number(info.width) || 0;
    const height = Number(info.height) || 0;
    if (width < 900 || height < 500 || width / Math.max(height, 1) < 1.2) continue;
    const meta = info.extmetadata || {};
    const license = stripHtmlText(meta.LicenseShortName?.value);
    if (!/^(CC0|CC BY|CC BY-SA|Public domain)/i.test(license)) continue;
    let src = "";
    try {
      const u = new URL(info.thumburl || info.url || "");
      if (!["upload.wikimedia.org", "thumb.wikimedia.org"].includes(u.hostname)) continue;
      u.search = "";
      src = u.href;
    } catch { continue; }
    const sourceUrl = /^https:\/\/commons\.wikimedia\.org\//.test(String(info.descriptionurl || ""))
      ? String(info.descriptionurl) : "";
    out.push({
      src, kind: "automatica", title: title.slice(0, 140),
      artist: stripHtmlText(meta.Artist?.value) || "Autore su Wikimedia Commons",
      license, sourceUrl,
      city: place?.city || "", country: place?.country || "",
      placeKey: place?.key || "",
      coverFilterVersion: COVER_FILTER_VERSION,
      score: (hasCity && hasCountry ? 4 : hasCity ? 3 : 1) +
        (COVER_GOOD_TITLE.test(title) ? 3 : 0) +
        Math.min(width / 2000, 1),
    });
  }
  return out.sort((a, b) => b.score - a.score)
    .filter((c, i, all) => all.findIndex((x) => x.src === c.src) === i)
    .slice(0, 8)
    .map(({ score, ...cover }) => cover);
}
export function validAutoCover(cover, place) {
  if (!cover || typeof cover !== "object") return null;
  let src = "";
  try {
    const u = new URL(String(cover.src || ""));
    if (u.protocol !== "https:" ||
        !["upload.wikimedia.org", "thumb.wikimedia.org"].includes(u.hostname)) return null;
    src = u.href;
  } catch { return null; }
  if (place?.key && cover.placeKey && cover.placeKey !== place.key) return null;
  if (Number(cover.coverFilterVersion || 0) < COVER_FILTER_VERSION) return null;
  if (COVER_BAD_TITLE.test(String(cover.title || ""))) return null;
  return {
    src, kind: "automatica",
    title: String(cover.title || "").slice(0, 140),
    artist: String(cover.artist || "Autore su Wikimedia Commons").slice(0, 120),
    license: String(cover.license || "").slice(0, 60),
    sourceUrl: /^https:\/\/commons\.wikimedia\.org\//.test(String(cover.sourceUrl || ""))
      ? String(cover.sourceUrl) : "",
    city: String(cover.city || place?.city || ""), country: String(cover.country || place?.country || ""),
    placeKey: String(cover.placeKey || place?.key || ""),
    fetchedAt: String(cover.fetchedAt || ""),
    coverFilterVersion: COVER_FILTER_VERSION,
  };
}
// Scelta ricordata di «Cerca un'altra foto»: campo facoltativo
// meta.coverAuto; rimuoverla torna alla ricerca automatica.
export function setCoverAutoChoice(trip, cover, fetchedAtIso = "") {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  if (!cover) {
    delete next.meta.coverAuto;
    return { trip: next, removed: true };
  }
  const valid = validAutoCover(cover, coverPlace(next));
  if (!valid) throw new Error("Questa foto non è utilizzabile. Tocca «Cerca un'altra foto».");
  next.meta.coverAuto = { ...valid, fetchedAt: fetchedAtIso || valid.fetchedAt || "" };
  delete next.meta.coverAuto.kind;
  return { trip: next, cover: valid, removed: false };
}

// 4) Copertina scelta da Andrea: link https facoltativo in
// meta.coverChoice; rimuoverla torna alla copertina automatica.
export function setCoverChoice(trip, url) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const clean = String(url || "").trim();
  if (!clean) {
    delete next.meta.coverChoice;
    return { trip: next, cover: coverForTrip(next), removed: true };
  }
  if (!/^https:\/\/\S+$/i.test(clean) || clean.length > 500) {
    throw new Error("Incolla un link https:// completo della foto. Niente è stato salvato.");
  }
  next.meta.coverChoice = clean;
  return { trip: next, cover: coverForTrip(next), removed: false };
}

// 5) Promemoria preparazione: scadenze di lista, documenti e
// risparmio lette dai dati veri, più promemoria propri in
// meta.prepReminders (aggiungi / modifica / spunta, formato semplice).
export function prepRemindersView(trip, todayIso) {
  const today = isIsoDay(todayIso) ? todayIso : "";
  const rows = [];
  for (const r of Array.isArray(trip?.meta?.prepReminders) ? trip.meta.prepReminders : []) {
    const title = String(r?.title || "").trim();
    if (!title) continue;
    rows.push({
      id: String(r.id || ""), title, kind: "promemoria", source: "Promemoria tuo",
      due: isIsoDay(String(r.due || "").slice(0, 10)) ? String(r.due).slice(0, 10) : "",
      time: itemTime(r),
      done: Boolean(r.done), editable: true,
    });
  }
  for (const item of checklistView(trip).groups.flatMap((g) => g.items)) {
    if (!isIsoDay(String(item.due || "").slice(0, 10))) continue;
    rows.push({
      id: item.id, title: item.title, kind: "lista", source: "Lista e valigia",
      due: String(item.due).slice(0, 10), done: item.done, editable: false,
    });
  }
  for (const d of documentsView(trip).all) {
    if (!d.due) continue;
    rows.push({
      id: d.key, title: d.title, kind: "documento", source: "Documenti",
      due: d.due, done: false, editable: false,
    });
  }
  const savings = moneyView(trip).savings;
  if (savings && isIsoDay(savings.deadline)) {
    rows.push({
      id: "risparmio", kind: "risparmio", source: "Risparmio", due: savings.deadline,
      title: `Obiettivo risparmio ${formatEuroCents(Math.round(savings.goalEur * 100))}`,
      done: savings.goalEur > 0 && savings.savedEur >= savings.goalEur, editable: false,
    });
  }
  rows.sort((a, b) =>
    (a.done === b.done ? 0 : a.done ? 1 : -1) ||
    String(a.due || "9999").localeCompare(String(b.due || "9999")) ||
    String(a.time || "99:99").localeCompare(String(b.time || "99:99")) ||
    a.title.localeCompare(b.title));
  return rows.map((r) => ({ ...r, overdue: Boolean(today && r.due && r.due < today && !r.done) }));
}

function cleanReminder(input, base = {}) {
  const title = String(input?.title ?? base.title ?? "").trim().slice(0, 120);
  if (!title) throw new Error("Scrivi cosa ricordare, ad esempio «Rinnova il passaporto».");
  const dueRaw = String(input?.due ?? base.due ?? "").slice(0, 10);
  if (dueRaw && !isIsoDay(dueRaw)) throw new Error("La scadenza non è una data vera: scegli dal calendario.");
  const timeRaw = String(input?.time ?? base.time ?? "").trim();
  const timeMatch = timeRaw.match(/^(\d{1,2}):(\d{2})$/);
  if (timeRaw && (!timeMatch || Number(timeMatch[1]) > 23 || Number(timeMatch[2]) > 59)) {
    throw new Error("L'ora del promemoria non è vera: scrivila come 09:30.");
  }
  return { ...base, title, due: dueRaw, time: timeRaw ? timeRaw.padStart(5, "0") : "",
    done: Boolean(input?.done ?? base.done) };
}

export function addPrepReminder(trip, input, id) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  if (!Array.isArray(next.meta.prepReminders)) next.meta.prepReminders = [];
  const reminder = cleanReminder(input, { id: String(id || `rem-${Date.now().toString(36)}`) });
  const duplicate = next.meta.prepReminders.some((r) =>
    String(r?.title || "").trim().toLowerCase() === reminder.title.toLowerCase() &&
    String(r?.due || "") === reminder.due && !r?.done);
  if (duplicate) return { trip: next, reminder: null, duplicate: true };
  next.meta.prepReminders = [...next.meta.prepReminders, reminder];
  return { trip: next, reminder, duplicate: false };
}

export function editPrepReminder(trip, reminderId, patch) {
  const next = clone(trip) || {};
  const rows = Array.isArray(next.meta?.prepReminders) ? next.meta.prepReminders : [];
  const i = rows.findIndex((r) => String(r?.id) === String(reminderId));
  if (i < 0) throw new Error("Promemoria non trovato. Ricarica e riprova.");
  rows[i] = cleanReminder({ ...rows[i], ...(patch || {}) }, rows[i]);
  next.meta = { ...(next.meta || {}), prepReminders: rows };
  return { trip: next, reminder: rows[i] };
}

export function togglePrepReminder(trip, reminderId) {
  const next = clone(trip) || {};
  const rows = Array.isArray(next.meta?.prepReminders) ? next.meta.prepReminders : [];
  const i = rows.findIndex((r) => String(r?.id) === String(reminderId));
  if (i < 0) throw new Error("Promemoria non trovato. Ricarica e riprova.");
  rows[i] = { ...rows[i], done: !rows[i].done };
  next.meta = { ...(next.meta || {}), prepReminders: rows };
  return { trip: next, done: rows[i].done };
}

// 6) Ricerca nel viaggio: tappa, spesa, documento, prenotazione, nota.
// Veloce anche con tanti dati: confronto semplice, massimo 30 risultati.
function normalizeText(value) {
  return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function searchTrip(trip, query, limit = 30, extra = {}) {
  const q = normalizeText(query).trim();
  if (q.length < 2) return [];
  const out = [];
  const hit = (...fields) => fields.some((f) => normalizeText(f).includes(q));
  const days = tripDayList(trip);
  for (const s of trip?.stops || []) {
    if (hit(s.title, s.address, s.category)) {
      out.push({ kind: "tappa", label: "Tappa", title: s.title || "Tappa", section: "itinerario",
        id: String(s.id || ""), detail: [stopDayKey(s, days), itemTime(s), s.address].filter(Boolean).join(" · ") });
    }
    if (s.notes && hit(s.notes)) {
      out.push({ kind: "nota", label: "Nota", title: `Nota di ${s.title || "tappa"}`, section: "itinerario",
        id: String(s.id || ""), detail: String(s.notes).slice(0, 90) });
    }
  }
  for (const b of trip?.bookings || []) {
    if (hit(b.title, b.type, b.address, b.reference, b.notes)) {
      out.push({ kind: "prenotazione", label: "Prenotazione", title: b.title || b.type || "Prenotazione",
        section: "itinerario", id: String(b.id || ""),
        detail: [bookingDayKey(b), itemTime(b), b.reference].filter(Boolean).join(" · ") });
    }
  }
  for (const e of trip?.expenses || []) {
    if (hit(e.title, e.category)) {
      const cents = Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0);
      out.push({ kind: "spesa", label: "Spesa", title: e.title || "Spesa", section: "spese",
        id: String(e.id || ""), detail: [e.date, formatEuroCents(cents)].filter(Boolean).join(" · ") });
    }
  }
  for (const d of documentsView(trip, extra.personalFiles || []).all) {
    if (hit(d.title, d.category, d.fileName, d.source)) {
      out.push({ kind: "documento", label: "Documento", title: d.title, section: "documenti",
        id: d.key, detail: d.category });
    }
  }
  for (const t of trip?.transfers || []) {
    const from = (trip?.members || []).find((m) => String(m.id) === String(t.from));
    const to = (trip?.members || []).find((m) => String(m.id) === String(t.to));
    if (hit("rimborso", from?.name, to?.name, t.notes)) {
      out.push({ kind: "rimborso", label: "Rimborso",
        title: `Rimborso ${from?.name || ""} → ${to?.name || ""}`.trim(),
        section: "spese", id: String(t.id || ""),
        detail: [t.date, formatEuroCents(t.amount || t.amountCents || 0)].filter(Boolean).join(" · ") });
    }
  }
  for (const g of checklistView(trip).groups) {
    for (const item of g.items) {
      if (hit(item.title, item.note, g.section)) {
        out.push({ kind: "lista", label: "Lista", title: item.title, section: "lista",
          id: item.id, detail: `${g.section} · ${item.done ? "già fatta" : "da fare"}` });
      }
    }
  }
  for (const item of trip?.meta?.preparation?.departureChecklist || []) {
    const title = String(item?.title || item?.label || item?.text || "").trim();
    if (title && hit(title, item?.note, "documenti partenza")) {
      out.push({ kind: "lista", label: "Documenti · lista partenza", title, section: "documenti",
        id: String(item.id || title), detail: item.done || item.checked ? "già fatta" : "da fare" });
    }
  }
  const ins = trip?.meta?.insurance;
  if (ins && hit(ins.product, ins.provider, "assicurazione polizza")) {
    out.push({ kind: "documento", label: "Assicurazione · Solo tu",
      title: ins.product || "Assicurazione viaggio", section: "documenti",
      id: "insurance", detail: ins.provider || "" });
  }
  for (const m of trip?.members || []) {
    if (hit(m.name, m.username)) {
      out.push({ kind: "compagno", label: "Compagno", title: m.name || m.username || "Compagno",
        section: "gruppo", id: String(m.id || ""), detail: "" });
    }
  }
  for (const poll of trip?.meta?.polls || []) {
    if (hit(poll.title, poll.description, ...(poll.options || []).map((o) => o.label))) {
      out.push({ kind: "votazione", label: "Votazione", title: poll.title || "Votazione",
        section: "gruppo", id: String(poll.id || ""),
        detail: poll.status === "closed" ? "chiusa" : "aperta" });
    }
  }
  for (const pl of toolsView(trip).places) {
    if (hit(pl.title, pl.detail)) {
      out.push({ kind: "luogo", label: "Luogo salvato", title: pl.title,
        section: "strumenti", id: pl.id, detail: pl.detail });
    }
  }
  for (const f of usefulPhrasesView(trip)) {
    if (hit(f.text, f.meaning)) {
      out.push({ kind: "frase", label: "Frase utile", title: f.text,
        section: "documenti", id: f.id, detail: f.meaning });
    }
  }
  for (const r of prepRemindersView(trip, "")) {
    if (hit(r.title)) {
      out.push({ kind: "promemoria", label: "Promemoria", title: r.title,
        section: "itinerario", id: r.id, detail: r.due || r.source });
    }
  }
  for (const mem of memoriesView(trip).memories) {
    if (hit(mem.text)) {
      out.push({ kind: "ricordo", label: "Ricordo", title: mem.text || "Foto del viaggio",
        section: "ricordi", id: mem.id, detail: mem.day });
    }
  }
  for (const note of toolsView(trip).notesList) {
    if (hit(note.text)) {
      out.push({ kind: "nota", label: "Nota", title: "Nota del viaggio", section: "strumenti",
        id: note.id, detail: note.text.slice(0, 90) });
    }
  }
  const diary = memoriesView(trip).diary;
  if (diary && hit(diary)) {
    out.push({ kind: "diario", label: "Diario", title: "Diario del viaggio", section: "ricordi",
      id: "diary", detail: diary.slice(0, 90) });
  }
  return out.slice(0, Math.max(1, limit));
}

// 7) Meteo vero e gratuito senza chiave (Open-Meteo): luogo, data e
// ora dichiarati; mai valori inventati. Frasi utili salvate da Andrea
// in meta.usefulPhrases, disponibili anche senza connessione.
export function weatherTarget(trip) {
  const points = offlinePoints(trip);
  const place = String(trip?.destination || "").trim();
  if (points.length) return { lat: points[0].lat, lng: points[0].lng, place: place || "Tappe del viaggio" };
  return place ? { lat: null, lng: null, place } : null;
}

export function openMeteoForecastUrl(lat, lng) {
  return `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lng)}&current=temperature_2m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto`;
}

export function openMeteoGeocodeUrl(place) {
  return `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=it&format=json`;
}

export function weatherLabel(code) {
  const c = Number(code);
  if (c === 0) return "Sereno";
  if ([1, 2].includes(c)) return "Poco nuvoloso";
  if (c === 3) return "Nuvoloso";
  if ([45, 48].includes(c)) return "Nebbia";
  if ([51, 53, 55, 56, 57].includes(c)) return "Pioviggine";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) return "Pioggia";
  if ([71, 73, 75, 77, 85, 86].includes(c)) return "Neve";
  if ([95, 96, 99].includes(c)) return "Temporale";
  return "Meteo";
}

export function parseWeather(json, place, fetchedAtIso) {
  const current = json?.current;
  if (!current || !Number.isFinite(Number(current.temperature_2m))) return null;
  const daily = json?.daily || {};
  const days = (Array.isArray(daily.time) ? daily.time : []).slice(0, 3).map((day, i) => ({
    day: String(day).slice(0, 10),
    label: weatherLabel(daily.weather_code?.[i]),
    max: Number.isFinite(Number(daily.temperature_2m_max?.[i])) ? Math.round(Number(daily.temperature_2m_max[i])) : null,
    min: Number.isFinite(Number(daily.temperature_2m_min?.[i])) ? Math.round(Number(daily.temperature_2m_min[i])) : null,
  }));
  return {
    place: String(place || "").trim(),
    temp: Math.round(Number(current.temperature_2m)),
    label: weatherLabel(current.weather_code),
    time: String(current.time || ""),
    fetchedAt: fetchedAtIso || "",
    days,
    source: "Open-Meteo",
  };
}

export function usefulPhrasesView(trip) {
  return (Array.isArray(trip?.meta?.usefulPhrases) ? trip.meta.usefulPhrases : [])
    .filter((p) => p && String(p.text || "").trim())
    .map((p) => ({
      id: String(p.id || ""),
      text: String(p.text).trim(),
      meaning: String(p.meaning || "").trim(),
    }));
}

export function saveUsefulPhrase(trip, input, id) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  if (!Array.isArray(next.meta.usefulPhrases)) next.meta.usefulPhrases = [];
  const text = String(input?.text || "").trim().slice(0, 200);
  if (!text) throw new Error("Scrivi la frase utile, ad esempio «Grazie» nella lingua del posto.");
  const meaning = String(input?.meaning || "").trim().slice(0, 200);
  const editId = String(input?.id || "");
  if (editId) {
    const i = next.meta.usefulPhrases.findIndex((p) => String(p?.id) === editId);
    if (i < 0) throw new Error("Frase non trovata. Ricarica e riprova.");
    next.meta.usefulPhrases[i] = { ...next.meta.usefulPhrases[i], text, meaning };
    return { trip: next, phrase: next.meta.usefulPhrases[i], duplicate: false };
  }
  const duplicate = next.meta.usefulPhrases.some((p) =>
    String(p?.text || "").trim().toLowerCase() === text.toLowerCase());
  if (duplicate) return { trip: next, phrase: null, duplicate: true };
  const phrase = { id: String(id || `frase-${Date.now().toString(36)}`), text, meaning };
  next.meta.usefulPhrases = [...next.meta.usefulPhrases, phrase];
  return { trip: next, phrase, duplicate: false };
}

// 8) Mappa senza connessione, detta semplice: nome dell'area, data di
// preparazione, progresso in percentuale e limiti chiari.
export function offlineMapView(trip, prep) {
  const checks = Array.isArray(prep?.checks) ? prep.checks : [];
  const okCount = checks.filter((c) => c && c.ok).length;
  const pct = checks.length ? Math.round((okCount / checks.length) * 100) : 0;
  const area = String(trip?.destination || "").trim() ||
    String((trip?.stops || []).find((s) => s?.title)?.title || "").trim() || "Area delle tappe";
  return {
    area,
    preparedAt: prep?.at || "",
    ready: Boolean(prep?.ready),
    pct,
    hasPoints: offlinePoints(trip).length > 0,
    limits: "La mappa senza connessione copre solo la zona attorno alle tue tappe. " +
      "Lontano da lì può restare vuota: l'elenco delle tappe funziona sempre.",
  };
}


/* ---------- Revisione immersiva: solo schermata nuova ---------- */
// Progresso/countdown dai dati veri, mai inventato senza date.
export function tripProgress(trip, todayIso) {
  const today = isIsoDay(todayIso) ? todayIso : "";
  if (!today || !isIsoDay(trip?.start) || !isIsoDay(trip?.end) || trip.end < trip.start) {
    return { known: false, label: "Date da impostare", pct: 0, dayIndex: 0, totalDays: 0, daysToGo: null };
  }
  const ms = 864e5;
  const start = Date.parse(`${trip.start}T12:00:00Z`);
  const end = Date.parse(`${trip.end}T12:00:00Z`);
  const now = Date.parse(`${today}T12:00:00Z`);
  const totalDays = Math.round((end - start) / ms) + 1;
  if (now < start) {
    const daysToGo = Math.round((start - now) / ms);
    return { known: true, label: daysToGo === 1 ? "Si parte domani" : `Si parte tra ${daysToGo} giorni`,
      pct: 0, dayIndex: 0, totalDays, daysToGo };
  }
  if (now > end) return { known: true, label: "Viaggio concluso", pct: 100,
    dayIndex: totalDays, totalDays, daysToGo: 0 };
  const dayIndex = Math.round((now - start) / ms) + 1;
  return { known: true, label: `Giorno ${dayIndex} di ${totalDays}`,
    pct: Math.round((dayIndex / totalDays) * 100), dayIndex, totalDays, daysToGo: 0 };
}

// Strumenti migrati nella nuova schermata: note, luoghi salvati,
// esplora (idee dai dati + Cusco), attivita' dai conteggi veri.
export function toolsView(trip) {
  const notes = [];
  const notesList = [];
  if (typeof trip?.notes === "string" && trip.notes.trim()) {
    notes.push(trip.notes.trim());
    notesList.push({ id: "main", text: trip.notes.trim() });
  }
  (Array.isArray(trip?.meta?.notes) ? trip.meta.notes : []).forEach((n, index) => {
    const text = typeof n === "string" ? n : String(n?.text || n?.title || "");
    if (!text.trim()) return;
    notes.push(text.trim());
    notesList.push({ id: String(n?.id || `meta-${index}`), text: text.trim() });
  });
  const placeSources = [
    ["trip", Array.isArray(trip?.places) ? trip.places : []],
    ["meta", Array.isArray(trip?.meta?.places) ? trip.meta.places : []],
    ["saved", Array.isArray(trip?.meta?.savedPlaces) ? trip.meta.savedPlaces : []],
  ];
  const seen = new Set(); const places = [];
  for (const [sourceKey, rows] of placeSources) {
    for (const pl of rows) {
      const title = String(pl?.title || pl?.name || pl || "").trim();
      if (!title || seen.has(title.toLowerCase())) continue;
      seen.add(title.toLowerCase());
      places.push({ id: String(pl?.id || title), title, sourceKey,
        detail: String(pl?.address || pl?.detail || pl?.notes || "").trim(),
        url: /^https?:\/\//i.test(String(pl?.url || "")) ? String(pl.url) : "" });
    }
  }
  return { notes, notesList, places,
    missing: FUNCTION_INVENTORY.filter((f) => f.missing).map((f) => `${f.label}: ${f.missing}`) };
}
export function setTripNotes(trip, text) {
  const next = clone(trip) || {};
  next.notes = String(text || "").trim().slice(0, 20000);
  return { trip: next };
}
export function addSavedPlace(trip, input = {}, id = "") {
  const title = String(input.title || "").trim().slice(0, 160);
  if (!title) throw new Error("Scrivi il nome del luogo da salvare.");
  const next = clone(trip) || {};
  const places = Array.isArray(next.meta?.places) ? next.meta.places.slice() : [];
  if (places.some((pl) => String(pl?.title || pl?.name || "").trim().toLowerCase() === title.toLowerCase())) {
    return { trip: next, duplicate: true };
  }
  const url = String(input.url || "").trim().slice(0, 500);
  if (url && !/^https?:\/\//i.test(url)) throw new Error("Il link del luogo deve iniziare con https://.");
  places.push({ id: id || `place-${places.length + 1}`, title,
    address: String(input.address || "").trim().slice(0, 300),
    ...(url ? { url } : {}) });
  next.meta = { ...(next.meta || {}), places };
  return { trip: next, duplicate: false };
}
export function addPoll(trip, input = {}, id = "") {
  const title = String(input.title || "").trim().slice(0, 160);
  const labels = String(input.options || "").split(/\n|;/).map((x) => x.trim()).filter(Boolean).slice(0, 8);
  if (!title) throw new Error("Scrivi la domanda della votazione.");
  if (labels.length < 2) throw new Error("Servono almeno due scelte, una per riga.");
  const next = clone(trip) || {};
  const polls = Array.isArray(next.meta?.polls) ? next.meta.polls.slice() : [];
  const poll = { id: id || `poll-${polls.length + 1}`, title, status: "open",
    options: labels.map((label, i) => ({ id: `${id || "poll"}-o${i + 1}`, label: label.slice(0, 120), votes: [] })) };
  polls.push(poll);
  next.meta = { ...(next.meta || {}), polls };
  return { trip: next, poll };
}
export function addMember(trip, input = {}, id = "") {
  const name = String(input.name || "").trim().slice(0, 80);
  if (!name) throw new Error("Scrivi il nome del compagno.");
  const next = clone(trip) || {};
  const members = Array.isArray(next.members) ? next.members.slice() : [];
  if (members.some((m) => String(m?.name || m?.username || "").trim().toLowerCase() === name.toLowerCase())) {
    return { trip: next, duplicate: true };
  }
  const member = { id: id || `member-${members.length + 1}`, name };
  members.push(member); next.members = members;
  return { trip: next, member, duplicate: false };
}
export function deleteBooking(trip, bookingId) {
  const next = clone(trip) || {};
  const before = Array.isArray(next.bookings) ? next.bookings.length : 0;
  next.bookings = (next.bookings || []).filter((b) => String(b.id) !== String(bookingId));
  if (next.bookings.length === before) throw new Error("Prenotazione non trovata: niente è stato cancellato.");
  return { trip: next };
}
export function deleteChecklistItem(trip, itemId) {
  // Cancella la voce scelta e le sue copie doppione (stesso titolo e
  // categoria): in lettura i doppioni sono una voce sola, quindi
  // cancellarne una copia sola la farebbe ricomparire. Funziona anche
  // per voci senza id (chiave categoria|titolo) e per l'ultima voce.
  const next = clone(trip) || {};
  const rows = Array.isArray(next.checklist) ? next.checklist : [];
  const keyOf = (r) => {
    const t = String(r?.title || r?.text || r?.label || "").trim().toLowerCase();
    const sec = String(r?.section || r?.category || "Da preparare").trim().toLowerCase();
    return t ? `${sec}|${t}` : "";
  };
  const target = rows.find((r) => String(r?.id || "") === String(itemId) && itemId !== "") ||
    rows.find((r) => keyOf(r) === String(itemId));
  if (!target) throw new Error("Voce non trovata: niente è stato cancellato.");
  const key = keyOf(target);
  next.checklist = rows.filter((r) => keyOf(r) !== key);
  return { trip: next, removed: rows.length - next.checklist.length };
}

/* ---------- Cusco nuovo, dentro la schermata immersiva ---------- */
// Idee luoghi: lettura pura, duplicati dichiarati, giorno suggerito
// distribuito sui giorni veri del viaggio. Nessun dato inventato:
// i luoghi arrivano da Wikipedia/OpenStreetMap come nella vecchia suite.
export function prontyNormTitle(v) {
  return String(v || "").trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}
export function prontyKindLabel(kindRaw) {
  const k = String(kindRaw || "").toLowerCase();
  if (/restaurant|ristor|food|fast_food/.test(k)) return "Ristorante";
  if (/cafe|caff|bar|pub|coffee/.test(k)) return "Caffè";
  if (/museum|galleri|arte/.test(k)) return "Museo";
  if (/nature|park|beach|viewpoint|natur/.test(k)) return "Natura";
  if (/shop|market|mall|shopping/.test(k)) return "Shopping";
  if (/hotel|lodging|sleep/.test(k)) return "Soggiorno";
  return "Luogo";
}
const PRONTY_NOT_VISIT = /\b(bank|banca|banque|banco|ministry|ministero|ministere|ministerio|road|street|avenue|autostrada|strada|office|ufficio|bureau|oficina|school|scuola|ecole|escuela|schule|universit\w*|hospital|ospedale|hopital|hospital|krankenhaus|station|stazione|gare|estacion|bahnhof|police|polizia|embassy|ambasciata|government|governo|municipal\w*|council|comune|court|tribunale|prison|carcere|post office|ufficio postale|hotel|hostel|restaurant|ristorante|cafe|caffetteria|bar|pub|shop|negozio|store|pharmacy|farmacia|clinic|clinica|church office|administrat\w*|headquarters|sede centrale|warehouse|magazzino|factory|fabbrica|industrial)\b/i;
export function prontyIsVisit(poi) {
  const title = String(poi?.title || poi?.name || "");
  const kind = String(poi?.kind || "").toLowerCase();
  if (PRONTY_NOT_VISIT.test(title) || PRONTY_NOT_VISIT.test(kind)) return false;
  if (/^(administrative|boundary|road|highway|railway|waterway|landuse|place|aerodrome|airport|airfield|region|province|state|city|town|village|municipality|building|amenity|office|healthcare|education|public_transport)$/.test(kind)) return false;
  return true;
}
function prontyDistanceKm(center, lat, lng) {
  if (!center || lat == null || lng == null) return null;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat - center.lat), dLng = rad(lng - center.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(center.lat)) * Math.cos(rad(lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
export function prontyIdeasView(trip, pois, center = null) {
  const existing = new Set((Array.isArray(trip?.stops) ? trip.stops : [])
    .map((x) => prontyNormTitle(x?.title)).filter(Boolean));
  const seen = new Set();
  const destinationParts = new Set([trip?.destination, trip?.title]
    .flatMap((v) => String(v || "").split(/[,/\u00b7-]/)).map(prontyNormTitle).filter((v) => v.length >= 3));
  const ideas = [];
  for (const poi of Array.isArray(pois) ? pois : []) {
    const title = String(poi?.title || poi?.name || "").trim().slice(0, 120);
    const key = prontyNormTitle(title);
    const dubious = title.length < 3 || /^\d+$/.test(title) ||
      /^(list|lista|category|categoria|disambiguation|file|template)\b/i.test(title) ||
      /\((disambiguation|disambigua)\)/i.test(title) ||
      destinationParts.has(key) ||
      /\b(aeroporto|airport|aerodrome|airfield|volo|flight|regione|region|provincia|province|comune|municipality|citta|city|town|village)\b/i.test(key) ||
      !prontyIsVisit(poi);
    if (!title || dubious || seen.has(key)) continue;
    seen.add(key);
    const lat = poi?.lat == null ? null : Number(poi.lat);
    const lng = (poi?.lng ?? poi?.lon) == null ? null : Number(poi.lng ?? poi.lon);
    const okLat = Number.isFinite(lat) ? lat : null;
    const okLng = Number.isFinite(lng) ? lng : null;
    const distanceKm = prontyDistanceKm(center, okLat, okLng);
    const photoRaw = String(poi?.photo || poi?.image || poi?.thumbnail || "").trim();
    ideas.push({
      id: `idea-${ideas.length + 1}`,
      title,
      kind: String(poi?.kind || "luogo"),
      kindLabel: prontyKindLabel(poi?.kind),
      category: "Visita",
      lat: okLat,
      lng: okLng,
      address: String(poi?.address || "").trim().slice(0, 300),
      description: String(poi?.description || poi?.extract || "").replace(/\s+/g, " ").trim().slice(0, 320),
      photo: /^https:\/\//i.test(photoRaw) ? photoRaw : "",
      distanceKm,
      distanceLabel: distanceKm == null ? "" : distanceKm < 1
        ? `${Math.max(50, Math.round(distanceKm * 1000 / 50) * 50)} m dal centro`
        : `${String(distanceKm).replace(".", ",")} km dal centro`,
      day: isIsoDay(poi?.day) ? poi.day : "",
      already: existing.has(key),
    });
    if (ideas.length >= 12) break;
  }
  return ideas;
}
// Aggiunge le idee scelte come tappe nel formato esistente, saltando
// duplicati (stesso nome, qualsiasi giorno) e preservando tutto il resto.
export function addProntyIdeas(trip, ideas, selectedIds, idFor) {
  const wanted = new Set((Array.isArray(selectedIds) ? selectedIds : []).map(String));
  let next = clone(trip) || {};
  let added = 0;
  let skipped = 0;
  for (const idea of Array.isArray(ideas) ? ideas : []) {
    if (!wanted.has(String(idea?.id))) continue;
    const exists = (Array.isArray(next.stops) ? next.stops : [])
      .some((s) => prontyNormTitle(s?.title) === prontyNormTitle(idea.title));
    if (exists) { skipped += 1; continue; }
    const res = addStop(next, {
      title: idea.title, day: idea.day, category: idea.category || "Visita",
      address: idea.address || "", lat: idea.lat, lng: idea.lng,
      notes: `Suggerito da Cusco (${idea.kindLabel || "Luogo"})`,
    }, typeof idFor === "function" ? idFor(idea, added) : undefined);
    if (res.duplicate || !res.stop) { skipped += 1; continue; }
    next = res.trip;
    added += 1;
  }
  return { trip: next, added, skipped };
}
// Chi sono io tra i compagni: invito personale collegato oppure
// account (id, username, email, nome). Serve a non offrire «Rimuovi»
// su di se' in Gruppo. Nessuna supposizione: solo corrispondenze vere.
export function selfMemberId(trip, identity = {}) {
  const members = Array.isArray(trip?.members) ? trip.members : [];
  const norm = (v) => prontyNormTitle(v).replace(/\s+/g, " ");
  const linked = String(identity.personalMemberId || "");
  if (linked && members.some((m) => String(m.id) === linked)) return linked;
  const account = identity.account || {};
  const ids = [account.id, account.userId, account.accountId].map((v) => String(v || "")).filter(Boolean);
  const byId = members.find((m) => ids.length &&
    [m.id, m.accountId, m.userId].some((v) => ids.includes(String(v || ""))));
  if (byId) return String(byId.id);
  const names = [identity.personalName, account.username, account.displayName, account.name,
    String(account.email || "").split("@")[0]].map(norm).filter(Boolean);
  const byName = members.find((m) =>
    [m.name, m.username, String(m.email || "").split("@")[0]].map(norm).some((n) => n && names.includes(n)));
  return byName ? String(byName.id) : "";
}
// Lingua del posto dalla destinazione, stesse regole della vecchia suite.
export function prontyLanguage(destination) {
  const q = String(destination || "").toLowerCase();
  const rules = [
    { re: /islanda|\bisland\b|iceland|reykjav/, code: "is", name: "Islandese", pair: "it|is", speech: "is-IS" },
    { re: /france|francia|parigi|paris|belgio|belgium|bruxelles/, code: "fr", name: "Francese", pair: "it|fr", speech: "fr-FR" },
    { re: /germania|germany|berlin|monaco di baviera|münchen|munich|österreich|austria|vienna|zurigo|zürich/, code: "de", name: "Tedesco", pair: "it|de", speech: "de-DE" },
    { re: /spain|spagna|madrid|barcellona|barcelona|mexico|messico|argentina|cile|chile|colombia|peru|perù/, code: "es", name: "Spagnolo", pair: "it|es", speech: "es-ES" },
    { re: /portugal|portogallo|lisbona|lisboa|brasile|brazil|rio de janeiro|são paulo|sao paulo/, code: "pt", name: "Portoghese", pair: "it|pt", speech: "pt-PT" },
    { re: /giappone|japan|tokyo|osaka|kyoto/, code: "ja", name: "Giapponese", pair: "it|ja", speech: "ja-JP" },
    { re: /grecia|greece|athen|atene/, code: "el", name: "Greco", pair: "it|el", speech: "el-GR" },
    { re: /italia|italy|rome|roma|milan|milano|firenze|napoli|venezia|torino|bologna|sicilia|sardegna/, code: "it", name: "Italiano", pair: "it|it", speech: "it-IT", home: true },
  ];
  for (const rule of rules) if (rule.re.test(q)) return rule;
  return { code: "en", name: "Inglese", pair: "it|en", speech: "en-GB" };
}
export const PRONTY_PHRASE_SEEDS = [
  { it: "Ciao", situation: "essential" }, { it: "Grazie", situation: "essential" },
  { it: "Per favore", situation: "essential" }, { it: "Scusa, permesso", situation: "essential" },
  { it: "Quanto costa?", situation: "food" }, { it: "Vorrei questo", situation: "food" },
  { it: "Il conto, per favore", situation: "food" },
  { it: "Dov'è il bagno?", situation: "directions" }, { it: "Dove si trova…?", situation: "directions" },
  { it: "Non capisco", situation: "essential" }, { it: "Parli inglese?", situation: "essential" },
  { it: "Aiuto!", situation: "emergency" }, { it: "Chiamate un medico", situation: "emergency" },
];
export const PRONTY_PHRASEBOOK = {
  en: [
    ["Hello", "Ciao", "essential"], ["Thank you", "Grazie", "essential"],
    ["Please", "Per favore", "essential"], ["Excuse me", "Scusa / Permesso", "essential"],
    ["How much is it?", "Quanto costa?", "food"], ["I would like…", "Vorrei…", "food"],
    ["The bill, please", "Il conto, per favore", "food"],
    ["Where is the bathroom?", "Dov'è il bagno?", "directions"],
    ["Where is…?", "Dove si trova…?", "directions"],
    ["I don't understand", "Non capisco", "essential"],
    ["Do you speak English?", "Parli inglese?", "essential"],
    ["Help!", "Aiuto!", "emergency"], ["Call a doctor", "Chiamate un medico", "emergency"],
  ].map(([local, it, situation]) => ({ local, it, situation })),
  fr: [
    ["Bonjour", "Ciao", "essential"], ["Merci", "Grazie", "essential"],
    ["S'il vous pla\u00eet", "Per favore", "essential"], ["Excusez-moi", "Scusa / Permesso", "essential"],
    ["Je ne comprends pas", "Non capisco", "essential"], ["Parlez-vous anglais ?", "Parli inglese?", "essential"],
    ["Combien \u00e7a co\u00fbte ?", "Quanto costa?", "food"], ["Je voudrais\u2026", "Vorrei\u2026", "food"],
    ["L'addition, s'il vous pla\u00eet", "Il conto, per favore", "food"], ["Pas \u00e9pic\u00e9, s'il vous pla\u00eet", "Non piccante, per favore", "food"],
    ["O\u00f9 sont les toilettes ?", "Dov'\u00e8 il bagno?", "directions"], ["O\u00f9 se trouve\u2026 ?", "Dove si trova\u2026?", "directions"],
    ["\u00c0 gauche", "A sinistra", "directions"], ["\u00c0 droite", "A destra", "directions"],
    ["Au secours !", "Aiuto!", "emergency"], ["Appelez un m\u00e9decin", "Chiamate un medico", "emergency"],
    ["Appelez la police", "Chiamate la polizia", "emergency"],
  ].map(([local, it, situation]) => ({ local, it, situation })),
  es: [
    ["Hola", "Ciao", "essential"], ["Gracias", "Grazie", "essential"],
    ["Por favor", "Per favore", "essential"], ["Perd\u00f3n", "Scusa / Permesso", "essential"],
    ["No entiendo", "Non capisco", "essential"], ["\u00bfHabla ingl\u00e9s?", "Parli inglese?", "essential"],
    ["\u00bfCu\u00e1nto cuesta?", "Quanto costa?", "food"], ["Quisiera\u2026", "Vorrei\u2026", "food"],
    ["La cuenta, por favor", "Il conto, per favore", "food"], ["Sin picante, por favor", "Non piccante, per favore", "food"],
    ["\u00bfD\u00f3nde est\u00e1 el ba\u00f1o?", "Dov'\u00e8 il bagno?", "directions"], ["\u00bfD\u00f3nde est\u00e1\u2026?", "Dove si trova\u2026?", "directions"],
    ["A la izquierda", "A sinistra", "directions"], ["A la derecha", "A destra", "directions"],
    ["\u00a1Ayuda!", "Aiuto!", "emergency"], ["Llamen a un m\u00e9dico", "Chiamate un medico", "emergency"],
    ["Llamen a la polic\u00eda", "Chiamate la polizia", "emergency"],
  ].map(([local, it, situation]) => ({ local, it, situation })),
  de: [
    ["Hallo", "Ciao", "essential"], ["Danke", "Grazie", "essential"],
    ["Bitte", "Per favore", "essential"], ["Entschuldigung", "Scusa / Permesso", "essential"],
    ["Ich verstehe nicht", "Non capisco", "essential"], ["Sprechen Sie Englisch?", "Parli inglese?", "essential"],
    ["Wie viel kostet das?", "Quanto costa?", "food"], ["Ich m\u00f6chte\u2026", "Vorrei\u2026", "food"],
    ["Die Rechnung, bitte", "Il conto, per favore", "food"], ["Nicht scharf, bitte", "Non piccante, per favore", "food"],
    ["Wo ist die Toilette?", "Dov'\u00e8 il bagno?", "directions"], ["Wo ist\u2026?", "Dove si trova\u2026?", "directions"],
    ["Links", "A sinistra", "directions"], ["Rechts", "A destra", "directions"],
    ["Hilfe!", "Aiuto!", "emergency"], ["Rufen Sie einen Arzt", "Chiamate un medico", "emergency"],
    ["Rufen Sie die Polizei", "Chiamate la polizia", "emergency"],
  ].map(([local, it, situation]) => ({ local, it, situation })),
  pt: [
    ["Ol\u00e1", "Ciao", "essential"], ["Obrigado", "Grazie", "essential"],
    ["Por favor", "Per favore", "essential"], ["Com licen\u00e7a", "Scusa / Permesso", "essential"],
    ["N\u00e3o entendo", "Non capisco", "essential"], ["Fala ingl\u00eas?", "Parli inglese?", "essential"],
    ["Quanto custa?", "Quanto costa?", "food"], ["Eu queria\u2026", "Vorrei\u2026", "food"],
    ["A conta, por favor", "Il conto, per favore", "food"], ["Sem picante, por favor", "Non piccante, per favore", "food"],
    ["Onde fica a casa de banho?", "Dov'\u00e8 il bagno?", "directions"], ["Onde fica\u2026?", "Dove si trova\u2026?", "directions"],
    ["\u00c0 esquerda", "A sinistra", "directions"], ["\u00c0 direita", "A destra", "directions"],
    ["Socorro!", "Aiuto!", "emergency"], ["Chamem um m\u00e9dico", "Chiamate un medico", "emergency"],
    ["Chamem a pol\u00edcia", "Chiamate la polizia", "emergency"],
  ].map(([local, it, situation]) => ({ local, it, situation })),
  it: PRONTY_PHRASE_SEEDS.map((s) => ({ local: s.it, it: s.it, situation: s.situation })),
};
// Frase base gi\u00e0 nel frasario locale: risponde anche senza rete.
export function prontyLocalTranslation(text, code) {
  const clean = (v) => prontyNormTitle(v).replace(/['\u2019]/g, " ").replace(/\s+/g, " ").replace(/[?.!\u2026]+$/g, "").trim();
  const wanted = clean(text);
  if (!wanted) return "";
  for (const f of PRONTY_PHRASEBOOK[code] || []) {
    if (clean(f.it) === wanted) return f.local;
  }
  return "";
}
export function prontyTranslateUrl(text, langpair) {
  return `https://api.mymemory.translated.net/get?q=${encodeURIComponent(String(text || "").slice(0, 450))}&langpair=${encodeURIComponent(langpair)}`;
}
export function prontyParseTranslation(json) {
  const out = String(json?.responseData?.translatedText || "").trim();
  if (!out || /INVALID|QUERY LENGTH|MYMEMORY WARNING/i.test(out)) return "";
  return out;
}
// Risposta locale onesta quando l'AI non risponde: usa solo dati veri.
export function prontyLocalReply(trip, text) {
  const q = String(text || "").trim();
  if (!q) return "";
  const counts = tripCounts(trip);
  const dest = String(trip?.destination || "la destinazione");
  if (/valigia|bagagl|cosa mettere|da portare/i.test(q)) {
    return `Per la valigia a ${dest}: documento, caricabatterie, medicine di base, copia delle prenotazioni senza connessione e adattatore prese. La tua lista ha già ${countLabel(counts.checklist, "voce", "voci")}: la trovi nella sezione Lista del menu in basso.`;
  }
  if (/fras|lingua|grazie|per favore/i.test(q)) {
    const lang = prontyLanguage(dest);
    return `A ${dest} la lingua del posto è ${lang.name.toLowerCase()}: apri la scheda Lingua qui in Cusco per frasi pronte, traduzione e ascolto della pronuncia.`;
  }
  if (/spes|budget|cost|saldo|rimbors|chi deve/i.test(q)) {
    return `Nel viaggio ci sono ${countLabel(counts.expenses, "spesa registrata", "spese registrate")}. Saldi e «Chi deve a chi» sono nella sezione Dividi spese del menu in basso; preventivo e risparmio in Budget.`;
  }
  if (/itinerar|cosa fare|vedere|mangiar|giornata/i.test(q)) {
    return `Hai ${countLabel(counts.stops, "tappa", "tappe")} in programma a ${dest}. Nella scheda Idee qui in Cusco trovi luoghi veri intorno alla destinazione da aggiungere con un tocco, senza duplicati.`;
  }
  return `Sono Cusco, dentro il tuo viaggio a ${dest}: ${countLabel(counts.stops, "tappa", "tappe")}, ${countLabel(counts.bookings, "prenotazione", "prenotazioni")}, ${countLabel(counts.members, "compagno", "compagni")}. Chiedimi idee, valigia, spese o frasi nella lingua del posto.`;
}

/* ---------- Pacchetto B: CRUD completo nella sola schermata nuova ----------
 * Ogni funzione produce una copia nuova preservando i campi sconosciuti.
 * Le cancellazioni sono esplicite (la UI chiede conferma prima e offre
 * Annulla dopo con lo snapshot precedente); qui nessuna cancellazione
 * silenziosa: se la voce non esiste, errore semplice e niente cambia. */

function findIndexOrThrow(rows, id, label) {
  const i = (Array.isArray(rows) ? rows : [])
    .findIndex((r) => String(r?.id ?? "") === String(id) && String(id) !== "");
  if (i < 0) throw new Error(`${label} non trovata: niente è stato cambiato. Ricarica e riprova.`);
  return i;
}

export function deleteStop(trip, stopId) {
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.stops, stopId, "Tappa");
  next.stops = next.stops.filter((_, j) => j !== i);
  return { trip: next };
}

// Tag valuta nel titolo spesa "(120 GHS @ 15,2)": per riaprire la
// modifica con importo locale, valuta e cambio di prima.
export function parseExpenseCurrencyTag(title) {
  const raw = String(title || "");
  const m = raw.match(/^(.*?)\s*\((\d+(?:[.,]\d+)?)\s+([A-Z]{3})\s+@\s*(\d+(?:[.,]\d+)?)\)\s*$/);
  if (!m) return { title: raw.trim(), currency: "EUR", rate: "", localAmount: "" };
  return { title: m[1].trim(), currency: m[3],
    rate: m[4].replace(".", ","), localAmount: m[2].replace(".", ",") };
}

export function editExpense(trip, expenseId, input) {
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.expenses, expenseId, "Spesa");
  const base = next.expenses[i];
  // Riusa le regole di addExpense su un viaggio temporaneo, poi
  // rimette id e campi sconosciuti della spesa originale.
  const probe = { ...next, expenses: [] };
  const { expense } = addExpense(probe, input, base.id);
  const updated = { ...base, ...expense, id: base.id };
  if (!expense.notes) delete updated.notes;
  if (!expense.receipt) delete updated.receipt;
  if (updated.amountCents != null && expense.amount != null) delete updated.amountCents;
  next.expenses = next.expenses.map((e, j) => (j === i ? updated : e));
  return { trip: next, expense: updated };
}

export function deleteExpense(trip, expenseId) {
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.expenses, expenseId, "Spesa");
  next.expenses = next.expenses.filter((_, j) => j !== i);
  return { trip: next };
}

export function editTransfer(trip, transferId, input) {
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.transfers, transferId, "Rimborso");
  const base = next.transfers[i];
  const probe = { ...next, transfers: [] };
  const { transfer } = addTransfer(probe, input, base.id);
  const updated = { ...base, ...transfer, id: base.id };
  if (updated.amountCents != null) delete updated.amountCents;
  next.transfers = next.transfers.map((t, j) => (j === i ? updated : t));
  return { trip: next, transfer: updated };
}

export function deleteTransfer(trip, transferId) {
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.transfers, transferId, "Rimborso");
  next.transfers = next.transfers.filter((_, j) => j !== i);
  return { trip: next };
}

// Modifica voce lista: aggiorna anche le copie doppione (stesso
// titolo+categoria), come la spunta, per non farle ricomparire.
export function editChecklistItem(trip, itemId, input) {
  const next = clone(trip) || {};
  const rows = Array.isArray(next.checklist) ? next.checklist : [];
  const keyOf = (r) => {
    const t = String(r?.title || r?.text || r?.label || "").trim().toLowerCase();
    const sec = String(r?.section || r?.category || "Da preparare").trim().toLowerCase();
    return t ? `${sec}|${t}` : "";
  };
  const target = rows.find((r) => String(r?.id || "") === String(itemId) && itemId !== "") ||
    rows.find((r) => keyOf(r) === String(itemId));
  if (!target) throw new Error("Voce della lista non trovata: niente è stato cambiato.");
  const title = String(input?.title || "").trim().slice(0, 120);
  if (!title) throw new Error("Scrivi cosa serve, ad esempio «Passaporto».");
  const section = String(input?.section || "Da preparare").trim().slice(0, 40) || "Da preparare";
  const due = isIsoDay(String(input?.due || "").slice(0, 10)) ? String(input.due).slice(0, 10) : "";
  const key = keyOf(target);
  next.checklist = rows.map((r) => (keyOf(r) === key
    ? { ...r, title, section, ...(due ? { due } : { due: "" }) } : r));
  return { trip: next };
}

export function renameMember(trip, memberId, name) {
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.members, memberId, "Compagno");
  const clean = String(name || "").trim().slice(0, 80);
  if (!clean) throw new Error("Scrivi il nome del compagno.");
  const duplicate = next.members.some((m, j) => j !== i &&
    String(m?.name || m?.username || "").trim().toLowerCase() === clean.toLowerCase());
  if (duplicate) throw new Error("C'è già un compagno con questo nome: scegli un nome diverso.");
  next.members = next.members.map((m, j) => (j === i ? { ...m, name: clean } : m));
  return { trip: next, member: next.members[i] };
}

// Quanto un compagno è legato ai dati: spese, rimborsi, voti.
export function memberUsage(trip, memberId) {
  const id = String(memberId || "");
  const aliases = new Set([id]);
  const member = (trip?.members || []).find((m) => String(m.id) === id);
  if (member?.name) aliases.add(String(member.name));
  if (member?.username) aliases.add(String(member.username));
  let expenses = 0;
  for (const e of trip?.expenses || []) {
    if (String(e.payer || e.paidBy || "") === id ||
        (e.shares || []).some((sh) => String(sh?.member || sh?.memberId || "") === id)) {
      expenses += 1;
    }
  }
  const transfers = (trip?.transfers || [])
    .filter((t) => String(t.from) === id || String(t.to) === id).length;
  let votes = 0;
  for (const poll of trip?.meta?.polls || []) {
    for (const o of poll.options || []) {
      votes += (o.votes || []).filter((v) => aliases.has(String(v))).length;
    }
  }
  return { expenses, transfers, votes, total: expenses + transfers + votes };
}

// Rimozione bloccata se il compagno ha spese/rimborsi/voti: i saldi
// non devono rompersi in silenzio. Messaggio chiaro con i numeri.
export function removeMember(trip, memberId) {
  const usage = memberUsage(trip, memberId);
  if (usage.total > 0) {
    const parts = [
      usage.expenses ? `${usage.expenses} ${usage.expenses === 1 ? "spesa" : "spese"}` : "",
      usage.transfers ? `${usage.transfers} ${usage.transfers === 1 ? "rimborso" : "rimborsi"}` : "",
      usage.votes ? `${usage.votes} ${usage.votes === 1 ? "voto" : "voti"}` : "",
    ].filter(Boolean).join(", ");
    throw new Error(`Non posso rimuovere questo compagno: ha ${parts} nel viaggio e i saldi si romperebbero. Puoi rinominarlo, oppure prima sistema spese e voti.`);
  }
  const next = clone(trip) || {};
  const i = findIndexOrThrow(next.members, memberId, "Compagno");
  next.members = next.members.filter((_, j) => j !== i);
  return { trip: next };
}

export function setPollStatus(trip, pollId, status) {
  const next = clone(trip) || {};
  const polls = Array.isArray(next.meta?.polls) ? next.meta.polls : [];
  const i = findIndexOrThrow(polls, pollId, "Votazione");
  const clean = status === "closed" ? "closed" : "open";
  polls[i] = { ...polls[i], status: clean };
  next.meta = { ...(next.meta || {}), polls };
  return { trip: next, poll: polls[i] };
}

export function deletePoll(trip, pollId) {
  const next = clone(trip) || {};
  const polls = Array.isArray(next.meta?.polls) ? next.meta.polls : [];
  const i = findIndexOrThrow(polls, pollId, "Votazione");
  next.meta = { ...(next.meta || {}), polls: polls.filter((_, j) => j !== i) };
  return { trip: next };
}

export function deletePrepReminder(trip, reminderId) {
  const next = clone(trip) || {};
  const rows = Array.isArray(next.meta?.prepReminders) ? next.meta.prepReminders : [];
  const i = findIndexOrThrow(rows, reminderId, "Promemoria");
  next.meta = { ...(next.meta || {}), prepReminders: rows.filter((_, j) => j !== i) };
  return { trip: next };
}

export function deleteUsefulPhrase(trip, phraseId) {
  const next = clone(trip) || {};
  const rows = Array.isArray(next.meta?.usefulPhrases) ? next.meta.usefulPhrases : [];
  const i = findIndexOrThrow(rows, phraseId, "Frase");
  next.meta = { ...(next.meta || {}), usefulPhrases: rows.filter((_, j) => j !== i) };
  return { trip: next };
}

// Documenti/link: tre sorgenti esistenti. I nuovi vanno in
// meta.eventDocumentLinks; modifica/cancella agiscono sulla sorgente
// vera della riga (sourceKey di documentsView), preservando i campi.
function documentCollection(next, sourceKey) {
  next.meta = { ...(next.meta || {}) };
  if (sourceKey === "preparation") {
    next.meta.preparation = { ...(next.meta.preparation || {}) };
    if (!Array.isArray(next.meta.preparation.docs)) next.meta.preparation.docs = [];
    return {
      rows: next.meta.preparation.docs,
      set: (rows) => { next.meta.preparation.docs = rows; },
    };
  }
  if (String(sourceKey || "").startsWith("booking:")) {
    const bookingKey = String(sourceKey).slice("booking:".length);
    next.meta.bookingDocuments = { ...(next.meta.bookingDocuments || {}) };
    if (!Array.isArray(next.meta.bookingDocuments[bookingKey])) {
      next.meta.bookingDocuments[bookingKey] = [];
    }
    return {
      rows: next.meta.bookingDocuments[bookingKey],
      set: (rows) => { next.meta.bookingDocuments[bookingKey] = rows; },
    };
  }
  if (!Array.isArray(next.meta.eventDocumentLinks)) next.meta.eventDocumentLinks = [];
  return {
    rows: next.meta.eventDocumentLinks,
    set: (rows) => { next.meta.eventDocumentLinks = rows; },
  };
}

function cleanDocumentInput(input, base = {}) {
  const title = String(input?.title ?? base.title ?? base.name ?? "").trim().slice(0, 160);
  if (!title) throw new Error("Scrivi il nome del documento, ad esempio «Voucher hotel».");
  const url = String(input?.url ?? base.url ?? "").trim().slice(0, 500);
  if (url && !/^https?:\/\//i.test(url)) {
    throw new Error("Il link deve iniziare con https://. Controllalo e riprova: niente è stato salvato.");
  }
  const dueRaw = String(input?.due ?? base.due ?? "").slice(0, 10);
  if (dueRaw && !isIsoDay(dueRaw)) throw new Error("La scadenza non è una data vera: scegli dal calendario.");
  return { ...base, title, url,
    category: String(input?.category ?? base.category ?? "Link").trim().slice(0, 40) || "Link",
    ...(dueRaw ? { due: dueRaw } : {}) };
}

function findDocumentIndex(rows, ref) {
  const key = String(ref?.key || "");
  const docId = String(ref?.docId || "");
  let i = docId ? rows.findIndex((d) => String(d?.id || "") === docId) : -1;
  if (i < 0 && key) {
    i = rows.findIndex((d) => String(d?.id || d?.url ||
      `${ref?.source || ""}|${String(d?.title || d?.name || "Documento").trim().toLowerCase()}`) === key);
  }
  if (i < 0) throw new Error("Documento non trovato: niente è stato cambiato. Ricarica e riprova.");
  return i;
}

export function addDocumentLink(trip, input, id) {
  const next = clone(trip) || {};
  const doc = cleanDocumentInput(input, { id: String(id || `doc-${Date.now().toString(36)}`) });
  const { rows, set } = documentCollection(next, "event");
  const duplicate = rows.some((d) =>
    String(d?.title || "").trim().toLowerCase() === doc.title.toLowerCase() &&
    String(d?.url || "") === doc.url);
  if (duplicate) return { trip: next, document: null, duplicate: true };
  set([...rows, doc]);
  return { trip: next, document: doc, duplicate: false };
}

export function editDocument(trip, ref, input) {
  const next = clone(trip) || {};
  const { rows, set } = documentCollection(next, ref?.sourceKey);
  const i = findDocumentIndex(rows, ref);
  const updated = cleanDocumentInput(input, rows[i]);
  if (!String(input?.due || "").trim()) delete updated.due;
  set(rows.map((d, j) => (j === i ? updated : d)));
  return { trip: next, document: updated };
}

export function deleteDocument(trip, ref) {
  const next = clone(trip) || {};
  const { rows, set } = documentCollection(next, ref?.sourceKey);
  const i = findDocumentIndex(rows, ref);
  set(rows.filter((_, j) => j !== i));
  // Togli anche il fissato in cima di quel documento, se c'era.
  const key = String(ref?.key || "");
  if (key && Array.isArray(next.meta?.pinnedDocs)) {
    next.meta.pinnedDocs = next.meta.pinnedDocs.filter((k) => String(k) !== key);
  }
  return { trip: next };
}

// Note: nota principale (trip.notes) + note in meta.notes.
export function addTripNote(trip, text, id) {
  const clean = String(text || "").trim().slice(0, 20000);
  if (!clean) throw new Error("Scrivi la nota prima di salvarla.");
  const next = clone(trip) || {};
  if (!String(next.notes || "").trim()) {
    next.notes = clean;
    return { trip: next, noteId: "main" };
  }
  next.meta = { ...(next.meta || {}) };
  if (!Array.isArray(next.meta.notes)) next.meta.notes = [];
  const note = { id: String(id || `note-${Date.now().toString(36)}`), text: clean };
  next.meta.notes = [...next.meta.notes, note];
  return { trip: next, noteId: note.id };
}

function metaNoteIndex(rows, noteId) {
  let i = rows.findIndex((n) => String(n?.id || "") === String(noteId));
  if (i < 0 && String(noteId).startsWith("meta-")) {
    const idx = Number(String(noteId).slice(5));
    if (Number.isInteger(idx) && rows[idx] != null) i = idx;
  }
  if (i < 0) throw new Error("Nota non trovata: niente è stato cambiato. Ricarica e riprova.");
  return i;
}

export function editTripNote(trip, noteId, text) {
  const clean = String(text || "").trim().slice(0, 20000);
  if (!clean) throw new Error("La nota non può essere vuota: per toglierla usa Cancella.");
  const next = clone(trip) || {};
  if (String(noteId) === "main") {
    next.notes = clean;
    return { trip: next };
  }
  const rows = Array.isArray(next.meta?.notes) ? next.meta.notes : [];
  const i = metaNoteIndex(rows, noteId);
  const base = typeof rows[i] === "string" ? { text: rows[i] } : rows[i];
  rows[i] = { ...base, text: clean };
  next.meta = { ...(next.meta || {}), notes: rows };
  return { trip: next };
}

export function deleteTripNote(trip, noteId) {
  const next = clone(trip) || {};
  if (String(noteId) === "main") {
    if (!String(next.notes || "").trim()) throw new Error("Nota non trovata: niente è stato cancellato.");
    next.notes = "";
    return { trip: next };
  }
  const rows = Array.isArray(next.meta?.notes) ? next.meta.notes : [];
  const i = metaNoteIndex(rows, noteId);
  next.meta = { ...(next.meta || {}), notes: rows.filter((_, j) => j !== i) };
  return { trip: next };
}

// Luoghi salvati in tre sorgenti esistenti (trip.places, meta.places,
// meta.savedPlaces): modifica/cancella sulla sorgente vera.
function placeCollection(next, sourceKey) {
  if (sourceKey === "trip") {
    if (!Array.isArray(next.places)) next.places = [];
    return { rows: next.places, set: (rows) => { next.places = rows; } };
  }
  next.meta = { ...(next.meta || {}) };
  const field = sourceKey === "saved" ? "savedPlaces" : "places";
  if (!Array.isArray(next.meta[field])) next.meta[field] = [];
  return { rows: next.meta[field], set: (rows) => { next.meta[field] = rows; } };
}

function findPlaceIndex(rows, ref) {
  const id = String(ref?.id || "");
  let i = rows.findIndex((pl) => String(pl?.id || "") === id && id !== "");
  if (i < 0) {
    i = rows.findIndex((pl) =>
      String(pl?.title || pl?.name || pl || "").trim().toLowerCase() === id.toLowerCase());
  }
  if (i < 0) throw new Error("Luogo non trovato: niente è stato cambiato. Ricarica e riprova.");
  return i;
}

export function editSavedPlace(trip, ref, input) {
  const next = clone(trip) || {};
  const { rows, set } = placeCollection(next, ref?.sourceKey);
  const i = findPlaceIndex(rows, ref);
  const base = typeof rows[i] === "string" ? { title: rows[i] } : rows[i];
  const title = String(input?.title || "").trim().slice(0, 160);
  if (!title) throw new Error("Scrivi il nome del luogo.");
  const url = String(input?.url || "").trim().slice(0, 500);
  if (url && !/^https?:\/\//i.test(url)) throw new Error("Il link del luogo deve iniziare con https://.");
  const updated = { ...base, title,
    address: String(input?.address || "").trim().slice(0, 300) };
  if (url) updated.url = url; else delete updated.url;
  set(rows.map((pl, j) => (j === i ? updated : pl)));
  return { trip: next, place: updated };
}

export function deleteSavedPlace(trip, ref) {
  const next = clone(trip) || {};
  const { rows, set } = placeCollection(next, ref?.sourceKey);
  const i = findPlaceIndex(rows, ref);
  set(rows.filter((_, j) => j !== i));
  return { trip: next };
}

// Ricordi e diario (meta.archive, formato esistente).
function memoryIndex(rows, memoryId) {
  let i = rows.findIndex((m) => String(m?.id || "") === String(memoryId) && String(memoryId) !== "");
  if (i < 0 && String(memoryId).startsWith("idx-")) {
    const idx = Number(String(memoryId).slice(4));
    if (Number.isInteger(idx) && rows[idx] != null) i = idx;
  }
  if (i < 0) throw new Error("Ricordo non trovato: niente è stato cambiato. Ricarica e riprova.");
  return i;
}

export function editMemory(trip, memoryId, input) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const archive = { ...(next.meta.archive || {}) };
  const rows = Array.isArray(archive.memories) ? archive.memories : [];
  const i = memoryIndex(rows, memoryId);
  const text = String(input?.text || "").trim().slice(0, 500);
  const photo = String(input?.photo || "").trim().slice(0, 500);
  if (photo && !/^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(photo)) {
    throw new Error("Scegli una foto dal telefono oppure incolla un link https://. Niente è stato salvato.");
  }
  if (photo.startsWith("data:") && photo.length > MEMORY_PHOTO_MAX_CHARS) {
    throw new Error("La foto è troppo grande anche ridotta: riprova con una foto più piccola. Niente è stato salvato.");
  }
  if (!text && !photo) throw new Error("Scrivi il ricordo o incolla il link di una foto.");
  const day = isIsoDay(String(input?.day || "").slice(0, 10)) ? String(input.day).slice(0, 10) : "";
  const updated = { ...rows[i], text };
  if (photo) updated.photo = photo; else delete updated.photo;
  if (day) updated.day = day; else delete updated.day;
  archive.memories = rows.map((m, j) => (j === i ? updated : m));
  next.meta.archive = archive;
  return { trip: next, memory: updated };
}

export function deleteMemory(trip, memoryId) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const archive = { ...(next.meta.archive || {}) };
  const rows = Array.isArray(archive.memories) ? archive.memories : [];
  const i = memoryIndex(rows, memoryId);
  archive.memories = rows.filter((_, j) => j !== i);
  next.meta.archive = archive;
  return { trip: next };
}

export function setDiary(trip, text) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const archive = { ...(next.meta.archive || {}) };
  archive.diary = String(text || "").slice(0, 20000);
  next.meta.archive = archive;
  return { trip: next };
}

// Titolo, destinazione e date del viaggio.
export function editTripInfo(trip, input) {
  const next = clone(trip) || {};
  const title = String(input?.title ?? next.title ?? "").trim().slice(0, 120);
  if (!title) throw new Error("Scrivi il titolo del viaggio.");
  const destination = String(input?.destination ?? next.destination ?? "").trim().slice(0, 160);
  const start = String(input?.start ?? next.start ?? "").slice(0, 10);
  const end = String(input?.end ?? next.end ?? "").slice(0, 10);
  if ((start && !isIsoDay(start)) || (end && !isIsoDay(end))) {
    throw new Error("Le date non sono vere: scegli dal calendario.");
  }
  if (start && end && end < start) {
    throw new Error("La data di ritorno è prima della partenza: controllala e riprova.");
  }
  next.title = title;
  next.destination = destination;
  next.start = start;
  next.end = end;
  return { trip: next };
}

/* ---------- Pacchetto D: vita in viaggio (2026-12-18) ----------
 * Stesse regole: formato esistente, campi nuovi solo facoltativi
 * (meta.savings.movements, promemoria con ora), niente cancellato,
 * stime sempre dichiarate come stime, nessun dato inventato. */

// Oggi vero in un posto solo: fase, countdown/giorno, documenti
// fissati, spesa di oggi, promemoria di oggi/scaduti con ora.
export function todayTrueView(trip, todayIso) {
  const today = isIsoDay(todayIso) ? todayIso : "";
  const phase = tripPhase(trip, today, "");
  const progress = tripProgress(trip, today);
  const todayV = todayView(trip, today);
  const pinnedDocs = documentsView(trip).pinned;
  const reminders = prepRemindersView(trip, today)
    .filter((r) => !r.done && r.due && today && r.due <= today);
  const countdown = !progress.known ? "Date del viaggio da impostare"
    : phase === "prepara"
      ? (progress.daysToGo === 1 ? "Si parte domani: manca 1 giorno"
        : `Mancano ${progress.daysToGo} giorni alla partenza`)
      : phase === "durante"
        ? `Giorno ${progress.dayIndex} di ${progress.totalDays} del viaggio`
        : "Viaggio concluso: è il momento dei Ricordi";
  return {
    today, phase, countdown, progress,
    nextStop: todayV.nextStop, bookingToday: todayV.bookingToday,
    todayCount: todayV.todayCount,
    expensesTodayCount: todayV.expensesTodayCount,
    spentTodayCents: todayV.spentTodayCents,
    pinnedDocs, remindersToday: reminders,
    empty: todayV.empty && !pinnedDocs.length && !reminders.length,
  };
}

// Duplica una tappa con tutti i suoi campi (foto, coordinate, note):
// nuova id, titolo con «(copia)» per riconoscerla, giorno scelto o
// stesso giorno. L'originale non si tocca.
export function duplicateStop(trip, stopId, newId, day = "") {
  const next = clone(trip) || {};
  const stops = Array.isArray(next.stops) ? next.stops : [];
  const i = stops.findIndex((s) => String(s?.id) === String(stopId));
  if (i < 0) throw new Error("Tappa non trovata. Ricarica e riprova.");
  const copy = { ...clone(stops[i]),
    id: String(newId || `stop-${Date.now().toString(36)}`) };
  const baseTitle = String(copy.title || "Tappa").trim();
  copy.title = /\(copia\)$/i.test(baseTitle) ? baseTitle : `${baseTitle} (copia)`.slice(0, 120);
  if (isIsoDay(day)) copy.day = day;
  stops.splice(i + 1, 0, copy);
  next.stops = stops;
  return { trip: next, stop: copy };
}

// Copia un evento del Piano in un altro giorno (20261229c):
// stessi titolo, luogo, foto, note, categoria e Gruppo; nuova id,
// originale intatto. L'ora si puo' cambiare nella copia.
export function copyStopToDay(trip, stopId, newId, day = "", time = null) {
  const next = clone(trip) || {};
  const stops = Array.isArray(next.stops) ? next.stops : [];
  const i = stops.findIndex((s) => String(s?.id) === String(stopId));
  if (i < 0) throw new Error("Evento non trovato. Ricarica e riprova.");
  if (!isIsoDay(day)) throw new Error("Scegli il giorno dove copiare l'evento.");
  const copy = { ...clone(stops[i]), id: String(newId || `stop-${Date.now().toString(36)}`), day };
  if (time != null) {
    const tm = String(time).trim();
    if (tm && !/^\d{1,2}:\d{2}$/.test(tm)) throw new Error("Controlla l'ora della copia, es. 09:10.");
    copy.time = tm ? tm.padStart(5, "0") : "";
    if ("startTime" in copy) copy.startTime = copy.time;
    if ("departureTime" in copy) copy.departureTime = copy.time;
  }
  stops.splice(i + 1, 0, copy);
  next.stops = stops;
  return { trip: next, stop: copy };
}

export function copyBookingToDay(trip, bookingId, newId, day = "", time = null) {
  const next = clone(trip) || {};
  const bookings = Array.isArray(next.bookings) ? next.bookings : [];
  const i = bookings.findIndex((b) => String(b?.id) === String(bookingId));
  if (i < 0) throw new Error("Prenotazione non trovata. Ricarica e riprova.");
  if (!isIsoDay(day)) throw new Error("Scegli il giorno dove copiare la prenotazione.");
  const copy = { ...clone(bookings[i]), id: String(newId || `book-${Date.now().toString(36)}`), date: day };
  if ("start" in copy) copy.start = day;
  if ("checkIn" in copy) copy.checkIn = day;
  const oldDay = bookingDayKey(bookings[i]);
  if (isIsoDay(String(copy.checkOut || "").slice(0, 10)) && oldDay) {
    const shift = Date.parse(`${day}T12:00:00Z`) - Date.parse(`${oldDay}T12:00:00Z`);
    copy.checkOut = new Date(Date.parse(`${String(copy.checkOut).slice(0, 10)}T12:00:00Z`) + shift)
      .toISOString().slice(0, 10);
  }
  if (time != null) {
    const tm = String(time).trim();
    if (tm && !/^\d{1,2}:\d{2}$/.test(tm)) throw new Error("Controlla l'ora della copia, es. 09:10.");
    copy.time = tm ? tm.padStart(5, "0") : "";
    if ("startTime" in copy) copy.startTime = copy.time;
    if ("departureTime" in copy) copy.departureTime = copy.time;
  }
  bookings.splice(i + 1, 0, copy);
  next.bookings = bookings;
  return { trip: next, booking: copy };
}

// Tempo stimato tra due tappe con coordinate: distanza in linea
// d'aria (formula di Haversine) e minuti a piedi a circa 5 km/h.
// È una STIMA dichiarata, non un percorso vero: senza coordinate
// restituisce null e la UI non inventa niente.
export function estimateBetweenStops(a, b) {
  const ca = stopCoords(a);
  const cb = stopCoords(b);
  if (!ca || !cb) return null;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(cb.lat - ca.lat);
  const dLng = rad(cb.lng - ca.lng);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(ca.lat)) * Math.cos(rad(cb.lat)) * Math.sin(dLng / 2) ** 2;
  const km = 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
  const walkMin = Math.max(1, Math.round((km / 5) * 60));
  const kmLabel = km < 1 ? `${Math.round(km * 1000)} m`
    : `${km.toFixed(1).replace(".", ",")} km`;
  return { km: Math.round(km * 100) / 100, walkMin,
    label: `Stima: ${kmLabel} in linea d'aria, circa ${walkMin} min a piedi (non è il percorso vero)` };
}

// Candidati geocodifica (Nominatim) da confermare a mano: la UI
// mostra nome e coordinate, il pin si salva solo dopo il tocco.
export function parseGeocodeCandidates(rows, limit = 5) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => Number.isFinite(Number(r?.lat)) && Number.isFinite(Number(r?.lon)))
    .slice(0, limit)
    .map((r) => ({
      label: String(r.display_name || r.name || "Luogo trovato").slice(0, 160),
      lat: Number(r.lat), lng: Number(r.lon),
    }));
}

// Movimento di risparmio settimanale: si aggiunge alla storia in
// meta.savings.movements e aggiorna il totale messo da parte.
// Importo negativo = hai tolto soldi: dichiarato, non nascosto.
export function addSavingsMovement(trip, input, id) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const prev = next.meta.savings && typeof next.meta.savings === "object"
    ? next.meta.savings : {};
  const amount = Number(String(input?.amountEur ?? "").replace(",", "."));
  if (!Number.isFinite(amount) || amount === 0) {
    throw new Error("Scrivi quanto hai messo da parte, ad esempio 67. Se hai tolto soldi, scrivi un numero negativo, ad esempio -20.");
  }
  const movement = {
    id: String(id || `mov-${Date.now().toString(36)}`),
    amountEur: Math.round(amount * 100) / 100,
    date: isIsoDay(input?.date) ? input.date : new Date().toISOString().slice(0, 10),
    note: String(input?.note || "").trim().slice(0, 200),
  };
  const movements = [...(Array.isArray(prev.movements) ? prev.movements : []), movement]
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const savedEur = Math.max(0, Math.round(((Number(prev.savedEur) || 0) + movement.amountEur) * 100) / 100);
  next.meta.savings = { ...prev, savedEur, movements,
    goalEur: Number(prev.goalEur) || 0, deadline: prev.deadline || next.start || "" };
  return { trip: next, movement, savings: next.meta.savings };
}

// Ritmo verso l'obiettivo: quanto manca, settimane rimaste, quanto
// serve a settimana e ritmo vero degli ultimi movimenti registrati.
export function savingsPaceView(trip, todayIso) {
  const s = moneyView(trip).savings;
  if (!s) return null;
  const today = isIsoDay(todayIso) ? todayIso : "";
  const movements = (Array.isArray(s.movements) ? s.movements : [])
    .filter((m) => Number.isFinite(Number(m?.amountEur)))
    .map((m) => ({ id: String(m.id || ""), amountEur: Number(m.amountEur),
      date: isIsoDay(String(m.date || "").slice(0, 10)) ? String(m.date).slice(0, 10) : "",
      note: String(m.note || "") }))
    .sort((a, b) => b.date.localeCompare(a.date));
  const remainingEur = Math.max(0, Math.round((s.goalEur - s.savedEur) * 100) / 100);
  let weeksLeft = null;
  let perWeekNeededEur = null;
  if (today && isIsoDay(s.deadline) && s.deadline > today && remainingEur > 0) {
    const days = Math.round((Date.parse(`${s.deadline}T12:00:00Z`) -
      Date.parse(`${today}T12:00:00Z`)) / 864e5);
    weeksLeft = Math.max(1, Math.ceil(days / 7));
    perWeekNeededEur = Math.ceil((remainingEur / weeksLeft) * 100) / 100;
  }
  // Ritmo vero: media settimanale dei movimenti delle ultime 4
  // settimane registrate (solo se ci sono movimenti con data).
  let pacePerWeekEur = null;
  const dated = movements.filter((m) => m.date && today && m.date <= today);
  if (dated.length) {
    const from = new Date(Date.parse(`${today}T12:00:00Z`) - 28 * 864e5)
      .toISOString().slice(0, 10);
    const recent = dated.filter((m) => m.date > from);
    if (recent.length) {
      pacePerWeekEur = Math.round(
        (recent.reduce((sum, m) => sum + m.amountEur, 0) / 4) * 100) / 100;
    }
  }
  const weekly = [];
  for (const m of dated) {
    const d = new Date(`${m.date}T12:00:00Z`);
    const monday = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5)
      .toISOString().slice(0, 10);
    const row = weekly.find((w) => w.weekStart === monday);
    if (row) { row.totalEur = Math.round((row.totalEur + m.amountEur) * 100) / 100; row.count += 1; }
    else weekly.push({ weekStart: monday, totalEur: m.amountEur, count: 1 });
  }
  return { ...s, movements, remainingEur, weeksLeft, perWeekNeededEur,
    pacePerWeekEur, weekly: weekly.slice(0, 8),
    reached: s.goalEur > 0 && remainingEur === 0 };
}

// Preventivo salvato per categoria: raggruppa le voci vere di
// meta.preventivo.lines (chiave/modo/stato esistenti) e le confronta
// con le spese reali della stessa categoria quando si riconosce.
const PREVENTIVO_CATEGORIES = [
  [/flight|volo|aereo/i, "Voli"], [/stay|hotel|allogg|dorm/i, "Alloggio"],
  [/food|cibo|mang|ristor/i, "Cibo"], [/transport|trasport|auto|treno|bus/i, "Trasporti"],
  [/activ|attiv|tour|escurs/i, "Attività"], [/insur|assicur/i, "Assicurazione"],
  [/esim|sim|internet/i, "Telefono e internet"],
];
export function preventivoCategoryLabel(line) {
  const hay = `${line?.key || ""} ${line?.mode || ""} ${line?.category || ""} ${line?.title || ""}`;
  for (const [re, label] of PREVENTIVO_CATEGORIES) if (re.test(hay)) return label;
  return "Altre voci";
}
export function preventivoCategoriesView(trip) {
  const lines = Array.isArray(trip?.meta?.preventivo?.lines)
    ? trip.meta.preventivo.lines : [];
  const byCat = new Map();
  for (const l of lines) {
    const cents = Math.trunc(Number(l?.totalCents) ||
      Math.round((Number(l?.unitCents) || 0) * (Number(l?.qty) || 0)));
    if (!cents) continue;
    const label = preventivoCategoryLabel(l);
    const row = byCat.get(label) || { label, preventivoCents: 0, lines: 0, spentCents: 0 };
    row.preventivoCents += cents;
    row.lines += 1;
    byCat.set(label, row);
  }
  for (const e of trip?.expenses || []) {
    const cents = Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0);
    const label = preventivoCategoryLabel({ title: e.category || "" });
    const row = byCat.get(label);
    if (row) row.spentCents += cents;
  }
  return [...byCat.values()]
    .map((r) => ({ ...r, remainingCents: r.preventivoCents - r.spentCents,
      usedPct: r.preventivoCents ? Math.round((r.spentCents / r.preventivoCents) * 100) : null }))
    .sort((a, b) => b.preventivoCents - a.preventivoCents);
}

// Valute delle spese: totale in euro sempre dai centesimi salvati;
// per le valute locali si sommano solo gli importi dichiarati nel
// titolo (tag esistente), nessun cambio inventato.
export function currenciesView(trip) {
  const byCode = new Map();
  for (const e of trip?.expenses || []) {
    const tag = parseExpenseCurrencyTag(e.title);
    const cents = Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0);
    const row = byCode.get(tag.currency) || { code: tag.currency, count: 0, eurCents: 0, localAmount: 0 };
    row.count += 1;
    row.eurCents += cents;
    const local = Number(String(tag.localAmount || "").replace(",", "."));
    if (Number.isFinite(local)) row.localAmount = Math.round((row.localAmount + local) * 100) / 100;
    byCode.set(tag.currency, row);
  }
  return [...byCode.values()].sort((a, b) =>
    (a.code === "EUR" ? -1 : b.code === "EUR" ? 1 : b.eurCents - a.eurCents));
}

// Esito votazione: vincitore/i solo dai voti veri; a votazione
// aperta è «in testa ora», mai un esito inventato.
export function pollResultView(poll) {
  const options = (Array.isArray(poll?.options) ? poll.options : []).map((o) => ({
    id: String(o.id || ""), label: String(o.label || ""),
    votes: (Array.isArray(o.votes) ? o.votes : []).length,
  }));
  const totalVotes = options.reduce((n, o) => n + o.votes, 0);
  const max = options.reduce((n, o) => Math.max(n, o.votes), 0);
  const leaders = max > 0 ? options.filter((o) => o.votes === max) : [];
  const closed = poll?.status === "closed";
  return { closed, totalVotes, leaders,
    label: !totalVotes ? "Nessun voto ancora"
      : closed
        ? (leaders.length === 1
          ? `Votazione chiusa: ha vinto «${leaders[0].label}» con ${leaders[0].votes} ${leaders[0].votes === 1 ? "voto" : "voti"}`
          : `Votazione chiusa: pareggio tra ${leaders.map((l) => `«${l.label}»`).join(" e ")} (${max} voti)`)
        : (leaders.length === 1
          ? `In testa ora: «${leaders[0].label}» con ${leaders[0].votes} ${leaders[0].votes === 1 ? "voto" : "voti"}`
          : `Pareggio ora tra ${leaders.map((l) => `«${l.label}»`).join(" e ")} (${max} voti)`) };
}

// Luogo salvato (Esplora) -> tappa in itinerario, senza cancellare
// il luogo salvato. Doppione stesso nome+giorno dichiarato.
export function placeToStop(trip, placeId, day, newId) {
  const place = toolsView(trip).places
    .find((pl) => String(pl.id) === String(placeId));
  if (!place) throw new Error("Luogo non trovato. Ricarica e riprova.");
  const result = addStop(trip, {
    title: place.title, day: isIsoDay(day) ? day : "",
    address: place.detail || "", category: "Visita",
    notes: place.url ? `Luogo salvato: ${place.url}` : "Aggiunto dai luoghi salvati (Esplora).",
  }, newId);
  return { ...result, place };
}

/* ---------- Pacchetto E: completezza (2026-12-18) ----------
 * Preventivo dettagliato, cassaforte documenti, copia/import con
 * anteprima, modelli viaggio, foto ricordo dal telefono. Formati
 * esistenti dove esistono (meta.preventivo.lines, eventDocumentLinks,
 * viavia-local-trip-files-v1, pronti-via-backup schema 1); campi nuovi
 * solo facoltativi. Niente viene scritto senza anteprima/conferma in UI. */

export const MEMORY_PHOTO_MAX_CHARS = 520000;
export const DOC_SHARED_MAX_BYTES = 500 * 1024;
export const DOC_PERSONAL_MAX_BYTES = 2 * 1024 * 1024;
export const DOC_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export function documentFileError(file, scope = "condiviso") {
  const type = String(file?.type || file?.fileType || "").toLowerCase();
  const size = Math.max(0, Number(file?.size ?? file?.fileSize) || 0);
  if (!DOC_TYPES.includes(type)) {
    return "Scegli un PDF o una foto (JPG, PNG o WebP): altri file non li salvo, per sicurezza.";
  }
  const max = scope === "personale" ? DOC_PERSONAL_MAX_BYTES : DOC_SHARED_MAX_BYTES;
  if (size > max) {
    return scope === "personale"
      ? "Il file personale è troppo grande: massimo 2 MB su questo telefono. Riduci il PDF o scegli una foto più piccola."
      : "Il file condiviso è troppo grande: massimo 500 KB, così il viaggio resta leggero per tutti. Salvalo come personale (massimo 2 MB, solo su questo telefono) oppure riducilo.";
  }
  if (!size) return "Il file sembra vuoto: scegline un altro.";
  return "";
}

export function addSharedDocumentFile(trip, input, id) {
  const err = documentFileError(
    { type: input?.fileType, size: input?.fileSize }, "condiviso");
  if (err) throw new Error(err);
  const dataUrl = String(input?.dataUrl || "");
  if (!/^data:(application\/pdf|image\/(jpeg|png|webp));base64,[A-Za-z0-9+/=]+$/.test(dataUrl) ||
      dataUrl.length > Math.ceil(DOC_SHARED_MAX_BYTES * 1.4)) {
    throw new Error("Non riesco a leggere questo file: riprova, niente è stato salvato.");
  }
  const next = clone(trip) || {};
  const doc = cleanDocumentInput(
    { title: input?.title || input?.fileName, url: "", category: input?.category || "Documenti", due: input?.due },
    { id: String(id || `doc-${Date.now().toString(36)}`) });
  Object.assign(doc, { shared: true, fileName: String(input.fileName || doc.title).slice(0, 160),
    fileType: String(input.fileType), fileSize: Math.trunc(Number(input.fileSize) || 0), dataUrl });
  delete doc.url;
  const { rows, set } = documentCollection(next, "event");
  const duplicate = rows.some((d) => String(d?.title || "").trim().toLowerCase() === doc.title.toLowerCase() &&
    Number(d?.fileSize || 0) === doc.fileSize && String(d?.fileName || "") === doc.fileName);
  if (duplicate) return { trip: next, document: null, duplicate: true };
  set([...rows, doc]);
  return { trip: next, document: doc, duplicate: false };
}

export function togglePersonalPin(pins, key) {
  const rows = (Array.isArray(pins) ? pins : []).map(String);
  const k = String(key || "");
  if (!k) throw new Error("Documento non trovato. Ricarica e riprova.");
  const next = rows.includes(k) ? rows.filter((x) => x !== k) : [...rows, k];
  return { pins: next, pinned: next.includes(k) };
}

export function documentExpiryState(due, todayIso) {
  if (!isIsoDay(due) || !isIsoDay(todayIso)) return { state: "", label: "" };
  const days = Math.round((Date.parse(`${due}T12:00:00Z`) - Date.parse(`${todayIso}T12:00:00Z`)) / 86400000);
  if (days < 0) return { state: "scaduto", label: `scaduto da ${-days} ${-days === 1 ? "giorno" : "giorni"}`, days };
  if (days === 0) return { state: "oggi", label: "scade oggi", days };
  if (days <= 30) return { state: "presto", label: `scade tra ${days} ${days === 1 ? "giorno" : "giorni"}`, days };
  return { state: "ok", label: "", days };
}

/* Preventivo dettagliato: voci vere di meta.preventivo.lines. */
function preventivoLineCents(line) {
  const total = Math.trunc(Number(line?.totalCents) || 0);
  if (total) return total;
  return Math.round((Number(line?.unitCents) || 0) * (Number(line?.qty) || 0));
}
export function preventivoLinesView(trip) {
  const pv = trip?.meta?.preventivo && typeof trip.meta.preventivo === "object" ? trip.meta.preventivo : {};
  const lines = (Array.isArray(pv.lines) ? pv.lines : []).map((l, index) => ({
    id: String(l?.id || `idx-${index}`), index,
    title: String(l?.title || l?.key || "Voce preventivo").trim() || "Voce preventivo",
    category: preventivoCategoryLabel(l),
    qty: Math.max(0, Number(l?.qty) || 0),
    unitCents: Math.trunc(Number(l?.unitCents) || 0),
    totalCents: preventivoLineCents(l),
    status: String(l?.status || "").trim(),
  }));
  const groupCents = lines.reduce((s, l) => s + l.totalCents, 0) ||
    Math.trunc(Number(pv.totals?.groupCents) || 0);
  const travelers = Math.max(1, Math.trunc((Array.isArray(trip?.members) && trip.members.length) ||
    Number(pv.params?.travelers) || 1));
  const days = Math.max(1, Math.trunc(Number(pv.params?.days) ||
    (tripDayList(trip).length || 1)));
  return { lines, groupCents, travelers, days,
    perPersonCents: Math.round(groupCents / travelers),
    perDayPpCents: Math.round(groupCents / travelers / days),
    scenario: String(pv.scenario || "") };
}
function cleanPreventivoLine(input, base = {}) {
  const title = String(input?.title ?? base.title ?? "").trim().slice(0, 140);
  if (!title) throw new Error("Scrivi il nome della voce, ad esempio «Volo andata e ritorno».");
  const qtyRaw = Number(String(input?.qty ?? base.qty ?? 1).replace(",", "."));
  const qty = Number.isFinite(qtyRaw) && qtyRaw > 0 ? Math.round(qtyRaw * 100) / 100 : 1;
  const unitCents = input?.unitEur != null && String(input.unitEur).trim() !== ""
    ? parseAmountCents(input.unitEur)
    : Math.trunc(Number(base.unitCents) || 0);
  if (unitCents < 0) throw new Error("L'importo della voce non può essere negativo.");
  return { ...base, title,
    category: String(input?.category ?? base.category ?? "Altre voci").trim().slice(0, 40) || "Altre voci",
    qty, unitCents, totalCents: Math.round(unitCents * qty),
    status: String(input?.status ?? base.status ?? "").trim().slice(0, 40) };
}
function withPreventivoLines(trip, lines) {
  const next = clone(trip) || {};
  next.meta = { ...(next.meta || {}) };
  const pv = next.meta.preventivo && typeof next.meta.preventivo === "object" ? next.meta.preventivo : {};
  const groupCents = lines.reduce((s, l) => s + preventivoLineCents(l), 0);
  const travelers = Math.max(1, Math.trunc((Array.isArray(next.members) && next.members.length) ||
    Number(pv.params?.travelers) || 1));
  const days = Math.max(1, Math.trunc(Number(pv.params?.days) || (tripDayList(next).length || 1)));
  next.meta.preventivo = { ...pv, params: { ...(pv.params || {}), travelers, days }, lines,
    totals: { ...(pv.totals || {}), groupCents,
      perPersonCents: Math.round(groupCents / travelers),
      perDayPpCents: Math.round(groupCents / travelers / days) } };
  return next;
}
export function addPreventivoLine(trip, input, id) {
  const lines = Array.isArray(trip?.meta?.preventivo?.lines) ? clone(trip.meta.preventivo.lines) : [];
  const line = cleanPreventivoLine(input, { id: String(id || `prev-${Date.now().toString(36)}`) });
  const duplicate = lines.some((l) => String(l?.title || "").trim().toLowerCase() === line.title.toLowerCase() &&
    preventivoLineCents(l) === line.totalCents);
  if (duplicate) return { trip: clone(trip) || {}, line: null, duplicate: true };
  return { trip: withPreventivoLines(trip, [...lines, line]), line, duplicate: false };
}
function preventivoLineIndex(lines, lineId) {
  let i = lines.findIndex((l) => String(l?.id || "") === String(lineId) && String(lineId) !== "");
  if (i < 0 && String(lineId).startsWith("idx-")) {
    const idx = Number(String(lineId).slice(4));
    if (Number.isInteger(idx) && lines[idx] != null) i = idx;
  }
  if (i < 0) throw new Error("Voce del preventivo non trovata: niente è stato cambiato. Ricarica e riprova.");
  return i;
}
export function editPreventivoLine(trip, lineId, input) {
  const lines = Array.isArray(trip?.meta?.preventivo?.lines) ? clone(trip.meta.preventivo.lines) : [];
  const i = preventivoLineIndex(lines, lineId);
  const updated = cleanPreventivoLine(input, lines[i]);
  return { trip: withPreventivoLines(trip, lines.map((l, j) => (j === i ? updated : l))), line: updated };
}
export function deletePreventivoLine(trip, lineId) {
  const lines = Array.isArray(trip?.meta?.preventivo?.lines) ? clone(trip.meta.preventivo.lines) : [];
  const i = preventivoLineIndex(lines, lineId);
  return { trip: withPreventivoLines(trip, lines.filter((_, j) => j !== i)) };
}

/* Copia/import: anteprima prima di scrivere, unione senza cancellare. */
const IMPORT_COLLECTIONS = [
  ["stops", "tappe"], ["bookings", "prenotazioni"], ["expenses", "spese"],
  ["transfers", "rimborsi"], ["checklist", "voci lista"], ["members", "compagni"],
];
function entityKey(row) {
  if (row?.id) return `id:${String(row.id)}`;
  return `t:${String(row?.title || row?.name || row?.text || "").trim().toLowerCase()}|` +
    `${String(row?.day || row?.date || row?.due || "").slice(0, 10)}|` +
    `${Number(row?.amountCents ?? row?.amount ?? row?.totalCents) || 0}`;
}
export function parseTripImport(text, fileName = "") {
  const raw = String(text || "");
  if (!raw.trim()) throw new Error("Il file è vuoto: scegline un altro, niente è stato scritto.");
  if (raw.length > 8 * 1024 * 1024) throw new Error("Il file è troppo grande (massimo 8 MB): niente è stato scritto.");
  const lower = String(fileName || "").toLowerCase();
  if (lower.endsWith(".csv") || (!raw.trim().startsWith("{") && /[;,\t]/.test(raw.split(/\r?\n/)[0] || ""))) {
    return parseCsvImport(raw);
  }
  let data;
  try { data = JSON.parse(raw); } catch {
    throw new Error("Non riesco a leggere questo file: serve una copia Pronti? VIA! (.json) o un foglio .csv. Niente è stato scritto.");
  }
  if (data?.kind === "pronti-via-backup") {
    if (!Array.isArray(data.trips) || !data.trips.length) {
      throw new Error("Questa copia non contiene viaggi: niente è stato scritto.");
    }
    if (Number(data.schema) > 1) {
      throw new Error("Questa copia è di una versione più nuova dell'app: aggiorna l'app e riprova. Niente è stato scritto.");
    }
    return { kind: "copia", exportedAt: String(data.exportedAt || ""),
      trips: data.trips.map((t) => ({ id: String(t?.id || ""), revision: Number(t?.revision) || 0,
        trip: t?.trip && typeof t.trip === "object" ? t.trip : null })).filter((t) => t.trip) };
  }
  const trip = data?.trip && typeof data.trip === "object" ? data.trip
    : (data && typeof data === "object" && (data.title || data.stops || data.expenses) ? data : null);
  if (!trip) throw new Error("Questo file non sembra un viaggio Pronti? VIA!: niente è stato scritto.");
  return { kind: "viaggio", exportedAt: "", trips: [{ id: String(data.id || ""), revision: Number(data.revision) || 0, trip }] };
}
function parseCsvImport(raw) {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error("Il foglio .csv ha solo l'intestazione: niente da importare.");
  const sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ";" : ",";
  const head = lines[0].split(sep).map((h) => coverNormText(h));
  const col = (...names) => head.findIndex((h) => names.includes(h));
  const titleI = col("titolo", "nome", "voce", "descrizione", "tappa", "spesa");
  if (titleI < 0) throw new Error("Nel .csv serve una colonna «titolo» (o nome/voce): niente è stato scritto.");
  const amountI = col("importo", "euro", "costo", "prezzo");
  const dateI = col("data", "giorno");
  const catI = col("categoria", "tipo");
  const timeI = col("ora", "orario");
  const rows = lines.slice(1, 501).map((l) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, "")));
  if (amountI >= 0) {
    const expenses = rows.filter((r) => r[titleI]).map((r, i) => ({
      id: `import-spesa-${i + 1}`, title: r[titleI].slice(0, 120),
      amountCents: (() => { try { return parseAmountCents(r[amountI]); } catch { return 0; } })(),
      date: isIsoDay(String(r[dateI] || "").slice(0, 10)) ? String(r[dateI]).slice(0, 10) : "",
      category: String(r[catI] || "Altro").slice(0, 40) || "Altro",
    })).filter((e) => e.amountCents > 0);
    if (!expenses.length) throw new Error("Nel .csv non trovo spese con importo valido: niente è stato scritto.");
    return { kind: "csv-spese", exportedAt: "", trips: [{ id: "", revision: 0,
      trip: { title: "Spese da foglio", expenses } }] };
  }
  const stops = rows.filter((r) => r[titleI]).map((r, i) => ({
    id: `import-tappa-${i + 1}`, title: r[titleI].slice(0, 140),
    day: isIsoDay(String(r[dateI] || "").slice(0, 10)) ? String(r[dateI]).slice(0, 10) : "",
    time: /^\d{1,2}:\d{2}$/.test(String(r[timeI] || "")) ? r[timeI] : "",
    category: String(r[catI] || "Visita").slice(0, 40) || "Visita",
  }));
  if (!stops.length) throw new Error("Nel .csv non trovo tappe: niente è stato scritto.");
  return { kind: "csv-tappe", exportedAt: "", trips: [{ id: "", revision: 0,
    trip: { title: "Tappe da foglio", stops } }] };
}
export function importPreview(current, incoming) {
  const cur = tripCounts(current || {});
  const inc = tripCounts(incoming || {});
  const rows = Object.keys(cur).map((k) => ({ key: k, current: cur[k], incoming: inc[k] }));
  const conflicts = [];
  if (incoming?.title && current?.title && String(incoming.title) !== String(current.title)) {
    conflicts.push(`Titolo diverso: qui «${current.title}», nel file «${incoming.title}»`);
  }
  if ((incoming?.start || incoming?.end) &&
      (String(incoming.start || "") !== String(current?.start || "") ||
       String(incoming.end || "") !== String(current?.end || ""))) {
    conflicts.push("Date diverse da quelle di questo viaggio");
  }
  let sameIdDifferent = 0;
  for (const [field] of IMPORT_COLLECTIONS) {
    const byId = new Map((current?.[field] || []).filter((r) => r?.id).map((r) => [String(r.id), r]));
    for (const row of incoming?.[field] || []) {
      const old = row?.id ? byId.get(String(row.id)) : null;
      if (old && String(old.title || old.name || "") !== String(row.title || row.name || "")) sameIdDifferent += 1;
    }
  }
  if (sameIdDifferent) {
    conflicts.push(`${sameIdDifferent} voci con lo stesso codice ma nome diverso: con «Unisci» tengo quelle di qui, non le sovrascrivo`);
  }
  const merged = mergeImportedTrip(current || {}, incoming || {}, () => "anteprima");
  return { rows, conflicts, currentCounts: cur, incomingCounts: inc,
    added: merged.added, addedTotal: Object.values(merged.added).reduce((s, n) => s + n, 0) };
}
export function mergeImportedTrip(current, incoming, idFor = () => "") {
  const next = clone(current) || {};
  const inc = clone(incoming) || {};
  const added = {};
  for (const [field, label] of IMPORT_COLLECTIONS) {
    if (!Array.isArray(next[field])) next[field] = [];
    const have = new Set(next[field].map(entityKey));
    let n = 0;
    for (const row of Array.isArray(inc[field]) ? inc[field] : []) {
      if (!row || typeof row !== "object" || have.has(entityKey(row))) continue;
      const copy = { ...row };
      if (field === "expenses" && !copy.payer && next.members?.[0]?.id) {
        copy.payer = String(next.members[0].id);
        copy.shares = fairShares(Math.trunc(Number(copy.amountCents ?? copy.amount) || 0),
          next.members.map((m) => String(m.id)));
      }
      if (field === "expenses" && copy.amountCents != null && copy.amount == null) copy.amount = copy.amountCents;
      next[field].push(copy);
      have.add(entityKey(copy));
      n += 1;
    }
    added[label] = n;
  }
  next.meta = { ...(next.meta || {}) };
  const metaLists = [
    ["polls", "votazioni"], ["prepReminders", "promemoria"],
    ["usefulPhrases", "frasi"], ["eventDocumentLinks", "documenti"],
  ];
  for (const [field, label] of metaLists) {
    if (!Array.isArray(next.meta[field])) next.meta[field] = [];
    const have = new Set(next.meta[field].map(entityKey));
    let n = 0;
    for (const row of Array.isArray(inc.meta?.[field]) ? inc.meta[field] : []) {
      if (!row || typeof row !== "object" || have.has(entityKey(row))) continue;
      next.meta[field].push(row); have.add(entityKey(row)); n += 1;
    }
    added[label] = (added[label] || 0) + n;
  }
  const incMemories = Array.isArray(inc.meta?.archive?.memories) ? inc.meta.archive.memories : [];
  if (incMemories.length) {
    next.meta.archive = { ...(next.meta.archive || {}) };
    if (!Array.isArray(next.meta.archive.memories)) next.meta.archive.memories = [];
    const have = new Set(next.meta.archive.memories.map(entityKey));
    let n = 0;
    for (const row of incMemories) {
      if (!row || have.has(entityKey(row))) continue;
      next.meta.archive.memories.push(row); have.add(entityKey(row)); n += 1;
    }
    added.ricordi = n;
  }
  const incLines = Array.isArray(inc.meta?.preventivo?.lines) ? inc.meta.preventivo.lines : [];
  if (incLines.length) {
    const curLines = Array.isArray(next.meta.preventivo?.lines) ? next.meta.preventivo.lines : [];
    const have = new Set(curLines.map(entityKey));
    const fresh = incLines.filter((l) => l && !have.has(entityKey(l)));
    if (fresh.length) {
      const mergedTrip = withPreventivoLines(next, [...curLines, ...fresh]);
      next.meta.preventivo = mergedTrip.meta.preventivo;
    }
    added["voci preventivo"] = fresh.length;
  }
  if (!String(next.notes || "").trim() && String(inc.notes || "").trim()) next.notes = inc.notes;
  return { trip: next, added };
}

/* Modelli viaggio: pronti + tuoi (sul telefono), applicati unendo. */
export const BUILTIN_TEMPLATES = [
  { id: "congresso-ghana", title: "Congresso Ghana", days: 14, destination: "Accra, Ghana",
    notes: "Accra, 31/07/2027 – 13/08/2027. Lista con scadenze, cedi (GHS) e risparmio verso 2.250 €. Date modificabili.",
    checklist: ["Passaporto valido", "Visto da verificare", "Vaccini e profilassi col medico",
      "Assicurazione viaggio", "Documenti congresso", "SIM digitale o roaming",
      "Trasferimenti aeroporto", "Contanti in cedi", "Valigia caldo e umidità", "Telefono pronto senza connessione"],
    stops: [], preventivoLines: [] },
  { id: "congresso", title: "Congresso / evento", days: 5, destination: "",
    notes: "Hotel vicino alla sede, trasferimenti e compagni.",
    checklist: ["Badge / biglietto evento", "Biglietti viaggio", "Hotel confermato", "eSIM (SIM digitale) / roaming"],
    stops: [], preventivoLines: [] },
  { id: "weekend", title: "Weekend fuori porta", days: 3, destination: "",
    notes: "Ritmi leggeri, 1–2 tappe al giorno.",
    checklist: ["Alloggio", "Trasporto", "Lista posti da vedere"], stops: [], preventivoLines: [] },
  { id: "road", title: "Viaggio in auto", days: 8, destination: "",
    notes: "Tappe guida, pause, rifornimenti.",
    checklist: ["Auto / noleggio", "Assicurazione", "Mappe senza connessione", "Perni di ricarica"],
    stops: [], preventivoLines: [] },
];
export function tripTemplateFromTrip(trip, name, id, atIso = "") {
  const title = String(name || "").trim().slice(0, 80);
  if (!title) throw new Error("Scrivi un nome per il modello, ad esempio «Weekend al mare».");
  const start = isIsoDay(trip?.start) ? trip.start : "";
  const offset = (day) => start && isIsoDay(day)
    ? Math.max(0, Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) / 86400000)) : 0;
  return { id: String(id || `modello-${Date.now().toString(36)}`), title,
    destination: String(trip?.destination || "").slice(0, 160),
    days: Math.max(1, tripDayList(trip).length || 1),
    notes: String(trip?.notes || "").slice(0, 2000),
    checklist: (trip?.checklist || []).map((c) => String(c?.title || c?.text || "").trim()).filter(Boolean).slice(0, 100),
    stops: (trip?.stops || []).map((s) => ({ title: String(s?.title || "").slice(0, 140),
      dayOffset: offset(String(s?.day || s?.date || "").slice(0, 10)),
      time: itemTime(s), category: String(s?.category || "Visita").slice(0, 40),
      address: String(s?.address || "").slice(0, 300) })).filter((s) => s.title).slice(0, 200),
    preventivoLines: preventivoLinesView(trip).lines.map((l) => ({
      title: l.title, category: l.category, qty: l.qty || 1, unitCents: l.unitCents,
      totalCents: l.totalCents, status: l.status })).slice(0, 100),
    savedAt: atIso || new Date().toISOString() };
}
export function sanitizeSavedTemplates(list) {
  return (Array.isArray(list) ? list : [])
    .filter((t) => t && typeof t === "object" && String(t.title || "").trim())
    .map((t) => ({ ...t, id: String(t.id || ""), title: String(t.title).slice(0, 80),
      checklist: Array.isArray(t.checklist) ? t.checklist : [],
      stops: Array.isArray(t.stops) ? t.stops : [],
      preventivoLines: Array.isArray(t.preventivoLines) ? t.preventivoLines : [] }))
    .slice(0, 30);
}
export function applyTripTemplate(trip, template, idFor = () => "") {
  if (!template || typeof template !== "object") throw new Error("Modello non trovato. Ricarica e riprova.");
  const next = clone(trip) || {};
  const added = { tappe: 0, lista: 0, "voci preventivo": 0 };
  const start = isIsoDay(next.start) ? next.start : "";
  const dayFor = (offset) => {
    if (!start) return "";
    const d = new Date(Date.parse(`${start}T12:00:00Z`) + Math.max(0, Number(offset) || 0) * 86400000);
    return d.toISOString().slice(0, 10);
  };
  if (!Array.isArray(next.stops)) next.stops = [];
  const haveStops = new Set(next.stops.map((s) =>
    `${String(s?.title || "").trim().toLowerCase()}|${String(s?.day || s?.date || "").slice(0, 10)}`));
  for (const s of template.stops || []) {
    const day = dayFor(s.dayOffset);
    const key = `${String(s.title || "").trim().toLowerCase()}|${day}`;
    if (!s.title || haveStops.has(key)) continue;
    next.stops.push({ id: String(idFor() || `stop-${Date.now().toString(36)}-${added.tappe}`),
      title: String(s.title).slice(0, 140), ...(day ? { day } : {}),
      ...(s.time ? { time: s.time } : {}), category: String(s.category || "Visita"),
      ...(s.address ? { address: s.address } : {}) });
    haveStops.add(key); added.tappe += 1;
  }
  if (!Array.isArray(next.checklist)) next.checklist = [];
  const haveCheck = new Set(next.checklist.map((c) => String(c?.title || c?.text || "").trim().toLowerCase()));
  for (const title of template.checklist || []) {
    const clean = String(title || "").trim();
    if (!clean || haveCheck.has(clean.toLowerCase())) continue;
    next.checklist.push({ id: String(idFor() || `check-${Date.now().toString(36)}-${added.lista}`),
      title: clean, done: false });
    haveCheck.add(clean.toLowerCase()); added.lista += 1;
  }
  const lines = (template.preventivoLines || []).map((l, i) => ({
    id: String(idFor() || `prev-${Date.now().toString(36)}-${i}`),
    title: String(l.title || "Voce preventivo"), category: String(l.category || "Altre voci"),
    qty: Number(l.qty) || 1, unitCents: Math.trunc(Number(l.unitCents) || 0),
    totalCents: Math.trunc(Number(l.totalCents) || 0), status: String(l.status || "") }));
  if (lines.length) {
    const cur = Array.isArray(next.meta?.preventivo?.lines) ? next.meta.preventivo.lines : [];
    const have = new Set(cur.map(entityKey));
    const fresh = lines.filter((l) => !have.has(entityKey(l)));
    if (fresh.length) {
      const merged = withPreventivoLines(next, [...cur, ...fresh]);
      next.meta = merged.meta;
    }
    added["voci preventivo"] = fresh.length;
  }
  if (template.notes && !String(next.notes || "").includes(String(template.notes).slice(0, 60))) {
    next.notes = [next.notes, template.notes].filter(Boolean).join("\n");
  }
  if (!next.destination && template.destination) next.destination = template.destination;
  if (!next.end && start && Number(template.days) > 0) next.end = dayFor(Number(template.days) - 1);
  return { trip: next, added };
}

export function memoriesSummaryText(trip) {
  const stats = tripStats(trip);
  const view = memoriesView(trip);
  const lines = [`${trip?.title || "Il mio viaggio"}${trip?.destination ? ` — ${trip.destination}` : ""}`,
    trip?.start && trip?.end ? `${trip.start} – ${trip.end}` : "",
    `Spesa registrata: ${formatEuroCents(stats.spentCents)} (${formatEuroCents(stats.perPersonCents)} a persona, ${formatEuroCents(stats.perDayCents)} al giorno)`,
    `${stats.counts.stops} tappe · ${stats.counts.bookings} prenotazioni · ${stats.counts.expenses} spese`,
    ...stats.categories.map((c) => `- ${c.label}: ${formatEuroCents(c.cents)}`),
    view.diary ? `\nDiario:\n${view.diary}` : "",
    ...view.memories.map((m) => `- ${m.day ? `${m.day} ` : ""}${m.text || "Foto del viaggio"}`),
  ].filter(Boolean);
  return lines.join("\n");
}

/* ---------- Pacchetto A: condivisione chiara (20261228l) ----------
 * Classificazione vera, da dove vive ogni cosa:
 * - Gruppo: nel viaggio online, chi ha un invito lo riceve.
 * - Solo tu: nel viaggio online ma il server NON lo manda agli
 *   invitati (risparmio, assicurazione, promemoria tuoi).
 * - Solo questo telefono: localStorage, non parte mai (lista,
 *   budget, documenti/pin personali, prenotazioni personali,
 *   modelli tuoi, note personali). */
export const VIS_LABELS = { gruppo: "Gruppo", soloTu: "Solo tu", telefono: "Solo questo telefono" };
export const PERSONAL_META_FIELDS = ["savings", "insurance", "prepReminders", "roles", "blockedMembers", "offlinePrep", "ghanaReflux"];
export const ENTITY_VISIBILITY = [
  ["Tappe e mappa", "gruppo"], ["Prenotazioni del viaggio", "gruppo"],
  ["Spese, saldi e rimborsi", "gruppo"], ["Preventivo dettagliato", "gruppo"],
  ["Compagni e votazioni", "gruppo"], ["Documenti e link condivisi", "gruppo"],
  ["Note del viaggio", "gruppo"], ["Luoghi salvati", "gruppo"],
  ["Frasi utili", "gruppo"], ["Ricordi e diario", "gruppo"], ["Copertina", "gruppo"],
  ["Cibo in Ghana: lista, foto e consigli generali", "gruppo"],
  ["Vaccini Ghana: cose da fare in Lista", "gruppo"],
  ["Risparmio", "soloTu"], ["Assicurazione (polizza)", "soloTu"], ["Promemoria tuoi", "soloTu"],
  ["Consigli reflusso sul cibo", "soloTu"],
  ["Lista e valigia", "telefono"], ["Budget", "telefono"],
  ["Documenti personali e pin personali", "telefono"],
  ["Prenotazioni personali", "telefono"], ["Note personali", "telefono"],
  ["I tuoi modelli", "telefono"], ["Prova senza account", "telefono"],
];
// Copia per invitato/anteprima amico: niente dati personali.
// Non cancella niente dall'originale: filtra solo questa copia.
export function friendPreviewTrip(trip) {
  const next = clone(trip) || {};
  next.budget = 0;
  next.checklist = [];
  next.meta = { ...(next.meta || {}) };
  for (const f of PERSONAL_META_FIELDS) delete next.meta[f];
  if (Array.isArray(next.meta.pinnedDocs)) {
    next.meta.pinnedDocs = next.meta.pinnedDocs.filter((k) => !String(k).startsWith("personal:"));
  }
  return next;
}
export function invitePreview(name = "", role = "viewer", days = 30) {
  const who = String(name || "").trim() || "Questa persona";
  const editor = role === "editor";
  const d = [7, 30, 90].includes(Number(days)) ? Number(days) : 30;
  return {
    who, role: editor ? "editor" : "viewer", days: d,
    roleLabel: editor ? "Può modificare" : "Sola lettura",
    vedra: [
      "Itinerario, tappe e mappa",
      "Prenotazioni e documenti condivisi col gruppo",
      "Spese del gruppo, saldi e rimborsi",
      "Preventivo dettagliato, compagni e votazioni",
      "Note del viaggio, luoghi salvati, frasi utili, ricordi e diario",
      "Cibo in Ghana: lista, foto e consigli generali (se il viaggio è in Ghana)",
      "Vaccini Ghana in Lista: cose da fare per prepararsi (se il viaggio è in Ghana)",
      editor ? "Può aggiungere e modificare tappe, prenotazioni, spese e gli altri contenuti del gruppo"
        : "Può votare nelle votazioni aperte",
    ],
    nonVedra: [
      "La tua lista e valigia e il tuo budget (solo questo telefono)",
      "Documenti personali, pin personali e prenotazioni personali",
      "Il tuo risparmio, la tua assicurazione e i tuoi promemoria",
      "I tuoi consigli personali sul reflusso per il cibo",
      "I tuoi modelli e le tue note personali",
      editor ? "Non può gestire compagni, ruoli e inviti: quelli restano a te"
        : "Non può modificare niente: legge e vota soltanto",
    ],
    scadenza: `Il link scade tra ${d} giorni e puoi revocarlo quando vuoi da Gruppo.`,
  };
}
const escLib = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function visBadge(kind) {
  const label = VIS_LABELS[kind] || VIS_LABELS.gruppo;
  return ` <span class="pv-nv-vis" data-vis="${escLib(kind)}">${escLib(label)}</span>`;
}
export function invitePreviewHtml(name, role, days) {
  const p = invitePreview(name, role, days);
  const list = (rows) => `<ul>${rows.map((r) => `<li>${escLib(r)}</li>`).join("")}</ul>`;
  return `<div class="pv-nv-invite-preview" data-nv-invite-preview aria-live="polite">
    <p><strong>Anteprima prima di inviare:</strong> ${escLib(p.who)} · ${escLib(p.roleLabel)} · ${escLib(p.scadenza)}</p>
    <p><strong>${escLib(p.who)} vedrà:</strong></p>${list(p.vedra)}
    <p><strong>${escLib(p.who)} non vedrà:</strong></p>${list(p.nonVedra)}
  </div>`;
}
// Scelta esplicita nei form dove entrambe le strade esistono davvero.
export function scopeChoiceHtml({ personal = "Solo per me", shared = "Condividi col gruppo",
  personalNote = "", sharedNote = "", checked = "personale" } = {}) {
  const radio = (value, title, note) => `<label class="pv-nv-scope">
      <input type="radio" name="scope" value="${value}" ${checked === value ? "checked" : ""}>
      <span><strong>${escLib(title)}</strong>${note ? `<small>${escLib(note)}</small>` : ""}</span></label>`;
  return `<fieldset class="pv-nv-scopes"><legend>Chi lo vede?</legend>
    ${radio("personale", personal, personalNote)}${radio("condiviso", shared, sharedNote)}</fieldset>`;
}
// Sezione Gruppo in alto: chi può vedere, invito guidato, vecchi link.
export function previewBannerHtml(role) {
  const editor = role === "editor";
  return `<section class="pv-nv-preview-banner" role="status" aria-label="Anteprima come un amico">
    <p><strong>Anteprima come un amico · ${editor ? "Può modificare" : "Sola lettura"}</strong><br>
    Stai guardando il viaggio come lo vedrebbe un invitato, senza uscire dal tuo account.
    I tuoi dati personali sono nascosti${editor ? " e niente viene salvato davvero" : " e le modifiche sono disattivate"}.</p>
    <div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv="preview-exit">Esci dall'anteprima</button>
    <button type="button" data-nv="preview-${editor ? "viewer" : "editor"}">Vedi come ${editor ? "sola lettura" : "può modificare"}</button></div>
  </section>`;
}
export function invitesSectionHtml(ctx = {}) {
  const trip = ctx.trip || {};
  const memberName = (id) => (trip.members || []).find((m) => String(m.id) === String(id))?.name || "Compagno";
  const dateIt = (iso) => { try { return new Date(iso).toLocaleDateString("it-IT"); } catch { return ""; } };
  if (ctx.personalRole) {
    const viewer = ctx.personalRole === "viewer";
    return `<h3 class="pv-nv-h2">Chi può vedere questo viaggio</h3>
      <section class="pv-nv-sheet" aria-label="Il tuo permesso">
      <p>${visBadge("gruppo")} <strong>${viewer ? "Sola lettura" : "Può modificare"}</strong></p>
      <p>${viewer ? "Il tuo invito è in sola lettura: guardi il viaggio del gruppo e voti nelle votazioni, ma non modifichi altro."
        : "Il tuo invito personale ti permette di modificare i contenuti del gruppo. Solo chi ha creato il viaggio gestisce compagni, ruoli e inviti."}
      ${ctx.personalExpiresAt ? ` Scade il ${escLib(dateIt(ctx.personalExpiresAt))}.` : ""}</p>
      <p class="pv-nv-note">Lista, budget, documenti personali, risparmio e assicurazione del proprietario non ti vengono mandati.</p></section>`;
  }
  if (!ctx.isOwner) return "";
  const invites = ctx.invites;
  const draft = ctx.draft || { name: "", role: "viewer", days: 30, memberId: "" };
  const active = Array.isArray(invites) ? invites.filter((i) => !i.expired) : [];
  const whoRows = [
    `<div class="pv-nv-card" role="article"><strong>Tu · proprietario</strong>
      <span class="pv-nv-meta">Vedi e modifichi tutto, gestisci compagni e inviti.</span></div>`,
    ...(invites === null ? [`<p class="pv-nv-note">Leggo gli inviti…</p>`]
      : invites.length ? invites.map((inv) => `<div class="pv-nv-docrow">
          <div class="pv-nv-card" role="article"><strong>${escLib(inv.name)}</strong>
          <span class="pv-nv-meta">${inv.role === "editor" ? "Può modificare" : "Sola lettura"}${inv.expiresAt ? ` · scade il ${escLib(dateIt(inv.expiresAt))}` : " · senza scadenza (vecchio invito)"}${inv.expired ? " · SCADUTO" : ""}${inv.memberId ? ` · collegato a ${escLib(memberName(inv.memberId))}` : ""}</span></div>
          <button type="button" class="pv-nv-pin" data-nv-revoke="${escLib(inv.id)}">Revoca</button></div>`).join("")
      : [`<p class="pv-nv-note">Nessun invito personale attivo: per ora lo vedi solo tu${ctx.rotation?.active ? " (vecchi link revocati)" : ""}.</p>`]),
  ].join("");
  const roleRadio = (value, title, note) => `<label class="pv-nv-scope">
    <input type="radio" name="role" value="${value}" ${draft.role === value ? "checked" : ""}>
    <span><strong>${title}</strong><small>${note}</small></span></label>`;
  const dayRadio = (d) => `<label class="pv-nv-scope">
    <input type="radio" name="days" value="${d}" ${Number(draft.days) === d ? "checked" : ""}>
    <span><strong>${d} giorni</strong></span></label>`;
  return `<h3 class="pv-nv-h2">Chi può vedere questo viaggio</h3>
    <section class="pv-nv-sheet" aria-label="Chi può vedere questo viaggio">
      ${whoRows}
      ${ctx.invitesError ? `<p class="pv-nv-note" role="alert">${escLib(ctx.invitesError)}</p>
        <div class="pv-nv-row"><button type="button" data-nv="invites-retry">Riprova inviti</button></div>` : ""}
      <p class="pv-nv-note">Un compagno in elenco senza invito personale non entra nel viaggio: gli serve il suo link qui sotto.</p>
      <h3>Vedi come un amico</h3>
      <p>Anteprima sul tuo telefono, senza uscire dal tuo account: i tuoi dati personali spariscono dalla vista.</p>
      <div class="pv-nv-row">
        <button type="button" data-nv="preview-viewer">Vedi come sola lettura</button>
        <button type="button" data-nv="preview-editor">Vedi come può modificare</button>
      </div>
    </section>
    <h3 class="pv-nv-h2">Invita compagni</h3>
    <section class="pv-nv-sheet" aria-label="Inviti personali">
      <p>Ogni compagno riceve un <strong>link personale</strong> con permesso, scadenza e revoca. Mai la chiave totale del viaggio.</p>
      <form data-nv-invite-form aria-label="Crea invito personale">
        <p><strong>1 · Chi inviti?</strong></p>
        <label for="pv-nv-inv-name" style="display:block;font-weight:700;margin:12px 0 6px">Nome del compagno</label>
        <input id="pv-nv-inv-name" class="pv-nv-invite-link" name="name" maxlength="80" required placeholder="Es. Luca" value="${escLib(draft.name || "")}">
        <label for="pv-nv-inv-member" style="display:block;font-weight:700;margin:12px 0 6px">Collega a un compagno già in elenco (per voto e spese)</label>
        <select id="pv-nv-inv-member" class="pv-nv-invite-link" name="memberId">
          <option value="">Automatico dal nome</option>
          ${(trip.members || []).map((m) => `<option value="${escLib(m.id)}" ${String(draft.memberId || "") === String(m.id) ? "selected" : ""}>${escLib(m.name || m.username || "Compagno")}</option>`).join("")}
        </select>
        <p><strong>2 · Cosa può fare?</strong></p>
        <div class="pv-nv-scopes" role="radiogroup" aria-label="Permesso">
          ${roleRadio("viewer", "Sola lettura", "Legge il viaggio del gruppo e vota. Non modifica altro.")}
          ${roleRadio("editor", "Può modificare", "Modifica tappe, prenotazioni, spese e contenuti del gruppo. Non gestisce compagni e inviti.")}
        </div>
        <p><strong>3 · Per quanto tempo?</strong></p>
        <div class="pv-nv-scopes" role="radiogroup" aria-label="Scadenza del link">
          ${dayRadio(7)}${dayRadio(30)}${dayRadio(90)}
        </div>
        <p><strong>4 · Controlla prima di inviare</strong></p>
        ${invitePreviewHtml(draft.name, draft.role, draft.days)}
        <div class="pv-nv-row"><button type="submit" class="pv-nv-primary" ${ctx.inviteBusy ? "disabled" : ""}>Crea link personale</button></div>
      </form>
      ${ctx.inviteLink ? `<label for="pv-nv-inv-link" style="display:block;font-weight:700;margin:14px 0 6px">Link personale creato: mandalo solo a questa persona</label>
        <input id="pv-nv-inv-link" class="pv-nv-invite-link" readonly value="${escLib(ctx.inviteLink)}">
        <div class="pv-nv-row">
          <button type="button" class="pv-nv-primary" data-nv="invite-share">Condividi link</button>
          <button type="button" data-nv="invite-copy">Copia link</button>
        </div>` : ""}
      <h3 style="margin-top:18px">Vecchi link con la chiave totale</h3>
      ${ctx.rotation?.active ? `<p class="pv-nv-note">Chiave già cambiata${ctx.rotation.rotatedAt ? ` il ${escLib(dateIt(ctx.rotation.rotatedAt))}` : ""}: i link vecchi non funzionano più. Gli inviti personali qui sopra restano validi.</p>` : `<p class="pv-nv-note">Se in passato hai mandato un link con la chiave totale, chi lo ha può ancora modificare tutto. Cambiando chiave, quei link smettono di funzionare subito.</p>`}
      ${ctx.rotationConfirm ? `<section class="pv-nv-sheet" aria-label="Conferma cambio chiave">
        <p><strong>Prima di confermare, ecco cosa succede:</strong></p>
        <ul>
          <li>I vecchi link con la chiave totale e quelli di sola lettura <strong>smettono di funzionare subito</strong>.</li>
          <li>Tu resti dentro: questo telefono viene aggiornato da solo, dati e viaggio intatti.</li>
          <li>Gli inviti personali attivi (${active.length}) <strong>restano validi</strong>, con gli stessi permessi e scadenze.</li>
          <li>Su un altro tuo telefono apri il viaggio dall'account dopo la sincronizzazione: i vecchi link salvati lì non funzioneranno.</li>
          <li>Non si torna alla vecchia chiave: se serve, potrai cambiare chiave di nuovo.</li>
        </ul>
        <div class="pv-nv-row">
          <button type="button" class="pv-nv-primary" data-nv="rotate-confirm" ${ctx.rotationBusy ? "disabled" : ""}>${ctx.rotationBusy ? "Cambio chiave…" : "Sì, cambia chiave e revoca i vecchi link"}</button>
          <button type="button" data-nv="rotate-cancel" ${ctx.rotationBusy ? "disabled" : ""}>Annulla</button>
        </div>
      </section>` : `<div class="pv-nv-row"><button type="button" data-nv="rotate-keys">${ctx.rotation?.active ? "Cambia di nuovo la chiave" : "Cambia chiave e revoca i vecchi link"}</button></div>`}
    </section>`;
}
