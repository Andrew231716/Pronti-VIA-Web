/**
 * Pacchetto offline e modello Congresso Ghana.
 * Logica pura e testabile: niente rete, niente banca, niente requisiti
 * ufficiali inventati. Le voci «da verificare» dicono di controllare la
 * fonte ufficiale, senza affermare cosa serve davvero.
 */

const DAY_MS = 86400000;

function dayMs(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function addDays(day, delta) {
  const ms = dayMs(day);
  if (ms == null) return "";
  return new Date(ms + delta * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(fromDay, toDay) {
  const a = dayMs(fromDay);
  const b = dayMs(toDay);
  if (a == null || b == null) return null;
  return Math.round((b - a) / DAY_MS);
}

export const GHANA_TEMPLATE = {
  id: "congresso-ghana",
  title: "Congresso Ghana",
  destination: "Accra, Ghana",
  start: "2027-07-31",
  end: "2027-08-13",
  currency: { base: "EUR", local: "GHS", localLabel: "cedi (GHS)" },
  savingsGoalEur: 2250,
  notes:
    "Congresso internazionale in Ghana. Date modificabili. " +
    "Le voci da verificare vanno controllate sulla fonte ufficiale.",
  // daysBefore: scadenza relativa alla partenza.
  preparation: [
    { label: "Passaporto: controlla la validità", daysBefore: 180, note: "Verifica sulla fonte ufficiale quanto deve restare valido." },
    { label: "Visto: verifica se serve e come richiederlo", daysBefore: 120, note: "Da verificare sulla fonte ufficiale. Nessun requisito è dato per certo qui." },
    { label: "Vaccini e profilassi: parlane col medico", daysBefore: 90, note: "Da verificare col medico e sulla fonte ufficiale." },
    { label: "Assicurazione viaggio", daysBefore: 60, note: "Controlla coperture e assistenza prima di partire." },
    { label: "Documenti del congresso", daysBefore: 45, note: "Badge, invito e indicazioni ricevute: salvali anche senza connessione." },
    { label: "SIM digitale (eSIM) o roaming", daysBefore: 30, note: "Confronta le offerte e controlla che il Ghana sia coperto." },
    { label: "Trasferimenti aeroporto, hotel e sede", daysBefore: 21, note: "Annota indirizzi e contatti di chi ti aspetta." },
    { label: "Contanti in cedi (GHS)", daysBefore: 7, note: "Decidi quanto portare in contanti e dove cambiare." },
    { label: "Valigia per clima caldo e umido", daysBefore: 5, note: "Abiti leggeri, pioggia possibile, scarpe comode." },
    { label: "Prepara il telefono per senza connessione", daysBefore: 2, note: "Usa «Prepara per offline» in questo viaggio." },
  ],
};

export function ghanaPreparation(startDay) {
  const start = startDay || GHANA_TEMPLATE.start;
  return GHANA_TEMPLATE.preparation.map((item) => ({
    label: item.label,
    note: item.note,
    due: addDays(start, -item.daysBefore),
    done: false,
  }));
}

/**
 * Applica il modello Ghana a un viaggio esistente senza cancellare dati:
 * date/destinazione impostate (modificabili dopo), liste unite senza
 * doppioni, risparmio manuale creato solo se assente.
 */
export function applyGhanaTemplate(trip, makeId) {
  const id = typeof makeId === "function" ? makeId : () => Math.random().toString(36).slice(2, 10);
  const next = { ...(trip || {}) };
  next.title = next.title && !/^(nuovo viaggio|viaggio|congresso \/ evento)$/i.test(String(next.title).trim())
    ? next.title
    : "Congresso Ghana";
  next.destination = GHANA_TEMPLATE.destination;
  next.start = GHANA_TEMPLATE.start;
  next.end = GHANA_TEMPLATE.end;
  next.notes = [next.notes, GHANA_TEMPLATE.notes].filter(Boolean).join("\n");

  const meta = { ...(next.meta && typeof next.meta === "object" ? next.meta : {}) };
  meta.template = GHANA_TEMPLATE.id;
  meta.currency = { ...GHANA_TEMPLATE.currency };
  if (!meta.savings || typeof meta.savings !== "object") {
    meta.savings = { savedEur: 0, goalEur: GHANA_TEMPLATE.savingsGoalEur, deadline: GHANA_TEMPLATE.start };
  }
  const prep = { ...(meta.preparation && typeof meta.preparation === "object" ? meta.preparation : {}) };
  const departure = Array.isArray(prep.departureChecklist) ? prep.departureChecklist.slice() : [];
  const known = new Set(departure.map((c) => String(c.label || c.title || "").toLowerCase()));
  for (const item of ghanaPreparation(next.start)) {
    if (!known.has(item.label.toLowerCase())) departure.push({ id: id(), ...item });
  }
  prep.departureChecklist = departure;
  meta.preparation = prep;
  next.meta = meta;

  const checklist = Array.isArray(next.checklist) ? next.checklist.slice() : [];
  const knownCheck = new Set(checklist.map((c) => String(c.title || c.label || c.text || "").toLowerCase()));
  for (const item of ghanaPreparation(next.start)) {
    if (!knownCheck.has(item.label.toLowerCase())) {
      checklist.push({ id: id(), title: item.label, due: item.due, note: item.note, done: false });
    }
  }
  next.checklist = checklist;
  return next;
}

/** Progresso risparmio manuale. Importo scritto da Andrea, mai banca. */
export function savingsProgress(savings, today) {
  const saved = Math.max(0, Number(savings?.savedEur) || 0);
  const goal = Math.max(0, Number(savings?.goalEur) || 0);
  const deadline = savings?.deadline || GHANA_TEMPLATE.start;
  const remaining = Math.max(0, goal - saved);
  const pct = goal > 0 ? Math.min(100, Math.round((saved / goal) * 100)) : 0;
  const daysLeft = today ? daysBetween(today, deadline) : null;
  const weeksLeft = daysLeft == null ? null : Math.max(0, Math.ceil(daysLeft / 7));
  const perWeek = remaining === 0 ? 0 : weeksLeft && weeksLeft > 0 ? Math.ceil(remaining / weeksLeft) : remaining;
  return { saved, goal, remaining, pct, deadline, daysLeft, weeksLeft, perWeek, done: goal > 0 && remaining === 0 };
}

/**
 * Piano mappa senza connessione: poche tessere attorno ai punti del
 * viaggio, tetto dichiarato. Niente download di massa: zoom 13-14,
 * un anello attorno a ogni punto, massimo maxTiles tessere.
 */
export const TILE_CAP = 96;

function tileXY(lat, lng, zoom) {
  const n = 2 ** zoom;
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  return { x: Math.max(0, Math.min(n - 1, x)), y: Math.max(0, Math.min(n - 1, y)) };
}

export function tilePlan(points, { maxTiles = TILE_CAP, zooms = [13, 14] } = {}) {
  const clean = (points || [])
    .map((p) => ({ lat: Number(p?.lat), lng: Number(p?.lng) }))
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180);
  const seen = new Set();
  const urls = [];
  for (const zoom of zooms) {
    for (const point of clean) {
      const { x, y } = tileXY(point.lat, point.lng, zoom);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const url = `https://tile.openstreetmap.org/${zoom}/${x + dx}/${y + dy}.png`;
          if (seen.has(url)) continue;
          seen.add(url);
          if (urls.length < maxTiles) urls.push(url);
        }
      }
    }
  }
  return { urls, totalWanted: seen.size, capped: seen.size > urls.length, points: clean.length };
}

/** Esito preparazione: pronto solo se ogni parte richiesta è ok. */
export function offlineReadiness(checks) {
  const list = Array.isArray(checks) ? checks : [];
  const missing = list.filter((c) => c && c.required !== false && !c.ok).map((c) => c.label);
  return { ready: missing.length === 0, missing };
}

function fmtDay(day) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(day || ""));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(day || "");
}

function eur(value) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
}

/** Righe del riepilogo: solo dati presenti, sezioni vuote dichiarate. */
export function summaryLines(trip) {
  const t = trip || {};
  const lines = [
    `Pronti? VIA! — ${t.title || "Viaggio"}`,
    [t.destination, [fmtDay(t.start), fmtDay(t.end)].filter(Boolean).join(" – ")].filter(Boolean).join(" · "),
    "",
    "PRENOTAZIONI",
  ];
  const bookings = Array.isArray(t.bookings) ? t.bookings : [];
  if (!bookings.length) lines.push("Non ancora inserito.");
  for (const b of bookings) {
    lines.push(
      `- ${[b.title || b.type || "Prenotazione", fmtDay(b.date || b.day), b.time].filter(Boolean).join(" · ")}` +
        (b.address ? `\n  Indirizzo: ${b.address}` : "") +
        (b.reference ? `\n  Riferimento: ${b.reference}` : "") +
        (b.notes ? `\n  ${b.notes}` : "")
    );
  }
  lines.push("", "TAPPE PER GIORNO");
  const stops = (Array.isArray(t.stops) ? t.stops : [])
    .slice()
    .sort((a, b) => String(a.day || a.date || "").localeCompare(String(b.day || b.date || "")) || String(a.time || "").localeCompare(String(b.time || "")));
  if (!stops.length) lines.push("Non ancora inserito.");
  let currentDay = "";
  for (const s of stops) {
    const day = fmtDay(s.day || s.date);
    if (day && day !== currentDay) { lines.push(day); currentDay = day; }
    lines.push(`- ${[s.time, s.title || s.name || "Tappa"].filter(Boolean).join(" ")}` + (s.address ? ` — ${s.address}` : ""));
  }
  const contacts = []
    .concat(Array.isArray(t.members) ? t.members.map((m) => m.name).filter(Boolean) : [])
    .concat(Array.isArray(t.meta?.contacts) ? t.meta.contacts.map((c) => [c.name, c.phone].filter(Boolean).join(" ")).filter(Boolean) : []);
  lines.push("", "COMPAGNI E NUMERI UTILI");
  lines.push(contacts.length ? contacts.map((c) => `- ${c}`).join("\n") : "Non ancora inserito.");
  const insurance = t.meta?.insurance || t.insurance;
  lines.push("", "ASSICURAZIONE");
  if (insurance && (insurance.company || insurance.policy || insurance.phone || insurance.notes)) {
    lines.push([insurance.company, insurance.policy, insurance.phone, insurance.notes].filter(Boolean).join(" · "));
  } else lines.push("Non ancora inserito.");
  const docs = t.meta?.preparation?.docs || [];
  lines.push("", "DOCUMENTI ANNOTATI");
  lines.push(docs.length ? docs.map((d) => `- ${d.title || "Documento"}${d.url ? ` — ${d.url}` : ""}`).join("\n") : "Non ancora inserito.");
  const savings = t.meta?.savings;
  if (savings && Number(savings.goalEur) > 0) {
    const p = savingsProgress(savings, new Date().toLocaleDateString("sv-SE"));
    lines.push("", "RISPARMIO", `Messi da parte ${eur(p.saved)} su ${eur(p.goal)} (${p.pct}%). Mancano ${eur(p.remaining)}.`);
  }
  if (t.notes) lines.push("", "NOTE", String(t.notes));
  return lines.join("\n").split("\n");
}

export function summaryFileName(trip) {
  const base = String(trip?.destination || trip?.title || "Viaggio")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "Viaggio";
  const year = /^(\d{4})/.exec(String(trip?.start || ""))?.[1];
  return `Pronti-VIA-${base}${year ? `-${year}` : ""}.pdf`;
}

function pdfEscape(text) {
  return String(text)
    .replace(/€/g, "EUR")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "-")
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapLine(line, width = 92) {
  const out = [];
  let rest = String(line);
  while (rest.length > width) {
    let cut = rest.lastIndexOf(" ", width);
    if (cut < 20) cut = width;
    out.push(rest.slice(0, cut));
    rest = "  " + rest.slice(cut).trimStart();
  }
  out.push(rest);
  return out;
}

/** PDF semplice senza librerie pesanti: testo vero, pagine A4. */
export function buildSimplePdf(lines) {
  const wrapped = (lines || []).flatMap((line) => String(line).split("\n").flatMap((part) => wrapLine(part)));
  const perPage = 44;
  const pages = [];
  for (let i = 0; i < wrapped.length; i += perPage) pages.push(wrapped.slice(i, i + perPage));
  if (!pages.length) pages.push([""]);
  const objects = [];
  const add = (body) => { objects.push(body); return objects.length; };
  const fontId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const pageIds = [];
  for (const page of pages) {
    const stream = ["BT /F1 11 Tf 48 792 Td 15 TL", ...page.map((line, i) =>
      `${i ? "T* " : ""}(${pdfEscape(line)}) Tj`)].join("\n") + "\nET";
    const contentId = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    pageIds.push(add(`<< /Type /Page /Parent PAGES_ID 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`));
  }
  const pagesId = add(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body.replace("PAGES_ID", String(pagesId))}\nendobj\n`;
  });
  const xrefAt = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return bytes;
}
