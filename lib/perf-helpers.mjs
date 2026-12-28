// Fluidita' e schermate essenziali (fase 1, 2026-12-16).
// Logiche pure, testabili senza DOM: tetti di lavoro, liste a blocchi,
// azione principale per schermata e intenti che caricano le suite pesanti.

export const LIST_PAGE = 30;
export const MAX_MUTATION_OBSERVERS = 9;
export const MIN_INTERVAL_MS = 4000;

// Una schermata, un compito, un pulsante principale evidente.
export const PRIMARY_ACTIONS = {
  inizio: "Prossima cosa da fare",
  itinerario: "Aggiungi tappa",
  preventivo: "Apri il preventivo",
  prenotazioni: "Aggiungi prenotazione",
  valigia: "Aggiungi alla lista",
  spese: "Aggiungi spesa",
  gruppo: "Invita un compagno",
};

export function primaryActionFor(screen) {
  return PRIMARY_ACTIONS[String(screen || "").toLowerCase()] || null;
}

// Liste lunghe: primo blocco subito, resto solo su «Mostra tutti».
export function capList(items, { limit = LIST_PAGE, expanded = false } = {}) {
  const all = Array.isArray(items) ? items : [];
  const visible = expanded ? all : all.slice(0, Math.max(1, limit));
  return {
    visible,
    hiddenCount: all.length - visible.length,
    showAllLabel: all.length > visible.length ? `Mostra tutti (${all.length})` : null,
  };
}

// Tocchi che richiedono davvero le suite pesanti (Pronty, preventivo,
// spese, assicurazione, valigia): le carichiamo li', non all'avvio.
const EXTRA_INTENTS = [
  "cusco", "pronty", "preventivo", "spese", "assicurazione", "valigia",
  "lista partenza", "altri strumenti", "modello viaggio", "offline",
  "riepilogo stampabile", "risparmio", "esplora", "luoghi",
];

export function needsExtraSuites(label) {
  const text = String(label || "").toLowerCase();
  return EXTRA_INTENTS.some((word) => text.includes(word));
}

// «Mostra altro» ricordato per schermata, senza dati personali.
export function moreStateKey(screen) {
  return `pv-mostra-altro-${String(screen || "generale").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export function debounce(fn, wait = 120) {
  let timer = null;
  const wrapped = (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; fn(...args); }, wait);
  };
  wrapped.cancel = () => { if (timer) clearTimeout(timer); timer = null; };
  return wrapped;
}
