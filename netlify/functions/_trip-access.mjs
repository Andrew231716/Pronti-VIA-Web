import { createHash, randomBytes } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { readAccess, writeAccess } from "./_trip-access-store.mjs";

const hex = /^[a-f0-9]{64}$/;
const roles = new Set(["editor", "viewer"]);
export const isNativeTrip = (id) => /^pv-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
export const isPersonalKey = (token) => /^pv-personal-[a-f0-9]{64}$/.test(token);
const secret = () => randomBytes(32).toString("hex");
const digest = (token) => createHash("sha256").update(token).digest("hex");
const parse = (response) => JSON.parse(response.body || "{}");
const failure = (json, status, error) => json(status, { error });
const durable = { source: "blobs", local: false, durable: true };
// Pacchetto A: dati personali mai agli invitati. Restano salvati nel
// viaggio del proprietario; questa copia filtrata e' solo la risposta.
export const PERSONAL_META_FIELDS = ["savings", "insurance", "prepReminders", "roles", "blockedMembers", "offlinePrep", "ghanaReflux"];
export function stripPersonalTrip(trip) {
  if (!trip || typeof trip !== "object" || Array.isArray(trip)) return trip;
  const meta = { ...(trip.meta || {}) };
  for (const f of PERSONAL_META_FIELDS) delete meta[f];
  if (Array.isArray(meta.pinnedDocs)) meta.pinnedDocs = meta.pinnedDocs.filter((k) => !String(k).startsWith("personal:"));
  return { ...trip, budget: 0, checklist: [], meta };
}
export function sanitizeGuestBody(bodyText) {
  try {
    const data = JSON.parse(bodyText || "{}");
    if (!data?.trip || (data.canEdit !== false && !data.personalRole)) return bodyText;
    return JSON.stringify({ ...data, trip: stripPersonalTrip(data.trip) });
  } catch { return bodyText; }
}

// Rotazione chiave totale (2026-12-19): livello server sopra qualsiasi
// archivio viaggio (nativo, store, Supabase). La chiave originale resta
// solo lato server come chiave interna; fuori valgono solo le nuove.
// Cosi' i vecchi link distribuiti smettono di funzionare senza toccare
// dati, revisione o inviti personali (ownerKey aggiornato alla nuova).
export async function readRotation(id) {
  const stored = await readAccess(`rotation:${id}`);
  const data = stored?.data;
  return data?.active && data.keyHash && data.underlyingKey ? { ...data, _stored: stored } : null;
}
export function rotationRole(rotation, token) {
  if (!rotation || !token) return "";
  if (digest(token) === rotation.keyHash) return "owner";
  if (rotation.viewHash && digest(token) === rotation.viewHash) return "viewer";
  return "";
}
// Traduce una chiave esterna nella chiave interna dell'archivio.
// Ritorna null se la rotazione e' attiva e la chiave e' vecchia/estranea.
export async function resolveTripKey(id, token) {
  const rotation = await readRotation(id);
  if (!rotation) return { key: token, rotation: null, role: "" };
  const role = rotationRole(rotation, token);
  if (!role) return null;
  return {
    key: role === "owner" ? rotation.underlyingKey : (rotation.underlyingViewToken || rotation.underlyingKey),
    rotation, role,
  };
}
// La risposta non deve mai restituire le chiavi interne dopo la rotazione.
export function sanitizeRotatedBody(bodyText, rotation, role, externalKey, externalView) {
  if (!rotation) return bodyText;
  try {
    const data = JSON.parse(bodyText || "{}");
    if (!data || typeof data !== "object") return bodyText;
    if ("key" in data) {
      if (role === "owner" && (externalKey || rotation.key)) data.key = externalKey || rotation.key;
      else delete data.key;
    }
    if ("viewToken" in data) {
      if (externalView || rotation.viewToken) data.viewToken = externalView || rotation.viewToken;
      else delete data.viewToken;
    }
    data.keyRotated = true;
    data.keyGeneration = rotation.generation || 1;
    return JSON.stringify(data);
  } catch { return bodyText; }
}

export async function handleNativeTrip({ event, id, sub, token, json }) {
  const method = event.httpMethod;
  const body = ["POST", "PUT", "PATCH"].includes(method) ? JSON.parse(event.body || "{}") : {};
  const publishing = method === "POST" && !id;
  if (publishing) id = body.pvPublish?.id;
  if (!isNativeTrip(id)) return failure(json, 400, "Identificativo viaggio non valido.");
  if (sub) return failure(json, 404, "Risorsa non trovata.");
  const slot = `trip:${id}`;
  const stored = await readAccess(slot);
  const record = stored?.data;
  if (publishing) {
    if (!hex.test(token) || !hex.test(body.pvPublish?.viewToken) ||
        token === body.pvPublish.viewToken || !body.trip || Array.isArray(body.trip) || typeof body.trip !== "object") {
      return failure(json, 400, "Dati di pubblicazione non validi.");
    }
    if (record) {
      if (record.deleted || record.key !== token || record.viewToken !== body.pvPublish.viewToken) {
        return failure(json, 403, "Pubblicazione non autorizzata.");
      }
      return json(200, { ...record, canEdit: true, ...durable });
    }
    const created = {
      id, key: token, viewToken: body.pvPublish.viewToken, trip: { ...body.trip, budget: 0 },
      revision: 1, updated: new Date().toISOString(),
    };
    if (!await writeAccess(slot, created, stored)) return failure(json, 503, "Riprova la pubblicazione.");
    return json(201, { ...created, canEdit: true, ...durable });
  }

  if (!record || record.deleted) return failure(json, 404, "Viaggio non trovato.");
  const canEdit = Boolean(token && token === record.key);
  if (!canEdit && token !== record.viewToken) return failure(json, 401, "Link non valido o scaduto.");
  if (method === "GET") return json(200, { ...record, trip: canEdit ? record.trip : stripPersonalTrip(record.trip), key: canEdit ? record.key : undefined, canEdit, ...durable });
  if (!canEdit) return failure(json, 403, "Operazione non consentita.");
  if (method === "DELETE") {
    if (!await writeAccess(slot, { deleted: true }, stored)) return failure(json, 409, "Il viaggio è cambiato. Riprova.");
    return json(200, { ok: true, id, deleted: true });
  }
  if (method !== "PUT" && method !== "PATCH") return failure(json, 405, "Metodo non supportato.");
  const trip = body.trip || body;
  if (!trip || Array.isArray(trip) || typeof trip !== "object") return failure(json, 400, "Dati viaggio non validi.");
  if (body.revision !== record.revision) return json(409, { ...record, canEdit: true, ...durable, error: "Il viaggio è cambiato." });
  const updated = { ...record, trip: { ...trip, budget: 0 }, revision: record.revision + 1, updated: new Date().toISOString() };
  if (!await writeAccess(slot, updated, stored)) return failure(json, 409, "Il viaggio è cambiato. Riprova.");
  return json(200, { ...updated, canEdit: true, ...durable });
}


// Valida un voto viewer: ritorna le polls sanificate solo se l'unica
// differenza dal viaggio online e' il voto di questa persona.
function viewerVotePolls(currentTrip, nextTrip, aliases) {
  if (!nextTrip || typeof nextTrip !== "object" || Array.isArray(nextTrip)) return null;
  const strip = (t) => {
    const { meta, budget, checklist, ...rest } = t || {};
    const metaRest = { ...(meta || {}) };
    delete metaRest.polls;
    for (const f of PERSONAL_META_FIELDS) delete metaRest[f];
    if (Array.isArray(metaRest.pinnedDocs)) metaRest.pinnedDocs = metaRest.pinnedDocs.filter((k) => !String(k).startsWith("personal:"));
    return { ...rest, meta: metaRest };
  };
  if (!isDeepStrictEqual(strip(currentTrip), strip(nextTrip))) return null;
  const before = Array.isArray(currentTrip.meta?.polls) ? currentTrip.meta.polls : [];
  const after = Array.isArray(nextTrip.meta?.polls) ? nextTrip.meta.polls : [];
  if (before.length !== after.length) return null;
  let changed = 0;
  const out = [];
  for (let i = 0; i < before.length; i += 1) {
    const a = before[i]; const b = after[i];
    if (!a || !b || String(a.id) !== String(b.id) || a.title !== b.title ||
        (a.status || "open") !== (b.status || "open")) return null;
    const ao = Array.isArray(a.options) ? a.options : [];
    const bo = Array.isArray(b.options) ? b.options : [];
    if (ao.length !== bo.length) return null;
    const options = [];
    let myVotes = 0;
    for (let j = 0; j < ao.length; j += 1) {
      if (String(ao[j].id) !== String(bo[j].id) || ao[j].label !== bo[j].label) return null;
      const av = (ao[j].votes || []).map(String);
      const bv = (bo[j].votes || []).map(String);
      const othersA = av.filter(v => !aliases.includes(v));
      const othersB = bv.filter(v => !aliases.includes(v));
      if (!isDeepStrictEqual(othersA, othersB)) return null;
      const mine = bv.filter(v => aliases.includes(v));
      if (mine.length > 1) return null;
      myVotes += mine.length;
      if (!isDeepStrictEqual(av, bv)) changed += 1;
      options.push({ ...ao[j], votes: bv });
    }
    if (myVotes > 1) return null;
    if (changed && (a.status && a.status !== "open")) return null;
    out.push({ ...a, options });
  }
  return changed ? out : null;
}

export async function handlePersonalAccess({ event, id, sub, token, json, requestTrip }) {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return failure(json, 400, "Identificativo viaggio non valido.");
  const slot = `invites:${id}`;
  const method = event.httpMethod;
  if (sub === "access") {
    if (!token || isPersonalKey(token)) return failure(json, 403, "Serve la chiave di modifica originale.");
    const proof = await requestTrip("GET", token);
    const data = parse(proof);
    if (proof.statusCode !== 200 || data.canEdit !== true || (data.key && data.key !== token)) {
      return failure(json, 403, "Serve la chiave di modifica originale.");
    }
    const stored = await readAccess(slot);
    const invites = stored?.data?.invites || [];
    const revoked = stored?.data?.revoked || [];
    const rotation = await readRotation(id);
    if (method === "GET") {
      const now = Date.now();
      return json(200, { invites: invites.map(({ id, name, role, createdAt, expiresAt, memberId }) => ({
        id, name, role, createdAt, expiresAt: expiresAt || null, memberId: memberId || "",
        expired: Boolean(expiresAt && now > Date.parse(expiresAt)),
      })), revoked, rotation: rotation
        ? { active: true, generation: rotation.generation || 1, rotatedAt: rotation.rotatedAt || null }
        : { active: false, generation: 0, rotatedAt: null } });
    }
    const body = JSON.parse(event.body || "{}");
    if (method === "POST" && body.action === "rotate-keys") {
      // Solo il proprietario con la chiave totale corrente. Conferma
      // esplicita obbligatoria: conseguenze mostrate prima in Gruppo.
      if (body.confirm !== true) return failure(json, 400, "Conferma la rotazione per continuare.");
      if (rotation && rotationRole(rotation, token) !== "owner") {
        return failure(json, 403, "Questo link è stato revocato: chiedi un invito personale.");
      }
      const newKey = secret();
      const newViewToken = secret();
      const next = {
        active: true,
        generation: (rotation?.generation || 0) + 1,
        rotatedAt: new Date().toISOString(),
        underlyingKey: rotation?.underlyingKey || token,
        underlyingViewToken: rotation?.underlyingViewToken || data.viewToken || "",
        key: newKey, viewToken: newViewToken,
        keyHash: digest(newKey), viewHash: digest(newViewToken),
      };
      const rotationStored = rotation?._stored || await readAccess(`rotation:${id}`);
      if (!await writeAccess(`rotation:${id}`, next, rotationStored)) {
        return failure(json, 409, "La chiave è cambiata nel frattempo. Ricarica e riprova: niente è stato revocato.");
      }
      // Inviti personali intatti: puntano alla nuova chiave. Se questo
      // passo fallisce, si torna indietro (rollback) e i vecchi link
      // restano come prima: mai proprietario fuori, mai inviti rotti.
      if (stored?.data && invites.length) {
        const updatedInvites = { ...stored.data, ownerKey: newKey, invites, revoked };
        if (!await writeAccess(slot, updatedInvites, stored)) {
          const current = await readAccess(`rotation:${id}`);
          const restored = rotation
            ? { ...rotation, _stored: undefined }
            : { active: false, generation: 0, rotatedAt: null };
          delete restored._stored;
          const rolledBack = await writeAccess(`rotation:${id}`, restored, current).catch(() => false);
          return failure(json, 409, rolledBack
            ? "Rotazione annullata per sicurezza: inviti e vecchi link sono come prima. Riprova."
            : "Rotazione riuscita ma inviti da riallineare: riapri Gruppo e tocca Riprova inviti.");
        }
      }
      return json(200, {
        ok: true, key: newKey, viewToken: newViewToken,
        generation: next.generation, rotatedAt: next.rotatedAt,
        invitesPreserved: invites.length,
      });
    }
    if (method === "POST") {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name || name.length > 80 || !roles.has(body.role)) return failure(json, 400, "Indica nome e permesso.");
      if (invites.length >= 50) return failure(json, 409, "Revoca un invito prima di aggiungerne un altro.");
      const days = Number.isFinite(Number(body.expiresInDays))
        ? Math.min(365, Math.max(1, Math.trunc(Number(body.expiresInDays)))) : 30;
      const memberId = typeof body.memberId === "string" ? body.memberId.trim().slice(0, 128) : "";
      const inviteToken = `pv-personal-${secret()}`;
      const invite = { id: randomBytes(16).toString("hex"), name, role: body.role, hash: digest(inviteToken),
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + days * 86400000).toISOString(), memberId };
      if (!await writeAccess(slot, { ownerKey: token, invites: [...invites, invite], revoked }, stored)) {
        return failure(json, 409, "Gli inviti sono cambiati. Riprova.");
      }
      return json(201, { id: invite.id, token: inviteToken, role: invite.role,
        expiresAt: invite.expiresAt, memberId: invite.memberId });
    }
    if (method === "DELETE") {
      const removed = invites.find(invite => invite.id === body.id);
      if (!removed) return failure(json, 404, "Invito non trovato.");
      const remaining = invites.filter(invite => invite !== removed);
      const { id: revokedId, name, role } = removed;
      const history = [{ id: revokedId, name, role, revokedAt: new Date().toISOString() }, ...revoked].slice(0, 50);
      if (!await writeAccess(slot, { ownerKey: remaining.length ? token : "", invites: remaining, revoked: history }, stored)) {
        return failure(json, 409, "Gli inviti sono cambiati. Riprova.");
      }
      return json(200, { ok: true });
    }
    return failure(json, 405, "Metodo non supportato.");
  }

  if (!isPersonalKey(token)) return failure(json, 401, "Invito non valido.");
  const stored = await readAccess(slot);
  const invite = stored?.data?.invites.find(item => item.hash === digest(token));
  if (!invite) return failure(json, 403, "Invito revocato o non valido.");
  if (invite.expiresAt && Date.now() > Date.parse(invite.expiresAt)) {
    return failure(json, 403, "Invito scaduto: chiedi un nuovo link personale.");
  }
  if (sub) return failure(json, 403, "Questa operazione non è disponibile tramite invito.");
  const ownerKey = stored.data.ownerKey;
  const response = await requestTrip("GET", ownerKey);
  const current = parse(response);
  if (response.statusCode !== 200 || !current.trip || current.canEdit !== true) {
    return failure(json, response.statusCode >= 500 ? 503 : 403, "Viaggio non disponibile tramite invito.");
  }
  const view = (data) => ({
    id, trip: stripPersonalTrip(data.trip), revision: data.revision, updated: data.updated,
    canEdit: invite.role === "editor", personalRole: invite.role, personalName: invite.name,
    personalMemberId: invite.memberId || "", personalExpiresAt: invite.expiresAt || null,
    source: data.source, local: data.local, durable: data.durable,
  });
  if (method === "GET") return json(200, view(current));
  if (!["PUT", "PATCH"].includes(method)) {
    return failure(json, 403, "Il tuo invito non consente questa operazione.");
  }
  const body = JSON.parse(event.body || "{}");
  if (invite.role === "viewer") {
    // Sola lettura con voto vero: l'unica modifica consentita e' il
    // proprio voto in una votazione aperta. Tutto il resto deve
    // essere identico alla versione online, altrimenti 403.
    const voterAliases = [invite.memberId, invite.id, invite.name].filter(Boolean).map(String);
    const polls = viewerVotePolls(current.trip, body.trip, voterAliases);
    if (!polls) return failure(json, 403, "Con la sola lettura puoi guardare e votare, non modificare altro.");
    if (!Number.isInteger(body.revision) || body.revision !== current.revision) {
      return json(409, { ...view(current), error: "Il viaggio è cambiato." });
    }
    const trip = { ...current.trip, meta: { ...(current.trip.meta || {}), polls } };
    const saved = await requestTrip(method, ownerKey, { trip, revision: current.revision });
    if (saved.statusCode >= 400 && saved.statusCode !== 409) return failure(json, saved.statusCode, "Voto non salvato.");
    const result = parse(saved);
    return json(saved.statusCode, { ...view(result), error: saved.statusCode === 409 ? "Il viaggio è cambiato." : undefined });
  }
  if (!body.trip || Array.isArray(body.trip) || typeof body.trip !== "object") {
    return failure(json, 400, "Dati viaggio non validi.");
  }
  if (!Number.isInteger(body.revision) || body.revision !== current.revision) {
    return json(409, { ...view(current), error: "Il viaggio è cambiato." });
  }
  // Personal editors can edit planning content. Owner-controlled membership and roles remain private to the owner.
  const { members, meta, ...planning } = body.trip;
  if ((members !== undefined && !isDeepStrictEqual(members, current.trip.members)) ||
      (meta?.roles !== undefined && !isDeepStrictEqual(meta.roles, current.trip.meta?.roles)) ||
      (meta?.blockedMembers !== undefined && !isDeepStrictEqual(meta.blockedMembers, current.trip.meta?.blockedMembers))) {
    return failure(json, 403, "Solo il proprietario può gestire partecipanti e ruoli.");
  }
  const currentMeta = current.trip.meta || {};
  const allowedMeta = { ...currentMeta };
  for (const field of ["polls", "preparation", "optimizeReport", "eventExplore", "eventDocumentLinks", "packingAssignments", "pinnedNote", "bookingDocuments", "usefulPhrases", "places", "savedPlaces", "notes", "archive", "coverChoice", "coverAuto", "pinnedDocs", "preventivo"]) {
    if (meta?.[field] !== undefined) allowedMeta[field] = field === "pinnedDocs" && Array.isArray(meta[field])
      ? [...(currentMeta.pinnedDocs || []).filter((k) => String(k).startsWith("personal:")),
         ...meta[field].filter((k) => !String(k).startsWith("personal:"))]
      : meta[field];
  }
  const trip = { ...current.trip };
  for (const field of ["title", "destination", "start", "end", "stops", "bookings", "expenses", "transfers", "checklist", "notes"]) {
    if (planning[field] !== undefined) trip[field] = planning[field];
  }
  trip.meta = allowedMeta;
  const saved = await requestTrip(method, ownerKey, { trip, revision: current.revision });
  if (saved.statusCode >= 400 && saved.statusCode !== 409) return failure(json, saved.statusCode, "Salvataggio non riuscito.");
  const result = parse(saved);
  return json(saved.statusCode, { ...view(result), error: saved.statusCode === 409 ? "Il viaggio è cambiato." : undefined });
}
