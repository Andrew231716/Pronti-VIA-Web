import { randomBytes, createHash, timingSafeEqual, scrypt } from "node:crypto";
import { promisify } from "node:util";
import tls from "node:tls";
import { readAccess, writeAccess } from "../netlify/functions/_trip-access-store.mjs";
import { corsHeadersFor } from "../lib/cors.mjs";

const derive = promisify(scrypt);
const hash = value => createHash("sha256").update(String(value)).digest("hex");
const randomCode = () => String(randomBytes(4).readUInt32BE(0) % 1_000_000).padStart(6, "0");
const emailKey = email => `email-index:${hash(email)}`;
const accountKey = username => `accounts-v1:${hash(username)}`;
const rateBuckets = new Map();
function rateLimited(key, max, windowMs = 10 * 60_000) {
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || bucket.until <= now) bucket = { count: 0, until: now + windowMs };
  bucket.count += 1;
  rateBuckets.set(key, bucket);
  if (rateBuckets.size > 2000) for (const [k, v] of rateBuckets) if (v.until <= now) rateBuckets.delete(k);
  return bucket.count > max;
}
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;

async function sendMail(to, subject, body) {
  const user = process.env.GMAIL_USER;
  const appPassword = String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");
  if (!user || !appPassword) throw new Error("Configurazione email non disponibile.");
  const socket = tls.connect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" });
  socket.setTimeout(12_000, () => socket.destroy(new Error("Timeout del server email.")));
  let buffer = "";
  const lines = [];
  let waiter = null;
  socket.setEncoding("utf8");
  socket.on("data", chunk => {
    buffer += chunk;
    let at;
    while ((at = buffer.indexOf("\r\n")) >= 0) {
      lines.push(buffer.slice(0, at));
      buffer = buffer.slice(at + 2);
    }
    if (waiter) { const done = waiter; waiter = null; done(); }
  });
  const response = async () => {
    const out = [];
    let code = "";
    while (true) {
      while (lines.length) {
        const line = lines.shift();
        out.push(line);
        code = line.slice(0, 3);
        if (line[3] === " ") return { code, text: out.join("\n") };
      }
      await new Promise((resolve, reject) => {
        waiter = resolve;
        socket.once("error", reject);
        socket.once("end", () => reject(new Error("Connessione SMTP interrotta.")));
      });
    }
  };
  const command = async (value, expected) => {
    socket.write(value + "\r\n");
    const result = await response();
    if (!expected.includes(result.code)) throw new Error("Invio email non riuscito.");
    return result;
  };
  try {
    await new Promise((resolve, reject) => {
      socket.once("secureConnect", resolve);
      socket.once("error", reject);
    });
    let greeting = await response();
    if (greeting.code !== "220") throw new Error("Server email non disponibile.");
    await command("EHLO pronti-via.vercel.app", ["250"]);
    await command("AUTH LOGIN", ["334"]);
    await command(Buffer.from(user).toString("base64"), ["334"]);
    await command(Buffer.from(appPassword).toString("base64"), ["235"]);
    await command(`MAIL FROM:<${user}>`, ["250"]);
    await command(`RCPT TO:<${to}>`, ["250", "251"]);
    await command("DATA", ["354"]);
    const safeSubject = subject.replace(/[\r\n]/g, " ").slice(0, 160);
    const message = [
      `From: Pronti? VIA! <${user}>`,
      `To: <${to}>`,
      `Subject: ${safeSubject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      body.replace(/^\./gm, ".."),
      ".",
      "",
    ].join("\r\n");
    socket.write(message);
    const sent = await response();
    if (sent.code !== "250") throw new Error("Invio email non riuscito.");
    await command("QUIT", ["221"]);
  } finally {
    socket.end();
  }
}

function json(res, status, data) {
  return res.status(status).json(data);
}
function passwordValid(value) {
  return typeof value === "string" && value.length >= 8 && value.length <= 72 &&
    /[A-Za-z]/.test(value) && /\d/.test(value);
}
async function passwordHash(password) {
  const salt = randomBytes(20).toString("hex");
  return { salt, hash: (await derive(password, salt, 64)).toString("hex") };
}
function equalHash(value, expected) {
  if (!expected || !/^[a-f0-9]{64}$/.test(expected)) return false;
  return timingSafeEqual(Buffer.from(hash(value), "hex"), Buffer.from(expected, "hex"));
}
function bearer(req) {
  const match = String(req.headers.authorization || "").match(/^Bearer pvacct:([^:]+):([a-f0-9]{40})$/);
  return match ? { username: match[1], secret: match[2] } : null;
}
async function authenticatedUser(req) {
  const auth = bearer(req);
  if (!auth) return null;
  const key = accountKey(auth.username);
  const previous = await readAccess(key);
  const user = previous?.data;
  if (!user || user.deleted) return null;
  const active = (user.sessions || []).some(s => s.hash === hash(auth.secret) && s.expiresAt > Date.now());
  return active ? { key, previous, user } : null;
}

export default async function emailRecovery(req, res) {
  for (const [key, value] of Object.entries(corsHeadersFor(req, {
    methods: "POST, OPTIONS", headers: "Content-Type, Authorization",
  }))) res.setHeader(key, value);
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return json(res, 405, { error: "Metodo non consentito." });
  try {
    const body = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) || {};
    const action = String(body.action || "");
    const email = String(body.email || "").trim().toLowerCase();
    const ip = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
    if (["email-start", "forgot-request", "username-recovery"].includes(action) && rateLimited(`${action}:${ip}`, 4))
      return json(res, 429, { error: "Troppe richieste. Attendi qualche minuto e riprova." });
    if (action === "forgot-reset" && rateLimited(`forgot-reset:${ip}`, 10, 60_000))
      return json(res, 429, { error: "Troppi tentativi. Attendi un minuto e riprova." });
    const code = String(body.code || "").replace(/\D/g, "");
    if (action === "email-start" || action === "email-verify") {
      const session = await authenticatedUser(req);
      if (!session) return json(res, 401, { error: "Accedi nuovamente per associare l'email." });
      if (action === "email-start") {
        if (!validEmail(email)) return json(res, 400, { error: "Inserisci un indirizzo email valido." });
        const existing = await readAccess(emailKey(email));
        if (existing?.data?.username && existing.data.username !== session.user.username)
          return json(res, 409, { error: "Questa email è già associata a un altro account." });
        const pin = randomCode();
        const salt = randomBytes(16).toString("hex");
        const codeHash = (await derive(pin, salt, 32)).toString("hex");
        const next = { ...session.user, pendingEmail: { email, salt, codeHash, expiresAt: Date.now() + 10 * 60_000, attempts: 0 } };
        if (!await writeAccess(session.key, next, session.previous)) return json(res, 409, { error: "Account aggiornato. Riprova." });
        await sendMail(email, "Verifica la tua email - Pronti? VIA!", `Il tuo codice di verifica è: ${pin}\n\nScade tra 10 minuti. Se non hai richiesto questa operazione, ignora il messaggio.`);
        return json(res, 200, { ok: true, message: "Codice inviato. Controlla anche Spam." });
      }
      const pending = session.user.pendingEmail;
      if (!pending || pending.expiresAt < Date.now() || pending.attempts >= 5)
        return json(res, 400, { error: "Codice scaduto. Richiedine uno nuovo." });
      const actual = await derive(code, pending.salt, 32);
      if (code.length !== 6 || !timingSafeEqual(actual, Buffer.from(pending.codeHash, "hex"))) {
        const next = { ...session.user, pendingEmail: { ...pending, attempts: pending.attempts + 1 } };
        await writeAccess(session.key, next, session.previous);
        return json(res, 400, { error: "Codice non corretto." });
      }
      const priorEmail = session.user.email;
      const index = await readAccess(emailKey(pending.email));
      const next = { ...session.user, email: pending.email, emailVerifiedAt: Date.now() };
      delete next.pendingEmail;
      if (!await writeAccess(session.key, next, session.previous))
        return json(res, 409, { error: "Account aggiornato. Riprova." });
      if (!await writeAccess(emailKey(pending.email), { username: session.user.username, verifiedAt: Date.now() }, index)) {
        // Keep the account recoverable: roll back the profile association if the index write loses a race.
        const saved = await readAccess(session.key);
        if (saved?.data?.username === session.user.username && saved.data.email === pending.email) {
          const rollback = { ...saved.data };
          delete rollback.email;
          delete rollback.emailVerifiedAt;
          await writeAccess(session.key, rollback, saved);
        }
        return json(res, 409, { error: "Non è stato possibile associare l'email. Riprova." });
      }
      if (priorEmail && priorEmail !== pending.email) {
        const oldIndex = await readAccess(emailKey(priorEmail));
        if (oldIndex?.data?.username === session.user.username)
          await writeAccess(emailKey(priorEmail), { deleted: true }, oldIndex);
      }
      return json(res, 200, { ok: true, email: pending.email });
    }
    if (action === "forgot-request" || action === "username-recovery") {
      if (!validEmail(email)) return json(res, 400, { error: "Inserisci un indirizzo email valido." });
      const index = await readAccess(emailKey(email));
      const username = index?.data?.username;
      if (!username) return json(res, 200, { ok: true, message: "Se l'indirizzo è associato a un account, riceverai un messaggio." });
      const key = accountKey(username);
      const previous = await readAccess(key);
      const user = previous?.data;
      if (!user || user.deleted || user.email !== email || !user.emailVerifiedAt)
        return json(res, 200, { ok: true, message: "Se l'indirizzo è associato a un account, riceverai un messaggio." });
      if (action === "username-recovery") {
        await sendMail(email, "Il tuo nome utente - Pronti? VIA!", `Il nome utente del tuo account è: ${username}\n\nSe non hai richiesto questa informazione, ignora il messaggio.`);
        return json(res, 200, { ok: true, message: "Se l'indirizzo è associato a un account, riceverai un messaggio." });
      }
      const pin = randomCode();
      const salt = randomBytes(16).toString("hex");
      const codeHash = (await derive(pin, salt, 32)).toString("hex");
      const next = { ...user, emailReset: { salt, codeHash, expiresAt: Date.now() + 10 * 60_000, attempts: 0 } };
      if (!await writeAccess(key, next, previous)) return json(res, 409, { error: "Richiesta aggiornata. Riprova." });
      await sendMail(email, "Codice per reimpostare la password - Pronti? VIA!", `Il tuo codice è: ${pin}\n\nScade tra 10 minuti. Se non hai richiesto il reset, ignora il messaggio.`);
      return json(res, 200, { ok: true, message: "Se l'indirizzo è associato a un account, riceverai un messaggio." });
    }
    if (action === "forgot-reset") {
      if (!validEmail(email) || !passwordValid(body.newPassword))
        return json(res, 400, { error: "Controlla email e nuova password: almeno 8 caratteri, una lettera e un numero." });
      const index = await readAccess(emailKey(email));
      const username = index?.data?.username;
      if (!username) return json(res, 400, { error: "Codice non valido o scaduto." });
      const key = accountKey(username);
      const previous = await readAccess(key);
      const user = previous?.data;
      const pending = user?.emailReset;
      if (!pending || user.email !== email || !user.emailVerifiedAt || pending.expiresAt < Date.now() || pending.attempts >= 5)
        return json(res, 400, { error: "Codice non valido o scaduto." });
      const actual = await derive(code, pending.salt, 32);
      if (code.length !== 6 || !timingSafeEqual(actual, Buffer.from(pending.codeHash, "hex"))) {
        await writeAccess(key, { ...user, emailReset: { ...pending, attempts: pending.attempts + 1 } }, previous);
        return json(res, 400, { error: "Codice non corretto." });
      }
      const credentials = await passwordHash(body.newPassword);
      const next = { ...user, ...credentials, sessions: [] };
      delete next.emailReset;
      if (!await writeAccess(key, next, previous)) return json(res, 409, { error: "Account aggiornato. Riprova." });
      return json(res, 200, { ok: true, username });
    }
    return json(res, 400, { error: "Operazione non riconosciuta." });
  } catch (error) {
    console.error("[email-recovery]", error);
    return json(res, 503, { error: "Servizio email non disponibile. Controlla la configurazione Gmail e riprova." });
  }
}
