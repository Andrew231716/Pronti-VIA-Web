// Helper condivisi Pronti? VIA! (pulizia interna, 2026-12-16).
// Unica copia canonica delle piccole funzioni prima duplicate nelle suite
// (escapeHtml, lettura JSON, dedupe, chip salvataggio, candidati import lib,
// rinomine DOM semplici). account.js le espone come window.__pvShared prima
// di caricare le suite; le suite delegano qui e tengono solo un fallback
// minimo se caricate da sole. Logica pura: testabile senza DOM.

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function readJson(storage, key, fallback) {
  try {
    const v = JSON.parse(storage?.getItem(key) || "null");
    return v == null ? fallback : v;
  } catch {
    return fallback;
  }
}

export function writeJson(storage, key, value) {
  storage?.setItem(key, JSON.stringify(value));
}

// Candidati per importare un modulo lib/ sia dalla root sia da assets/
// (la copia servita delle suite sta in assets/: il percorso relativo da
// li' cercherebbe una cartella lib dentro assets, inesistente).
export function libImportCandidates(name, baseURI, stamp) {
  const q = stamp ? `?v=${stamp}` : "";
  const candidates = [
    `../lib/${name}${q}`,
    `./lib/${name}${q}`,
    `/lib/${name}${q}`,
  ];
  try {
    candidates.splice(2, 0, new URL(`lib/${name}${q}`, baseURI).href);
  } catch { /* baseURI non valido: restano gli altri candidati */ }
  return [...new Set(candidates)];
}

// Dedupe lista (valigia): chiave stabile per riga; le categorie note
// collassano su se stesse, le voci tengono sezione e stato fatto/aperto.
export const PACK_CATEGORIES = ["documenti", "abbigliamento", "igiene", "farmaci", "elettronica", "altro"];
export function dedupeRowKey(title, section, done) {
  const t = String(title || "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!t) return "";
  const s = String(section || "").toLowerCase();
  if (PACK_CATEGORIES.includes(t) && (!s || s === t)) return `cat:${t}`;
  return `${t}|${s}|${done ? "done" : "open"}`;
}

// Chip stato salvataggio in Inizio: etichetta + stato per il CSS.
export function saveStateChip(status) {
  const label = status || "In attesa di connessione";
  const icon = label === "Salvato online" ? "✓ " : label === "Salvato solo qui" ? "▣ " : "◷ ";
  const state = label === "Salvato online" ? "online" : label === "Salvato solo qui" ? "local" : "waiting";
  return { label, icon, state, text: icon + label };
}

// Rinomine DOM: nomi tecnici residui -> italiano semplice (solo testo).
export const SIMPLE_LABELS = [
  [/^Esporta KML per Google My Maps$/i, "Scarica luoghi per Google Maps"],
  [/^Esporta KML$/i, "Scarica luoghi"],
  [/^Esporta calendario$/i, "Scarica calendario"],
  [/^MAX\s*€\s*\/\s*PAX\s*\(FILTRO\)$/i, "Prezzo massimo a persona (€)"],
  [/^MAX\s*SCALI$/i, "Scali massimi"],
  [/^AEROPORTO PARTENZA$/i, "Aeroporto di partenza"],
  [/^Risultati live$/i, "Voli trovati"],
  [/^Cerca voli live$/i, "Cerca voli"],
  [/^Valigia$/i, "Lista"],
  [/^Spese di gruppo$/i, "Spese"],
];
export function simpleLabel(text) {
  const raw = String(text || "").trim();
  for (const [re, label] of SIMPLE_LABELS) if (re.test(raw)) return label;
  return null;
}
