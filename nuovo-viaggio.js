/**
 * Pronti? VIA! — Nuova schermata viaggio (Fase 0 + Fase 1, 2026-12-17).
 * Nasce a fianco della vecchia esperienza, non sopra: interruttore
 * spento di default, ritorno immediato alla vecchia schermata, dati
 * esistenti letti nel formato di sempre e salvati con lo stesso PUT
 * con revisione. Nessun dato viene cancellato da questa suite.
 * Design originale ispirato alla bozza approvata da Andrea.
 */
(() => {
  if (window.__pvNuovoViaggioBound) return;
  window.__pvNuovoViaggioBound = true;

  const STAMP = "20261217a";
  const KEY = "pv-nuova-esperienza-v1";
  const STYLE_ID = "pv-nv-css";

  let lib = null;
  let libPromise = null;
  function importLib() {
    if (!libPromise) {
      libPromise = (async () => {
        const candidates = window.__pvShared?.libImportCandidates
          ? window.__pvShared.libImportCandidates("nuovo-viaggio.mjs", document.baseURI, STAMP)
          : [`../lib/nuovo-viaggio.mjs?v=${STAMP}`, `./lib/nuovo-viaggio.mjs?v=${STAMP}`, `/lib/nuovo-viaggio.mjs?v=${STAMP}`];
        let lastError = null;
        for (const url of candidates) {
          try {
            lib = await import(url);
            return lib;
          } catch (err) {
            lastError = err;
          }
        }
        libPromise = null;
        throw lastError || new Error("lib");
      })();
    }
    return libPromise;
  }

  const esc = (v) =>
    window.__pvShared?.escapeHtml
      ? window.__pvShared.escapeHtml(v)
      : String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function enabled() {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  }
  function setEnabled(on) {
    try {
      if (on) localStorage.setItem(KEY, "1");
      else localStorage.removeItem(KEY);
    } catch {
      /* interruttore solo per questa apertura */
    }
  }

  function tripAuth() {
    const params = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
    const id = params.get("trip");
    const key = params.get("key");
    return id && key ? { id, key } : null;
  }

  function ensureStyles() {
    let style = document.getElementById(STYLE_ID);
    if (style && style.dataset.pvReady === STAMP) return;
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      document.head.appendChild(style);
    }
    style.dataset.pvReady = STAMP;
    style.textContent = `
      .pv-nv-launch{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:99990;min-height:48px;padding:12px 18px;border:0;border-radius:999px;background:#007d82;color:#fff;font:700 15px/1.2 -apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 28px rgba(0,80,85,.35);cursor:pointer}
      .pv-nv-launch:active{transform:scale(.97)}
      .pv-nv{position:fixed;inset:0;z-index:99990;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#eef4f4;color:#102f36;font-family:-apple-system,"Segoe UI","Helvetica Neue",sans-serif;font-size:calc(16px * var(--pv-text-zoom,1))}
      html[data-pv-theme="dark"] .pv-nv{background:#0d2026;color:#edf5f5}
      .pv-nv[hidden]{display:none!important}
      .pv-nv-inner{max-width:640px;margin:0 auto;padding:max(16px,env(safe-area-inset-top)) 16px calc(120px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
      .pv-nv *{box-sizing:border-box}
      .pv-nv-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
      .pv-nv-back{min-height:48px;padding:10px 16px;border:1px solid rgba(20,52,58,.25);border-radius:999px;background:#fff;color:#102f36;font:700 14px inherit;cursor:pointer}
      html[data-pv-theme="dark"] .pv-nv-back{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.3)}
      .pv-nv-save{margin-left:auto;font:700 13px inherit;padding:8px 12px;border-radius:999px;background:#dff2f0;color:#00656a}
      html[data-pv-theme="dark"] .pv-nv-save{background:#123a3e;color:#7fe3da}
      .pv-nv-save[data-state="waiting"]{background:#fdf0d8;color:#8a5a00}
      html[data-pv-theme="dark"] .pv-nv-save[data-state="waiting"]{background:#3d2f10;color:#ffd98a}
      .pv-nv-hero{border-radius:24px;padding:22px 20px;color:#fff;background:linear-gradient(150deg,#007d82,#0a4f5c 70%);margin-bottom:14px}
      .pv-nv-hero small{display:block;font:700 12px inherit;letter-spacing:.08em;text-transform:uppercase;opacity:.85}
      .pv-nv-hero h2{margin:6px 0 4px;font-size:1.9em;line-height:1.12;overflow-wrap:anywhere}
      .pv-nv-hero p{margin:0;font-size:.95em;opacity:.92}
      .pv-nv-switch{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(20,52,58,.10);border-radius:999px;padding:6px;margin-bottom:14px}
      html[data-pv-theme="dark"] .pv-nv-switch{background:rgba(237,245,245,.12)}
      .pv-nv-switch button{min-height:52px;border:0;border-radius:999px;background:transparent;color:inherit;font:700 16px inherit;cursor:pointer}
      .pv-nv-switch button[aria-pressed="true"]{background:#fff;color:#102f36;box-shadow:0 4px 14px rgba(16,42,48,.18)}
      html[data-pv-theme="dark"] .pv-nv-switch button[aria-pressed="true"]{background:#edf5f5}
      .pv-nv-actions{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
      .pv-nv-actions button,.pv-nv-actions a{min-height:48px;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.22);background:#fff;color:#102f36;font:700 14px inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
      html[data-pv-theme="dark"] .pv-nv-actions button,html[data-pv-theme="dark"] .pv-nv-actions a{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.28)}
      .pv-nv-actions .pv-nv-primary{background:#007d82;border-color:#007d82;color:#fff}
      .pv-nv-day{margin:0 0 18px}
      .pv-nv-day-head{display:flex;align-items:center;gap:10px;margin:0 2px 10px}
      .pv-nv-dot{width:16px;height:16px;border-radius:50%;flex:none;border:2px solid #fff;box-shadow:0 2px 6px rgba(16,42,48,.3)}
      .pv-nv-day-head h3{margin:0;font-size:1.15em}
      .pv-nv-day-head span{font-size:.85em;opacity:.75}
      .pv-nv-card{display:block;width:100%;text-align:left;border:1px solid rgba(20,52,58,.12);border-left:6px solid #007d82;border-radius:18px;background:#fff;color:#102f36;padding:14px 16px;margin:0 0 10px;cursor:pointer;font:inherit;min-height:56px}
      html[data-pv-theme="dark"] .pv-nv-card{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.16)}
      .pv-nv-card:active{transform:scale(.99)}
      .pv-nv-card img{width:100%;height:150px;object-fit:cover;border-radius:12px;margin-bottom:10px;display:block}
      .pv-nv-kind{display:inline-block;font:700 12px inherit;letter-spacing:.04em;text-transform:uppercase;padding:3px 9px;border-radius:999px;background:#e6f3f3;color:#00656a;margin-bottom:6px}
      html[data-pv-theme="dark"] .pv-nv-kind{background:#123a3e;color:#7fe3da}
      .pv-nv-card strong{display:block;font-size:1.08em;line-height:1.3;overflow-wrap:anywhere}
      .pv-nv-meta{display:block;margin-top:4px;font-size:.9em;opacity:.82;line-height:1.45;overflow-wrap:anywhere}
      .pv-nv-empty{border:1.5px dashed rgba(20,52,58,.3);border-radius:18px;padding:20px;text-align:center;line-height:1.5}
      html[data-pv-theme="dark"] .pv-nv-empty{border-color:rgba(237,245,245,.35)}
      .pv-nv-map{width:100%;height:min(62vh,520px);border:0;border-radius:20px;background:#dcebe9}
      .pv-nv-map-note{font-size:.9em;line-height:1.5;opacity:.85}
      .pv-nv-sheet{border:1px solid rgba(20,52,58,.14);border-radius:20px;background:#fff;color:#102f36;padding:18px;margin:0 0 16px}
      html[data-pv-theme="dark"] .pv-nv-sheet{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.18)}
      .pv-nv-sheet h3{margin:0 0 8px;font-size:1.3em;overflow-wrap:anywhere}
      .pv-nv-sheet img{width:100%;height:190px;object-fit:cover;border-radius:14px;margin-bottom:12px;display:block}
      .pv-nv-sheet p{line-height:1.55;margin:6px 0;overflow-wrap:anywhere;white-space:pre-wrap}
      .pv-nv-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
      .pv-nv-row button,.pv-nv-row a{min-height:48px;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.25);background:transparent;color:inherit;font:700 14px inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
      .pv-nv-row .pv-nv-primary{background:#007d82;border-color:#007d82;color:#fff}
      .pv-nv-form label{display:block;font:700 14px inherit;margin:14px 0 6px}
      .pv-nv-form input,.pv-nv-form select,.pv-nv-form textarea{width:100%;min-height:52px;padding:12px 14px;border:1px solid rgba(20,52,58,.3);border-radius:14px;background:#fff;color:#102f36;font:400 16px inherit}
      html[data-pv-theme="dark"] .pv-nv-form input,html[data-pv-theme="dark"] .pv-nv-form select,html[data-pv-theme="dark"] .pv-nv-form textarea{background:#0d2026;color:#edf5f5;border-color:rgba(237,245,245,.35)}
      .pv-nv-error{border-radius:16px;background:#fdecec;color:#7a1f1f;padding:14px 16px;line-height:1.5;margin-bottom:14px}
      html[data-pv-theme="dark"] .pv-nv-error{background:#3d1717;color:#ffb4b4}
      .pv-nv-error button{min-height:48px;margin-top:10px;padding:10px 18px;border:0;border-radius:999px;background:#b3261e;color:#fff;font:700 15px inherit;cursor:pointer}
      .pv-nv-note{font-size:.9em;line-height:1.55;opacity:.85}
      @media (prefers-reduced-motion:reduce){.pv-nv *{transition:none!important;animation:none!important}}
    `;
  }

  const state = {
    open: false,
    view: "elenco",
    auth: null,
    data: null,
    selectedId: "",
    form: null, // { mode: "add"|"edit", stopId }
    error: "",
    saveLabel: "In attesa di connessione",
    busy: false,
    autoOpenedFor: "",
  };

  let launchBtn = null;
  let root = null;

  function dayLabel(key) {
    if (!key) return "Senza giorno";
    try {
      return new Intl.DateTimeFormat("it-IT", {
        weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
      }).format(new Date(`${key}T12:00:00Z`));
    } catch {
      return key;
    }
  }
  function datesLabel(trip) {
    const fmt = (d) => {
      try {
        return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
          .format(new Date(`${d}T12:00:00Z`));
      } catch {
        return d;
      }
    };
    if (trip?.start && trip?.end) return `${fmt(trip.start)} – ${fmt(trip.end)}`;
    return trip?.destination || "";
  }

  async function fetchTrip() {
    const auth = tripAuth();
    if (!auth) throw new Error("Apri un viaggio per usare la nuova schermata.");
    const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
      headers: { Authorization: `Bearer ${auth.key}` },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.trip) {
      throw new Error("Non sono riuscito ad aprire il viaggio. Controlla la connessione e tocca Riprova: i tuoi dati sono al sicuro.");
    }
    state.auth = auth;
    state.data = data;
    state.saveLabel = saveLabelFor(data);
    return data;
  }

  function saveLabelFor(data) {
    if (typeof window.__pvSaveToast === "function") {
      const msg = window.__pvSaveToast(data);
      if (["Salvato online", "Salvato solo qui", "In attesa di connessione"].includes(msg)) return msg;
    }
    if (data?.local || data?.source === "memory") return "Salvato solo qui";
    if (data?.pending) return "In attesa di connessione";
    return "Salvato online";
  }

  // Salvataggio sicuro: conteggi verificati prima del PUT, revisione
  // corrente, conflitto = messaggio semplice senza sovrascrivere.
  async function saveTrip(nextTrip, stopsDelta) {
    const before = lib.tripCounts(state.data.trip);
    const after = lib.tripCounts(nextTrip);
    if (!lib.countsPreserved(before, after, { stopsDelta })) {
      throw new Error("Mi sono fermato per sicurezza: qualcosa non torna nei conteggi. Niente è stato salvato e i tuoi dati sono intatti.");
    }
    const res = await fetch(`/api/trips/${encodeURIComponent(state.auth.id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.auth.key}` },
      body: JSON.stringify({ trip: nextTrip, revision: state.data.revision }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 409) {
      throw new Error("Il viaggio è stato modificato altrove. Tocca Riprova per ricaricare l'ultima versione: niente è stato sovrascritto.");
    }
    if (!res.ok || !data.trip) {
      throw new Error("Salvataggio non riuscito. Controlla la connessione e tocca Riprova: la modifica non è andata persa finché resti qui.");
    }
    state.data = data;
    state.saveLabel = saveLabelFor(data);
    return data;
  }

  function canEdit() {
    return state.data?.canEdit !== false;
  }

  function render() {
    if (!root) return;
    const trip = state.data?.trip;
    if (!trip) {
      root.innerHTML = `<div class="pv-nv-inner">
        <div class="pv-nv-top"><button type="button" class="pv-nv-back" data-nv="close">← Vecchia schermata</button></div>
        ${state.error
          ? `<div class="pv-nv-error" role="alert">${esc(state.error)}<br><button type="button" data-nv="retry">Riprova</button></div>`
          : `<p class="pv-nv-note">Un attimo, sto aprendo il viaggio…</p>`}
      </div>`;
      bind();
      return;
    }
    const timeline = lib.groupTimeline(trip);
    const counts = lib.tripCounts(trip);
    const selected = (trip.stops || []).find((s) => String(s.id) === String(state.selectedId));
    const saveState = state.saveLabel === "Salvato online" ? "online" : state.saveLabel === "Salvato solo qui" ? "local" : "waiting";
    root.innerHTML = `<div class="pv-nv-inner">
      <div class="pv-nv-top">
        <button type="button" class="pv-nv-back" data-nv="close">← Vecchia schermata</button>
        <span class="pv-nv-save" data-state="${saveState}" role="status">${esc(state.saveLabel)}</span>
      </div>
      <section class="pv-nv-hero">
        <small>Nuova schermata · prova</small>
        <h2>${esc(trip.title || "Il tuo viaggio")}</h2>
        <p>${esc([trip.destination, datesLabel(trip)].filter(Boolean).join(" · "))}</p>
        <p>${counts.stops} tappe · ${counts.bookings} prenotazioni · i tuoi dati restano gli stessi</p>
      </section>
      ${state.error ? `<div class="pv-nv-error" role="alert">${esc(state.error)}<br><button type="button" data-nv="retry">Riprova</button></div>` : ""}
      <div class="pv-nv-switch" role="group" aria-label="Elenco o mappa">
        <button type="button" data-nv="view-elenco" aria-pressed="${state.view === "elenco"}">Elenco</button>
        <button type="button" data-nv="view-mappa" aria-pressed="${state.view === "mappa"}">Mappa</button>
      </div>
      <div class="pv-nv-actions">
        ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add">+ Aggiungi tappa</button>` : ""}
        <button type="button" data-nv="pronty">✨ Chiedi a Pronty</button>
        <button type="button" data-nv="explore">Esplora</button>
        <button type="button" data-nv="places">Luoghi salvati</button>
        <button type="button" data-nv="notes">Note</button>
        <button type="button" data-nv="backup">Scarica copia di sicurezza</button>
      </div>
      ${state.form ? formHtml(trip) : ""}
      ${selected && !state.form ? sheetHtml(selected, timeline) : ""}
      ${state.view === "mappa" ? mapHtml(trip, timeline) : timelineHtml(timeline)}
      <p class="pv-nv-note">Questa è la nuova schermata in prova. Preventivo, spese, gruppo, lista, documenti e tutto il resto restano dove sono: torna alla vecchia schermata o usa la barra in basso. Nessun dato viene cancellato.</p>
    </div>`;
    bind();
    if (state.view === "mappa") mountMap(trip, timeline);
  }

  function timelineHtml(timeline) {
    const visible = timeline.filter((d) => d.items.length || d.key);
    if (!visible.some((d) => d.items.length)) {
      return `<div class="pv-nv-empty"><strong>Nessuna tappa ancora.</strong><br>Tocca «+ Aggiungi tappa» per iniziare, oppure esplora idee con Pronty.</div>`;
    }
    return visible.map((day) => `
      <section class="pv-nv-day" aria-label="${esc(dayLabel(day.key))}">
        <div class="pv-nv-day-head">
          <span class="pv-nv-dot" style="background:${day.color}"></span>
          <h3>${esc(dayLabel(day.key))}</h3>
          <span>${day.items.length} ${day.items.length === 1 ? "voce" : "voci"}</span>
        </div>
        ${day.items.length ? day.items.map(({ kind, item, time }) => cardHtml(kind, item, time, day.color)).join("")
          : `<p class="pv-nv-note">Giorno libero: nessuna tappa.</p>`}
      </section>`).join("");
  }

  function cardHtml(kind, item, time, color) {
    if (kind === "booking") {
      const title = item.title || item.name || [item.from, item.to].filter(Boolean).join(" → ") || item.type || "Prenotazione";
      const meta = [time, item.type, item.address || item.location, item.reference || item.confirmation]
        .filter(Boolean).join(" · ");
      return `<div class="pv-nv-card" style="border-left-color:${color}" role="article">
        <span class="pv-nv-kind">Prenotazione</span>
        <strong>${esc(title)}</strong>
        ${meta ? `<span class="pv-nv-meta">${esc(meta)}</span>` : ""}
      </div>`;
    }
    const photo = lib.stopPhoto(item);
    const meta = [time, item.category, item.address, lib.stopHours(item)].filter(Boolean).join(" · ");
    return `<button type="button" class="pv-nv-card" style="border-left-color:${color}" data-nv-stop="${esc(item.id)}" aria-label="Apri tappa ${esc(item.title || "Tappa")}">
      ${photo ? `<img src="${esc(photo)}" alt="" loading="lazy">` : ""}
      <span class="pv-nv-kind">Tappa</span>
      <strong>${esc(item.title || "Tappa")}</strong>
      ${meta ? `<span class="pv-nv-meta">${esc(meta)}</span>` : ""}
    </button>`;
  }

  function sheetHtml(stop, timeline) {
    const photo = lib.stopPhoto(stop);
    const day = timeline.find((d) => d.items.some(({ kind, item }) => kind === "stop" && String(item.id) === String(stop.id)));
    const coords = lib.stopCoords(stop);
    const point = coords ? `${coords.lat},${coords.lng}` : [stop.address || stop.title].filter(Boolean).join(", ");
    const notes = String(stop.notes || "").replace(/Foto:\s*https?:\/\/\S+/i, "").trim();
    return `<section class="pv-nv-sheet" aria-label="Scheda luogo">
      ${photo ? `<img src="${esc(photo)}" alt="">` : ""}
      <h3>${esc(stop.title || "Tappa")}</h3>
      <p>${esc([dayLabel(day?.key || ""), lib.itemTime(stop), stop.category].filter(Boolean).join(" · "))}</p>
      ${stop.address ? `<p>📍 ${esc(stop.address)}</p>` : ""}
      ${lib.stopHours(stop) ? `<p>🕐 ${esc(lib.stopHours(stop))}</p>` : ""}
      ${notes ? `<p>${esc(notes)}</p>` : ""}
      <div class="pv-nv-row">
        ${point ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(point)}" target="_blank" rel="noopener">Indicazioni</a>` : ""}
        ${canEdit() ? `<button type="button" data-nv="edit">Modifica</button>
        <button type="button" data-nv="up" aria-label="Sposta su">↑ Su</button>
        <button type="button" data-nv="down" aria-label="Sposta giù">↓ Giù</button>` : ""}
        <button type="button" data-nv="close-sheet">Chiudi scheda</button>
      </div>
    </section>`;
  }

  function formHtml(trip) {
    const editing = state.form.mode === "edit"
      ? (trip.stops || []).find((s) => String(s.id) === String(state.form.stopId))
      : null;
    const days = lib.tripDayList(trip);
    const currentDay = editing ? lib.stopDayKey(editing, days) : (days[0] || "");
    return `<form class="pv-nv-sheet pv-nv-form" data-nv-form aria-label="${editing ? "Modifica tappa" : "Aggiungi tappa"}">
      <h3>${editing ? "Modifica tappa" : "Nuova tappa"}</h3>
      <label for="pv-nv-title">Nome della tappa</label>
      <input id="pv-nv-title" name="title" required maxlength="120" value="${esc(editing?.title || "")}" placeholder="Es. Museo, spiaggia, cena…">
      <label for="pv-nv-day">Giorno</label>
      <select id="pv-nv-day" name="day">
        <option value="" ${currentDay === "" ? "selected" : ""}>Senza giorno</option>
        ${days.map((d) => `<option value="${d}" ${d === currentDay ? "selected" : ""}>${esc(dayLabel(d))}</option>`).join("")}
      </select>
      <label for="pv-nv-time">Ora (se la sai)</label>
      <input id="pv-nv-time" name="time" type="time" value="${esc(lib.itemTime(editing || {}))}">
      <label for="pv-nv-address">Indirizzo (se lo sai)</label>
      <input id="pv-nv-address" name="address" maxlength="300" value="${esc(editing?.address || "")}" placeholder="Via, città…">
      <label for="pv-nv-category">Tipo</label>
      <select id="pv-nv-category" name="category">
        ${["Visita", "Spiaggia", "Cibo", "Trasporto", "Alloggio", "Altro"].map((c) =>
          `<option value="${c}" ${editing?.category === c ? "selected" : ""}>${c}</option>`).join("")}
      </select>
      <label for="pv-nv-notes">Note</label>
      <textarea id="pv-nv-notes" name="notes" rows="3" maxlength="3000">${esc(editing?.notes || "")}</textarea>
      <div class="pv-nv-row">
        <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva tappa"}</button>
        <button type="button" data-nv="cancel-form">Annulla</button>
      </div>
      <p class="pv-nv-note">Si salva nel viaggio di sempre: la ritrovi anche nella vecchia schermata.</p>
    </form>`;
  }

  function mapHtml(trip, timeline) {
    const points = mapPoints(timeline);
    if (!points.length) {
      return `<div class="pv-nv-empty"><strong>Nessuna tappa sulla mappa.</strong><br>Le tappe con posizione appariranno qui. Intanto usa Elenco: ci sono tutte.</div>`;
    }
    return `<iframe class="pv-nv-map" title="Mappa delle tappe" src="./map.html"></iframe>
      <p class="pv-nv-map-note">${points.length} tappe sulla mappa, colori per giorno. Tocca un segnaposto per il nome. La mappa richiede connessione; l'elenco funziona anche senza.</p>
      ${timelineHtml(timeline)}`;
  }

  function mapPoints(timeline) {
    const points = [];
    for (const day of timeline) {
      for (const { kind, item, time } of day.items) {
        if (kind !== "stop") continue;
        const coords = lib.stopCoords(item);
        if (!coords) continue;
        points.push({
          id: item.id, title: item.title || "Tappa", lat: coords.lat, lng: coords.lng,
          color: day.color, day: dayLabel(day.key), time,
        });
      }
    }
    return points;
  }

  function mountMap(trip, timeline) {
    const frame = root.querySelector(".pv-nv-map");
    if (!frame) return;
    const points = mapPoints(timeline);
    const send = (event) => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      if (event.data?.type === "viavia-ready") {
        frame.contentWindow?.postMessage(
          { type: "viavia-map", points, destination: trip.destination || "", selected: state.selectedId },
          location.origin
        );
      }
      if (event.data?.type === "viavia-pin" && event.data.id) {
        state.selectedId = String(event.data.id);
        state.view = "elenco";
        render();
        root.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("message", send);
    setTimeout(() => window.removeEventListener("message", send), 30000);
  }

  async function downloadBackup() {
    const trip = state.data.trip;
    const backup = lib.buildTripBackup({
      id: state.auth.id, key: state.auth.key, title: trip.title,
      revision: state.data.revision, trip,
      viewToken: state.data.viewToken, canEdit: state.data.canEdit,
    });
    const name = `pronti-via-copia-${new Date().toISOString().slice(0, 10)}.json`;
    const text = JSON.stringify(backup, null, 2);
    const file = new File([text], name, { type: "application/json" });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      await navigator.share({ files: [file], title: "Copia di sicurezza Pronti? VIA!" });
      state.error = "";
      state.saveLabel = state.saveLabel;
      alert("Copia pronta: scegli «Salva su File» per tenerla sul telefono. Contiene il link del viaggio, conservala in un posto sicuro.");
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    alert("Copia scaricata: su iPhone la trovi in File → Download. Contiene il link del viaggio, conservala in un posto sicuro.");
  }

  function openOldSection(section) {
    close({ keepEnabled: true });
    if (typeof window.__pvOpenTripSection === "function") window.__pvOpenTripSection(section);
  }

  async function act(action, el) {
    state.error = "";
    try {
      if (action === "close") return close();
      if (action === "retry") { await fetchTrip(); return render(); }
      if (action === "view-elenco") { state.view = "elenco"; return render(); }
      if (action === "view-mappa") { state.view = "mappa"; return render(); }
      if (action === "add") { state.form = { mode: "add" }; render(); root.querySelector("#pv-nv-title")?.focus(); return; }
      if (action === "edit") { state.form = { mode: "edit", stopId: state.selectedId }; render(); root.querySelector("#pv-nv-title")?.focus(); return; }
      if (action === "cancel-form") { state.form = null; return render(); }
      if (action === "close-sheet") { state.selectedId = ""; return render(); }
      if (action === "up" || action === "down") {
        const { trip: next, moved } = lib.moveStop(state.data.trip, state.selectedId, action === "up" ? -1 : 1);
        if (!moved) { state.error = "Questa tappa è già al limite del suo giorno."; return render(); }
        await saveTrip(next, 0);
        return render();
      }
      if (action === "pronty") {
        if (typeof window.__pvOpenProntyContextual === "function") {
          window.__pvOpenProntyContextual("idee", "");
        } else if (typeof window.__pvOpenTravelAssistant === "function") {
          window.__pvOpenTravelAssistant();
        } else {
          state.error = "Pronty si sta aprendo. Riprova tra un momento.";
          render();
        }
        return;
      }
      if (action === "explore") return openOldSection("explore");
      if (action === "places") return openOldSection("places");
      if (action === "notes") return openOldSection("notes");
      if (action === "backup") return await downloadBackup();
    } catch (err) {
      state.error = err?.message || "Qualcosa non ha funzionato. Tocca Riprova: i tuoi dati sono al sicuro.";
      render();
    }
  }

  function bind() {
    root.querySelectorAll("[data-nv]").forEach((el) => {
      el.addEventListener("click", () => void act(el.dataset.nv, el));
    });
    root.querySelectorAll("[data-nv-stop]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedId = el.dataset.nvStop;
        state.form = null;
        render();
        root.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    const form = root.querySelector("[data-nv-form]");
    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (state.busy) return;
      const fd = new FormData(form);
      const input = {
        title: fd.get("title"), day: fd.get("day"), time: fd.get("time"),
        address: fd.get("address"), category: fd.get("category"), notes: fd.get("notes"),
      };
      state.busy = true;
      state.error = "";
      render();
      try {
        if (state.form.mode === "add") {
          const id = window.crypto?.randomUUID ? crypto.randomUUID() : `stop-${Date.now().toString(36)}`;
          const { trip: next, stop } = lib.addStop(state.data.trip, input, id);
          await saveTrip(next, 1);
          state.selectedId = String(stop.id);
        } else {
          const { trip: next } = lib.editStop(state.data.trip, state.form.stopId, input);
          await saveTrip(next, 0);
        }
        state.form = null;
      } catch (err) {
        state.error = err?.message || "Salvataggio non riuscito. Tocca Riprova.";
      } finally {
        state.busy = false;
        render();
      }
    });
  }

  async function open() {
    ensureStyles();
    if (!root) {
      root = document.createElement("div");
      root.className = "pv-nv";
      root.id = "pv-nuova-schermata";
      root.setAttribute("role", "region");
      root.setAttribute("aria-label", "Nuova schermata viaggio");
      document.body.appendChild(root);
    }
    state.open = true;
    root.hidden = false;
    document.body.classList.add("pv-nv-open");
    if (launchBtn) launchBtn.hidden = true;
    state.error = "";
    render();
    try {
      await importLib();
      await fetchTrip();
    } catch (err) {
      state.error = err?.message?.includes("Riprova")
        ? err.message
        : "Non sono riuscito ad aprire la nuova schermata. Tocca Riprova, oppure torna alla vecchia schermata: i tuoi dati sono al sicuro.";
    }
    render();
  }

  function close({ keepEnabled = false } = {}) {
    if (!keepEnabled) setEnabled(false);
    state.open = false;
    state.form = null;
    if (root) root.hidden = true;
    document.body.classList.remove("pv-nv-open");
    syncLaunch();
  }

  function syncLaunch() {
    ensureStyles();
    const auth = tripAuth();
    if (!launchBtn) {
      launchBtn = document.createElement("button");
      launchBtn.type = "button";
      launchBtn.className = "pv-nv-launch";
      launchBtn.id = "pv-nv-launch";
      launchBtn.textContent = "Prova nuova schermata";
      launchBtn.addEventListener("click", () => {
        setEnabled(true);
        void open();
      });
      document.body.appendChild(launchBtn);
    }
    launchBtn.hidden = !auth || state.open;
    if (auth && enabled() && !state.open && state.autoOpenedFor !== auth.id) {
      state.autoOpenedFor = auth.id;
      void open();
    }
    if (!auth) state.autoOpenedFor = "";
  }

  window.__pvNuovaSchermata = { open, close, enabled, setEnabled };
  window.addEventListener("hashchange", syncLaunch);
  window.addEventListener("popstate", syncLaunch);
  // La SPA monta dopo le suite: osservatore leggero sul solo primo
  // livello del body, spento dopo 30 secondi. Niente polling.
  const observer = new MutationObserver(() => syncLaunch());
  observer.observe(document.body, { childList: true });
  setTimeout(() => observer.disconnect(), 30000);
  syncLaunch();
})();
