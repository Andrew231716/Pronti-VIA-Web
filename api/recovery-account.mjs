import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { readAccess, writeAccess } from "../netlify/functions/_trip-access-store.mjs";
import { corsHeadersFor } from "../lib/cors.mjs";

const derive = promisify(scrypt);
const ttl = 30 * 86400_000;
const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,23}@via$/;
const digest = value => createHash("sha256").update(value).digest("hex");
const random = () => randomBytes(20).toString("hex");
const attempts = new Map();
const accountConflict = Symbol("account-conflict");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
function limited(key, limit) {
  const now = Date.now();
  if (attempts.size > 4096) for (const [id, entry] of attempts) {
    if (entry.until <= now) attempts.delete(id);
  }
  if (attempts.size > 4096 && !attempts.has(key)) return true;
  let entry = attempts.get(key);
  if (!entry || entry.until <= now) {
    entry = { count: 0, until: now + 60_000 };
    attempts.set(key, entry);
  }
  return ++entry.count > limit;
}
async function credentials(password) {
  const salt = random();
  const hash = (await derive(password, salt, 64)).toString("hex");
  return { salt, hash };
}
async function verify(password, user) {
  const actual = await derive(password, user.salt, 64);
  return timingSafeEqual(actual, Buffer.from(user.hash, "hex"));
}
const authEpoch = user => Number.isInteger(user?.authEpoch) ? user.authEpoch : 0;
const sessionSlot = (username, secret) => `account-sessions-v1:${digest(`${username}:${digest(secret)}`)}`;
// La sessione vive in un record separato dall'account: il login non
// riscrive credenziali/viaggi e quindi non puo' essere bloccato dalla
// sincronizzazione viaggi di un altro dispositivo (record/ETag diverso).
async function createSession(user) {
  const secret = random();
  const expiresAt = Date.now() + ttl;
  const written = await writeAccess(sessionSlot(user.username, secret), {
    username: user.username, expiresAt, authEpoch: authEpoch(user),
  }, null);
  if (!written) throw accountConflict;
  return { token: `pvacct:${user.username}:${secret}`, expiresAt };
}
function payload(user, extra = {}) {
  return { user: { username: user.username, displayName: user.username.slice(0, -4) }, trips: user.trips, ...extra };
}
function cleanTrips(input) {
  const trips = new Map();
  for (const item of Array.isArray(input) ? input.slice(0, 40) : []) {
    if (typeof item?.id !== "string" || typeof item.key !== "string" || !item.id || !item.key ||
      item.id.length > 160 || item.key.length > 240) continue;
    trips.set(item.id, { id: item.id, key: item.key, title: typeof item.title === "string" ? item.title.slice(0, 120) : "Viaggio" });
  }
  return [...trips.values()];
}
const canonicalTrips = trips => JSON.stringify(cleanTrips(trips).map(t => [t.id, t.key, t.title]).sort());
const sameTrips = (a, b) => canonicalTrips(a) === canonicalTrips(b);
function mergeTripLists(latest, incoming) {
  const merged = new Map(cleanTrips(latest).map(t => [t.id, t]));
  for (const trip of cleanTrips(incoming)) merged.set(trip.id, trip);
  return [...merged.values()].slice(0, 40);
}

export default async function recoveryAccount(req, res) {
  for (const [key, value] of Object.entries(corsHeadersFor(req, {
    methods: "GET, POST, PUT, OPTIONS", headers: "Content-Type, Authorization",
  }))) res.setHeader(key, value);
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  const send = (status, data) => res.status(status).json(data);
  const error = (status, message) => send(status, { error: message });
  try {
    const body = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) || {};
    const action = req.method === "GET" ? new URL(req.url, "http://localhost").searchParams.get("action") : body.action;
    const auth = String(req.headers.authorization || "").match(/^Bearer pvacct:([^:]+):([a-f0-9]{40})$/);
    const username = String(auth?.[1] || body.username || "").trim().toLowerCase();
    const password = body.password;
    if (!usernamePattern.test(username)) return error(400, "Inserisci un nome utente valido con suffisso @via.");
    const slot = `accounts-v1:${digest(username)}`;
    const publicAction = req.method === "POST" && ["register", "login", "reset", "support-reset"].includes(action);
    if (publicAction) {
      const ip = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0];
      if (limited(`ip:${ip}`, 16)) return error(429, "Troppi tentativi. Riprova tra un minuto.");
      if (typeof password !== "string" || password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
        return error(400, "Usa da 8 a 72 caratteri, con almeno una lettera e un numero.");
    } else if (!auth) {
      return error(401, "Accedi di nuovo.");
    }

    // Un altro dispositivo puo' aggiornare l'account mentre verifichiamo
    // la password (es. sincronizzazione viaggi da iPhone): in quel caso
    // la scrittura condizionata fallisce. Rileggiamo e riproviamo da soli
    // sull'ultima versione, riverificando ogni volta, senza sovrascrivere
    // i dati arrivati nel frattempo e senza chiedere all'utente di riprovare.
    for (let attempt = 0; attempt < 5; attempt++) {
     try {
    const previous = await readAccess(slot);
    const user = previous ? structuredClone(previous.data) : null;
    const save = async next => await writeAccess(slot, next, previous);
    const retry = () => { throw accountConflict; };
    if (publicAction && action === "register") {
      if (user && !user.deleted) return error(409, "Questo nome utente è già in uso.");
      const recoveryCode = random();
      const next = { username, ...await credentials(password), recovery: digest(recoveryCode), sessions: [], authEpoch: 0, trips: [] };
      if (!await save(next)) return retry();
      const login = await createSession(next);
      return send(201, payload(next, { ...login, recoveryCode }));
    }
    if (!user || user.deleted) return error(401, "Dati di accesso o recupero non validi.");
    if (publicAction && action === "support-reset") {
      const [expectedCode, expiresRaw] = String(process.env.PRONTI_SUPPORT_RECOVERY || "").split("|");
      const expiresAt = Number(expiresRaw);
      const providedCode = typeof body.code === "string" ? body.code.trim() : "";
      const validCode = Boolean(expectedCode && Number.isFinite(expiresAt) && expiresAt > Date.now() &&
        username === "andrea@via" && !user.supportRecoveryUsedAt &&
        providedCode.length === expectedCode.length &&
        timingSafeEqual(Buffer.from(providedCode), Buffer.from(expectedCode)));
      if (!validCode) return error(401, "Codice di ripristino non valido, già utilizzato o scaduto.");
      const recoveryCode = random();
      Object.assign(user, await credentials(password), {
        recovery: digest(recoveryCode),
        supportRecoveryUsedAt: Date.now(),
        sessions: [],
        authEpoch: authEpoch(user) + 1,
      });
      if (!await save(user)) return retry();
      const login = await createSession(user);
      return send(200, payload(user, { ...login, recoveryCode }));
    }
    if (publicAction && action === "login") {
      if (!await verify(password, user)) return error(401, "Nome utente o password non corretti.");
      const login = await createSession(user);
      // Rilettura solo per restituire i viaggi piu' recenti: nessuna
      // scrittura sull'account, quindi nessun conflitto con la sync.
      const fresh = (await readAccess(slot))?.data;
      if (!fresh || fresh.deleted || authEpoch(fresh) !== authEpoch(user)) {
        return error(401, "Dati di accesso o recupero non validi.");
      }
      return send(200, payload(fresh, login));
    }
    if (publicAction && action === "reset") {
      const code = typeof body.code === "string" ? body.code.toLowerCase().replace(/[\s-]/g, "") : "";
      if (!/^[a-f0-9]{40}$/.test(code) || !timingSafeEqual(Buffer.from(digest(code), "hex"), Buffer.from(user.recovery, "hex")))
        return error(401, "Nome utente o codice di recupero non corretti.");
      const recoveryCode = random();
      Object.assign(user, await credentials(password), {
        recovery: digest(recoveryCode), sessions: [], authEpoch: authEpoch(user) + 1,
      });
      if (!await save(user)) return retry();
      const login = await createSession(user);
      return send(200, payload(user, { ...login, recoveryCode }));
    }
    const separate = await readAccess(sessionSlot(username, auth[2]));
    const separateActive = separate?.data && !separate.data.deleted &&
      separate.data.username === username && separate.data.expiresAt > Date.now() &&
      (Number.isInteger(separate.data.authEpoch) ? separate.data.authEpoch : 0) === authEpoch(user)
      ? separate.data : null;
    const legacyActive = (user.sessions || []).find(s => s.hash === digest(auth[2]) && s.expiresAt > Date.now());
    const active = separateActive || legacyActive;
    if (!active) return error(401, "Sessione scaduta. Accedi di nuovo.");
    if (req.method === "GET" && action === "me") return send(200, payload(user, { expiresAt: active.expiresAt }));
    if (req.method === "PUT" && action === "save-trips") {
      const incoming = cleanTrips(body.trips);
      // Sync idempotente: se i viaggi puliti sono gli stessi non
      // riscriviamo il record (niente churn ETag ogni 8 secondi).
      if (sameTrips(user.trips, incoming)) return send(200, { trips: cleanTrips(user.trips) });
      // Su conflitto gia' avvenuto unisci invece di sostituire, cosi'
      // un altro dispositivo non perde viaggi aggiunti nel frattempo.
      user.trips = attempt > 0 ? mergeTripLists(user.trips, incoming) : incoming;
      if (sameTrips(previous.data.trips, user.trips)) return send(200, { trips: user.trips });
      return await save(user) ? send(200, { trips: user.trips }) : retry();
    }
    if (req.method === "POST" && action === "logout") {
      if (separateActive) {
        const written = await writeAccess(sessionSlot(username, auth[2]), { deleted: true }, separate);
        return written ? send(200, { ok: true }) : retry();
      }
      user.sessions = (user.sessions || []).filter(s => s !== legacyActive);
      return await save(user) ? send(200, { ok: true }) : retry();
    }
    if (req.method === "POST" && action === "change-password") {
      const currentPassword = body.currentPassword;
      const newPassword = body.newPassword;
      if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
        return error(400, "Inserisci la password attuale e quella nuova.");
      }
      if (newPassword.length < 8 || newPassword.length > 72 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
        return error(400, "Usa da 8 a 72 caratteri, con almeno una lettera e un numero.");
      }
      if (currentPassword === newPassword) {
        return error(400, "La nuova password deve essere diversa da quella attuale.");
      }
      if (!await verify(currentPassword, user)) return error(401, "Password attuale non corretta.");
      Object.assign(user, await credentials(newPassword));
      return await save(user) ? send(200, { ok: true }) : retry();
    }
    if (req.method === "POST" && action === "delete-account") {
      if (typeof password !== "string" || password.length > 72 || !await verify(password, user))
        return error(401, "Credenziali non corrette.");
      return await save({ deleted: true }) ? send(200, { ok: true }) : retry();
    }
    return error(404, "Operazione non disponibile.");
     } catch (err) {
       if (err !== accountConflict) throw err;
       if (attempt === 4) return error(409, "L’account si sta aggiornando su un altro dispositivo. Aspetta qualche secondo e riprova.");
       await pause(120 * (attempt + 1));
     }
    }
  } catch (err) {
    return err instanceof SyntaxError ? error(400, "Dati non validi.") : error(503, "Servizio account non disponibile. Riprova.");
  }
}
