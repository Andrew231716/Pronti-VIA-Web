// Struttura a 4 aree (fase 2 semplificazione, 2026-12-16).
// Logica pura: barra, sezioni viaggio, mappa vecchia -> nuova posizione
// di ogni funzione, contesto Pronty, vecchi hash/sezioni.

export const AREAS = [
  { id: "home", label: "Inizio" },
  { id: "trip", label: "Viaggio" },
  { id: "hub", label: "Gruppo" },
  { id: "more", label: "Altro" },
];

// Le cinque sezioni del viaggio. "overview" e "lista" sono i nomi nuovi:
// lista = la vecchia Valigia (packing nella SPA).
export const TRIP_SECTIONS = [
  { id: "overview", label: "Panoramica", spa: null },
  { id: "itinerary", label: "Itinerario", spa: "itinerary" },
  { id: "bookings", label: "Prenotazioni", spa: "bookings" },
  { id: "expenses", label: "Spese", spa: "expenses" },
  { id: "lista", label: "Lista", spa: "packing" },
];

// Prepara / In viaggio filtra le sezioni sensate per momento.
export const PHASE_SECTIONS = {
  prep: ["overview", "itinerary", "bookings", "lista"],
  trip: ["overview", "itinerary", "bookings", "expenses"],
};

// Sezioni SPA secondarie: non piu' schede visibili, vivono in
// «Altri strumenti» raggruppate per compito.
export const SECONDARY_SECTIONS = ["explore", "places", "preventivo", "insurance", "documents", "notes"];

// Mappa completa: ogni funzione nota ha UNA entrata nella nuova struttura.
// kind: section = sezione SPA da aprire; ux = azione menu esistente;
// area = area della barra; settings = dentro Altro > Impostazioni.
export const FUNCTION_MAP = [
  { id: "explore", label: "Esplora", group: "Organizza", kind: "section", target: "explore", from: "Viaggio > scheda Esplora" },
  { id: "places", label: "Luoghi salvati", group: "Organizza", kind: "section", target: "places", from: "Viaggio > scheda Luoghi" },
  { id: "notes", label: "Note", group: "Organizza", kind: "section", target: "notes", from: "Viaggio > scheda Note" },
  { id: "search", label: "Cerca nel viaggio", group: "Organizza", kind: "ux", target: "search", from: "Impostazioni viaggio > Strumenti" },
  { id: "import-event", label: "Aggiungi da file", group: "Organizza", kind: "ux", target: "import-event", from: "Impostazioni viaggio / Altri strumenti" },
  { id: "templates", label: "Modello viaggio", group: "Organizza", kind: "ux", target: "templates", from: "Altri strumenti" },
  { id: "checklist", label: "Lista partenza", group: "Organizza", kind: "ux", target: "checklist", from: "Impostazioni viaggio" },
  { id: "activity", label: "Attività recente", group: "Organizza", kind: "ux", target: "activity", from: "Altri strumenti" },
  { id: "documents", label: "Documenti", group: "Documenti e sicurezza", kind: "section", target: "documents", from: "Viaggio > scheda Documenti" },
  { id: "insurance", label: "Assicurazione", group: "Documenti e sicurezza", kind: "section", target: "insurance", from: "Viaggio > scheda Assicurazione" },
  { id: "offline-prep", label: "Prepara per offline", group: "Documenti e sicurezza", kind: "ux", target: "offline-prep", from: "Impostazioni viaggio / Altri strumenti" },
  { id: "summary-pdf", label: "Riepilogo stampabile", group: "Documenti e sicurezza", kind: "ux", target: "summary-pdf", from: "Impostazioni viaggio / Altri strumenti" },
  { id: "preventivo", label: "Preventivo del viaggio", group: "Soldi", kind: "section", target: "preventivo", from: "Viaggio > scheda Preventivo" },
  { id: "compare", label: "Preventivo e spese", group: "Soldi", kind: "ux", target: "compare", from: "Impostazioni viaggio > Strumenti" },
  { id: "savings", label: "Risparmio", group: "Soldi", kind: "ux", target: "savings", from: "Impostazioni viaggio / Altri strumenti" },
  { id: "revisions", label: "Versioni locali", group: "Strumenti", kind: "ux", target: "revisions", from: "Altri strumenti" },
  { id: "export", label: "Scarica testo", group: "Strumenti", kind: "ux", target: "export", from: "Altri strumenti" },
  { id: "companions", label: "Compagni", group: "Gruppo", kind: "area", target: "hub", from: "Impostazioni viaggio > Compagni" },
  { id: "invite", label: "Inviti", group: "Gruppo", kind: "area", target: "hub", from: "Impostazioni viaggio > Invita" },
  { id: "polls", label: "Votazioni", group: "Gruppo", kind: "area", target: "hub", from: "Gruppo > Votazioni" },
  { id: "balances", label: "Saldi e rimborsi", group: "Gruppo", kind: "section", target: "expenses", from: "Viaggio > Spese (saldi)" },
  { id: "budget", label: "Preventivo generale", group: "Altro", kind: "area", target: "more", from: "Altro > Preventivo" },
  { id: "settings", label: "Impostazioni", group: "Altro", kind: "area", target: "more", from: "Altro > Impostazioni" },
  { id: "profile", label: "Profilo", group: "Altro", kind: "area", target: "more", from: "Altro > Profilo" },
  { id: "backup", label: "Copia di sicurezza, scarica/carica dati", group: "Altro", kind: "settings", target: "sync-settings", from: "Impostazioni viaggio / Gruppo" },
  { id: "appearance", label: "Aspetto e grandezza testo", group: "Altro", kind: "settings", target: "settings", from: "Impostazioni" },
];

export const TOOL_GROUPS = ["Organizza", "Documenti e sicurezza", "Soldi", "Strumenti"];

// Vecchi nomi di sezione/hash -> nuova destinazione.
const OLD_SECTION_ALIASES = {
  valigia: "lista",
  packing: "lista",
  lista: "lista",
  panoramica: "overview",
  overview: "overview",
  itinerario: "itinerary",
  prenotazioni: "bookings",
  spese: "expenses",
  esplorare: "explore",
  luoghi: "places",
  documenti: "documents",
  assicurazione: "insurance",
  note: "notes",
};

export function resolveSection(name) {
  const key = String(name || "").trim().toLowerCase();
  if (!key) return null;
  if (OLD_SECTION_ALIASES[key]) return OLD_SECTION_ALIASES[key];
  if (TRIP_SECTIONS.some((s) => s.id === key)) return key;
  if (SECONDARY_SECTIONS.includes(key)) return key;
  return null;
}

// Vecchi hash (#ai, #trips, #hub, #more, #section=valigia...) -> area/sezione.
export function resolveOldHash(hash) {
  const raw = String(hash || "").replace(/^#/, "");
  const params = new URLSearchParams(raw);
  const section = resolveSection(params.get("section") || params.get("tab") || params.get("sezione"));
  if (section) return { area: "trip", section };
  const plain = raw.split(/[&=?]/)[0].toLowerCase();
  if (plain === "ai" || plain === "pronty") return { area: "trip", pronty: true };
  if (plain === "trips" || plain === "viaggi" || plain === "trip" || plain === "viaggio") return { area: "trip" };
  if (plain === "hub" || plain === "gruppo") return { area: "hub" };
  if (plain === "more" || plain === "altro") return { area: "more" };
  if (plain === "home" || plain === "inizio") return { area: "home" };
  return null;
}

// Area attiva per schermata: vecchi nomi barra inclusi.
export function navForScreen(screen) {
  const key = String(screen || "").toLowerCase();
  if (["budget", "settings", "profile", "more", "altro"].includes(key)) return "more";
  if (["hub", "gruppo", "polls", "access", "stats", "archive"].includes(key)) return "hub";
  if (["trip", "trips", "viaggi", "viaggio", "ai", "pronty"].includes(key)) return "trip";
  return "home";
}

// Pronty contestuale: scheda giusta e domanda pronta per schermata.
export function prontyContext(screen) {
  const key = String(screen || "home").toLowerCase();
  const map = {
    home: { tab: "chiedi", prompt: "Aiutami a organizzare il prossimo viaggio: da cosa parto?" },
    overview: { tab: "chiedi", prompt: "Guarda questo viaggio: qual è la prossima cosa da fare?" },
    itinerary: { tab: "idee", prompt: "" },
    explore: { tab: "idee", prompt: "" },
    places: { tab: "idee", prompt: "" },
    bookings: { tab: "chiedi", prompt: "Controlla le mie prenotazioni: manca qualcosa per partire tranquillo?" },
    lista: { tab: "chiedi", prompt: "Aiutami con la lista: cosa manca da mettere in valigia?" },
    packing: { tab: "chiedi", prompt: "Aiutami con la lista: cosa manca da mettere in valigia?" },
    expenses: { tab: "chiedi", prompt: "Aiutami a tenere le spese del gruppo in ordine." },
    hub: { tab: "chiedi", prompt: "Proponi qualcosa da votare con il gruppo." },
    gruppo: { tab: "chiedi", prompt: "Proponi qualcosa da votare con il gruppo." },
  };
  return map[key] || map.home;
}

export function sectionsForPhase(phase) {
  return PHASE_SECTIONS[phase === "trip" ? "trip" : "prep"].slice();
}
