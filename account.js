const SESSION_KEY = "viavia-account-v1";
const USERS_KEY = "viavia-accounts-db-v1";
const TRIPS_KEY = "viavia-recent-links-v1";
const THEME_KEY = "viavia-theme-v1";
const TEXT_KEY = "viavia-text-size-v1";
const PENDING_SHARE_KEY = "pv-pending-share-v1";
const TRIAL_KEY = "pv-trial-v1";
const THEME_CYCLE = ["system", "light", "dark"];
const TEXT_SIZES = {
  sm: { label: "Piccolo", zoom: "0.9" },
  md: { label: "Normale", zoom: "1" },
  lg: { label: "Grande", zoom: "1.125" },
  xl: { label: "Extra", zoom: "1.1875" },
};
const API = "/api/account";

/* Tastiera iOS aperta: menu principale e pallini flottanti si nascondono,
   cosi' non restano in mezzo allo schermo sopra la tastiera. */
(() => {
  const editable = (el) => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
  const syncKeyboard = () => {
    const vv = window.visualViewport;
    const shrunk = vv ? (window.innerHeight - vv.height - (vv.offsetTop || 0)) > 120 : false;
    const open = Boolean(shrunk || editable(document.activeElement) && vv && vv.height < window.innerHeight - 80);
    document.body.classList.toggle("pv-keyboard-open", open);
    document.querySelectorAll("#pv-primary-nav, .pv-nv-cusco-bubble, #pv-magic-open, .pv-prev-launch, #pv-plat-fab").forEach((el) => {
      if (open) el.style.setProperty("display", "none", "important");
      else el.style.removeProperty("display");
    });
  };
  window.visualViewport?.addEventListener("resize", syncKeyboard, { passive: true });
  window.visualViewport?.addEventListener("scroll", syncKeyboard, { passive: true });
  document.addEventListener("focusin", () => setTimeout(syncKeyboard, 60), { passive: true });
  document.addEventListener("focusout", () => setTimeout(syncKeyboard, 120), { passive: true });
})();
/** Client-side session ceiling (matches server 30d sliding). Local tokens keep 30d too. */
const CLIENT_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

const state = {
  token: null,
  user: null,
  mode: "login",
  trial: false,
};

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value == null ? fallback : value;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (value == null) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(value));
}

/* ---- Prova senza account (ospite locale) ----
   Distinta dall'ospite del link condiviso: la prova crea viaggi solo su
   questo telefono, senza nessuna chiamata cloud autenticata. Il flag
   resta finche' i viaggi non sono stati portati in un account vero. */
function readTrial() {
  const trial = readJson(TRIAL_KEY, null);
  return trial && trial.active ? trial : null;
}
function writeTrial(trial) {
  writeJson(TRIAL_KEY, trial);
}
function isTrialSession(session = readSession()) {
  return Boolean(session?.guest && session?.trial);
}
function hideSplash() {
  try { clearTimeout(window.__pvSplashTimer); } catch { /* ignore */ }
  document.getElementById("pv-splash")?.remove();
}

function readThemeMode() {
  if (typeof window.ProntiPlatform?.getThemeMode === "function") {
    return window.ProntiPlatform.getThemeMode();
  }
  const mode = readJson(THEME_KEY, { mode: "system" }).mode || "system";
  return THEME_CYCLE.includes(mode) ? mode : "system";
}

function applyThemeMode(mode) {
  if (typeof window.ProntiPlatform?.setTheme === "function") {
    window.ProntiPlatform.setTheme(mode);
    syncThemeToggleUi();
    return;
  }
  const m = THEME_CYCLE.includes(mode) ? mode : readThemeMode();
  writeJson(THEME_KEY, { mode: m });
  let dark = m === "dark";
  if (m === "system") {
    dark = Boolean(window.matchMedia?.("(prefers-color-scheme: dark)")?.matches);
  }
  const root = document.documentElement;
  root.dataset.pvTheme = dark ? "dark" : "light";
  root.dataset.pvThemeMode = m;
  root.style.colorScheme = dark ? "dark" : "light";
  root.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#10262c" : "#007d82");
  syncThemeToggleUi();
}

function cycleThemeMode() {
  if (typeof window.ProntiPlatform?.cycleTheme === "function") {
    const next = window.ProntiPlatform.cycleTheme();
    syncThemeToggleUi();
    return next;
  }
  const cur = readThemeMode();
  const next = THEME_CYCLE[(THEME_CYCLE.indexOf(cur) + 1) % THEME_CYCLE.length];
  applyThemeMode(next);
  return next;
}

function readTextSize() {
  if (typeof window.ProntiPlatform?.getTextSize === "function") {
    return window.ProntiPlatform.getTextSize();
  }
  const size = readJson(TEXT_KEY, { size: "md" }).size || "md";
  return TEXT_SIZES[size] ? size : "md";
}

function applyTextSize(size) {
  if (typeof window.ProntiPlatform?.setTextSize === "function") {
    window.ProntiPlatform.setTextSize(size);
    syncTextSizeUi();
    return;
  }
  const key = TEXT_SIZES[size] ? size : readTextSize();
  writeJson(TEXT_KEY, { size: key });
  const root = document.documentElement;
  root.dataset.pvText = key;
  root.style.setProperty("--pv-text-zoom", TEXT_SIZES[key].zoom);
  try {
    window.dispatchEvent(new CustomEvent("pv-text-size-changed", { detail: { size: key } }));
  } catch {
    /* ignore */
  }
  syncTextSizeUi();
}

function syncTextSizeUi() {
  const size = readTextSize();
  document.querySelectorAll("[data-pv-text-size]").forEach((btn) => {
    const on = btn.getAttribute("data-pv-text-size") === size;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.classList.toggle("on", on);
  });
  const select = document.getElementById("pv-text-size");
  if (select && select.value !== size) select.value = size;
}

window.__pvGetTextSize = readTextSize;
window.__pvApplyTextSize = applyTextSize;
window.__pvTextSizes = TEXT_SIZES;

function themeToggleMeta(mode) {
  if (mode === "light") {
    return {
      label: "Chiaro",
      title: "Tema chiaro — tocca per scuro",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.2 12H2M22 12h-2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/></svg>`,
    };
  }
  if (mode === "dark") {
    return {
      label: "Scuro",
      title: "Tema scuro — tocca per come il sistema",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.2 8.2 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"/></svg>`,
    };
  }
  return {
    label: "Sistema",
    title: "Come il sistema — tocca per chiaro",
    icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/><path d="M8 9.5h.01M12 9.5h.01M16 9.5h.01"/></svg>`,
  };
}

function syncThemeToggleUi() {
  const btn = document.getElementById("pv-theme-toggle");
  if (!btn) return;
  const mode = readThemeMode();
  const meta = themeToggleMeta(mode);
  btn.dataset.mode = mode;
  btn.title = meta.title;
  btn.setAttribute("aria-label", `Tema: ${meta.label}. ${meta.title}`);
  btn.innerHTML = `${meta.icon}<span class="pv-theme-toggle-label">${meta.label}</span>`;
}

/** Home: beside «+ Nuovo viaggio». Trip: SPA topbar. Login gate: float. */
function placeThemeToggle() {
  const btn = document.getElementById("pv-theme-toggle");
  if (!btn) return;
  const gate = document.getElementById("pv-account-gate");
  const gateOpen = Boolean(gate && !gate.hidden);
  const setMode = (mode) => {
    btn.classList.toggle("pv-theme-toggle--float", mode === "float");
    btn.classList.toggle("pv-theme-toggle--topbar", mode === "topbar");
    btn.classList.toggle("pv-theme-toggle--home", mode === "home");
  };

  if (gateOpen) {
    if (btn.parentElement !== document.body) document.body.appendChild(btn);
    setMode("float");
    return;
  }

  let onTrip = false;
  try {
    const params = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
    onTrip = Boolean(params.get("trip") && params.get("key"));
  } catch {
    onTrip = false;
  }
  if (!onTrip) onTrip = document.body.classList.contains("pv-trip-open");

  if (!onTrip) {
    const topActions = document.querySelector("#root .topbar .top-actions");
    const nuovo = [...(topActions?.querySelectorAll("button") || document.querySelectorAll("#root button"))].find((el) =>
      /^\+?\s*nuovo viaggio$/i.test((el.textContent || "").replace(/\s+/g, " ").trim())
    );
    const trips = [...(topActions?.querySelectorAll("button") || [])].find((el) =>
      /^i tuoi viaggi$/i.test((el.textContent || "").trim())
    );
    // Nuovo viaggio is hidden in the sheet; park Sistema beside «I tuoi viaggi».
    const anchor = trips || nuovo;
    if (anchor) {
      if (nuovo) nuovo.classList.add("pv-home-nuovo");
      if (btn.previousElementSibling !== anchor && btn.nextElementSibling !== anchor) {
        anchor.insertAdjacentElement("afterend", btn);
      }
      setMode("home");
      return;
    }
  }

  const topbar = document.querySelector("#root .topbar");
  if (topbar) {
    if (btn.parentElement !== topbar) topbar.appendChild(btn);
    setMode("topbar");
    return;
  }

  if (btn.parentElement !== document.body) document.body.appendChild(btn);
  setMode("float");
}
window.__pvPlaceThemeToggle = placeThemeToggle;

function ensureThemeToggle() {
  applyTextSize(readTextSize());
  if (document.getElementById("pv-theme-toggle")) {
    placeThemeToggle();
    syncThemeToggleUi();
    return;
  }
  applyThemeMode(readThemeMode());
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "pv-theme-toggle";
  btn.className = "pv-theme-toggle pv-theme-toggle--float";
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    cycleThemeMode();
  });
  document.body.appendChild(btn);
  placeThemeToggle();
  syncThemeToggleUi();
  window.addEventListener("pv-theme-changed", () => syncThemeToggleUi());
  window.addEventListener("pv-text-size-changed", () => syncTextSizeUi());
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (readThemeMode() === "system") applyThemeMode("system");
    });
  }
}

function readSession() {
  const session = readJson(SESSION_KEY, null);
  if (!session?.user?.username) return null;
  const exp = Number(session.expiresAt);
  if (Number.isFinite(exp) && Date.now() > exp) {
    writeJson(SESSION_KEY, null);
    return null;
  }
  // Legacy sessions without expiresAt: keep once, stamp a fresh 30d window.
  if (!Number.isFinite(exp) && session.token) {
    session.expiresAt = Date.now() + CLIENT_SESSION_TTL_MS;
    writeJson(SESSION_KEY, session);
  }
  return session;
}

function writeSession(session) {
  writeJson(SESSION_KEY, session);
}

function readUsers() {
  const users = readJson(USERS_KEY, {});
  return users && typeof users === "object" ? users : {};
}

function writeUsers(users) {
  writeJson(USERS_KEY, users);
}

function readLocalTrips() {
  const trips = readJson(TRIPS_KEY, []);
  return Array.isArray(trips) ? trips : [];
}

function writeLocalTrips(trips) {
  writeJson(TRIPS_KEY, trips.slice(0, 40));
}

function normalizeUsername(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function mergeTrips(remote = [], local = []) {
  const map = new Map();
  for (const trip of [...remote, ...local]) {
    if (!trip?.id || !trip?.key) continue;
    const prev = map.get(trip.id);
    if (!prev) {
      map.set(trip.id, {
        id: trip.id,
        key: trip.key,
        title: trip.title || "Viaggio",
      });
    } else if (trip.title && trip.title !== "Viaggio") {
      prev.title = trip.title;
      prev.key = trip.key || prev.key;
    }
  }
  return [...map.values()].slice(0, 40);
}

function readPendingShare() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(PENDING_SHARE_KEY) || "null");
    if (!raw || typeof raw !== "object") return null;
    const trip = String(raw.trip || "").trim();
    const key = String(raw.key || "").trim();
    const inviteId = String(raw.inviteId || "").trim();
    if ((!trip || !key) && !inviteId) return null;
    return {
      trip,
      key,
      s: String(raw.s || "").trim(),
      title: String(raw.title || "").trim(),
      inviteId,
      at: Number(raw.at) || Date.now(),
    };
  } catch {
    return null;
  }
}

function writePendingShare(next) {
  try {
    if (!next) return;
    const trip = String(next.trip || "").trim();
    const key = String(next.key || "").trim();
    const inviteId = String(next.inviteId || "").trim();
    if ((!trip || !key) && !inviteId) return;
    const prev = readPendingShare() || {};
    sessionStorage.setItem(
      PENDING_SHARE_KEY,
      JSON.stringify({
        trip: trip || prev.trip || "",
        key: key || prev.key || "",
        s: String(next.s || prev.s || "").trim(),
        title: String(next.title || prev.title || "").trim(),
        inviteId: inviteId || prev.inviteId || "",
        at: Date.now(),
      })
    );
  } catch {
    /* private mode / quota */
  }
}

function clearPendingShare() {
  try {
    sessionStorage.removeItem(PENDING_SHARE_KEY);
  } catch {
    /* ignore */
  }
}

/** Capture share context before hash/path is cleared (logout, soft leave, invite hop). */
function capturePendingShareFromLocation() {
  try {
    const params = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
    const trip = String(params.get("trip") || "").trim();
    const key = String(params.get("key") || "").trim();
    if (trip && key) {
      writePendingShare({
        trip,
        key,
        s: String(params.get("s") || "").trim(),
        title: "",
        inviteId: String(params.get("s") || "").replace(/^n:/, "").trim(),
      });
      return true;
    }
  } catch {
    /* ignore */
  }
  try {
    const inviteMatch = String(location.pathname || "").match(/\/invito\/([^/]+)\/?$/i);
    if (inviteMatch?.[1]) {
      const existing = readPendingShare();
      if (existing?.inviteId === decodeURIComponent(inviteMatch[1])) return Boolean(existing);
      // Stash invite id; api-shim / invite HTML will fill trip+key shortly.
      try {
        sessionStorage.setItem(
          PENDING_SHARE_KEY,
          JSON.stringify({
            trip: existing?.trip || "",
            key: existing?.key || "",
            s: `n:${decodeURIComponent(inviteMatch[1])}`,
            title: existing?.title || "",
            inviteId: decodeURIComponent(inviteMatch[1]),
            at: Date.now(),
          })
        );
      } catch {
        /* ignore */
      }
      return true;
    }
  } catch {
    /* ignore */
  }
  return Boolean(readPendingShare());
}

function restorePendingShareHash() {
  const pending = readPendingShare();
  if (!pending?.trip || !pending?.key) return false;
  try {
    const params = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
    if (params.get("trip") === pending.trip && params.get("key") === pending.key) return true;
  } catch {
    /* ignore */
  }
  const next = new URLSearchParams();
  next.set("trip", pending.trip);
  next.set("key", pending.key);
  if (pending.s) next.set("s", pending.s);
  const hash = next.toString();
  try {
    if (location.hash.replace(/^#/, "") === hash) return true;
    location.hash = hash;
  } catch {
    try {
      location.replace(`${location.pathname}${location.search}#${hash}`);
    } catch {
      return false;
    }
  }
  return true;
}

const PREFER_ACCOUNT_GATE_KEY = "pv-prefer-account-gate-v1";

function preferAccountGate() {
  try {
    return sessionStorage.getItem(PREFER_ACCOUNT_GATE_KEY) === "1";
  } catch {
    return false;
  }
}

function setPreferAccountGate(on) {
  try {
    if (on) sessionStorage.setItem(PREFER_ACCOUNT_GATE_KEY, "1");
    else sessionStorage.removeItem(PREFER_ACCOUNT_GATE_KEY);
  } catch {
    /* ignore */
  }
}

window.__pvCapturePendingShare = capturePendingShareFromLocation;
window.__pvRestorePendingShare = restorePendingShareHash;
window.__pvReadPendingShare = readPendingShare;
window.__pvWritePendingShare = writePendingShare;
window.__pvClearPendingShare = clearPendingShare;
window.__pvSetPreferAccountGate = setPreferAccountGate;

function bufferToHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBuffer(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes.buffer;
}

async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const salt = saltHex
    ? new Uint8Array(hexToBuffer(saltHex))
    : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: 120000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return {
    salt: bufferToHex(salt),
    hash: bufferToHex(bits),
  };
}

async function verifyPassword(password, salt, hash) {
  const next = await hashPassword(password, salt);
  return next.hash === hash;
}

function validateNewPassword(password) {
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return "La password deve avere tra 8 e 72 caratteri.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Usa almeno una lettera e un numero nella password.";
  }
  return "";
}

function setPasswordRevealState(input, btn, show) {
  if (!input || !btn) return;
  const wasFocused = document.activeElement === input;
  if (wasFocused) {
    try {
      input.blur();
    } catch {
      /* ignore */
    }
  }
  // Swap type; WebKit sometimes needs the attribute write + text-security clear.
  input.type = show ? "text" : "password";
  input.setAttribute("type", show ? "text" : "password");
  input.style.webkitTextSecurity = show ? "none" : "";
  input.classList.toggle("is-revealed", Boolean(show));
  btn.setAttribute("aria-pressed", String(Boolean(show)));
  btn.setAttribute("aria-label", show ? "Nascondi caratteri" : "Mostra caratteri digitati");
  btn.textContent = show ? "Nascondi" : btn.dataset.pvRevealIdle || "Vedi";
  if (wasFocused) {
    try {
      input.focus({ preventScroll: true });
    } catch {
      try {
        input.focus();
      } catch {
        /* ignore */
      }
    }
  }
}

function wirePasswordReveal(root = document) {
  if (!root?.querySelectorAll) return;
  root.querySelectorAll("[data-pv-reveal]").forEach((btn) => {
    if (btn.dataset.pvRevealBound === "1") return;
    btn.dataset.pvRevealBound = "1";
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const wrap = btn.closest(".pv-pass-wrap");
      const controlId = btn.getAttribute("aria-controls");
      const input =
        wrap?.querySelector("input") ||
        (controlId ? document.getElementById(controlId) : null);
      if (!input) return;
      const shouldShow = btn.getAttribute("aria-pressed") !== "true";
      setPasswordRevealState(input, btn, shouldShow);
    });
  });
}

async function changePassword({ currentPassword, newPassword } = {}) {
  const passError = validateNewPassword(newPassword);
  if (passError) throw new Error(passError);
  if (!currentPassword) throw new Error("Inserisci la password attuale.");
  if (currentPassword === newPassword) {
    throw new Error("La nuova password deve essere diversa da quella attuale.");
  }
  const sess = readSession();
  if (!sess?.user?.username || sess.guest) {
    throw new Error("Accedi con il tuo account per cambiare la password.");
  }
  const username = normalizeUsername(sess.user.username);
  const token = String(sess.token || state.token || "");

  if (token.startsWith("local:")) {
    const users = readUsers();
    const user = users[username];
    if (!user?.salt || !user?.hash || !(await verifyPassword(currentPassword, user.salt, user.hash))) {
      throw new Error("Password attuale non corretta.");
    }
    const { salt, hash } = await hashPassword(newPassword);
    users[username] = {
      ...user,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };
    writeUsers(users);
    return { ok: true, local: true };
  }

  await api("change-password", {
    token,
    body: { currentPassword, newPassword },
  });
  try {
    await upsertLocalUser(username, newPassword, sess.user.displayName || username);
  } catch {
    /* local mirror optional */
  }
  return { ok: true };
}

async function api(action, { method = "POST", body, token, timeoutMs = 6000 } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const isGet = method === "GET";
  if (!isGet) headers["Content-Type"] = "application/json";
  const payload = isGet ? undefined : JSON.stringify({ action, ...(body || {}) });
  const query = isGet ? `?action=${encodeURIComponent(action)}` : "";
  const signal =
    typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
      ? AbortSignal.timeout(timeoutMs)
      : undefined;
  // Mai errori tecnici in inglese a schermo (Failed to fetch, timeout, CORS):
  // in italiano semplice, con la cosa da fare.
  const messaggioChiaro = (msg, fallback) => {
    const t = String(msg || "").trim();
    if (!t || /failed to fetch|networkerror|load failed|fetch|timeout|aborted|unexpected token|json/i.test(t)) return fallback;
    return t;
  };
  const erroreRete = () => new Error("Non riesco a raggiungere il servizio di accesso. Controlla la connessione e riprova.");
  const chiama = async (url, init) => {
    try {
      return await fetch(url, { ...init, cache: "no-store", signal });
    } catch {
      throw erroreRete();
    }
  };
  const suVercel = location.hostname.endsWith(".vercel.app");
  if (["email-start", "email-verify", "forgot-request", "forgot-reset", "username-recovery"].includes(action)) {
    // Su Vercel stessa origine: niente CORS. Altrove origine API nota.
    const emailApiUrl = suVercel
      ? "/api/email-recovery"
      : "https://pronti-via.vercel.app/api/email-recovery";
    const response = await chiama(emailApiUrl, {
      method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ action, ...(body || {}) }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { const err = new Error(messaggioChiaro(data.error, "Operazione email non riuscita. Riprova.")); err.status = response.status; throw err; }
    return data;
  }
  if (action === "reset" || String(token || "").startsWith("pvacct:") || body?.username?.endsWith("@via")) {
    // Account @via: su Vercel (anche sito principale andreapozzi408-6917)
    // la funzione recovery-account e' sulla stessa origine. Chiamare
    // pronti-via.vercel.app da un'altra origine Vercel veniva bloccato
    // da CORS e a schermo usciva "Failed to fetch".
    const recoveryUrl = suVercel
      ? `/api/recovery-account${query}`
      : `https://pronti-via.vercel.app/api/recovery-account${query}`;
    const response = await chiama(recoveryUrl, { method, headers, body: payload });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || (action === "me" && !data.user)) {
      const err = new Error(messaggioChiaro(data.error, "Servizio account non disponibile. Riprova tra poco."));
      err.status = response.status;
      throw err;
    }
    return data;
  }
  // Same-origin first (Vercel rewrite / Netlify / shim), then direct
  // Netlify fallback for GitHub Pages. Su Vercel il rewrite stessa
  // origine e' la strada giusta: il fallback diretto cross-origin
  // mascherava l'errore vero con un blocco CORS.
  const targets = suVercel
    ? [`${API}${query}`]
    : [`${API}${query}`, `https://pronti-via-k7es.netlify.app/api/account${query}`];
  let lastErr;
  for (const url of targets) {
    try {
      const response = await chiama(url, { method, headers, body: payload });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(messaggioChiaro(data.error, "Servizio account non disponibile. Riprova tra poco."));
        error.status = response.status;
        // Soft-fail only transport/host issues to the next target.
        if (response.status === 503 || response.status === 502 || response.status === 404) {
          lastErr = error;
          continue;
        }
        throw error;
      }
      return data;
    } catch (err) {
      lastErr = err;
      if (err?.status && err.status !== 503 && err.status !== 502 && err.status !== 404) throw err;
    }
  }
  throw lastErr || erroreRete();
}

/* Pannello in-app semplice al posto di prompt() nativo (bug video):
   titolo chiaro, campo, Annulla/Salva, validazione con messaggio. */
function pvAskInApp({ title, label, type = "text", placeholder = "", validate }) {
  return new Promise((resolve) => {
    document.getElementById("pv-ask-panel")?.remove();
    const wrap = document.createElement("div");
    wrap.id = "pv-ask-panel";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.style.cssText = "position:fixed;inset:0;z-index:140000;display:grid;place-items:end center;background:rgba(12,32,40,.48);padding:16px";
    wrap.innerHTML = `
      <form style="width:min(520px,100%);background:#fff;color:#102f36;border-radius:22px;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 20px 56px rgba(12,40,48,.25);max-height:calc(100dvh - 40px);overflow:auto">
        <h2 style="margin:0 0 12px;font-size:1.2rem"></h2>
        <label style="display:grid;gap:6px;font-weight:650"></label>
        <p data-ask-error role="alert" style="color:#b42318;min-height:1.2em;margin:8px 0"></p>
        <div style="display:flex;gap:10px">
          <button type="button" data-ask-cancel style="flex:1;min-height:50px;border-radius:14px;border:1px solid rgba(20,52,58,.25);background:#fff;font-weight:700">Annulla</button>
          <button type="submit" style="flex:1;min-height:50px;border-radius:14px;border:0;background:#007d82;color:#fff;font-weight:800">Salva</button>
        </div>
      </form>`;
    wrap.querySelector("h2").textContent = title;
    const labelEl = wrap.querySelector("label");
    labelEl.append(document.createTextNode(label));
    const input = document.createElement("input");
    input.type = type;
    input.placeholder = placeholder;
    input.autocomplete = type === "email" ? "email" : type === "password" ? "current-password" : "off";
    input.style.cssText = "min-height:52px;border:1px solid rgba(20,52,58,.3);border-radius:14px;padding:10px 14px;font-size:1rem;width:100%;box-sizing:border-box";
    labelEl.append(input);
    const close = (value) => { wrap.remove(); resolve(value); };
    wrap.querySelector("[data-ask-cancel]").onclick = () => close(null);
    wrap.addEventListener("click", (ev) => { if (ev.target === wrap) close(null); });
    wrap.querySelector("form").onsubmit = (ev) => {
      ev.preventDefault();
      const value = input.value.trim();
      const problem = validate ? validate(value) : value ? "" : "Compila il campo per continuare.";
      if (problem) { wrap.querySelector("[data-ask-error]").textContent = problem; input.focus(); return; }
      close(value);
    };
    document.body.append(wrap);
    setTimeout(() => input.focus(), 50);
  });
}
const pvValidEmail = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Scrivi un indirizzo email valido, es. nome@esempio.it");

function ensureUi() {
  ensureThemeToggle();
  window.__pvChangePassword = changePassword;
  window.__pvWirePasswordReveal = wirePasswordReveal;
  window.__pvSetRecoveryEmail = async () => {
    if (!state.token || !String(state.token).startsWith("pvacct:")) {
      window.alert("Questa funzione è disponibile per gli account Pronti? VIA! con sincronizzazione online.");
      return;
    }
    const email = await pvAskInApp({ title: "Email di recupero", label: "Indirizzo email da associare all'account", type: "email", placeholder: "nome@esempio.it", validate: pvValidEmail });
    if (!email) return;
    await api("email-start", { token: state.token, body: { email } });
    const code = await pvAskInApp({ title: "Codice di verifica", label: "Codice di 6 cifre che ti abbiamo inviato", placeholder: "123456", validate: (v) => (/^\d{6}$/.test(v) ? "" : "Il codice è di 6 cifre.") });
    if (!code) return;
    await api("email-verify", { token: state.token, body: { code } });
    window.alert("Email verificata e associata. Ora puoi recuperare password e nome utente tramite email.");
  };
  const existingGate = document.getElementById("pv-account-gate");
  if (existingGate) {
    wirePasswordReveal(existingGate);
    return;
  }

  const brandMark = `<img class="pv-account-mark" src="./brand/pronti-via-icona.svg?v=20261228h" alt="" aria-hidden="true">`;

  const gate = document.createElement("div");
  gate.id = "pv-account-gate";
  gate.innerHTML = `
    <div class="pv-account-card" role="dialog" aria-modal="true" aria-labelledby="pv-account-title">
      <header class="pv-account-hero">
        <div class="pv-account-brand">
          ${brandMark}
          <strong>Pronti? VIA!</strong>
        </div>
        <h1 id="pv-account-title">Accedi al tuo spazio</h1>
        <p id="pv-account-intro">Accedi per ritrovare i tuoi viaggi.</p>
      </header>
      <div class="pv-account-tabs" role="group" aria-label="Modalità accesso">
        <button type="button" data-mode="login" aria-pressed="true">Accedi</button>
        <button type="button" data-mode="register" aria-pressed="false">Crea account</button>
      </div>
      <form id="pv-account-form" class="pv-account-form">
        <div class="pv-account-field" id="pv-username-field">
          <label for="pv-username">Nome utente</label>
          <div class="pv-user-wrap">
            <input id="pv-username" name="username" autocomplete="username" required minlength="3" maxlength="32" placeholder="es. anna" enterkeyhint="next">
            <span class="pv-username-suffix" id="pv-username-suffix" hidden aria-hidden="true">@via</span>
          </div>
        </div>
        <div class="pv-account-field" id="pv-email-field" hidden>
          <label for="pv-recovery-email">Email verificata</label>
          <input id="pv-recovery-email" name="email" type="email" autocomplete="email" placeholder="nome@esempio.it">
        </div>
        <div class="pv-account-field">
          <label for="pv-password">Password</label>
          <div class="pv-pass-wrap">
            <input id="pv-password" name="password" type="password" autocomplete="current-password" required minlength="8" maxlength="72" placeholder="Almeno 8 caratteri" enterkeyhint="go">
            <button type="button" class="pv-pass-reveal" data-pv-reveal data-pv-reveal-idle="Vedi" aria-controls="pv-password" aria-pressed="false" aria-label="Mostra caratteri digitati">Vedi</button>
          </div>
        </div>
        <div class="pv-account-field" id="pv-recovery-field" hidden>
          <label for="pv-recovery-code">Codice ricevuto via email</label>
          <input id="pv-recovery-code" name="recoveryCode" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" disabled>
        </div>
        <div class="pv-account-error" id="pv-account-error" aria-live="polite"></div>
        <button class="pv-account-submit" type="submit">Entra</button>
      </form>
      <div class="pv-trial-box" id="pv-trial-box">
        <button type="button" class="pv-trial-start" id="pv-trial-start">Prova senza account</button>
        <p>Crea un viaggio subito, senza registrarti. Resta solo su questo telefono: se poi crei un account, lo portiamo nel tuo spazio.</p>
      </div>
      <nav class="pv-account-recovery" aria-label="Recupero accesso">
        <button type="button" class="pv-account-recovery-link" data-mode="reset">Password dimenticata?</button>
        <button type="button" class="pv-account-recovery-link" id="pv-username-recovery">Hai dimenticato il nome utente?</button>
        <button type="button" class="pv-account-recovery-link" id="pv-support-recovery">Hai perso anche il codice? Ripristino assistito</button>
        <button type="button" class="pv-account-recovery-link" id="pv-send-email-code" hidden>Invia codice via email</button>
      </nav>
      <div id="pv-recovery-issued" hidden>
        <p>Salva il nome utente e il codice. Ti serviranno per reimpostare la password.</p>
        <div class="pv-account-field">
          <label for="pv-recovery-issued-user">Nome utente</label>
          <input id="pv-recovery-issued-user" readonly>
        </div>
        <div class="pv-account-field">
          <label for="pv-recovery-issued-code">Codice di recupero</label>
          <input id="pv-recovery-issued-code" readonly autocomplete="off" spellcheck="false">
        </div>
        <button class="pv-account-submit" type="button" id="pv-recovery-done">Ho salvato il codice</button>
      </div>
    </div>
  `;
  document.body.appendChild(gate);

  const chip = document.createElement("div");
  chip.id = "pv-account-chip";
  chip.hidden = true;
  chip.innerHTML = `
    <div class="pv-account-chip-main">
      <span class="pv-account-chip-who"><small>Ciao, <strong id="pv-account-chip-label"></strong></small><strong class="pv-account-chip-where">Dove andiamo?</strong></span>
      <button type="button" class="pv-account-chip-hint" id="pv-account-chip-hint" aria-label="Altro: aspetto e strumenti" title="Altro"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19"/></svg></button>
    </div>
  `;
  document.body.appendChild(chip);

  const trialBanner = document.createElement("div");
  trialBanner.id = "pv-trial-banner";
  trialBanner.hidden = true;
  trialBanner.innerHTML = `
    <p id="pv-trial-banner-text">Stai provando senza account: Salvato solo qui, i viaggi sono solo su questo telefono.</p>
    <div class="pv-trial-banner-actions">
      <button type="button" id="pv-trial-create">Crea account per ritrovarli ovunque</button>
      <button type="button" id="pv-trial-retry" hidden>Riprova a portarli nell'account</button>
      <button type="button" id="pv-trial-exit">Esci dalla prova</button>
      <button type="button" id="pv-trial-dismiss" aria-label="Chiudi avviso prova">Chiudi</button>
    </div>
  `;
  document.body.appendChild(trialBanner);
  trialBanner.querySelector("#pv-trial-create").addEventListener("click", () => {
    setPreferAccountGate(true);
    setMode("register");
    showGate("");
  });
  trialBanner.querySelector("#pv-trial-retry").addEventListener("click", () => {
    void retryTrialMigration();
  });
  trialBanner.querySelector("#pv-trial-exit").addEventListener("click", () => {
    void onLogout();
  });
  trialBanner.querySelector("#pv-trial-dismiss").addEventListener("click", () => {
    try { sessionStorage.setItem("pv-trial-banner-dismissed", "1"); } catch { /* ignore */ }
    trialBanner.hidden = true;
    document.body.classList.remove("pv-trial-ready");
  });

  // Primary nav bozza approvata — 5 aree: Inizio · Viaggi · Viaggio · Gruppo · Altro
  const nav = document.createElement("nav");
  nav.id = "pv-primary-nav";
  nav.hidden = true;
  nav.setAttribute("aria-label", "Navigazione principale");
  nav.innerHTML = `
    <div class="pv-primary-nav-inner" role="toolbar">
      <button type="button" class="pv-nav-item is-active" data-nav="home" id="pv-nav-home" aria-current="page" title="Inizio — panoramica, crea o apri un viaggio (esce dal viaggio aperto)">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z"/></svg>
        </span>
        <span class="pv-nav-label">Inizio</span>
      </button>
      <button type="button" class="pv-nav-item" data-nav="trips" id="pv-nav-trips" title="Viaggi — le cartoline dei tuoi viaggi">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="13" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M4 13h16"/></svg>
        </span>
        <span class="pv-nav-label">Viaggi</span>
      </button>
      <button type="button" class="pv-nav-item" data-nav="trip" id="pv-nav-trip" title="Viaggio — il viaggio aperto, oppure elenco viaggi">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
        </span>
        <span class="pv-nav-label">Viaggio</span>
      </button>
      <button type="button" class="pv-nav-item pv-nav-hub" data-nav="hub" id="pv-hub-nav" aria-haspopup="dialog" aria-expanded="false" title="Gruppo — collabora con i compagni di viaggio">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.5 19"/><path d="M14 14.2c1.5-.7 3.2-.5 4.8.8.6.5 1 1.2 1.2 2"/></svg>
        </span>
        <span class="pv-nav-label">Gruppo</span>
      </button>
      <button type="button" class="pv-nav-item" data-nav="more" id="pv-nav-more" aria-haspopup="dialog" aria-expanded="false" aria-controls="pv-more-panel" title="Altro — Preventivo, Impostazioni e Profilo">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>
        </span>
        <span class="pv-nav-label">Altro</span>
      </button>
    </div>
    <div class="pv-more-panel" id="pv-more-panel" role="dialog" aria-label="Altro" hidden>
      <p class="pv-more-title">Altro</p>
      <button type="button" class="pv-more-item" id="pv-nav-budget" data-more="budget" aria-expanded="false" aria-haspopup="dialog">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 4h2m4 0h2m-8 4h2m4 0h2"/></svg>
        </span>
        <span class="pv-more-text"><strong>Preventivo</strong><small>Stima costi e budget del viaggio</small></span>
      </button>
      <button type="button" class="pv-more-item" id="pv-nav-settings" data-more="settings" aria-haspopup="dialog" aria-expanded="false">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.86l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.86-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.86.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.86 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.86l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.86.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.86-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.86V9c.14.65.7 1.12 1.55 1.12H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>
        </span>
        <span class="pv-more-text"><strong>Impostazioni</strong><small>Aspetto, testo, copia di sicurezza e dati</small></span>
      </button>
      <button type="button" class="pv-more-item" id="pv-account-menu" data-more="profile" aria-haspopup="dialog" aria-expanded="false">
        <span class="pv-nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M5 19.2c1.2-3.2 3.6-4.7 7-4.7s5.8 1.5 7 4.7"/></svg>
        </span>
        <span class="pv-more-text"><strong>Profilo</strong><small>Il tuo account</small></span>
      </button>
      <button type="button" class="pv-more-close" data-more-close>Chiudi</button>
    </div>
  `;
  document.body.appendChild(nav);

  gate.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  gate.querySelector("#pv-account-form").addEventListener("submit", onSubmit);
  gate.querySelector("#pv-trial-start")?.addEventListener("click", () => {
    void enterTrial();
  });
  gate.querySelector("#pv-send-email-code").addEventListener("click", async () => {
    const email = gate.querySelector("#pv-recovery-email").value.trim();
    const error = gate.querySelector("#pv-account-error");
    try {
      if (!email) throw new Error("Inserisci l'indirizzo email.");
      await api("forgot-request", { body: { email } });
      error.textContent = "Se l'indirizzo è associato a un account verificato, riceverai un codice. Controlla anche Spam.";
    } catch (err) { error.textContent = err.message || "Invio non riuscito."; }
  });
  gate.querySelector("#pv-support-recovery").addEventListener("click", () => setMode("support-reset"));
  gate.querySelector("#pv-username-recovery").addEventListener("click", async () => {
    const email = await pvAskInApp({ title: "Recupera nome utente", label: "Email verificata associata al tuo account", type: "email", placeholder: "nome@esempio.it", validate: pvValidEmail });
    if (!email) return;
    try {
      await api("username-recovery", { body: { email } });
      window.alert("Se l'email è associata a un account verificato, riceverai il nome utente.");
    } catch (err) { window.alert(err.message || "Richiesta non riuscita."); }
  });

  // Preventivo/Impostazioni/Profilo live in «Altro»: highlight Altro for them.
  const NAV_ALIAS = { budget: "more", settings: "more", profile: "more", viaggi: "trips", ai: "trip", pronty: "trip" };
  let navBeforeMore = "home";
  function setNavCurrent(which) {
    const target = NAV_ALIAS[which] || which;
    if (NAV_ALIAS[which]) navBeforeMore = "more";
    else if (target !== "more") navBeforeMore = target;
    nav.querySelectorAll(".pv-nav-item").forEach((btn) => {
      const on = btn.dataset.nav === target;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }
  window.__pvSetPrimaryNav = setNavCurrent;
  setNavCurrent("home"); // attiva corretta fin dalla prima apertura

  const morePanel = nav.querySelector("#pv-more-panel");
  const moreBtn = nav.querySelector("#pv-nav-more");
  function setMoreOpen(open, { restore = false } = {}) {
    if (!morePanel || !moreBtn) return;
    morePanel.hidden = !open;
    document.body.classList.toggle("pv-more-open", open);
    moreBtn.setAttribute("aria-expanded", String(open));
    if (open) setNavCurrent("more");
    else if (restore) setNavCurrent(navBeforeMore || "home");
  }
  window.__pvCloseMorePanel = () => setMoreOpen(false);
  moreBtn?.addEventListener("click", () => {
    setMoreOpen(morePanel.hidden, { restore: !morePanel.hidden });
  });
  morePanel?.querySelector("[data-more-close]")?.addEventListener("click", () => {
    setMoreOpen(false, { restore: true });
    moreBtn?.focus();
  });
  document.addEventListener("click", (event) => {
    if (!morePanel || morePanel.hidden) return;
    if (!nav.contains(event.target)) setMoreOpen(false, { restore: true });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && morePanel && !morePanel.hidden) {
      setMoreOpen(false, { restore: true });
      moreBtn?.focus();
    }
  });

  nav.addEventListener("click", event => {
    const target =
      event.target.closest(".pv-nav-item")?.dataset.nav ||
      event.target.closest("[data-more]")?.dataset.more;
    if (!target) return;
    if (target !== "more") setMoreOpen(false);
    if (target !== "profile" && target !== "settings") {
      document.querySelector("#pv-ux-modal.pv-open .pv-ux-close")?.click();
    }
    if (target !== "ai") document.querySelector("#pv-magic-root.pv-open .pv-magic-close")?.click();
    if (target !== "hub") document.querySelector("#pv-plat-panel.open [data-plat=close]")?.click();
    if (target !== "budget") document.querySelector('#pv-preventivo-root.open .pv-prev-top [data-act="close"]')?.click();
  }, true);

  // Gruppo open/close is owned by pv-platform (bindHubTrigger). Fallback only if unbound.
  nav.querySelector("#pv-hub-nav").addEventListener("click", () => {
    setNavCurrent("hub");
    const hub = document.getElementById("pv-hub-nav");
    if (hub?.dataset?.pvHubBound === "1") return;
    if (typeof window.ProntiPlatform?.open === "function") {
      window.ProntiPlatform.open();
      return;
    }
    if (document.getElementById("pv-plat-fab")) {
      document.getElementById("pv-plat-fab").click();
      return;
    }
    whenSuitesReady(() => window.ProntiPlatform?.open?.());
  });

  nav.querySelector("#pv-nav-home").addEventListener("click", () => {
    // Shared-link recipients must not leave the trip (guest → login gate; view-token → Home).
    try {
      const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      const hash = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
      const tripId = hash.get("trip");
      const key = hash.get("key");
      let shareLock = Boolean(session?.guest && !session?.trial);
      if (!shareLock && tripId && key) {
        const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}") || {};
        const rec = db[tripId];
        if (rec && !rec.softReadonly) {
          if (rec.viewToken && key === rec.viewToken) shareLock = true;
          else if (rec.canEdit === false && rec.key && key !== rec.key) shareLock = true;
        }
      }
      if (shareLock) {
        setNavCurrent("trip");
        if (typeof window.__pvNavHome === "function") window.__pvNavHome();
        return;
      }
    } catch {
      /* ignore */
    }
    setNavCurrent("home");
    if (document.body.classList.contains("pv-nv-open")) {
      window.__pvNuovaSchermata?.closeTo?.("home");
      return;
    }
    if (typeof window.__pvNavHome === "function") {
      window.__pvNavHome();
      return;
    }
    if (location.hash) {
      capturePendingShareFromLocation();
      location.hash = "";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("pv-account-chip-hint")?.addEventListener("click", () => {
    setNavCurrent("more"); setMoreOpen(true);
  });
  nav.querySelector("#pv-nav-trips").addEventListener("click", () => {
    setNavCurrent("trips");
    if (document.body.classList.contains("pv-nv-open")) window.__pvNuovaSchermata?.closeTo?.("trips");
    if (typeof window.__pvOpenManageTrips === "function") window.__pvOpenManageTrips();
    else whenSuitesReady(() => window.__pvOpenManageTrips?.());
  });
  nav.querySelector("#pv-nav-trip").addEventListener("click", () => {
    setNavCurrent("trip");
    if (typeof window.__pvNavTrips === "function") {
      window.__pvNavTrips();
      return;
    }
    document.querySelector('a[href*="I tuoi"], button, a')?.blur();
  });


  nav.querySelector("#pv-nav-budget").addEventListener("click", () => {
    setNavCurrent("budget");
    // Dentro un viaggio «Preventivo» è il preventivo dettagliato in Soldi,
    // in primo piano nella schermata del viaggio; fuori resta il generale.
    const inTrip = document.body.classList.contains("pv-nv-open") ||
      /(?:^|[#&])trip=/.test(location.hash || "");
    if (inTrip && typeof window.__pvNuovaSchermata?.openSection === "function") {
      void window.__pvNuovaSchermata.openSection("soldi");
      return;
    }
    if (typeof window.__pvOpenPreventivo === "function") window.__pvOpenPreventivo();
    else whenSuitesReady(() => {
      if (inTrip && typeof window.__pvNuovaSchermata?.openSection === "function") {
        void window.__pvNuovaSchermata.openSection("soldi");
      } else window.__pvOpenPreventivo?.();
    });
  });
  nav.querySelector("#pv-nav-settings").addEventListener("click", () => {
    setNavCurrent("settings");
    if (typeof window.__pvOpenSettingsMenu === "function") {
      window.__pvOpenSettingsMenu();
      return;
    }
    if (typeof window.ProntiPlatform?.openSettings === "function") {
      window.ProntiPlatform.openSettings();
      return;
    }
    whenSuitesReady(() => {
      if (typeof window.__pvOpenSettingsMenu === "function") window.__pvOpenSettingsMenu();
      else window.ProntiPlatform?.openSettings?.();
    });
  });
  nav.querySelector("#pv-account-menu").addEventListener("click", () => {
    setNavCurrent("profile");
    if (typeof window.__pvOpenAccountMenu === "function") {
      window.__pvOpenAccountMenu();
      return;
    }
    // Suite non ancora pronte: aspetta e apri il profilo vero, niente
    // scorciatoia "Esci" che confonde.
    whenSuitesReady(() => {
      if (typeof window.__pvOpenAccountMenu === "function") window.__pvOpenAccountMenu();
    });
  });

  // Kept for programmatic use / older hooks.
  window.__pvAccountLogout = onLogout;
  window.__pvAccountDelete = onDeleteAccount;
  window.__pvChangePassword = changePassword;
  window.__pvWirePasswordReveal = wirePasswordReveal;
  wirePasswordReveal(gate);
}

function setMode(mode) {
  state.mode = mode;
  const gate = document.getElementById("pv-account-gate");
  const reset = mode === "reset";
  const supportReset = mode === "support-reset";
  const register = mode === "register";
  gate.querySelectorAll(".pv-account-tabs [data-mode]").forEach((button) => {
    const on = button.dataset.mode === mode;
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-selected", String(on)); // legacy attr kept harmless
  });
  gate.querySelector("#pv-account-title").textContent =
    reset ? "Reimposta la password" : supportReset ? "Ripristino assistito" : register ? "Crea il tuo account" : "Accedi al tuo spazio";
  gate.querySelector("#pv-account-intro").textContent = reset
    ? "Inserisci la tua email verificata, richiedi il codice e scegli una nuova password."
    : supportReset ? "Inserisci il nome utente, il codice temporaneo e scegli una nuova password. Questa procedura è utilizzabile una sola volta."
      : register ? "Scegli un nome. Aggiungeremo @via e ti daremo un codice di recupero."
        : "Accedi per ritrovare i tuoi viaggi.";
  gate.querySelector("form .pv-account-submit").textContent =
    reset || supportReset ? "Reimposta password" : register ? "Crea account" : "Entra";
  const password = gate.querySelector("#pv-password");
  password.autocomplete = register || reset || supportReset ? "new-password" : "current-password";
  password.labels[0].textContent = reset || supportReset ? "Nuova password" : "Password";
  password.value = "";
  gate.querySelector("#pv-recovery-field").hidden = !(reset || supportReset);
  gate.querySelector("#pv-recovery-field label").textContent = supportReset ? "Codice temporaneo di ripristino" : "Codice ricevuto via email";
  gate.querySelector("#pv-username-field").hidden = reset;
  gate.querySelector("#pv-email-field").hidden = !reset;
  gate.querySelector("#pv-username").required = !reset;
  gate.querySelector("#pv-recovery-email").required = reset;
  gate.querySelector("#pv-send-email-code").hidden = !reset;
  gate.querySelector("#pv-username-recovery").hidden = reset || register || supportReset;
  const code = gate.querySelector("#pv-recovery-code");
  code.disabled = !(reset || supportReset);
  code.required = reset || supportReset;
  code.placeholder = supportReset ? "Codice temporaneo" : "";
  code.value = "";
  gate.querySelector("[data-mode=reset]").hidden = reset || supportReset || register;
  const suffix = gate.querySelector("#pv-username-suffix");
  if (suffix) suffix.hidden = !register;
  const trialBox = gate.querySelector("#pv-trial-box");
  if (trialBox) trialBox.hidden = reset || supportReset;
  gate.querySelector("#pv-support-recovery").hidden = register || reset || supportReset;
  gate.querySelector("#pv-account-error").textContent = "";
}

async function showRecoveryCode(data) {
  const gate = document.getElementById("pv-account-gate");
  const panel = gate.querySelector("#pv-recovery-issued");
  const code = panel.querySelector("#pv-recovery-issued-code");
  gate.querySelector("#pv-account-title").textContent = "Salva il codice di recupero";
  const temporarilyHidden = gate.querySelectorAll("#pv-account-intro, .pv-account-tabs, #pv-account-form, #pv-trial-box, .pv-account-recovery");
  temporarilyHidden.forEach(element => { element.hidden = true; });
  panel.querySelector("#pv-recovery-issued-user").value = data.user.username;
  code.value = data.recoveryCode.match(/.{1,8}/g).join("-");
  panel.hidden = false;
  code.focus();
  await new Promise(resolve => {
    panel.querySelector("#pv-recovery-done").addEventListener("click", resolve, { once: true });
  });
  code.value = "";
  gate.querySelector("#pv-account-form").reset();
  panel.hidden = true;
  temporarilyHidden.forEach(element => { element.hidden = false; });
  setMode("login");
}

function showGate(message = "") {
  ensureUi();
  hideSplash();
  const trialStart = document.getElementById("pv-trial-start");
  if (trialStart) {
    trialStart.textContent = readTrial()
      ? "Continua la prova senza account"
      : "Prova senza account";
  }
  const gate = document.getElementById("pv-account-gate");
  gate.hidden = false;
  document.getElementById("pv-account-chip").hidden = true;
  const nav = document.getElementById("pv-primary-nav");
  if (nav) nav.hidden = true;
  document.body.classList.remove("pv-account-ready", "pv-primary-nav-ready");
  document.getElementById("pv-account-error").textContent = message;
  document.documentElement.style.overflow = "hidden";
  placeThemeToggle();
}

function hideGate() {
  hideSplash();
  const gate = document.getElementById("pv-account-gate");
  if (gate) gate.hidden = true;
  document.documentElement.style.overflow = "";
  placeThemeToggle();
}

let trialBannerTimer = null;
function updateTrialBanner(notice = "") {
  const banner = document.getElementById("pv-trial-banner");
  if (!banner) return;
  const trial = readTrial();
  const pendingMigration = Boolean(trial && !state.trial && state.user);
  if (!state.trial && !pendingMigration && !notice) {
    banner.hidden = true;
    document.body.classList.remove("pv-trial-ready");
    return;
  }
  const text = banner.querySelector("#pv-trial-banner-text");
  const create = banner.querySelector("#pv-trial-create");
  const retry = banner.querySelector("#pv-trial-retry");
  const exit = banner.querySelector("#pv-trial-exit");
  if (notice) {
    text.textContent = notice;
    create.hidden = !state.trial;
    retry.hidden = true;
    exit.hidden = !state.trial;
  } else if (pendingMigration) {
    text.textContent =
      "I viaggi della prova sono ancora solo su questo telefono: non sono riuscito a portarli nel tuo account. Non hai perso nulla.";
    create.hidden = true;
    retry.hidden = false;
    exit.hidden = true;
  } else {
    text.textContent = "Stai provando senza account: Salvato solo qui, i viaggi sono solo su questo telefono.";
    create.hidden = false;
    retry.hidden = true;
    exit.hidden = false;
  }
  let dismissed = false;
  try { dismissed = sessionStorage.getItem("pv-trial-banner-dismissed") === "1"; } catch { /* ignore */ }
  if (dismissed && !notice && !pendingMigration) {
    banner.hidden = true;
    document.body.classList.remove("pv-trial-ready");
    return;
  }
  banner.hidden = false;
  document.body.classList.add("pv-trial-ready");
}
function showTrialNotice(message) {
  updateTrialBanner(message);
  clearTimeout(trialBannerTimer);
  trialBannerTimer = setTimeout(() => updateTrialBanner(), 9000);
  document.getElementById("pv-trial-create")?.focus?.();
}
async function retryTrialMigration() {
  const banner = document.getElementById("pv-trial-banner");
  const retry = banner?.querySelector("#pv-trial-retry");
  if (retry) retry.disabled = true;
  try {
    if (!state.token || String(state.token).startsWith("local:")) {
      throw new Error("local");
    }
    await api("save-trips", {
      method: "PUT",
      token: state.token,
      body: { trips: readLocalTrips() },
    });
    writeTrial(null);
    showTrialNotice("Fatto: i viaggi della prova sono nel tuo account.");
    setTimeout(() => updateTrialBanner(), 6000);
  } catch {
    showTrialNotice(
      "Non ci sono riuscito neppure ora. I viaggi restano su questo telefono: riprova quando hai connessione."
    );
    setTimeout(() => updateTrialBanner(), 6000);
  } finally {
    if (retry) retry.disabled = false;
  }
}

function showChip() {
  ensureUi();
  const chip = document.getElementById("pv-account-chip");
  const label = document.getElementById("pv-account-chip-label");
  label.textContent = state.user?.displayName || state.user?.username || "Account";
  chip.hidden = false;
  const nav = document.getElementById("pv-primary-nav");
  if (nav) nav.hidden = false;
  document.body.classList.add("pv-account-ready", "pv-primary-nav-ready");
  updateTrialBanner();
  placeThemeToggle();
}

async function upsertLocalUser(usernameRaw, password, displayName) {
  const username = normalizeUsername(usernameRaw);
  if (username.length < 3 || username.length > 32) {
    throw new Error("Il nome utente deve avere tra 3 e 32 caratteri.");
  }
  if (!/^[a-z0-9._ -]+$/i.test(username)) {
    throw new Error("Usa solo lettere, numeri, spazi, punti, _ e -.");
  }
  if (!password || password.length < 8) {
    throw new Error("La password deve avere almeno 8 caratteri.");
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new Error("Usa almeno una lettera e un numero nella password.");
  }
  const users = readUsers();
  const { salt, hash } = await hashPassword(password);
  const prev = users[username];
  users[username] = {
    username,
    displayName: String(displayName || usernameRaw || username).trim().slice(0, 40) || username,
    salt,
    hash,
    createdAt: prev?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  writeUsers(users);
  return users[username];
}

async function loginLocal(usernameRaw, password) {
  const username = normalizeUsername(usernameRaw);
  const users = readUsers();
  const user = users[username];
  if (!user?.salt || !user?.hash || !(await verifyPassword(password, user.salt, user.hash))) {
    throw new Error("Nome utente o password non corretti.");
  }
  return {
    token: `local:${username}`,
    user: { username: user.username, displayName: user.displayName || user.username },
    trips: readLocalTrips(),
  };
}

async function onSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector(".pv-account-submit");
  const error = document.getElementById("pv-account-error");
  const mode = state.mode;
  const username = form.username.value;
  const password = form.password.value;
  submit.disabled = true;
  error.textContent = "";
  try {
    const normalized = normalizeUsername(username);
    if (mode === "support-reset") {
      const managedName = normalized.endsWith("@via") ? normalized : `${normalized}@via`;
      const data = await api("support-reset", { body: { username: managedName, password, code: form.recoveryCode.value.trim() } });
      if (!data.token || data.user?.username !== "andrea@via" || !data.recoveryCode)
        throw new Error("Ripristino non riuscito. Verifica il nome utente e il codice.");
      await showRecoveryCode(data);
      await activateSession(data);
      return;
    }
    if (mode === "reset") {
      await api("forgot-reset", { body: { email: form.email.value.trim(), newPassword: password, code: form.recoveryCode.value } });
      error.textContent = "Password aggiornata. Accedi con il tuo nome utente e la nuova password.";
      setMode("login");
      return;
    }
    if (mode === "register" || normalized.endsWith("@via")) {
      const managedName = mode === "register" && !normalized.endsWith("@via") ? `${normalized}@via` : normalized;
      const data = await api(mode, { body: { username: managedName, password, code: form.recoveryCode.value } });
      if (!data.token || !data.user?.username || (mode !== "login" && !data.recoveryCode))
        throw new Error("Servizio account non disponibile. Riprova.");
      if (data.recoveryCode) await showRecoveryCode(data);
      await activateSession(data);
      return;
    }
    let data;
    try {
      const cloud = await api("login", { body: { username, password } });
      if (!cloud?.token || !cloud?.user?.username) throw new Error("Risposta account incompleta.");
      data = cloud;
      try { await upsertLocalUser(username, password, data.user.displayName || username); } catch { /* storage unavailable */ }
    } catch (err) {
      // Existing accounts created locally still use the device's credential cache.
      data = await loginLocal(username, password).catch(() => { throw err; });
    }

    await activateSession(data);
  } catch (err) {
    error.textContent = err.message || "Accesso non riuscito.";
  } finally {
    submit.disabled = false;
  }
}

async function onLogout() {
  const wasTrial = state.trial || isTrialSession();
  capturePendingShareFromLocation();
  try {
    if (state.token && !String(state.token).startsWith("local:")) {
      await api("logout", { token: state.token });
    }
  } catch {
    /* ignore */
  }
  state.token = null;
  state.user = null;
  state.trial = false;
  writeSession(null);
  // Uscire dalla prova non cancella nulla: viaggi e flag restano sul
  // telefono, rientrando con «Continua la prova» li ritrova.
  if (wasTrial) setPreferAccountGate(false);
  showGate();
  // Keep pending share in sessionStorage; clear visible hash so gate shows cleanly.
  location.hash = "";
  location.reload();
}

function wipeLocalUser(username) {
  const users = readUsers();
  const key = normalizeUsername(username);
  if (users[key]) {
    delete users[key];
    writeUsers(users);
  }
}

async function onDeleteAccount(opts = {}) {
  if (state.trial || isTrialSession()) {
    window.alert("Stai provando senza account: non c'è un account da eliminare. I viaggi restano su questo telefono.");
    return;
  }
  if (state.user && readJson(SESSION_KEY, null)?.guest) {
    window.alert("Gli ospiti del link condiviso non possono eliminare un account da qui.");
    return;
  }
  const username = state.user?.username || "";
  if (!username) return;
  if (!opts.skipConfirm) {
    const ok = window.confirm(
      `Eliminare definitivamente l’account «${state.user?.displayName || username}»?\n\nQuesta azione cancella l’account online e su questo dispositivo. I viaggi già creati restano raggiungibili solo se hai i link.`
    );
    if (!ok) return;
  }
  const password = await pvAskInApp({ title: "Elimina account", label: "Conferma con la password dell'account", type: "password", validate: (v) => (v ? "" : "Password obbligatoria per eliminare l'account.") });
  if (password == null) return;
  if (!String(password).trim()) {
    window.alert("Password obbligatoria per eliminare l’account.");
    return;
  }
  try {
    if (state.token && !String(state.token).startsWith("local:")) {
      await api("delete-account", {
        token: state.token,
        body: { username, password },
      });
    } else {
      // Local-only account: verify password then wipe.
      await loginLocal(username, password);
    }
  } catch (err) {
    // Still try cloud delete if local verify failed but cloud may have the account.
    try {
      await api("delete-account", {
        token: state.token && !String(state.token).startsWith("local:") ? state.token : undefined,
        body: { username, password },
      });
    } catch (cloudErr) {
      window.alert(cloudErr.message || err.message || "Eliminazione non riuscita.");
      return;
    }
  }
  capturePendingShareFromLocation();
  wipeLocalUser(username);
  try {
    localStorage.removeItem("viavia-preventivo-v2");
    localStorage.removeItem("viavia-preventivo-v1");
  } catch {
    /* ignore */
  }
  state.token = null;
  state.user = null;
  writeSession(null);
  window.alert("Account eliminato.");
  showGate();
  location.hash = "";
  location.reload();
}

async function activateSession(data, { bootApp = true } = {}) {
  capturePendingShareFromLocation();
  // Real account (not guest) completes the upgrade flow from a shared link.
  if (!data.guest || data.trial) setPreferAccountGate(false);
  const wasTrial = Boolean(readTrial() && !data.guest);
  state.token = data.token;
  state.user = data.user;
  state.trial = Boolean(data.trial);
  const expiresAt =
    Number(data.expiresAt) ||
    Date.now() + (Number(data.sessionTtlMs) || CLIENT_SESSION_TTL_MS);
  writeSession({
    token: data.token,
    user: data.user,
    guest: Boolean(data.guest),
    trial: Boolean(data.trial),
    remembered: true,
    savedAt: new Date().toISOString(),
    expiresAt,
  });

  const ownerKey = "viavia-recent-owner-v1";
  const previousOwner = readJson(ownerKey, "");
  const nextOwner = String(data.token || "").startsWith("pvacct:") ? data.user.username : "";
  const pending = readPendingShare();
  if (previousOwner !== nextOwner) {
    const prevTrips = readLocalTrips();
    writeJson(`viavia-recent-owner:${previousOwner}`, prevTrips);
    const storedNext = readJson(`viavia-recent-owner:${nextOwner}`, []);
    const carry = [];
    if (pending?.trip && pending?.key) {
      carry.push({
        id: pending.trip,
        key: pending.key,
        title: pending.title || "Viaggio condiviso",
      });
    }
    // Guest/anon → real account: keep recent so the SPA can reopen the shared trip
    // instead of falling back to the Creta sample. Prova → account: porta
    // sempre tutti i viaggi locali, anche se prima c'era un altro account.
    if (!previousOwner || wasTrial) carry.push(...prevTrips);
    writeLocalTrips(mergeTrips(storedNext, carry));
    writeJson(ownerKey, nextOwner);
  }
  const merged = mergeTrips(data.trips || [], readLocalTrips());
  if (pending?.trip && pending?.key) {
    writeLocalTrips(
      mergeTrips(merged, [
        { id: pending.trip, key: pending.key, title: pending.title || "Viaggio condiviso" },
      ])
    );
  } else {
    writeLocalTrips(merged);
  }

  let migrationFailed = false;
  if (state.token && !String(state.token).startsWith("local:")) {
    try {
      await api("save-trips", {
        method: "PUT",
        token: state.token,
        body: { trips: readLocalTrips() },
      });
    } catch {
      /* offline / blobs unavailable */
      if (wasTrial) migrationFailed = true;
    }
  }
  if (wasTrial && !migrationFailed) {
    // Viaggi della prova portati nell'account (dedupe per id in
    // mergeTrips): solo ora il flag prova puo' sparire.
    writeTrial(null);
  } else if (wasTrial && migrationFailed) {
    // Niente perdite: flag e viaggi restano sul telefono, banner con Riprova.
    writeTrial({ ...readTrial(), active: true, pendingFor: data.user?.username || "" });
  }

  // Shared-link flow: reopen that trip. Normal login: prefer Home so we don't
  // auto-resume a trip that can hang forever on "Apriamo…".
  const pendingShare = readPendingShare();
  if (pendingShare?.trip && pendingShare?.key) {
    restorePendingShareHash();
  } else {
    try {
      sessionStorage.setItem("pv-prefer-home-v1", "1");
    } catch {
      /* ignore */
    }
    try {
      if (/(?:^|[&#])trip=/.test(String(location.hash || ""))) {
        history.replaceState(null, "", location.pathname + location.search);
      }
    } catch {
      /* ignore */
    }
  }

  hideGate();
  showChip();
  if (wasTrial && !migrationFailed) {
    showTrialNotice("Fatto: i viaggi della prova sono nel tuo account.");
    setTimeout(() => updateTrialBanner(), 6000);
  }
  startTripSync();
  if (bootApp) {
    try {
      await loadApp();
      // SPA may have mounted before hash restore; nudge shared trips once more.
      if (pendingShare?.trip && pendingShare?.key) restorePendingShareHash();
    } catch {
      // Session is already active — don't bounce back to the login form.
      showAppBootFallback(
        "Accesso ok, ma la pagina iniziale non si è aperta. Tocca Riprova oppure aggiorna la pagina."
      );
    }
  }
}

let appLoaded = false;
let appLoadPromise = null;
const APP_MODULE = "/assets/index-loadfix-20261120w.js";
/* ---- Caricamento pigro delle suite (velocita' e pulizia, 2026-12-16) ----
   La schermata di accesso carica solo il guscio essenziale (account.css,
   api-shim, ios-form-fix, account.js). Le suite pesanti e gli stili della
   home/viaggio partono dopo l'accesso, nello stesso ordine di prima e
   prima della SPA, cosi' ogni aggancio (MutationObserver, pulsanti,
   preventivo, spese) trova le stesse condizioni di quando erano in <head>.
   Se un file non carica, l'errore risale a loadApp: messaggio in italiano
   semplice e pulsante Riprova che riprova davvero (i file gia' caricati
   non vengono rieseguiti). */
const LAZY_STYLES = [
  "/assets/index-JJ3bX5VS.css",
  "/travel-diary.css?v=20261228h",
];
/* Fase 1 fluidita': nucleo leggero prima della SPA (navigazione, strumenti,
   gruppo, tema). Le suite pesanti (Cusco, spese, preventivo, assicurazione,
   app-suite) partono in idle dopo il primo disegno o al primo tocco che le
   richiede: l'avvio non aspetta piu' ~820 KB di codice non ancora usato. */
const CORE_SCRIPTS = [
  "/assets/ux-suite-20261216b.js?v=20261228h",
  "/assets/pv-platform-20261118c.js?v=20261228h",
  "/assets/destination-theme-20261119u.js?v=20261228h",
  // Fase 0+1: nuova schermata viaggio a fianco della vecchia
  // (interruttore spento di default, ripiego immediato).
  "/assets/nuovo-viaggio-20261228h.js?v=20261228h",
];
const EXTRA_SCRIPTS = [
  "/assets/magic-extras-20261120s.js?v=20261228h",
  "/assets/expense-suite-20261111m.js?v=20261228h",
  "/assets/expense-splitwise-20261111o.js?v=20261228h",
  "/assets/app-suite-20261118h.js?v=20261228h",
  "/assets/preventivo-islanda-20261117e.js?v=20261228h",
  "/assets/assicurazione-20261120w.js?v=20261228h",
  "/places-suggest.js?v=20261120v",
  "/trip-notifications.js?v=20261228h",
];
const LAZY_SCRIPTS = [...CORE_SCRIPTS, ...EXTRA_SCRIPTS];
const lazyLoaded = new Set();
let lazyPromise = null;

function loadLazyStyle(href) {
  if (lazyLoaded.has(href)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.pvLazy = "1";
    link.onload = () => { lazyLoaded.add(href); resolve(); };
    link.onerror = () => { link.remove(); reject(new Error(href)); };
    document.head.appendChild(link);
  });
}

function loadLazyScript(src) {
  if (lazyLoaded.has(src)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.dataset.pvLazy = "1";
    script.onload = () => { lazyLoaded.add(src); resolve(); };
    script.onerror = () => {
      script.remove();
      // Ripiego copia servita: se l'asset con stamp manca online (404),
      // carica la sorgente root identica con lo stesso stamp, cosi' la
      // schermata nuova resta raggiungibile invece di bloccarsi.
      const m = src.match(/^\/assets\/nuovo-viaggio-\d{8}[a-z]\.js(\?.*)?$/);
      if (m && !lazyLoaded.has(src)) {
        const alt = document.createElement("script");
        alt.src = "/nuovo-viaggio.js" + (m[1] || "");
        alt.dataset.pvLazy = "1";
        alt.onload = () => { lazyLoaded.add(src); resolve(); };
        alt.onerror = () => { alt.remove(); reject(new Error(src)); };
        document.head.appendChild(alt);
        return;
      }
      reject(new Error(src));
    };
    document.head.appendChild(script);
  });
}

function ensureAppSuites() {
  if (!lazyPromise) {
    lazyPromise = (async () => {
      // Logiche pure condivise (home guidata + 3 stati salvataggio):
      // se non caricano, la home resta quella di prima, niente blocco.
      try {
        const [nextAction, saveState, shared] = await Promise.all([
          import("./lib/next-action.mjs?v=20261228h"),
          import("./lib/sync-state.mjs?v=20261228h"),
          import("./lib/shared-helpers.mjs?v=20261228h"),
        ]);
        window.__pvShared = shared;
        window.__pvPickNextAction = nextAction.pickNextAction;
        window.__pvNextActionForTrip = nextAction.nextActionForTrip;
        window.__pvSaveStateFor = saveState.saveStateFor;
        window.__pvSaveStates = saveState.SAVE_STATES;
      } catch { /* home senza scheda guidata, app utilizzabile */ }
      await Promise.all(LAZY_STYLES.map(loadLazyStyle));
      for (const src of CORE_SCRIPTS) {
        await loadLazyScript(src);
      }
      // Le suite appena caricate possono aver definito tema/dimensione:
      // riallinea i controlli gia' in pagina senza cambiare le scelte.
      try { applyThemeMode(readThemeMode()); } catch { /* ignore */ }
      try { applyTextSize(readTextSize()); } catch { /* ignore */ }
    })().catch((err) => {
      lazyPromise = null;
      throw err;
    });
  }
  return lazyPromise;
}
window.__pvEnsureSuites = ensureAppSuites;

let extraPromise = null;
function ensureExtraSuites() {
  if (!extraPromise) {
    extraPromise = (async () => {
      await ensureAppSuites();
      for (const src of EXTRA_SCRIPTS) {
        await loadLazyScript(src);
      }
      try { applyThemeMode(readThemeMode()); } catch { /* ignore */ }
      try { applyTextSize(readTextSize()); } catch { /* ignore */ }
    })().catch((err) => { extraPromise = null; throw err; });
  }
  return extraPromise;
}
window.__pvEnsureExtraSuites = ensureExtraSuites;

/* Suite pesanti in idle dopo il primo disegno: niente blocco dell'avvio,
   funzioni comunque pronte prima dell'uso normale. */
function scheduleExtraSuites() {
  const run = () => { void ensureExtraSuites().catch(() => {}); };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 2500 });
  } else {
    setTimeout(run, 1200);
  }
}
window.__pvScheduleExtraSuites = scheduleExtraSuites;

/* Primo tocco che richiede una suite pesante: caricala subito, in parallelo
   al tocco, senza far aspettare schermate che non la usano. */
document.addEventListener("click", (event) => {
  const label = event.target.closest?.("button, a, [role='tab']")?.textContent || "";
  if (/pronty|cusco|preventivo|spese|assicurazione|valigia|altri strumenti|modello viaggio|offline|riepilogo|risparmio|esplora|luoghi/i.test(label)) {
    void ensureExtraSuites().catch(() => {});
  }
}, true);

/* Se Andrea tocca una voce prima che le suite siano pronte, aspetta il
   caricamento e poi esegue davvero l'azione, invece di non fare nulla. */
function whenSuitesReady(action) {
  void ensureExtraSuites().then(action).catch(() => {
    showAppBootFallback(
      "Non sono riuscito a caricare questa parte. Controlla la connessione e tocca Riprova."
    );
  });
}


function rootHasApp() {
  const root = document.getElementById("root");
  if (!root) return false;
  // React mounts topbar / workspace; ignore empty notification portals only.
  return Boolean(
    root.querySelector(".topbar, .app-shell, .workspace, .recent-trips, main, [data-pv-app]")
  );
}

function rootIsStuckLoading() {
  const root = document.getElementById("root");
  if (!root) return false;
  if (root.querySelector(".app-shell, .workspace, .recent-trips")) return false;
  return Boolean(root.querySelector("main.loading"));
}

function forceHomeLanding(reason) {
  try {
    sessionStorage.setItem("pv-prefer-home-v1", "1");
  } catch {
    /* ignore */
  }
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {
    try {
      location.hash = "";
    } catch {
      /* ignore */
    }
  }
  try {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } catch {
    window.dispatchEvent(new Event("hashchange"));
  }
  if (reason) {
    try {
      console.warn("[pv] forceHomeLanding", reason);
    } catch {
      /* ignore */
    }
  }
}

function watchStuckTripLoad() {
  let ticks = 0;
  const tick = () => {
    if (!document.body.classList.contains("pv-account-ready")) {
      setTimeout(tick, 2000);
      return;
    }
    if (!rootIsStuckLoading()) {
      ticks = 0;
      setTimeout(tick, 2000);
      return;
    }
    ticks += 1;
    // ~8s of continuous "Apriamo…" → escape to Home instead of blank atmosphere.
    if (ticks >= 4) {
      ticks = 0;
      forceHomeLanding("stuck-trip-load");
      showAppBootFallback(
        "Il viaggio non si apriva. Sei in Inizio: apri un viaggio da Viaggi oppure tocca Riprova."
      );
      try {
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      } catch {
        window.dispatchEvent(new Event("hashchange"));
      }
      setTimeout(tick, 4000);
      return;
    }
    setTimeout(tick, 2000);
  };
  setTimeout(tick, 2500);
}

function showAppBootFallback(message) {
  const root = document.getElementById("root");
  if (!root || rootHasApp()) return;
  if (root.querySelector("[data-pv-boot-fallback]")) {
    const msg = root.querySelector("[data-pv-boot-fallback] .pv-boot-msg");
    if (msg) msg.textContent = message;
    return;
  }
  const box = document.createElement("section");
  box.dataset.pvBootFallback = "1";
  box.style.cssText =
    "margin:24px 16px;padding:18px 16px;border-radius:18px;background:#fff;border:1px solid #d5e3e6;color:#12343c;font:500 14px/1.45 system-ui,sans-serif";
  box.innerHTML = `<p class="pv-boot-msg" style="margin:0 0 12px">${message}</p>
    <button type="button" data-pv-boot-retry style="appearance:none;border:0;border-radius:999px;padding:10px 14px;background:#007d82;color:#fff;font:700 13px inherit;cursor:pointer">Riprova a caricare</button>`;
  box.querySelector("[data-pv-boot-retry]")?.addEventListener("click", () => {
    void loadApp({ force: true });
  });
  root.prepend(box);
}

async function loadApp({ force = false } = {}) {
  if (appLoaded && rootHasApp() && !force) return;
  if (appLoadPromise && !force) return appLoadPromise;

  appLoadPromise = (async () => {
    try {
      if (force) appLoaded = false;
      await ensureAppSuites();
      const online = typeof navigator === "undefined" || navigator.onLine !== false;
      // Never cache-bust offline: `?t=` misses the SW precache and blanks the home.
      const url = force && online ? `${APP_MODULE}?t=${Date.now()}` : APP_MODULE;
      await import(url);
      appLoaded = true;
      // Give React a tick to mount before declaring success.
      await new Promise((r) => setTimeout(r, 80));
      if (!rootHasApp()) {
        await import(online ? `${APP_MODULE}?t=${Date.now()}` : APP_MODULE);
        await new Promise((r) => setTimeout(r, 120));
      }
      if (!rootHasApp()) {
        throw new Error("L’app non è comparsa dopo il login.");
      }
      document.querySelector("[data-pv-boot-fallback]")?.remove();
      scheduleExtraSuites();
    } catch (err) {
      appLoaded = false;
      console.error("[pv] loadApp failed", err);
      showAppBootFallback(
        "Non sono riuscito a caricare questa parte. Controlla la connessione e tocca Riprova."
      );
      throw err;
    } finally {
      appLoadPromise = null;
    }
  })();

  return appLoadPromise;
}

window.__pvLoadApp = loadApp;

function watchAppMount() {
  let tries = 0;
  const tick = () => {
    if (!document.body.classList.contains("pv-account-ready")) return;
    if (rootHasApp()) {
      document.querySelector("[data-pv-boot-fallback]")?.remove();
      return;
    }
    tries += 1;
    if (tries === 1 || tries === 3) void loadApp({ force: tries > 1 });
    if (tries >= 2) {
      showAppBootFallback(
        "La home non si è caricata. Tocca Riprova oppure riapri il sito dopo aver aggiornato la pagina."
      );
    }
    if (tries < 6) setTimeout(tick, 1200);
  };
  setTimeout(tick, 1500);
}

let syncTimer = null;
let lastPayload = "";
let joinInFlight = null;
const joinedTrips = new Set();

function currentDisplayName() {
  return (state.user?.displayName || state.user?.username || "").trim();
}

function namesMatch(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

async function ensureCurrentUserOnTrip() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const tripId = params.get("trip");
  const key = params.get("key");
  if (!tripId || !key) return;
  const auth = { id: tripId, key };
  const personal = key.startsWith("pv-personal-");
  const session = readSession();
  const guest = session?.guest;
  const joinKey = `${tripId}:${key}`;
  if (joinedTrips.has(joinKey) || joinInFlight === joinKey) return;
  joinInFlight = joinKey;
  const isCurrent = () => {
    const current = new URLSearchParams(location.hash.slice(1));
    return current.get("trip") === tripId && current.get("key") === key;
  };

  try {
    const response = await fetch(`/api/trips/${encodeURIComponent(tripId)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.trip || !isCurrent()) return;
    const onboarding = guest || personal || data.canEdit === false;
    const name = onboarding && window.__pvNotificationName
      ? await window.__pvNotificationName(auth, data.personalName || (session?.trial || !guest ? currentDisplayName() : ""), Boolean(data.personalName))
      : currentDisplayName();
    if (!name || !isCurrent()) return;

    const members = Array.isArray(data.trip.members) ? data.trip.members : [];
    const blocked = Array.isArray(data.trip.meta?.blockedMembers) ? data.trip.meta.blockedMembers : [];
    if (blocked.some(entry => namesMatch(typeof entry === "string" ? entry : entry?.name, name))) {
      joinedTrips.add(joinKey);
      return;
    }

    if (!personal && data.canEdit !== false && !members.some(member => namesMatch(member?.name, name))) {
      if (members.length >= 30) return;
      const save = await fetch(`/api/trips/${encodeURIComponent(tripId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          trip: { ...data.trip, members: [...members, { id: crypto.randomUUID(), name }] },
          revision: data.revision,
        }),
      });
      if (!save.ok || !isCurrent()) return;
    }

    if (guest && state.user && state.user.username === session.user.username) {
      state.user = { ...state.user, displayName: name };
      writeSession({ ...readSession(), user: state.user });
      showChip();
    }
    joinedTrips.add(joinKey);
    if (onboarding) window.__pvNotificationJoined?.(auth, name);
  } catch {
    /* A transient join failure can be retried. */
  } finally {
    if (joinInFlight === joinKey) joinInFlight = null;
  }
}

function startMemberJoinSync() {
  const run = () => {
    ensureCurrentUserOnTrip();
  };
  run();
  window.addEventListener("hashchange", () => {
    joinedTrips.clear();
    capturePendingShareFromLocation();
    // Leaving a shared link while guest → back to login gate (free, no sticky ospite).
    if (!hashHasSharedTrip()) {
      const session = readSession();
      if (session?.guest && !session?.trial) {
        // If we still have a pending share (e.g. mid signup), keep gate but don't wipe pending.
        clearGuestSession();
        showGate();
        return;
      }
    } else {
      const session = readSession();
      if (!session?.user?.username) {
        void activateSession(makeGuestSession(), { bootApp: true });
        return;
      }
    }
    setTimeout(run, 600);
  });
  setTimeout(run, 1500);
  setTimeout(run, 4000);
}

let syncInFlight = false;
function canonicalTripsForSync(input) {
  const trips = new Map();
  for (const item of Array.isArray(input) ? input : []) {
    if (typeof item?.id !== "string" || typeof item?.key !== "string" || !item.id || !item.key) continue;
    trips.set(item.id, {
      id: item.id,
      key: item.key,
      title: typeof item.title === "string" && item.title ? item.title.slice(0, 120) : "Viaggio",
    });
  }
  return [...trips.values()].slice(0, 40);
}
function startTripSync() {
  if (syncTimer) return;
  const push = async () => {
    if (syncInFlight || !state.token || String(state.token).startsWith("local:")) return;
    // Solo id/chiave/titolo, in forma stabile: timestamp o campi extra
    // dei link recenti non devono far riscrivere l'account ogni 8 secondi.
    const trips = canonicalTripsForSync(readLocalTrips());
    const payload = JSON.stringify(trips.map(t => [t.id, t.key, t.title]).sort());
    if (payload === lastPayload) return;
    syncInFlight = true;
    try {
      await api("save-trips", {
        method: "PUT",
        token: state.token,
        body: { trips },
      });
      lastPayload = payload;
    } catch {
      lastPayload = "";
    } finally {
      syncInFlight = false;
    }
  };
  syncTimer = setInterval(() => { if (!document.hidden) push(); }, 8000);
  window.addEventListener("hashchange", () => setTimeout(push, 800));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") push();
  });
  startMemberJoinSync();
}

function hashHasSharedTrip() {
  try {
    const params = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
    if (params.get("trip") && params.get("key")) return true;
  } catch {
    /* ignore */
  }
  const pending = readPendingShare();
  if (pending?.trip && pending?.key) return true;
  try {
    if (/\/invito\/[^/]+/i.test(String(location.pathname || ""))) return true;
  } catch {
    /* ignore */
  }
  return false;
}

function makeGuestSession() {
  const suffix = Date.now().toString(36).slice(-5);
  const username = `ospite-${suffix}`;
  // Unique display name so one "Elimina" cannot block every future guest named "Ospite".
  return {
    token: `local:${username}`,
    user: { username, displayName: `Ospite ${suffix}` },
    trips: readLocalTrips(),
    guest: true,
  };
}

function makeTrialSession() {
  const existing = readSession();
  if (isTrialSession(existing)) {
    return {
      token: existing.token,
      user: existing.user,
      trips: readLocalTrips(),
      guest: true,
      trial: true,
    };
  }
  const suffix = Date.now().toString(36).slice(-5);
  const username = `prova-${suffix}`;
  return {
    token: `local:${username}`,
    user: { username, displayName: "Prova" },
    trips: readLocalTrips(),
    guest: true,
    trial: true,
  };
}

async function enterTrial() {
  if (!readTrial()) {
    writeTrial({ active: true, startedAt: new Date().toISOString() });
  }
  setPreferAccountGate(false);
  await activateSession(makeTrialSession(), { bootApp: true });
}
window.__pvEnterTrial = enterTrial;

/* In prova niente funzioni cloud finte: condividere/invitare/notifiche
   caricherebbero dati fuori dal telefono, contro la promessa della prova. */
document.addEventListener(
  "click",
  (event) => {
    if (!state.trial) return;
    const btn = event.target.closest?.("button, a");
    if (!btn || btn.closest("#pv-trial-banner, #pv-account-gate, #pv-primary-nav")) return;
    const label = `${btn.textContent || ""} ${btn.getAttribute?.("aria-label") || ""}`;
    if (/condividi viaggio|copia link|invita|inviti personali|attiva le notifiche|notifiche push/i.test(label)) {
      event.preventDefault();
      event.stopPropagation();
      showTrialNotice("Per condividere serve un account. I viaggi della prova restano su questo telefono finché non lo crei.");
    }
  },
  true
);

function clearGuestSession() {
  const session = readSession();
  if (!session?.guest) return false;
  writeSession(null);
  state.token = null;
  state.user = null;
  state.trial = false;
  try {
    document.getElementById("pv-account-chip").hidden = true;
    const nav = document.getElementById("pv-primary-nav");
    if (nav) nav.hidden = true;
  } catch {
    /* ignore */
  }
  document.body.classList.remove("pv-account-ready", "pv-primary-nav-ready");
  return true;
}

async function boot() {
  ensureUi();
  capturePendingShareFromLocation();
  restorePendingShareHash();
  const session = readSession();
  if (!session?.user?.username) {
    // User asked to upgrade from ospite → show gate but keep the shared trip hash.
    if (preferAccountGate()) {
      showGate(
        readTrial()
          ? "Crea un account o accedi: porteremo i viaggi della prova nel tuo spazio."
          : "Accedi o crea un account: riapriremo il viaggio condiviso subito dopo."
      );
      return;
    }
    // Shared trip links should open without forcing registration.
    if (hashHasSharedTrip()) {
      const guest = makeGuestSession();
      await activateSession(guest, { bootApp: true });
      return;
    }
    showGate();
    return;
  }

  // Guest sessions are only for shared links — do not stick around on the home page.
  // La prova invece resta: chiudi e riapri, ritrovi i viaggi sul telefono.
  if (session.guest && preferAccountGate()) {
    const wasTrial = Boolean(session.trial);
    clearGuestSession();
    showGate(
      wasTrial
        ? "Crea un account o accedi: porteremo i viaggi della prova nel tuo spazio."
        : "Accedi o crea un account: riapriremo il viaggio condiviso subito dopo."
    );
    return;
  }
  if (session.guest && !session.trial && !hashHasSharedTrip()) {
    clearGuestSession();
    showGate();
    return;
  }

  if (String(session.token || "").startsWith("pvacct:")) {
    const localTrips = readLocalTrips();
    // Offline / flaky net: open immediately from the device copy, refresh in background.
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      await activateSession({ ...session, trips: localTrips }, { bootApp: true });
      return;
    }
    try {
      const data = await api("me", { method: "GET", token: session.token, timeoutMs: 5000 });
      await activateSession({ ...data, token: session.token });
    } catch (err) {
      if (err.status === 401) {
        writeSession(null);
        showGate("Sessione scaduta. Accedi di nuovo.");
      } else {
        await activateSession({ ...session, trips: localTrips }, { bootApp: true });
      }
    }
    return;
  }

  // Local session is enough: stay logged in across reloads until cache/site data is cleared.
  await activateSession(
    {
      token: session.token || `local:${session.user.username}`,
      user: session.user,
      trips: readLocalTrips(),
      guest: Boolean(session.guest),
      trial: Boolean(session.trial),
    },
    { bootApp: true }
  );

  // Optional background refresh from cloud; never clears the local session on failure.
  if (session.token && !String(session.token).startsWith("local:")) {
    try {
      const data = await api("me", { method: "GET", token: session.token });
      const merged = mergeTrips(data.trips || [], readLocalTrips());
      writeLocalTrips(merged);
      if (data.user) {
        state.user = data.user;
        writeSession({
          token: session.token,
          user: data.user,
          remembered: true,
          savedAt: new Date().toISOString(),
          expiresAt:
            Number(data.expiresAt) ||
            Date.now() + (Number(data.sessionTtlMs) || CLIENT_SESSION_TTL_MS),
        });
        showChip();
      }
    } catch {
      /* keep remembered local access */
    }
  }
}

const SHELL_VER = "20261228h";

async function ensureFreshShell() {
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.register(`./sw.js?v=${SHELL_VER}`);
      // Activate a waiting worker once; avoid update storms that flash the UI.
      reg?.waiting?.postMessage?.({ type: "SKIP_WAITING" });
      if (reg?.update && !sessionStorage.getItem("pv-sw-checked")) {
        sessionStorage.setItem("pv-sw-checked", "1");
        await reg.update().catch(() => {});
      }
    }
  } catch {
    /* ignore */
  }

}

// Compact section row on phones: keep the active trip section in view
// by scrolling only the row itself (never the page).
function watchActiveTripTab() {
  let queued = false;
  const reveal = () => {
    queued = false;
    if (window.innerWidth > 640) return;
    const row = document.querySelector("#root .main-tabs");
    const active = row?.querySelector('[role="tab"][aria-selected="true"], [role="tab"][data-state="active"]');
    if (!row || !active || active.hidden || active.offsetParent === null) return;
    const rowBox = row.getBoundingClientRect();
    const tabBox = active.getBoundingClientRect();
    if (typeof row.scrollTo === "function" && (tabBox.left < rowBox.left + 6 || tabBox.right > rowBox.right - 6)) {
      row.scrollTo({
        left: row.scrollLeft + (tabBox.left - rowBox.left) - 12,
        behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth",
      });
    }
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { reveal(); pvEssentialScreens(); });
  };
  new MutationObserver(queue).observe(document.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-selected", "data-state", "data-pv-trip-phase"],
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest?.("#root .main-tabs [role='tab']")) setTimeout(queue, 60);
  });
  queue();
}


/* Schermate essenziali: liste lunghe a blocchi, immagini pigre, doppie
   entrate nascoste. Gira con lo stesso observer delle schede, niente
   polling nuovo e niente scansioni a ogni mutazione (debounce rAF). */
const PV_LIST_PAGE = 30;
function pvCapLongLists(root = document) {
  root.querySelectorAll("#root ul, #root ol").forEach((list) => {
    const items = [...list.children].filter((el) => el.tagName === "LI");
    if (items.length <= PV_LIST_PAGE || list.dataset.pvCapped === "1") return;
    list.dataset.pvCapped = "1";
    const key = `pv-mostra-tutti-${items.length}-${(items[0]?.textContent || "").trim().slice(0, 24)}`;
    let expanded = false;
    try { expanded = sessionStorage.getItem(key) === "1"; } catch { /* ignore */ }
    const apply = () => items.forEach((li, i) => {
      if (i >= PV_LIST_PAGE && !expanded) li.dataset.pvCappedHidden = "1";
      else delete li.dataset.pvCappedHidden;
    });
    apply();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pv-show-all";
    const label = () => { btn.textContent = expanded ? "Mostra meno" : `Mostra tutti (${items.length})`; };
    label();
    btn.addEventListener("click", () => {
      expanded = !expanded;
      try { sessionStorage.setItem(key, expanded ? "1" : "0"); } catch { /* ignore */ }
      apply(); label();
    });
    list.after(btn);
  });
}
function pvEssentialScreens(root = document) {
  root.querySelectorAll("#root img:not([loading])").forEach((img) => {
    img.loading = "lazy"; img.decoding = "async";
  });
  // Doppie entrate: stesso pulsante visibile due volte nella stessa scheda.
  const seen = new Map();
  root.querySelectorAll("#root button").forEach((btn) => {
    const text = (btn.textContent || "").trim().replace(/\s+/g, " ").toLowerCase();
    // Solo entrate doppie note: mai pulsanti ripetuti legittimi (Salva, Rimuovi...).
    if (!/^(condividi viaggio|aggiungi da file|altri strumenti|ordina per orario)$/.test(text)) return;
    const scope = btn.closest("section, article, [role='tabpanel']") || document.body;
    const id = `${scope.dataset?.pvScope || scope.className || "pagina"}|${text}`;
    if (seen.has(id) && seen.get(id) !== btn) btn.dataset.pvDuplicateEntrance = "1";
    else seen.set(id, btn);
  });
  pvCapLongLists(root);
}
window.__pvEssentialScreens = pvEssentialScreens;

boot().finally(() => {
  watchActiveTripTab();
  watchAppMount();
  watchStuckTripLoad();
  void ensureFreshShell();
});
