// Nuova schermata viaggio (Fase 0 + Fase 1, 2026-12-17).
// Logica pura e non distruttiva: legge il viaggio nel formato esistente,
// non cancella e non riscrive nulla da sola. Le modifiche producono una
// copia nuova del viaggio con gli stessi campi di prima (anche quelli che
// questa schermata non conosce), da salvare con il PUT esistente e la
// revisione corrente. Nessuna chiave dati vecchia viene rimossa.

export const NEW_EXPERIENCE_KEY = "pv-nuova-esperienza-v1";

// Colori per giorno: ciclici, leggibili in chiaro e in scuro.
export const DAY_COLORS = [
  "#007d82", "#e07a3f", "#5b7fd4", "#c2507a",
  "#4d9a51", "#8a63c9", "#c9a227", "#3f9db5",
];

// Inventario Fase 0: funzioni esistenti che restano raggiungibili.
// phase = fase del piano in cui la funzione entra nella nuova esperienza;
// finche' non ci entra, resta nella vecchia esperienza / Altri strumenti.
export const FUNCTION_INVENTORY = [
  { id: "itinerario", label: "Itinerario giorno per giorno", phase: 1 },
  { id: "mappa", label: "Mappa delle tappe", phase: 1 },
  { id: "pronty", label: "Pronty contestuale", phase: 1 },
  { id: "esplora", label: "Esplora", phase: 1 },
  { id: "luoghi", label: "Luoghi salvati", phase: 1 },
  { id: "note", label: "Note", phase: 1 },
  { id: "prenotazioni", label: "Prenotazioni nella linea del tempo", phase: 1 },
  { id: "spese", label: "Spese e saldi del gruppo", phase: 2 },
  { id: "gruppo", label: "Compagni, inviti e votazioni", phase: 2 },
  { id: "lista", label: "Valigia e lista partenza", phase: 2 },
  { id: "preventivo", label: "Preventivo generale e del viaggio", phase: 2 },
  { id: "risparmio-ghana", label: "Risparmio e modello Congresso Ghana", phase: 2 },
  { id: "assicurazione", label: "Assicurazione", phase: 2 },
  { id: "documenti", label: "Documenti del viaggio", phase: 2 },
  { id: "calendario", label: "Calendario ICS", phase: 2 },
  { id: "prova-senza-account", label: "Prova senza account", phase: 3 },
  { id: "offline", label: "Prepara per offline", phase: 3 },
  { id: "pdf", label: "Riepilogo stampabile PDF", phase: 3 },
  { id: "backup", label: "Copia di sicurezza scarica/carica", phase: 0 },
  { id: "versioni", label: "Versioni locali", phase: 3 },
  { id: "home-guidata", label: "Home guidata: prossima cosa da fare", phase: 3 },
  { id: "cerca", label: "Cerca nel viaggio", phase: 3 },
  { id: "import", label: "Aggiungi da file e modelli viaggio", phase: 3 },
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
  { key: NEW_EXPERIENCE_KEY, what: "Interruttore nuova schermata viaggio (nuovo)" },
];

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

export function isIsoDay(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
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
  const lat = Number(stop?.lat ?? stop?.latitude);
  const lng = Number(stop?.lng ?? stop?.lon ?? stop?.longitude);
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
  return {
    stops: len(trip?.stops),
    bookings: len(trip?.bookings),
    expenses: len(trip?.expenses),
    transfers: len(trip?.transfers),
    checklist: len(trip?.checklist),
    members: len(trip?.members),
  };
}

export function countsPreserved(before, after, { stopsDelta = 0 } = {}) {
  return (
    after.stops === before.stops + stopsDelta &&
    after.bookings === before.bookings &&
    after.expenses === before.expenses &&
    after.transfers === before.transfers &&
    after.checklist === before.checklist &&
    after.members === before.members
  );
}

const EDITABLE_STOP_FIELDS = ["title", "day", "time", "category", "address", "notes"];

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
