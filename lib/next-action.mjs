/**
 * Home guidata: «Prossima cosa da fare».
 * Logica pura: sceglie UNA azione utile ora, solo da dati gia' presenti
 * nel viaggio. Niente dati inventati: se una cosa non e' nel viaggio,
 * l'azione dice di aggiungerla, non la presume.
 *
 * Priorita' (dalla piu' urgente):
 *  1. Viaggio in corso e tappa oggi/domani -> Itinerario
 *  2. Partenza entro 7 giorni e lista partenza incompleta -> Valigia
 *  3. Documenti non annotati (partenza entro 30 giorni) -> Documenti
 *  4. Nessuna prenotazione registrata (partenza futura) -> Prenotazioni
 *  5. Saldi spese aperti tra compagni -> Spese
 *  6. Prossima tappa in programma -> Itinerario
 *  7. Lista partenza incompleta (partenza lontana) -> Valigia
 *  8. Tutto a posto -> apri il viaggio
 * Viaggi conclusi o archiviati: esclusi.
 */

import { collectBookings } from "./bugfix-helpers.mjs";

const DAY_MS = 86400000;

function dayMs(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function daysBetween(fromDay, toDay) {
  const a = dayMs(fromDay);
  const b = dayMs(toDay);
  if (a == null || b == null) return null;
  return Math.round((b - a) / DAY_MS);
}

function isArchived(trip) {
  return Boolean(trip?.meta?.archived || trip?.archived);
}

export function tripPhase(trip, today) {
  if (!trip || isArchived(trip)) return "archived";
  const start = trip.start || "";
  const end = trip.end || "";
  if (end && end < today) return "past";
  if (start && start > today) return "upcoming";
  if (start && start <= today && (!end || end >= today)) return "active";
  return "nodate";
}

function openDepartureItems(trip) {
  const list = trip?.meta?.preparation?.departureChecklist;
  if (!Array.isArray(list) || !list.length) return null; // nessuna lista: non inventare
  return list.filter((item) => item && !item.done && !item.checked);
}

function nextStop(trip, today) {
  const stops = Array.isArray(trip?.stops) ? trip.stops : [];
  return stops
    .map((stop) => ({ stop, date: stop?.day || stop?.date || "" }))
    .filter(({ date }) => date && date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || String(a.stop.time || "99:99").localeCompare(String(b.stop.time || "99:99")))[0] || null;
}

/** Saldi aperti: qualcuno deve ancora dare/ricevere qualcosa. */
export function hasOpenSettlements(trip) {
  const members = Array.isArray(trip?.members) ? trip.members : [];
  if (members.length < 2) return false;
  const bal = Object.fromEntries(members.map((m) => [m.id, 0]));
  const centsOf = (e) =>
    Math.trunc(Number.isFinite(e?.amountCents) ? e.amountCents : Number(e?.amount) || 0);
  for (const e of trip?.expenses || []) {
    const payer = e?.payer || e?.paidBy;
    if (!(payer in bal)) continue;
    const cents = centsOf(e);
    if (!cents) continue;
    bal[payer] += cents;
    const shares = Array.isArray(e.shares) ? e.shares.filter((s) => s && s.member in bal) : [];
    if (shares.length) {
      for (const s of shares) bal[s.member] -= Math.trunc(Number(s.amountCents ?? s.amount) || 0);
    } else {
      const ids = members.map((m) => m.id);
      const base = Math.trunc(cents / ids.length);
      ids.forEach((id, i) => {
        bal[id] -= base + (i < cents - base * ids.length ? 1 : 0);
      });
    }
  }
  const transfers = trip?.meta?.transfers || trip?.transfers || [];
  for (const t of transfers) {
    const cents = centsOf(t);
    if (t?.from in bal) bal[t.from] += cents;
    if (t?.to in bal) bal[t.to] -= cents;
  }
  return Object.values(bal).some((v) => Math.abs(v) > 1);
}

/**
 * Una azione per un viaggio, oppure null se concluso/archiviato.
 * Ritorna { kind, title, detail, cta, section, phase, urgency }
 * section/phase sono gli id interni esistenti (rotte invariate).
 */
export function nextActionForTrip(trip, today) {
  const phase = tripPhase(trip, today);
  if (phase === "past" || phase === "archived") return null;
  const title = trip?.title || "Viaggio";
  const daysToStart = trip?.start ? daysBetween(today, trip.start) : null;
  const stop = nextStop(trip, today);
  const openList = openDepartureItems(trip);
  const docs = trip?.meta?.preparation?.docs;
  // Prenotazioni condivise + personali (fuori dal viaggio condiviso):
  // la home non deve dire «nessuna prenotazione» se ce ne sono di personali.
  const bookings = collectBookings(trip, trip?.__personalBookings);

  if (phase === "active" && stop && daysBetween(today, stop.date) <= 1) {
    const when = stop.date === today ? "Oggi" : "Domani";
    return {
      kind: "next-stop",
      title: `${when}: ${stop.stop.title || stop.stop.name || "prossima tappa"}`,
      detail: [stop.stop.time, title].filter(Boolean).join(" · "),
      cta: "Apri l'itinerario",
      section: "itinerary",
      phase: "trip",
      urgency: 0,
    };
  }
  if (daysToStart != null && daysToStart >= 0 && daysToStart <= 7 && openList?.length) {
    return {
      kind: "departure-list",
      title: daysToStart === 0 ? "Si parte oggi: lista da finire" : `Partenza tra ${daysToStart} ${daysToStart === 1 ? "giorno" : "giorni"}: lista da finire`,
      detail: `${openList.length} ${openList.length === 1 ? "cosa manca" : "cose mancano"} · ${title}`,
      cta: "Completa la lista partenza",
      section: "packing",
      phase: "prep",
      urgency: 1,
    };
  }
  if (
    phase === "upcoming" &&
    daysToStart != null && daysToStart >= 0 && daysToStart <= 14 &&
    trip?.meta?.offlinePrep?.ready !== true
  ) {
    return {
      kind: "offline-prep",
      title: "Prepara il viaggio per senza connessione",
      detail: `Partenza tra ${daysToStart} ${daysToStart === 1 ? "giorno" : "giorni"} · ${title}`,
      cta: "Prepara per offline",
      section: "documents",
      phase: "prep",
      urgency: 2,
    };
  }
  if (
    phase === "upcoming" &&
    daysToStart != null && daysToStart <= 30 &&
    Array.isArray(docs) && docs.length === 0
  ) {
    return {
      kind: "documents",
      title: "Documenti da annotare",
      detail: `Passaporti, biglietti e voucher · ${title}`,
      cta: "Apri Documenti",
      section: "documents",
      phase: "prep",
      urgency: 2,
    };
  }
  if (phase === "upcoming" && bookings.length === 0) {
    return {
      kind: "bookings",
      title: "Nessuna prenotazione registrata",
      detail: `Aggiungi voli e hotel quando li hai · ${title}`,
      cta: "Apri Prenotazioni",
      section: "bookings",
      phase: "prep",
      urgency: 3,
    };
  }
  if (hasOpenSettlements(trip)) {
    return {
      kind: "settlements",
      title: "Saldi spese da chiudere",
      detail: `Qualcuno deve ancora dare o ricevere · ${title}`,
      cta: "Apri Spese",
      section: "expenses",
      phase: "trip",
      urgency: 4,
    };
  }
  const savings = trip?.meta?.savings;
  if (
    phase === "upcoming" && savings &&
    Number.isFinite(Number(savings.savedEur)) && Number(savings.goalEur) > Number(savings.savedEur)
  ) {
    const remaining = Math.round(Number(savings.goalEur) - Number(savings.savedEur));
    const weeks = daysToStart != null && daysToStart > 0 ? Math.max(1, Math.ceil(daysToStart / 7)) : null;
    return {
      kind: "savings",
      title: "Risparmio da completare",
      detail: `Mancano ${remaining} €${weeks ? ` · circa ${Math.ceil(remaining / weeks)} € a settimana` : ""} · ${title}`,
      cta: "Apri il risparmio",
      section: "preventivo",
      phase: "prep",
      urgency: 6,
    };
  }
  if (stop) {
    return {
      kind: "next-stop",
      title: `Prossima tappa: ${stop.stop.title || stop.stop.name || "tappa"}`,
      detail: [stop.date.split("-").reverse().join("/"), stop.stop.time, title].filter(Boolean).join(" · "),
      cta: "Apri l'itinerario",
      section: "itinerary",
      phase: phase === "active" ? "trip" : "prep",
      urgency: 5,
    };
  }
  if (openList?.length && phase === "upcoming") {
    return {
      kind: "departure-list",
      title: "Lista partenza da completare",
      detail: `${openList.length} ${openList.length === 1 ? "cosa manca" : "cose mancano"} · ${title}`,
      cta: "Completa la lista partenza",
      section: "packing",
      phase: "prep",
      urgency: 6,
    };
  }
  return {
    kind: "all-good",
    title: phase === "active" ? "Viaggio in corso, tutto a posto" : "Tutto a posto per ora",
    detail: title,
    cta: "Apri il viaggio",
    section: "itinerary",
    phase: phase === "active" ? "trip" : "prep",
    urgency: 7,
  };
}

/**
 * Sceglie il viaggio piu' urgente/vicino tra quelli non conclusi.
 * entries: [{ id, key, trip }] -> { entry, action } oppure null.
 */
export function pickNextAction(entries, today) {
  const candidates = [];
  for (const entry of entries || []) {
    const trip = entry?.trip;
    if (!trip) continue;
    const action = nextActionForTrip(trip, today);
    if (!action) continue;
    const phase = tripPhase(trip, today);
    const phaseRank = phase === "active" ? 0 : phase === "upcoming" ? 1 : 2;
    candidates.push({ entry, action, phaseRank, start: trip.start || "9999-12-31" });
  }
  candidates.sort(
    (a, b) =>
      a.phaseRank - b.phaseRank ||
      a.action.urgency - b.action.urgency ||
      a.start.localeCompare(b.start)
  );
  const best = candidates[0];
  return best ? { entry: best.entry, action: best.action } : null;
}
