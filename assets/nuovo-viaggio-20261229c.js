
(() => {
  if (window.__pvNuovoViaggioBound) return;
  window.__pvNuovoViaggioBound = true;

  const STAMP = "20261229c";
  const KEY = "pv-nuova-esperienza-v1";
  const DEFAULT_KEY = "pv-nuova-predefinita-v1";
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

  const extraLibs = {};
  async function importExtraLib(name) {
  if (!extraLibs[name]) {
  const candidates = window.__pvShared?.libImportCandidates
  ? window.__pvShared.libImportCandidates(name, document.baseURI, STAMP)
  : [`../lib/${name}?v=${STAMP}`, `./lib/${name}?v=${STAMP}`, `/lib/${name}?v=${STAMP}`];
  let lastError = null;
  for (const url of candidates) {
  try { extraLibs[name] = await import(url); break; } catch (err) { lastError = err; }
  }
  if (!extraLibs[name]) throw lastError || new Error("lib");
  }
  return extraLibs[name];
  }

  const esc = (v) =>
  window.__pvShared?.escapeHtml
  ? window.__pvShared.escapeHtml(v)
  : String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const ICON_PATHS={panoramica:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="8" cy="8" r="1.6"/>',itinerario:'<path d="M4 19c5-1 4-7 8-8s3-5 8-6"/><circle cx="4" cy="19" r="2"/><path d="M20 5l-1 4-3-2z"/>',lista:'<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',spese:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>',gruppo:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-4 4-6 6.5-6s5.5 2 6.5 6M16 5a3.5 3.5 0 0 1 0 7M18 14.5c2 .8 3.2 2.6 3.7 5.5"/>',soldi:'<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.7-1-1.8-1.5-3-1.5-2 0-3.5 1.8-3.5 4s1.5 4 3.5 4c1.2 0 2.3-.5 3-1.5M6 10.5h6M6 13.5h6"/>',documenti:'<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',ricordi:'<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2.5h5L16 6"/>',strumenti:'<path d="M14.5 6.5a4.5 4.5 0 0 1 6-4l-3 3 1 3 3-1a4.5 4.5 0 0 1-6 4L7 20a2.1 2.1 0 0 1-3-3l8.5-8.5a4.5 4.5 0 0 1 2-2z"/>',cibo:'<path d="M4 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3"/><path d="M6 3v18"/><path d="M20 3c-2 0-3 3-3 6 0 2 1 3 3 3v9"/>',pronty:'<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',mappa:'<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.8"/>',altro:'<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>'};
  const icon=(n)=>`<svg class="pv-nv-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICON_PATHS[n]||ICON_PATHS.itinerario}</svg>`;
  const initials=(name)=>String(name||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
  const avatar=(name)=>`<span class="pv-nv-avatar" aria-hidden="true">${esc(initials(name))}</span>`;
  const cuscoMood=()=> (state.prontyBusy||state.prontyChatBusy||state.prontyPhraseBusy) ? "thinking" : (state.cuscoMood||"idle");
  const CUSCO_BUBBLE_POS_KEY="pv-cusco-pallino-pos-v1";
  const cuscoBubblePos=()=>{try{const pos=JSON.parse(localStorage.getItem(CUSCO_BUBBLE_POS_KEY)||"null");return pos&&Number.isFinite(pos.left)&&Number.isFinite(pos.top)?pos:null;}catch{return null;}};
  const cuscoCharacterHtml=(uid)=>{const img=`./brand/cusco-ghana.svg?v=${STAMP}`;const clip=(name,points)=>`<clipPath id="pv-cusco-${uid}-${name}"><polygon points="${points}"/></clipPath>`;const layer=(name)=>`<image href="${img}" width="384" height="384" clip-path="url(#pv-cusco-${uid}-${name})"/>`;const ARM="94,124 100,110 111,114 118,107 128,113 137,116 146,122 149,132 147,144 155,156 163,171 171,188 175,204 156,215 140,207 132,190 122,174 111,160 99,152 90,142 90,131";const SLEEVE="152,164 170,160 184,170 186,196 180,212 162,218 146,208 138,194 144,178";const HEAD="118,92 140,48 190,34 245,40 288,72 300,122 278,172 232,198 178,200 138,178 120,135";const EARL="110,80 124,30 162,20 192,48 188,92 140,104";const EARR="232,52 262,24 300,36 314,78 292,108 248,96";return `<svg class="pv-cusco-char" viewBox="42 0 306 306" aria-hidden="true" focusable="false"><defs>${clip("arm",ARM)}${clip("head",HEAD)}${clip("earl",EARL)}${clip("earr",EARR)}${clip("pack","96,175 148,190 154,288 98,288")}${clip("shirt","134,150 275,150 278,305 136,305")}${clip("sleeve",SLEEVE)}<mask id="pv-cusco-${uid}-cut"><rect x="42" width="306" height="306" fill="#fff"/><polygon points="${ARM}" fill="#000"/><polygon points="${HEAD}" fill="#000"/><polygon points="${EARL}" fill="#000"/><polygon points="${EARR}" fill="#000"/></mask></defs><g class="pv-cusco-body"><image href="${img}" width="384" height="384" mask="url(#pv-cusco-${uid}-cut)"/>${layer("pack")}${layer("shirt")}<g class="pv-cusco-head"><g class="pv-cusco-ear l">${layer("earl")}</g><g class="pv-cusco-ear r">${layer("earr")}</g>${layer("head")}<ellipse class="pv-cusco-lid" cx="190" cy="133" rx="11" ry="12"/><ellipse class="pv-cusco-lid" cx="239" cy="135" rx="10" ry="11"/></g><g class="pv-cusco-arm">${layer("arm")}</g>${layer("sleeve")}</g></svg>`;};

  const cuscoStickerHtml=(action="wave")=>{const uid=`st-${action}-${Math.random().toString(36).slice(2,7)}`;const img=`./brand/cusco-ghana.svg?v=${STAMP}`;const ARM="94,124 100,110 111,114 118,107 128,113 137,116 146,122 149,132 147,144 155,156 163,171 171,188 175,204 156,215 140,207 132,190 122,174 111,160 99,152 90,142 90,131";const SLEEVE="152,164 170,160 184,170 186,196 180,212 162,218 146,208 138,194 144,178";const HEAD="118,92 140,48 190,34 245,40 288,72 300,122 278,172 232,198 178,200 138,178 120,135";const EARL="110,80 124,30 162,20 192,48 188,92 140,104";const EARR="232,52 262,24 300,36 314,78 292,108 248,96";const clip=(n,pts)=>`<clipPath id="pv-${uid}-${n}"><polygon points="${pts}"/></clipPath>`;const layer=n=>`<image href="${img}" width="384" height="384" clip-path="url(#pv-${uid}-${n})"/>`;const props={map:`<g class="pv-cusco-prop pv-prop-pin"><path d="M292 218c18 0 30 12 30 28 0 22-30 46-30 46s-30-24-30-46c0-16 12-28 30-28z" fill="#e07a3f"/><circle cx="292" cy="247" r="11" fill="#fff"/></g>`,suitcase:`<g class="pv-cusco-prop pv-prop-case"><rect x="246" y="238" width="76" height="58" rx="12" fill="#007d82"/><path d="M268 238v-12a16 16 0 0 1 32 0v12" fill="none" stroke="#07332f" stroke-width="8"/><path d="M246 262h76" stroke="#f4c95d" stroke-width="8"/></g>`,coin:`<g class="pv-cusco-prop pv-prop-coin"><circle cx="294" cy="252" r="30" fill="#f4c95d" stroke="#b85c14" stroke-width="5"/><text x="294" y="265" text-anchor="middle" font-size="34" font-weight="900" fill="#7a3b08">€</text></g>`,camera:`<g class="pv-cusco-prop pv-prop-camera"><rect x="244" y="240" width="82" height="56" rx="12" fill="#07332f"/><circle cx="285" cy="268" r="17" fill="#bfe8e4"/><circle cx="285" cy="268" r="8" fill="#007d82"/><rect x="266" y="228" width="34" height="16" rx="5" fill="#07332f"/></g>`,check:`<g class="pv-cusco-prop pv-prop-check"><circle cx="294" cy="254" r="31" fill="#2e9e62"/><path d="M278 254l12 12 22-26" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`,think:`<g class="pv-cusco-prop pv-prop-dots"><circle cx="282" cy="70" r="7" fill="#007d82"/><circle cx="304" cy="58" r="9" fill="#e07a3f"/><circle cx="328" cy="42" r="12" fill="#f4c95d"/></g>`,happy:`<g class="pv-cusco-prop pv-prop-spark"><path d="M312 54l6 18 18 6-18 6-6 18-6-18-18-6 18-6z" fill="#e07a3f"/></g>`,point:`<g class="pv-cusco-prop pv-prop-arrow"><path d="M270 112h48M302 92l20 20-20 20" fill="none" stroke="#e07a3f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>`};return `<span class="pv-cusco-sticker" data-action="${action}" aria-hidden="true"><svg viewBox="42 0 306 306" focusable="false" aria-hidden="true"><defs>${clip("arm",ARM)}${clip("head",HEAD)}${clip("earl",EARL)}${clip("earr",EARR)}${clip("sleeve",SLEEVE)}<mask id="pv-${uid}-cut"><rect x="42" width="306" height="306" fill="#fff"/><polygon points="${ARM}" fill="#000"/><polygon points="${HEAD}" fill="#000"/><polygon points="${EARL}" fill="#000"/><polygon points="${EARR}" fill="#000"/></mask></defs><g class="pv-cusco-body"><image href="${img}" width="384" height="384" mask="url(#pv-${uid}-cut)"/><g class="pv-cusco-head"><g class="pv-cusco-ear l">${layer("earl")}</g><g class="pv-cusco-ear r">${layer("earr")}</g>${layer("head")}<ellipse class="pv-cusco-lid" cx="190" cy="133" rx="11" ry="12"/><ellipse class="pv-cusco-lid" cx="239" cy="135" rx="10" ry="11"/></g><g class="pv-cusco-arm">${layer("arm")}</g>${layer("sleeve")}${props[action]||""}</g></svg></span>`;};

  const cuscoBubbleHtml=()=>{if(state.form||state.section==="pronty"||state.navMoreOpen)return "";const pos=cuscoBubblePos();const inCusco=state.section==="pronty";return `<button type="button" class="pv-nv-cusco pv-nv-cusco-bubble" data-nv="cusco-bubble" data-mood="${cuscoMood()}" aria-label="${inCusco?"Cusco: toccami per salutarmi":"Apri Cusco: Idee, Chiedi e Lingua"}" title="Cusco"${pos?` style="left:${Math.round(pos.left)}px;top:${Math.round(pos.top)}px;right:auto;bottom:auto"`:""}><span class="pv-nv-cusco-ring">${cuscoCharacterHtml("bubble")}<span class="pv-nv-cusco-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="pv-nv-cusco-spark" aria-hidden="true">✦</span></span></button>`;};

  function enabled() {
  try {
  return localStorage.getItem(KEY) === "1";
  } catch {
  return false;
  }
  }
  function defaultOn() { return true; }
  function setDefaultOn(on) {
  try {
  if (on) localStorage.setItem(DEFAULT_KEY, "1");
  else localStorage.removeItem(DEFAULT_KEY);
  } catch { /* scelta solo per questa apertura */ }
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
.pv-nv-back{min-height:48px;padding:10px 16px;border:1px solid rgba(20,52,58,.25);border-radius:999px;background:#fff;color:#102f36;font-weight:700;font-size:0.875em;font-family:inherit;cursor:pointer}
html[data-pv-theme="dark"] .pv-nv-back{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.3)}
.pv-nv-save{margin-left:auto;font-weight:700;font-size:0.8125em;font-family:inherit;padding:8px 12px;border-radius:999px;background:#dff2f0;color:#00656a}
html[data-pv-theme="dark"] .pv-nv-save{background:#123a3e;color:#7fe3da}
.pv-nv-save[data-state="waiting"]{background:#fdf0d8;color:#8a5a00}
html[data-pv-theme="dark"] .pv-nv-save[data-state="waiting"]{background:#3d2f10;color:#ffd98a}
.pv-nv-hero{border-radius:24px;padding:22px 20px;color:#fff;background:linear-gradient(150deg,var(--pv-dest-teal,#007d82),var(--pv-dest-teal-deep,#0a4f5c) 70%);margin-bottom:14px}
.pv-nv-hero small{display:block;font-weight:700;font-size:0.75em;font-family:inherit;letter-spacing:.08em;text-transform:uppercase;opacity:.85}
.pv-nv-hero h2{margin:6px 0 4px;font-size:1.9em;line-height:1.12;overflow-wrap:anywhere}
.pv-nv-hero p{margin:0;font-size:.95em;opacity:.92}
.pv-nv-switch{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(20,52,58,.10);border-radius:999px;padding:6px;margin-bottom:14px}
html[data-pv-theme="dark"] .pv-nv-switch{background:rgba(237,245,245,.12)}
.pv-nv-switch button{min-height:52px;border:0;border-radius:999px;background:transparent;color:inherit;font-weight:700;font-size:1em;font-family:inherit;cursor:pointer}
.pv-nv-switch button[aria-pressed="true"]{background:#fff;color:#102f36;box-shadow:0 4px 14px rgba(16,42,48,.18)}
html[data-pv-theme="dark"] .pv-nv-switch button[aria-pressed="true"]{background:#edf5f5}
.pv-nv-actions{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.pv-nv-actions button,.pv-nv-actions a{min-height:48px;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.22);background:#fff;color:#102f36;font-weight:700;font-size:0.875em;font-family:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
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
.pv-nv-kind{display:inline-block;font-weight:700;font-size:0.75em;font-family:inherit;letter-spacing:.04em;text-transform:uppercase;padding:3px 9px;border-radius:999px;background:#e6f3f3;color:#00656a;margin-bottom:6px}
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
.pv-nv-row button,.pv-nv-row a{min-height:48px;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.25);background:transparent;color:inherit;font-weight:700;font-size:0.875em;font-family:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.pv-nv-row .pv-nv-primary{background:#007d82;border-color:#007d82;color:#fff}
.pv-nv-form label{display:block;font-weight:700;font-size:0.875em;font-family:inherit;margin:14px 0 6px}
.pv-nv-form input,.pv-nv-form select,.pv-nv-form textarea{width:100%;min-height:52px;padding:12px 14px;border:1px solid rgba(20,52,58,.3);border-radius:14px;background:#fff;color:#102f36;font-weight:400;font-size:1em;font-family:inherit}
html[data-pv-theme="dark"] .pv-nv-form input,html[data-pv-theme="dark"] .pv-nv-form select,html[data-pv-theme="dark"] .pv-nv-form textarea{background:#0d2026;color:#edf5f5;border-color:rgba(237,245,245,.35)}
.pv-nv-error{border-radius:16px;background:#fdecec;color:#7a1f1f;padding:14px 16px;line-height:1.5;margin-bottom:14px}
html[data-pv-theme="dark"] .pv-nv-error{background:#3d1717;color:#ffb4b4}
.pv-nv-error button{min-height:48px;margin-top:10px;padding:10px 18px;border:0;border-radius:999px;background:#b3261e;color:#fff;font-weight:700;font-size:0.9375em;font-family:inherit;cursor:pointer}
.pv-nv-note{font-size:.9em;line-height:1.55;opacity:.85}
.pv-nv-sticky{position:sticky;top:0;z-index:60;background:#eef4f4;margin:0 -16px 12px;padding:calc(8px + env(safe-area-inset-top,0px)) 16px 8px;box-shadow:0 6px 18px rgba(16,42,48,.10)}
html[data-pv-theme="dark"] .pv-nv-sticky{background:#0d2026}
.pv-nv-sticky .pv-nv-top{margin-bottom:8px;flex-wrap:nowrap}.pv-nv-sticky .pv-nv-back{flex:none}.pv-nv-sticky .pv-nv-save{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-nv-sections{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:8px;padding:2px 2px 4px;margin:0;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.pv-nv-sections::-webkit-scrollbar{display:none}
.pv-nv-sections button{flex:none;min-height:48px;padding:11px 18px;border-radius:999px;border:1px solid rgba(20,52,58,.22);background:#fff;color:#102f36;font-weight:700;font-size:0.9375em;font-family:inherit;cursor:pointer}
html[data-pv-theme="dark"] .pv-nv-sections button{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.28)}
.pv-nv-sections button[aria-pressed="true"]{background:#007d82;border-color:#007d82;color:#fff}
.pv-nv-fab{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:99991;min-height:56px;padding:14px 22px;border:0;border-radius:999px;background:#e07a3f;color:#fff;font-weight:800;font-size:1em;font-family:inherit;box-shadow:0 10px 28px rgba(140,70,20,.4);cursor:pointer}
.pv-nv-fab:active{transform:scale(.97)}
.pv-nv-money{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.pv-nv-stat{border:1px solid rgba(20,52,58,.12);border-radius:18px;background:#fff;padding:14px 16px}
html[data-pv-theme="dark"] .pv-nv-stat{background:#16282c;border-color:rgba(237,245,245,.16)}
.pv-nv-stat small{display:block;font-weight:700;font-size:0.75em;font-family:inherit;letter-spacing:.04em;text-transform:uppercase;opacity:.75}
.pv-nv-stat strong{display:block;font-size:1.35em;margin-top:4px}
.pv-nv-bar{height:12px;border-radius:999px;background:rgba(20,52,58,.12);overflow:hidden;margin:8px 0}
.pv-nv-bar i{display:block;height:100%;background:#007d82;border-radius:999px}
.pv-nv-check{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid rgba(20,52,58,.12);border-radius:16px;background:#fff;color:#102f36;padding:12px 16px;margin:0 0 8px;cursor:pointer;font:inherit;min-height:56px}
html[data-pv-theme="dark"] .pv-nv-check{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.16)}
.pv-nv-check .box{flex:none;width:30px;height:30px;border-radius:9px;border:2px solid #007d82;display:grid;place-items:center;font-weight:800;color:#007d82}
.pv-nv-check[data-done="true"] .box{background:#007d82;color:#fff}
.pv-nv-check[data-done="true"] .t{text-decoration:line-through;opacity:.65}
.pv-nv-people{display:grid;gap:8px;margin-top:8px}
.pv-nv-people label{display:flex;align-items:center;gap:12px;min-height:52px;border:1px solid rgba(20,52,58,.18);border-radius:14px;padding:10px 14px;margin:0;font-weight:600;font-size:0.9375em;font-family:inherit;cursor:pointer}
.pv-nv-people input{width:26px;height:26px;min-height:26px;flex:none;accent-color:#007d82}
.pv-nv-h2{font-size:1.35em;margin:18px 2px 10px}
.pv-nv-default{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border:1px solid rgba(20,52,58,.16);border-radius:18px;background:#fff;color:#102f36;padding:16px;margin:0 0 14px;cursor:pointer;font:inherit;min-height:64px}
html[data-pv-theme="dark"] .pv-nv-default{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.2)}
.pv-nv-default .txt{flex:1;line-height:1.45}
.pv-nv-default .txt strong{display:block;font-size:1.02em}
.pv-nv-default .txt span{font-size:.9em;opacity:.85}
.pv-nv-track{flex:none;width:58px;height:34px;border-radius:999px;background:rgba(20,52,58,.25);position:relative}
.pv-nv-track i{position:absolute;top:3px;left:3px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(16,42,48,.35);transition:left .15s}
.pv-nv-default[aria-checked="true"] .pv-nv-track{background:#007d82}
.pv-nv-default[aria-checked="true"] .pv-nv-track i{left:27px}
.pv-nv-choice{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}
.pv-nv-choice button{min-height:48px;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.25);background:transparent;color:inherit;font-weight:700;font-size:0.875em;font-family:inherit;cursor:pointer}
.pv-nv-choice button[aria-pressed="true"]{background:#007d82;border-color:#007d82;color:#fff}
body.pv-nv-open .pv-prev-launch,body.pv-nv-open #pv-magic-root{display:none!important}
.pv-nv button,.pv-nv a,.pv-nv-launch{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pv-nv button:active,.pv-nv a:active{filter:brightness(.92)}
.pv-nv .pv-nv-tapped{outline:3px solid rgba(0,125,130,.55);outline-offset:2px;filter:brightness(.94)}
.pv-nv button[disabled]{opacity:.55}
.pv-nv-hero{overflow:hidden;padding:0}
.pv-nv-hero-img{display:block;width:100%;aspect-ratio:3/2;max-height:300px;object-fit:cover;background:linear-gradient(150deg,var(--pv-dest-teal,#007d82),var(--pv-dest-teal-deep,#0a4f5c));opacity:1}
.pv-nv-hero-img.pv-nv-loaded{opacity:1}
.pv-nv-cover-credit{font-size:.78em;line-height:1.45;opacity:.92;margin-top:10px}
.pv-nv-cover-credit a{color:#fff;text-decoration:underline}
.pv-nv-hero-txt .pv-nv-row button{color:#fff;border-color:rgba(255,255,255,.55)}
.pv-nv-hero-txt{padding:18px 20px 20px;background:linear-gradient(150deg,var(--pv-dest-teal,#007d82),var(--pv-dest-teal-deep,#0a4f5c) 70%)}
.pv-nv-mode{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pv-nv-mode button{min-height:64px;border:1px solid rgba(20,52,58,.22);border-radius:18px;background:#fff;color:#102f36;font:700 14px/1.3 inherit;cursor:pointer;padding:10px 12px;text-align:left}
html[data-pv-theme="dark"] .pv-nv-mode button{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.28)}
.pv-nv-mode button[aria-pressed="true"]{background:#007d82;border-color:#007d82;color:#fff}
.pv-nv-mode small{display:block;font-weight:600;opacity:.85;margin-top:2px}
.pv-nv-phase{border:1px solid rgba(20,52,58,.12);border-radius:20px;background:#fff;padding:16px 18px;margin-bottom:14px}
html[data-pv-theme="dark"] .pv-nv-phase{background:#16282c;border-color:rgba(237,245,245,.16)}
.pv-nv-phase h3{margin:0 0 6px;font-size:1.2em}
.pv-nv-phase p{margin:6px 0;line-height:1.5}
.pv-nv-map-wrap{position:relative}
.pv-nv-map-loading{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;line-height:1.5;background:#dcebe9;color:#14424a;border-radius:20px}
html[data-pv-theme="dark"] .pv-nv-map-loading{background:#12303a;color:#edf5f5}
.pv-nv-search{margin-bottom:12px}
.pv-nv-search input{width:100%;min-height:52px;padding:12px 16px;border:1px solid rgba(20,52,58,.3);border-radius:999px;background:#fff;color:#102f36;font:400 1em inherit}
html[data-pv-theme="dark"] .pv-nv-search input{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.35)}
.pv-nv-amount{font-size:1.7em!important;font-weight:800!important;text-align:center;min-height:68px!important}
.pv-nv-pin{flex:none;min-height:48px;padding:10px 14px;border-radius:999px;border:1px solid rgba(20,52,58,.3);background:transparent;color:inherit;font:700 .85em inherit;cursor:pointer}
.pv-nv-pin[aria-pressed="true"]{background:#007d82;border-color:#007d82;color:#fff}
.pv-nv-docrow{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin:0 0 10px}
.pv-nv-docrow .pv-nv-card{flex:1;margin:0;min-width:0}
.pv-nv{background-color:#eef4f4;background-image:linear-gradient(180deg,#dcefe9 0,#eef4f4 340px)}
html[data-pv-theme="dark"] .pv-nv{background-color:#0d2026;background-image:linear-gradient(180deg,#0a2e35 0,#0d2026 340px)}
.pv-nv-inner{max-width:720px;padding-left:14px;padding-right:14px}
.pv-nv-sticky{margin:0 -14px 0;padding-left:14px;padding-right:14px;background:rgba(238,244,244,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
html[data-pv-theme="dark"] .pv-nv-sticky{background:rgba(13,32,38,.88)}
.pv-nv-hero{position:relative;border-radius:28px;min-height:min(54vh,500px);display:flex;align-items:flex-end;box-shadow:0 24px 50px rgba(10,60,66,.35);margin:0 -14px 16px;border-radius:0 0 32px 32px}
.pv-nv-hero-img{position:absolute;inset:0;width:100%;height:100%;max-height:none;aspect-ratio:auto;object-fit:cover;transform:scale(1.06);animation:pvNvDrift 24s ease-in-out infinite alternate}
@keyframes pvNvDrift{from{transform:scale(1.06) translateY(0)}to{transform:scale(1.13) translateY(-12px)}}
.pv-nv-hero-txt{position:relative;z-index:1;width:100%;padding:64px 20px 20px;background:linear-gradient(180deg,rgba(6,35,40,0) 0,rgba(6,35,40,.55) 42%,rgba(6,35,40,.92) 100%)}
.pv-nv-hero h2{font-size:2.05em;text-shadow:0 3px 18px rgba(0,0,0,.45)}
.pv-nv-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.pv-nv-chip{display:inline-flex;align-items:center;min-height:40px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.4);color:#fff;font-weight:700;font-size:.86em;backdrop-filter:blur(8px)}
.pv-nv-progress{height:10px;border-radius:999px;background:rgba(255,255,255,.28);overflow:hidden;margin-top:12px}
.pv-nv-progress i{display:block;height:100%;background:linear-gradient(90deg,#2dd4bf,#f59e0b);border-radius:999px;transition:width .6s ease}
.pv-nv-phase,.pv-nv-sheet,.pv-nv-stat{border-radius:24px;box-shadow:0 10px 28px rgba(16,42,48,.10)}
.pv-nv-card,.pv-nv-check{border-radius:20px;box-shadow:0 6px 18px rgba(16,42,48,.07)}
.pv-nv-day{position:relative;padding-left:18px}
.pv-nv-day:before{content:"";position:absolute;left:7px;top:34px;bottom:4px;width:3px;border-radius:99px;background:linear-gradient(180deg,#007d82,#e07a3f);opacity:.35}
.pv-nv-day-head{margin-left:-18px}
.pv-nv-section-anim{animation:pvNvIn .32s ease both}
@keyframes pvNvIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.pv-nv-map{height:min(68vh,560px);border-radius:24px}
.pv-nv-fab{bottom:calc(18px + env(safe-area-inset-bottom,0px))}
@media (max-width:380px){.pv-nv-hero h2{font-size:2em}}
@media (prefers-reduced-motion:reduce){.pv-nv *{transition:none!important;animation:none!important}.pv-nv-hero-img{transform:none}}
.pv-nv-sticky{display:flex;align-items:center;gap:8px;padding-top:calc(6px + env(safe-area-inset-top,0px));padding-bottom:6px}
.pv-nv-sticky .pv-nv-top{flex:none;margin:0}
.pv-nv-sticky .pv-nv-back{min-height:44px;padding:8px 11px;white-space:nowrap}
.pv-nv-sections{flex:1;min-width:0;padding-right:30px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 34px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 34px),transparent)}
.pv-nv-sections button{min-height:44px;padding:9px 14px}
.pv-nv-sticky .pv-nv-save{flex:none;margin:0;max-width:86px;padding:6px 8px;font-size:.68em;line-height:1.25;text-align:center;white-space:normal}
.pv-nv-compact{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:14px 2px 2px}
.pv-nv-compact h2{margin:0;font-size:1.35em;line-height:1.2;overflow-wrap:anywhere}
.pv-nv-compact span{font-size:.88em;opacity:.8}
.pv-nv-content{scroll-margin-top:72px}
.pv-nv-content>.pv-nv-h2:first-child,.pv-nv-content>h3:first-child{margin-top:10px}
.pv-nv-form{scroll-margin-top:72px;border-top:6px solid #007d82}
.pv-nv-inner:has(.pv-nv-form){padding-bottom:48vh}
.pv-nv-fab{position:static;display:block;width:fit-content;margin:10px 0 2px auto;background:#8a3d0e;color:#fff}
.pv-nv-invite-link{width:100%;min-height:52px;padding:12px 14px;border:1px solid rgba(20,52,58,.3);border-radius:14px;background:#fff;color:#102f36;font:400 .9em inherit;overflow-wrap:anywhere}
html[data-pv-theme="dark"] .pv-nv-invite-link{background:#0d2026;color:#edf5f5}
.pv-nv{overflow-x:hidden;scrollbar-width:none}.pv-nv::-webkit-scrollbar{display:none;width:0;height:0}.pv-nv-inner{padding-bottom:calc(168px + env(safe-area-inset-bottom,0px))}.pv-nv-sticky{gap:10px}.pv-nv-brand{flex:none;width:34px;height:34px;border-radius:10px;object-fit:cover;display:block}.pv-nv-sticky .pv-nv-save{max-width:none;font-size:.78em;padding:8px 12px}.pv-nv-bottomnav{position:fixed;left:0;right:0;bottom:0;z-index:99992;padding:8px max(10px,env(safe-area-inset-left,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-right,0px));background:rgba(238,244,244,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-top:1px solid rgba(20,52,58,.16);box-shadow:0 -10px 30px rgba(16,42,48,.16)}html[data-pv-theme="dark"] .pv-nv-bottomnav{background:rgba(13,32,38,.94);border-top-color:rgba(237,245,245,.18)}.pv-nv-bottomnav .pv-nv-sections{max-width:720px;margin:0 auto;padding:2px 38px 2px 2px;overflow-x:auto;overflow-y:hidden;touch-action:pan-x pan-y;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding-inline:12px;scrollbar-width:none}.pv-nv-bottomnav .pv-nv-sections::-webkit-scrollbar{display:none;width:0;height:0}.pv-nv-bottomnav .pv-nv-sections button{min-height:56px;min-width:78px;padding:12px 18px;font-size:.95em;scroll-snap-align:center;touch-action:pan-x pan-y}.pv-nv-content{scroll-margin-top:76px;scroll-margin-bottom:calc(150px + env(safe-area-inset-bottom,0px))}.pv-nv-map-wrap{scroll-margin-top:76px;scroll-margin-bottom:calc(150px + env(safe-area-inset-bottom,0px))}.pv-nv-map-loading{inset:auto 12px auto 12px;top:12px;display:block;height:auto;min-height:0;padding:12px 16px;border-radius:16px;pointer-events:none;box-shadow:0 8px 24px rgba(16,42,48,.22);font-weight:700}.pv-nv-map-loading.pv-nv-map-error{pointer-events:auto;background:#fdecec;color:#7a1f1f}html[data-pv-theme="dark"] .pv-nv-map-loading.pv-nv-map-error{background:#3d1717;color:#ffb4b4}.pv-nv-map-loading button[hidden]{display:none!important}.pv-nv-map-loading button{min-height:48px;margin-top:10px;padding:10px 18px;border:0;border-radius:999px;background:#b3261e;color:#fff;font-weight:800;font-size:.95em;font-family:inherit;cursor:pointer}.pv-nv-hero-txt{background:linear-gradient(180deg,rgba(6,35,40,.18) 0,rgba(6,35,40,.62) 38%,rgba(6,35,40,.94) 100%)}.pv-nv-cover-credit{font-size:.68em;line-height:1.35;opacity:.88;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.pv-nv-chip{min-height:38px;padding:7px 12px;font-size:.84em}.pv-nv-fab{margin-bottom:12px}html[data-pv-theme="dark"] .pv-nv-bottomnav .pv-nv-sections button[aria-pressed="true"]{background:#007d82;border-color:#2dd4bf;color:#fff}
.pv-nv-undo{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#123a3e;color:#e6fffb;border-radius:16px;padding:12px 14px;margin:12px 0}
.pv-nv-undo p{margin:0;font-weight:700;flex:1 1 160px}
.pv-nv-undo button{min-height:48px;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:transparent;color:#fff;font-weight:800;font-size:.95em;font-family:inherit;cursor:pointer}
.pv-nv-undo button.pv-nv-undo-main{background:#fff;color:#123a3e;border-color:#fff}
.pv-nv-highlight{outline:3px solid #e07a3f!important;outline-offset:2px;transition:outline-color .3s}
.pv-nv-crud{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.pv-nv-crud button{min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid rgba(20,52,58,.3);background:transparent;color:inherit;font-weight:700;font-size:.88em;font-family:inherit;cursor:pointer}
html[data-pv-theme="dark"] .pv-nv-crud button{border-color:rgba(237,245,245,.35)}
.pv-nv-details{border:1px solid rgba(20,52,58,.2);border-radius:14px;padding:10px 14px;margin:14px 0}
html[data-pv-theme="dark"] .pv-nv-details{border-color:rgba(237,245,245,.25)}
.pv-nv-details summary{min-height:44px;display:flex;align-items:center;font-weight:800;cursor:pointer}
.pv-nv-receipt-preview{max-width:180px;max-height:180px;border-radius:12px;display:block;margin:8px 0}
.pv-nv-showall{margin:10px 0}
.pv-nv-pronty-head{display:flex;gap:14px;align-items:center}
.pv-nv-pronty-head h3{margin:0}
/* Cusco personaggio vero (20261228l, alfa reale 20261229c): sorgente scontornata trasparente, strati braccio/testa/orecchie mascherati dall'alfa (niente poligoni bianchi), corpo senza rettangolo; perno manica 160,190 e manica ferma sopra il giunto invariati. */
.pv-cusco-char{width:100%;height:100%;display:block;background:#fff}
.pv-cusco-body{transform-box:view-box;transform-origin:195px 300px;animation:pv-cusco-breathe 3.6s ease-in-out infinite}
.pv-cusco-head{transform-box:view-box;transform-origin:210px 196px;animation:pv-cusco-head-idle 3.6s ease-in-out infinite}
.pv-cusco-arm{transform-box:view-box;transform-origin:160px 190px;animation:pv-cusco-arm-idle 3.6s ease-in-out infinite}
.pv-cusco-ear{transform-box:view-box}
.pv-cusco-ear.l{transform-origin:150px 96px;animation:pv-cusco-ear 5.2s ease-in-out infinite}
.pv-cusco-ear.r{transform-origin:272px 92px;animation:pv-cusco-ear 5.2s ease-in-out 2.6s infinite}
.pv-cusco-lid{fill:#eadfce;transform-box:fill-box;transform-origin:center;transform:scaleY(0);animation:pv-cusco-blink 4.6s ease-in-out infinite}
[data-mood="greeting"] .pv-cusco-arm{animation:pv-cusco-wave .58s ease-in-out 6}
[data-mood="greeting"] .pv-cusco-head{animation:pv-cusco-head-wave .58s ease-in-out 6}
[data-mood="thinking"] .pv-cusco-head{animation:pv-cusco-think 1.6s ease-in-out infinite}
[data-mood="thinking"] .pv-cusco-arm{animation:pv-cusco-arm-think 1.6s ease-in-out infinite}
[data-mood="happy"] .pv-cusco-body{animation:pv-cusco-happy .62s ease-in-out 3}
[data-mood="happy"] .pv-cusco-arm{animation:pv-cusco-wave .42s ease-in-out 5}
.pv-nv-cusco-dots{position:absolute;right:5px;top:5px;display:none;gap:3px;padding:5px 7px;border-radius:999px;background:#07332f;z-index:2}
.pv-nv-cusco-dots i{width:5px;height:5px;border-radius:50%;background:#fff;animation:pv-cusco-dot 1s ease-in-out infinite}
.pv-nv-cusco-dots i:nth-child(2){animation-delay:.16s}.pv-nv-cusco-dots i:nth-child(3){animation-delay:.32s}
[data-mood="thinking"] .pv-nv-cusco-dots{display:flex}
.pv-nv-cusco-spark{position:absolute;right:7px;top:4px;display:none;color:#b85c14;font-size:19px;line-height:1;z-index:2}
[data-mood="happy"] .pv-nv-cusco-spark{display:block;animation:pv-cusco-spark .62s ease-in-out 3}
.pv-nv-cusco-nav{width:28px;height:28px;border-radius:50%;object-fit:cover;display:block;background:#fff}
.pv-nv-bubble[data-who="pronty"]{position:relative;margin-left:42px}
.pv-nv-bubble[data-who="pronty"]::before{content:"";position:absolute;left:-42px;top:2px;width:34px;height:34px;border-radius:50%;background:#fff url("./brand/cusco-ghana-192.svg") center/cover;border:1.5px solid rgba(0,125,130,.3)}
@keyframes pv-cusco-breathe{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-2px) scaleY(1.012)}}
@keyframes pv-cusco-head-idle{0%,100%{transform:rotate(0)}50%{transform:rotate(-1.6deg)}}
@keyframes pv-cusco-head-wave{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.4deg)}}
@keyframes pv-cusco-arm-idle{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(3deg)}}
@keyframes pv-cusco-wave{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(9deg)}}
@keyframes pv-cusco-think{0%,100%{transform:rotate(-5deg) translateY(1px)}50%{transform:rotate(-7.5deg) translateY(3px)}}
@keyframes pv-cusco-arm-think{0%,100%{transform:rotate(5deg)}50%{transform:rotate(8deg)}}
@keyframes pv-cusco-happy{0%,100%{transform:translateY(0) scale(1,1)}35%{transform:translateY(-13px) scale(.985,1.03)}65%{transform:translateY(1px) scale(1.03,.97)}}
@keyframes pv-cusco-ear{0%,88%,100%{transform:rotate(0)}92%{transform:rotate(-5deg)}96%{transform:rotate(3deg)}}
@keyframes pv-cusco-blink{0%,92%,100%{transform:scaleY(0)}95%,97%{transform:scaleY(1)}}
@keyframes pv-cusco-dot{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}
@keyframes pv-cusco-spark{0%,100%{transform:scale(.7) rotate(0);opacity:.5}50%{transform:scale(1.25) rotate(18deg);opacity:1}}

/* Mini sticker Cusco decorativi: nessun sfondo, non toccabili, non coprono contenuti. */
.pv-cusco-sticker{display:inline-block;width:72px;height:72px;flex:none;background:transparent;pointer-events:none;user-select:none;-webkit-user-select:none}
.pv-cusco-sticker svg{width:100%;height:100%;display:block;overflow:visible;background:transparent}
.pv-nv-empty .pv-cusco-sticker{display:block;margin:0 auto 6px}
.pv-nv-phase>.pv-cusco-sticker,.pv-nv-stat>.pv-cusco-sticker{float:right;width:64px;height:64px;margin:0 0 4px 10px}
.pv-cusco-sticker[data-action="wave"] .pv-cusco-arm,.pv-cusco-sticker[data-action="point"] .pv-cusco-arm{animation:pv-cusco-wave .7s ease-in-out infinite}
.pv-cusco-sticker[data-action="think"] .pv-cusco-head{animation:pv-cusco-think 1.6s ease-in-out infinite}
.pv-cusco-sticker[data-action="happy"] .pv-cusco-body,.pv-cusco-sticker[data-action="camera"] .pv-cusco-body{animation:pv-cusco-happy .9s ease-in-out infinite}
.pv-cusco-sticker[data-action="map"] .pv-prop-pin{animation:pv-cusco-prop-bounce 1.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
.pv-cusco-sticker[data-action="suitcase"] .pv-prop-case{animation:pv-cusco-prop-bob 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pv-cusco-sticker[data-action="coin"] .pv-prop-coin{animation:pv-cusco-prop-spin 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pv-cusco-sticker[data-action="check"] .pv-prop-check{animation:pv-cusco-prop-pop 1.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pv-cusco-sticker[data-action="think"] .pv-prop-dots{animation:pv-cusco-dot 1.2s ease-in-out infinite}
.pv-cusco-sticker[data-action="happy"] .pv-prop-spark{animation:pv-cusco-spark .9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pv-cusco-sticker[data-action="point"] .pv-prop-arrow{animation:pv-cusco-prop-arrow 1.1s ease-in-out infinite}
@keyframes pv-cusco-prop-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes pv-cusco-prop-bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6px) rotate(2deg)}}
@keyframes pv-cusco-prop-spin{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.25)}}
@keyframes pv-cusco-prop-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}
@keyframes pv-cusco-prop-arrow{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}
@media (prefers-reduced-motion:reduce){.pv-cusco-sticker *{animation:none!important}}
@media (prefers-reduced-motion:reduce){.pv-cusco-body,.pv-cusco-head,.pv-cusco-arm,.pv-cusco-ear,.pv-cusco-lid,.pv-nv-cusco-dots i,.pv-nv-cusco-spark{animation:none!important}}
/* Pallino stabile, etichetta intera sotto il cerchio dentro il pulsante. */
.pv-nv-cusco-bubble{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:99994;width:74px;height:auto;padding:0;border:0;border-radius:0;overflow:visible;background:transparent;box-shadow:none;display:flex;flex-direction:column;align-items:center;cursor:grab;touch-action:none;font-family:inherit;-webkit-tap-highlight-color:transparent}
.pv-nv-cusco-bubble *{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}
.pv-nv-cusco-bubble:active{cursor:grabbing}
.pv-nv-cusco-bubble.pv-dragging .pv-nv-cusco-ring{transform:scale(1.06);box-shadow:0 20px 44px rgba(7,51,47,.5)}
.pv-nv-cusco-ring{position:relative;width:68px;height:68px;flex:none;display:block;border:3px solid #fff;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 16px 36px rgba(7,51,47,.42),0 0 0 2px rgba(11,79,74,.35)}
.pv-nv-cusco-name{position:relative;z-index:2;margin-top:-11px;padding:2px 10px;border:1.5px solid #fff;border-radius:999px;background:#07332f;color:#fff;font-size:11px;font-weight:900;line-height:1.35;letter-spacing:.02em;white-space:nowrap;box-shadow:0 6px 16px rgba(7,51,47,.35);pointer-events:none}
body.pv-keyboard-open .pv-nv-cusco-bubble{display:none!important}
@media (max-width:380px){.pv-nv-cusco-bubble{width:70px;right:max(10px,env(safe-area-inset-right,0px));bottom:calc(90px + env(safe-area-inset-bottom,0px))}.pv-nv-cusco-ring{width:64px;height:64px}}
.pv-nv-tabs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;background:rgba(20,52,58,.10);border-radius:999px;padding:6px;margin:14px 0}
html[data-pv-theme="dark"] .pv-nv-tabs{background:rgba(237,245,245,.12)}
.pv-nv-tabs button{min-height:52px;border:0;border-radius:999px;background:transparent;color:inherit;font-weight:800;font-size:1em;font-family:inherit;cursor:pointer}
.pv-nv-tabs button[aria-pressed="true"]{background:#007d82;color:#fff;box-shadow:0 4px 14px rgba(16,42,48,.25)}
.pv-nv-idea{display:flex;gap:12px;align-items:flex-start;border:1px solid rgba(20,52,58,.14);border-radius:18px;background:#fff;color:#102f36;padding:14px 16px;margin:0 0 10px;cursor:pointer;min-height:64px}
html[data-pv-theme="dark"] .pv-nv-idea{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.18)}
.pv-nv-idea input{width:28px;height:28px;flex:none;accent-color:#007d82;margin-top:2px}
.pv-nv-idea strong{display:block;font-size:1.05em;line-height:1.3;overflow-wrap:anywhere}
.pv-nv-idea .pv-nv-meta{opacity:.88}
.pv-nv-idea[data-already="true"]{opacity:.72}
.pv-nv-bubble{border-radius:20px;padding:14px 16px;margin:0 0 10px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;color:#102f36;border:1px solid rgba(20,52,58,.12)}
html[data-pv-theme="dark"] .pv-nv-bubble{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.18)}
.pv-nv-bubble[data-who="tu"]{background:#007d82;color:#fff;margin-left:36px}
.pv-nv-bubble[data-who="pronty"]{margin-right:36px}
.pv-nv-phrase{border:1px solid rgba(20,52,58,.14);border-radius:18px;background:#fff;color:#102f36;padding:14px 16px;margin:0 0 10px}
html[data-pv-theme="dark"] .pv-nv-phrase{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.18)}
.pv-nv-phrase strong{display:block;font-size:1.12em;line-height:1.35;overflow-wrap:anywhere}

.pv-nv :focus-visible{outline:3px solid #e07a3f;outline-offset:3px;border-radius:8px}.pv-nv h1{margin:6px 0 4px;font-size:2.05em;line-height:1.12;overflow-wrap:anywhere}.pv-nv-icon{width:22px;height:22px;flex:none;display:block}.pv-nv-bottomnav .pv-nv-sections button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:64px;min-width:72px;padding:8px 12px;font-size:.82em}.pv-nv-mode button{font-size:.95em}.pv-nv-meta,.pv-nv-note{opacity:1;color:#33545c}html[data-pv-theme="dark"] .pv-nv-meta,html[data-pv-theme="dark"] .pv-nv-note{color:#c9dde1}.pv-nv-stat strong,.pv-nv-card strong,.pv-nv-sheet strong{font-variant-numeric:tabular-nums}.pv-nv-avatar{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#007d82;color:#fff;font-weight:800;flex:none}.pv-nv-person{display:flex;gap:12px;align-items:center}.pv-nv-votebar{height:10px;border-radius:99px;background:rgba(20,52,58,.14);overflow:hidden;margin-top:6px}html[data-pv-theme="dark"] .pv-nv-votebar{background:rgba(237,245,245,.18)}.pv-nv-votebar i{display:block;height:100%;background:linear-gradient(90deg,#007d82,#e07a3f)}.pv-nv-voters .pv-nv-avatar{width:28px;height:28px;font-size:.72em}.pv-nv-tl{display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:stretch;margin:0 0 10px}.pv-nv-tl-time{font-weight:800;font-variant-numeric:tabular-nums;padding-top:16px;text-align:right;color:#00656a}html[data-pv-theme="dark"] .pv-nv-tl-time{color:#7fe3da}.pv-nv-tl .pv-nv-card{margin:0}.pv-nv-card .pv-nv-thumb{width:72px;height:72px;object-fit:cover;border-radius:14px;float:right;margin:0 0 8px 12px}html[data-pv-theme="dark"] .pv-nv-card[data-kind="booking"]{background:#2c2118}.pv-nv-map-legend{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.pv-nv-map-legend span{display:inline-flex;gap:7px;align-items:center;min-height:36px;padding:6px 11px;border-radius:999px;background:#fff;color:#102f36;font-weight:700;font-size:.85em}html[data-pv-theme="dark"] .pv-nv-map-legend span{background:#16282c;color:#edf5f5}.pv-nv-memory-photo{width:100%;height:190px;object-fit:cover;border-radius:16px;display:block;margin-bottom:10px}

.pv-nv-mode{grid-template-columns:1fr 1fr 1fr}.pv-nv-mode button{min-height:64px;text-align:center}
.pv-nv-today{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.pv-nv-today .pv-nv-stat strong{font-size:1.15em;overflow-wrap:anywhere}
.pv-nv-estimate{margin:-2px 0 10px 62px;padding:8px 12px;border-radius:12px;background:rgba(0,125,130,.10);color:#33545c;font-size:.88em;line-height:1.45}
html[data-pv-theme="dark"] .pv-nv-estimate{background:rgba(45,212,191,.14);color:#c9dde1}
.pv-nv-dayjump{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin-bottom:8px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.pv-nv-dayjump::-webkit-scrollbar{display:none}
.pv-nv-dayjump button{flex:none;min-height:48px;padding:10px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.25);background:#fff;color:#102f36;font-weight:700;font-size:.9em;font-family:inherit;cursor:pointer}
html[data-pv-theme="dark"] .pv-nv-dayjump button{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.3)}
.pv-nv-dayjump button[aria-current="date"]{background:#007d82;border-color:#007d82;color:#fff}
button.pv-nv-card{cursor:pointer}
.pv-nv-geo-result{display:block;width:100%;text-align:left;min-height:56px;margin:0 0 8px;padding:12px 14px;border-radius:14px;border:1px solid rgba(20,52,58,.25);background:#fff;color:#102f36;font:inherit;cursor:pointer;line-height:1.45}
html[data-pv-theme="dark"] .pv-nv-geo-result{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.3)}
.pv-nv-geo-result[aria-pressed="true"]{border-color:#007d82;box-shadow:0 0 0 2px #007d82 inset}
@media (max-width:380px){.pv-nv-today{grid-template-columns:1fr}.pv-nv-mode button{padding:10px 6px}}
.pv-nv{--nv-primary:#00656a;--nv-warm:#b85c14}
.pv-nv-hero{border-radius:0 0 36px 36px;box-shadow:0 28px 64px rgba(8,50,56,.36)}
.pv-nv-card,.pv-nv-sheet,.pv-nv-check,.pv-nv-phrase,.pv-nv-idea{border-radius:24px!important;border-color:rgba(20,52,58,.08)!important;box-shadow:0 12px 32px rgba(8,50,56,.10)!important}
html[data-pv-theme="dark"] .pv-nv-card,html[data-pv-theme="dark"] .pv-nv-sheet{box-shadow:0 12px 32px rgba(0,0,0,.30)!important}
.pv-nv :is(.pv-nv-btn,button.pv-nv-primary){min-height:54px;border-radius:999px!important;font-weight:900}
.pv-nv-btn:not(.pv-nv-ghost){background:linear-gradient(135deg,#007d82,#00656a)!important;color:#fff!important;border:0!important;box-shadow:0 10px 24px rgba(0,101,106,.28)}
.pv-nv-ghost{background:rgba(255,255,255,.88)!important;color:#102f36!important;border:1px solid rgba(20,52,58,.20)!important}
html[data-pv-theme="dark"] .pv-nv-ghost{background:rgba(28,52,58,.94)!important;color:#edf5f5!important;border-color:rgba(237,245,245,.24)!important}
.pv-nv-chip{border-radius:999px!important;min-height:44px}
.pv-nv-bottomnav{left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:6px;border-radius:30px;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.92);box-shadow:0 20px 52px rgba(8,42,48,.28)}
html[data-pv-theme="dark"] .pv-nv-bottomnav{background:rgba(16,38,44,.94);border-color:rgba(237,245,245,.18)}
.pv-nv-bottomnav .pv-nv-sections button{border-radius:22px!important;min-height:64px}
.pv-nv-bottomnav .pv-nv-sections button[aria-pressed="true"]{background:linear-gradient(160deg,rgba(0,125,130,.18),rgba(224,122,63,.16))!important;color:#00656a!important;border-color:transparent!important}
html[data-pv-theme="dark"] .pv-nv-bottomnav .pv-nv-sections button[aria-pressed="true"]{background:rgba(45,212,191,.18)!important;color:#7fe3da!important}
.pv-nv-sticky{background:rgba(255,255,255,.88)!important;backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);border-radius:0 0 24px 24px}
html[data-pv-theme="dark"] .pv-nv-sticky{background:rgba(13,32,38,.90)!important}
.pv-nv :is(input,select,textarea){border-radius:16px!important;min-height:52px}
.pv-nv-fab{border-radius:999px!important;min-height:56px;box-shadow:0 14px 34px rgba(138,61,14,.34)}
.pv-nv{--bozza-teal:#0b4f4a;--bozza-teal-deep:#07332f;--bozza-gold:#e9a13b;--bozza-gold-soft:#f6c877;--bozza-terra:#c85a32;--bozza-sand:#f4ead9;--bozza-paper:#fbf7ee;--bozza-ink:#17302c;--bozza-muted:#52665f;--bozza-card:#fff;--bozza-chip:#eef3ec;--bozza-line:rgba(23,48,44,.14);background:var(--bozza-paper);color:var(--bozza-ink);font-family:ui-rounded,"SF Pro Rounded",-apple-system,"Segoe UI",sans-serif}
html[data-pv-theme="dark"] .pv-nv{--bozza-paper:#0c1715;--bozza-card:#152420;--bozza-ink:#eef3ec;--bozza-muted:#a7bab2;--bozza-chip:#1d322c;--bozza-sand:#1d322c;--bozza-line:rgba(238,243,236,.14)}
.pv-nv-inner{display:flex;flex-direction:column;max-width:720px;padding:0 20px calc(118px + env(safe-area-inset-bottom,0px))}
.pv-nv-sticky{order:0;position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:16px;right:16px;z-index:70;margin:0;padding:0;background:transparent!important;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;border-radius:0}
.pv-nv-sticky .pv-nv-brand{display:none}
.pv-nv-back{width:46px;height:46px;min-height:46px;padding:0;border-radius:16px;background:rgba(255,255,255,.18)!important;border:1px solid rgba(255,255,255,.45)!important;color:#fff!important;backdrop-filter:blur(10px);font-size:0}
.pv-nv-back::before{content:"←";font-size:1.25rem;font-weight:700}
.pv-nv-sticky .pv-nv-save{margin-left:auto;max-width:none;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.18)!important;border:1px solid rgba(255,255,255,.4);color:#fff!important;backdrop-filter:blur(10px);font-size:.8em}
.pv-nv-hero{order:1;position:relative;min-height:340px;margin:0 -20px;border-radius:0;box-shadow:none;display:flex;align-items:flex-end;overflow:hidden}
.pv-nv-hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:none;animation:none}
.pv-nv-hero-txt{position:relative;z-index:1;width:100%;padding:110px 20px 18px;background:linear-gradient(180deg,rgba(7,51,47,.42),rgba(7,51,47,0) 34%,rgba(7,51,47,.55) 72%,var(--bozza-paper) 100%)}
.pv-nv-hero small{color:var(--bozza-gold-soft);letter-spacing:.12em}
.pv-nv-hero :is(h1,h2){margin:6px 0 4px;font-size:2.1em;line-height:1.05;color:#fff!important;text-shadow:0 3px 18px rgba(0,0,0,.55)}
.pv-nv-hero p{color:#fff;font-weight:600;text-shadow:0 2px 10px rgba(0,0,0,.55)}
.pv-nv-chip{min-height:38px;padding:7px 12px;background:rgba(255,255,255,.18)!important;border:1px solid rgba(255,255,255,.4)!important;color:#fff!important;backdrop-filter:blur(8px)}
.pv-nv-cover-credit{color:rgba(255,255,255,.92)}
.pv-nv-bottomnav{order:2;position:static;left:auto;right:auto;bottom:auto;padding:14px 0 4px;border:0;border-radius:0;background:transparent!important;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
.pv-nv-bottomnav .pv-nv-sections{display:flex;flex-wrap:wrap;gap:8px;overflow:visible;padding:0;max-width:none}
.pv-nv-bottomnav .pv-nv-sections button{flex:0 1 auto;min-height:46px;min-width:0;padding:8px 16px;border-radius:999px!important;border:1.5px solid var(--bozza-line)!important;background:var(--bozza-card)!important;color:var(--bozza-ink)!important;flex-direction:row;gap:7px;font-size:.92em;font-weight:700;box-shadow:none}
.pv-nv-bottomnav .pv-nv-sections button[aria-pressed="true"]{background:var(--bozza-teal)!important;color:#fff!important;border-color:var(--bozza-teal)!important}
.pv-nv-bottomnav .pv-nv-icon{width:19px;height:19px}
.pv-nv-inner>.pv-nv-note{display:none}
.pv-nv-content{order:3;scroll-margin-top:16px;scroll-margin-bottom:calc(118px + env(safe-area-inset-bottom,0px))}
.pv-nv-fab{order:4;position:fixed;right:18px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:99991;min-height:54px;padding:13px 20px;border-radius:18px!important;background:linear-gradient(135deg,#d9822b,var(--bozza-terra))!important;color:#fff!important;border:0!important;font-weight:800;box-shadow:0 14px 30px rgba(200,90,50,.38)}
.pv-nv :is(.pv-nv-card,.pv-nv-sheet,.pv-nv-check,.pv-nv-phrase,.pv-nv-idea,.pv-nv-stat){background:var(--bozza-card)!important;color:var(--bozza-ink)!important;border:1px solid var(--bozza-line)!important;border-radius:24px!important;box-shadow:0 8px 24px rgba(7,51,47,.07)!important;padding:18px}
.pv-nv h1,.pv-nv-h2{font-size:1.45em;line-height:1.12;color:var(--bozza-ink)}
.pv-nv-sheet h3,.pv-nv-card strong{color:var(--bozza-ink)}
.pv-nv-meta,.pv-nv-note,.pv-nv-sheet p,.pv-nv-card p{color:var(--bozza-muted)!important;line-height:1.55}
.pv-nv-kind{background:var(--bozza-chip)!important;color:var(--bozza-teal)!important}
html[data-pv-theme="dark"] .pv-nv-kind{color:#7fd1c0!important}
.pv-nv :is(.pv-nv-btn,button.pv-nv-primary){min-height:54px;border-radius:18px!important;font-weight:700;padding:12px 18px}
.pv-nv-btn:not(.pv-nv-ghost){background:linear-gradient(135deg,#0e665e,var(--bozza-teal))!important;color:#fff!important;border:0!important;box-shadow:0 12px 26px rgba(11,79,74,.3)}
.pv-nv-ghost{background:var(--bozza-card)!important;color:var(--bozza-ink)!important;border:1.5px solid var(--bozza-line)!important}
.pv-nv-row{display:flex;flex-wrap:wrap;gap:10px}
.pv-nv-row :is(button,a){min-height:52px;border-radius:18px!important;padding:11px 16px;font-weight:700}
.pv-nv-mode{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px;border-radius:20px;background:var(--bozza-chip)}
.pv-nv-mode button{min-height:52px;border-radius:15px!important;border:0!important;background:transparent;color:var(--bozza-muted);font-weight:700;padding:8px 4px}
.pv-nv-mode button[aria-pressed="true"]{background:var(--bozza-card)!important;color:var(--bozza-ink)!important;box-shadow:0 4px 14px rgba(7,51,47,.12)}
.pv-nv :is(input,select,textarea){min-height:52px;border-radius:16px!important;border:1.5px solid var(--bozza-line)!important;background:var(--bozza-card)!important;color:var(--bozza-ink)!important;padding:12px 14px;font-size:1em}
.pv-nv-form label{color:var(--bozza-ink);font-weight:700}
.pv-nv-tl-time{color:var(--bozza-teal)}
.pv-nv-avatar{background:linear-gradient(135deg,var(--bozza-gold),var(--bozza-terra));color:#fff;border:2.5px solid var(--bozza-card)}
.pv-nv-map-wrap{border-radius:24px;overflow:hidden;border:1px solid var(--bozza-line)}
.pv-nv-hero .pv-nv-row button{min-height:46px;padding:9px 15px;border-radius:999px!important;background:rgba(7,51,47,.58)!important;border:1px solid rgba(255,255,255,.45)!important;color:#fff!important;backdrop-filter:blur(10px);font-size:.9em}
.pv-nv .pv-nv-row :is(button,a){border-radius:18px!important}
.pv-nv-card>.pv-nv-btn,.pv-nv-sheet>.pv-nv-btn{width:100%}
.pv-nv-empty,.pv-nv-error{background:var(--bozza-card)!important;color:var(--bozza-ink)!important;border:1.5px dashed var(--bozza-line)!important;border-radius:24px!important;padding:22px 18px}
@media (max-width:380px){.pv-nv-inner{padding-inline:16px}.pv-nv-hero{margin-inline:-16px;min-height:320px}.pv-nv-hero :is(h1,h2){font-size:1.95em}.pv-nv-bottomnav .pv-nv-sections button{padding-inline:13px}}
.pv-nv-inner{position:relative;padding-bottom:calc(216px + env(safe-area-inset-bottom,0px))}
.pv-nv-sticky{z-index:5}
.pv-nv-hero{order:1;min-height:322px}
.pv-nv-compact{order:1;padding:calc(66px + env(safe-area-inset-top,0px)) 2px 4px}
.pv-nv-inner>.pv-nv-error,.pv-nv-inner>.pv-nv-sheet,.pv-nv-inner>.pv-nv-undo{order:2;margin-top:14px}
.pv-nv-bottomnav{order:3;position:sticky;top:calc(6px + env(safe-area-inset-top,0px));z-index:40;margin:12px -6px 2px;padding:7px;border-radius:26px;background:var(--bozza-glass,rgba(251,247,238,.9));border:1px solid var(--bozza-line);box-shadow:0 14px 34px rgba(7,51,47,.16);backdrop-filter:blur(18px) saturate(1.35);-webkit-backdrop-filter:blur(18px) saturate(1.35)}
html[data-pv-theme="dark"] .pv-nv-bottomnav{background:rgba(18,34,30,.9)}
.pv-nv-bottomnav .pv-nv-sections{display:flex;flex-wrap:nowrap;gap:7px;overflow-x:auto;overflow-y:hidden;padding:1px;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;overscroll-behavior-x:contain;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 30px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 30px),transparent)}
.pv-nv-bottomnav .pv-nv-sections::-webkit-scrollbar{display:none;width:0;height:0}
.pv-nv-bottomnav .pv-nv-sections button{flex:0 0 auto;min-height:46px;padding:8px 15px;touch-action:pan-x pan-y}
.pv-nv-content{order:4;padding-top:10px;scroll-margin-top:calc(84px + env(safe-area-inset-top,0px));scroll-margin-bottom:calc(216px + env(safe-area-inset-bottom,0px))}
.pv-nv-fab{bottom:calc(112px + env(safe-area-inset-bottom,0px));right:max(18px,env(safe-area-inset-right,0px));min-height:52px;padding:12px 19px;font-size:.98em}
.pv-nv-hero-txt{padding-top:88px}
.pv-nv-chip{min-height:34px;padding:6px 11px;font-size:.82em}
.pv-nv-hero .pv-nv-row button{min-height:44px;padding:8px 14px;font-size:.88em}
.pv-nv-cover-credit{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
.pv-nv-form{scroll-margin-top:calc(84px + env(safe-area-inset-top,0px));scroll-margin-bottom:calc(150px + env(safe-area-inset-bottom,0px))}
@media (max-width:380px){.pv-nv-hero{min-height:304px}.pv-nv-fab{right:14px}}
.pv-nv-inner{padding-inline:16px;padding-bottom:calc(188px + env(safe-area-inset-bottom,0px))}.pv-nv-back{width:44px;height:44px;min-height:44px;background:#07332f!important;border-color:rgba(255,255,255,.55)!important;color:#fff!important;}.pv-nv-sticky .pv-nv-save{background:#07332f!important;border-color:rgba(255,255,255,.55)!important;color:#fff!important;;font-weight:700}.pv-nv-sticky .pv-nv-save[data-state="waiting"]{background:#7a4b00!important;color:#fff!important}.pv-nv-hero{min-height:300px;margin-inline:-16px}.pv-nv-hero :is(h1,h2){font-size:1.85em}.pv-nv-compact{padding-top:calc(62px + env(safe-area-inset-top,0px))}.pv-nv-compact h2{font-size:1.28em}.pv-nv-bottomnav{margin:10px -2px 2px;padding:6px;border-radius:22px;background:var(--bozza-paper)!important;backdrop-filter:none;-webkit-backdrop-filter:none}html[data-pv-theme="dark"] .pv-nv-bottomnav{background:#10201c!important}.pv-nv-bottomnav .pv-nv-sections button{min-height:44px;padding:8px 13px;font-size:.9em}.pv-nv-tre{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.pv-nv-tre button{min-height:64px;border-radius:16px;border:1.5px solid var(--bozza-line);background:var(--bozza-card);color:var(--bozza-ink);font-family:inherit;text-align:left;padding:10px 12px;cursor:pointer}.pv-nv-tre strong{display:block}.pv-nv-tre span{display:block;margin-top:3px;color:var(--bozza-muted);font-size:.85em;line-height:1.3}.pv-nv-content{padding-top:8px;scroll-margin-top:calc(76px + env(safe-area-inset-top,0px));scroll-margin-bottom:calc(188px + env(safe-area-inset-bottom,0px))}.pv-nv h1,.pv-nv-h2{font-size:1.28em;margin:16px 2px 9px}.pv-nv :is(.pv-nv-card,.pv-nv-sheet,.pv-nv-check,.pv-nv-phrase,.pv-nv-idea,.pv-nv-stat){border-radius:20px!important;padding:15px 16px}.pv-nv-sheet h3{font-size:1.12em}.pv-nv :is(.pv-nv-btn,button.pv-nv-primary){min-height:50px;padding:11px 16px;border-radius:16px!important}.pv-nv-row :is(button,a){min-height:46px;padding:10px 14px;border-radius:15px!important}.pv-nv-crud{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.pv-nv-crud button{flex:0 1 auto;align-self:flex-start;min-height:44px;height:44px;padding:8px 14px;border-radius:14px;background:var(--bozza-card);color:var(--bozza-ink);font-size:.9em}.pv-nv-docrow{display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px;margin:0 0 14px}.pv-nv-docrow>:is(.pv-nv-check,.pv-nv-card,.pv-nv-phrase,.pv-nv-sheet){flex:1 1 100%!important;width:100%;min-width:0;margin:0!important}.pv-nv-docrow>.pv-nv-pin{flex:0 1 auto;align-self:flex-start;width:auto;height:44px;min-height:44px;padding:8px 14px;border-radius:14px;background:var(--bozza-card);color:var(--bozza-ink);border:1.5px solid var(--bozza-line);font-size:.9em;line-height:1.2}.pv-nv-check{gap:11px;min-height:54px}.pv-nv-check .box{width:27px;height:27px;border-radius:8px}.pv-nv-check .t{flex:1;min-width:0;line-height:1.4;overflow-wrap:anywhere}#pv-primary-nav .pv-primary-nav-inner{border-radius:26px!important;background:#fbf7ee!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}html[data-pv-theme="dark"] #pv-primary-nav .pv-primary-nav-inner{background:#10201c!important}#pv-primary-nav .pv-primary-nav-inner .pv-nav-item.is-active{background:#0b4f4a!important;color:#fff!important}.pv-nv-avatar{background:#0b4f4a!important;color:#fff!important}.pv-nv-fab{background:#b84a1f!important;bottom:calc(98px + env(safe-area-inset-bottom,0px));min-height:50px;padding:11px 17px;border-radius:16px!important}.pv-nv :is(input,select,textarea){min-height:50px}.pv-nv button[disabled]{opacity:.72;color:var(--bozza-muted)}.pv-nv :is(input,textarea)::placeholder{color:var(--bozza-muted);opacity:1}@media (max-width:380px){.pv-nv-inner{padding-inline:14px}.pv-nv-hero{margin-inline:-14px;min-height:286px}.pv-nv-hero :is(h1,h2){font-size:1.72em}}
.pv-nv input[type=file]{max-width:100%}
.pv-nv-vis{display:inline-block;padding:3px 10px;border-radius:999px;font-weight:800;font-size:.78em;line-height:1.35;color:#fff;background:#00656a;vertical-align:middle}.pv-nv-vis[data-vis="soloTu"]{background:#8a3d0e}.pv-nv-vis[data-vis="telefono"]{background:#33545c}.pv-nv-scopes{display:grid;gap:8px;margin:10px 0;border:0;padding:0}.pv-nv-scopes legend{font-weight:800;margin-bottom:8px}.pv-nv-scope{display:flex;gap:12px;align-items:flex-start;min-height:52px;padding:12px 14px;border:1.5px solid rgba(20,52,58,.35);border-radius:16px;cursor:pointer;background:#fff;color:#102f36}html[data-pv-theme="dark"] .pv-nv-scope{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.4)}.pv-nv-scope input{width:26px;height:26px;flex:none;accent-color:#007d82;margin-top:2px}.pv-nv-scope small{display:block;font-weight:600;line-height:1.45;margin-top:2px}.pv-nv-scope:has(input:checked){border-color:#007d82;outline:2px solid #007d82}.pv-nv-invite-preview{border:1.5px solid #007d82;border-radius:16px;padding:12px 16px;margin:10px 0;line-height:1.5}.pv-nv-invite-preview ul{margin:4px 0 10px;padding-left:22px}.pv-nv-preview-banner{order:3;border:3px solid #8a3d0e;border-radius:20px;padding:14px 16px;margin:12px 0;background:#fdf0d8;color:#4a2405;line-height:1.5}html[data-pv-theme="dark"] .pv-nv-preview-banner{background:#3d2f10;color:#ffe9bd}
/* ===== Contrasto riquadri + layout alto (20261228l) =====
   Segnalazione iPhone Scuro: barra scura rettangolare in alto (la regola
   scura .pv-nv-sticky vinceva su quella trasparente), riquadri quasi
   uguali allo sfondo in ogni sezione, «+ Spesa» che ingombrava il menu sezioni.
   Qui: intestazione trasparente con sole pillole solide, carta piu
   chiara/scura rispetto alla pagina, bordo netto, schede annidate con
   tono diverso, «+ Spesa» dentro Spese e Panoramica, fuori dal menu sezioni. */
.pv-nv{--bozza-paper:#efdfc0;--bozza-card:#ffffff;--bozza-card-2:#dfe9d2;--bozza-chip:#dde8d2;--bozza-line:rgba(23,48,44,.45);--bozza-muted:#3d564d;background:var(--bozza-paper)!important}
html[data-pv-theme="dark"] .pv-nv{--bozza-paper:#07110e;--bozza-card:#21382e;--bozza-card-2:#2d4a3c;--bozza-chip:#2d4a3c;--bozza-line:rgba(238,243,236,.45);--bozza-muted:#c9dcd2;background:var(--bozza-paper)!important}
.pv-nv-sticky,html[data-pv-theme="dark"] .pv-nv-sticky{background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:0!important}
.pv-nv-back,.pv-nv-sticky .pv-nv-save{box-shadow:0 10px 24px rgba(7,51,47,.35)}
.pv-nv :is(.pv-nv-card,.pv-nv-sheet,.pv-nv-check,.pv-nv-phrase,.pv-nv-idea,.pv-nv-stat){background:var(--bozza-card)!important;border:1.5px solid var(--bozza-line)!important;box-shadow:0 10px 26px rgba(7,51,47,.16)!important}
html[data-pv-theme="dark"] .pv-nv :is(.pv-nv-card,.pv-nv-sheet,.pv-nv-check,.pv-nv-phrase,.pv-nv-idea,.pv-nv-stat){box-shadow:0 10px 26px rgba(0,0,0,.5)!important}
.pv-nv :is(.pv-nv-sheet,.pv-nv-card) :is(.pv-nv-card,.pv-nv-stat,.pv-nv-check,.pv-nv-phrase,.pv-nv-idea){background:var(--bozza-card-2)!important}
.pv-nv-empty,.pv-nv-error{background:var(--bozza-card)!important;border:2px dashed var(--bozza-line)!important}
.pv-nv-tre button{background:var(--bozza-card);border:1.5px solid var(--bozza-line);box-shadow:0 8px 20px rgba(7,51,47,.12)}
.pv-nv-mode{background:var(--bozza-chip);border:1.5px solid var(--bozza-line)}
.pv-nv-mode button[aria-pressed="true"]{background:var(--bozza-card)!important;border:1.5px solid var(--bozza-line)}
.pv-nv-bottomnav{display:flex;align-items:center;gap:8px;background:var(--bozza-card)!important;border:1.5px solid var(--bozza-line)!important;box-shadow:0 14px 34px rgba(7,51,47,.20)!important}
html[data-pv-theme="dark"] .pv-nv-bottomnav{background:var(--bozza-card)!important}
.pv-nv-bottomnav .pv-nv-sections{flex:1 1 auto;min-width:0}
.pv-nv-bottomnav .pv-nv-sections button{background:var(--bozza-card-2)!important;border:1.5px solid var(--bozza-line)!important}
.pv-nv-bottomnav .pv-nv-sections button[aria-pressed="true"]{background:var(--bozza-teal)!important;border-color:var(--bozza-teal)!important;color:#fff!important}
html[data-pv-theme="dark"] .pv-nv-bottomnav .pv-nv-sections button[aria-pressed="true"]{background:#0e665e!important;border-color:#7fd1c0!important;color:#fff!important}
.pv-nv-add-expense{min-height:50px;padding:11px 18px;border:2px solid rgba(255,255,255,.65)!important;border-radius:16px!important;background:#b84a1f!important;color:#fff!important;font-weight:800;white-space:nowrap;box-shadow:0 10px 24px rgba(138,61,14,.35);cursor:pointer;font-family:inherit}
.pv-nv :is(.pv-nv-ghost,.pv-nv-crud button,.pv-nv-docrow>.pv-nv-pin,.pv-nv-row button:not(.pv-nv-primary),.pv-nv-row a){background:var(--bozza-card)!important;border:1.5px solid var(--bozza-line)!important}
.pv-nv :is(input,select,textarea){background:var(--bozza-card)!important;border:1.5px solid var(--bozza-line)!important}
.pv-nv-sheet :is(input,select,textarea),.pv-nv-card :is(input,select,textarea){background:var(--bozza-card-2)!important}
.pv-nv-scope{background:var(--bozza-card);color:var(--bozza-ink);border:1.5px solid var(--bozza-line)}
html[data-pv-theme="dark"] .pv-nv-scope{background:var(--bozza-card);border-color:var(--bozza-line)}
.pv-nv-sheet .pv-nv-scope{background:var(--bozza-card-2)}
.pv-nv-invite-preview{background:var(--bozza-card-2);border:2px solid #007d82}
.pv-nv-kind{background:var(--bozza-chip)!important}
.pv-nv-map-legend span{background:var(--bozza-card);color:var(--bozza-ink);border:1.5px solid var(--bozza-line)}
html[data-pv-theme="dark"] .pv-nv-map-legend span{background:var(--bozza-card);color:var(--bozza-ink)}
.pv-nv-dayjump button,.pv-nv-geo-result{background:var(--bozza-card);color:var(--bozza-ink);border:1.5px solid var(--bozza-line)}
html[data-pv-theme="dark"] .pv-nv-dayjump button,html[data-pv-theme="dark"] .pv-nv-geo-result{background:var(--bozza-card);color:var(--bozza-ink);border-color:var(--bozza-line)}
.pv-nv-votebar{background:rgba(23,48,44,.28)}
html[data-pv-theme="dark"] .pv-nv-votebar{background:rgba(238,243,236,.32)}
.pv-nv-hero .pv-nv-row :is(button,a){background:rgba(7,51,47,.66)!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.6)!important}
.pv-nv-inner{padding-bottom:calc(132px + env(safe-area-inset-bottom,0px))}
.pv-nv-content{scroll-margin-bottom:calc(132px + env(safe-area-inset-bottom,0px))}
/* Hero compatta: chip, attribuzione e pulsanti foto non devono farla
   diventare una schermata intera (segnalazione iPhone Scuro). */
.pv-nv-hero-txt{padding-top:76px}
.pv-nv-hero .pv-nv-chips{gap:6px;margin-top:9px}
.pv-nv-hero .pv-nv-chip{min-height:32px;padding:5px 10px;font-size:.8em;background:rgba(7,51,47,.55)!important}
.pv-nv-hero .pv-nv-cover-credit{margin-top:8px;font-size:.74em;line-height:1.35;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.pv-nv-hero .pv-nv-cover-credit a{color:#fff}
.pv-nv-hero .pv-nv-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}

/* Cibo Ghana */
.pv-nv-cibo-grid{display:grid;grid-template-columns:1fr;gap:14px;margin:12px 0}
.pv-nv-cibo-card{padding:0!important;overflow:hidden}
.pv-nv-cibo-fig{margin:0;background:linear-gradient(135deg,#0b4f4a,#c85a32);min-height:120px}
.pv-nv-cibo-img{display:block;width:100%;height:190px;object-fit:cover}
.pv-nv-cibo-credit{font-size:.72em;line-height:1.35;padding:6px 14px;background:var(--bozza-card-2);color:var(--bozza-ink)}

.pv-nv-cibo-body{padding:12px 16px 16px}
.pv-nv-cibo-body p{margin:6px 0;line-height:1.5}
.pv-nv-cibo-reflux{border:2px solid #8a3d0e;border-radius:14px;padding:10px 12px;margin-top:10px;background:#fdf0d8;color:#4a2405}
html[data-pv-theme="dark"] .pv-nv-cibo-reflux{background:#3d2f10;color:#ffe9bd}
.pv-nv-cibo-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.pv-nv-cibo-chips button{min-height:44px;padding:8px 14px;border-radius:999px;border:1.5px solid var(--bozza-line);background:var(--bozza-card);color:var(--bozza-ink);font-family:inherit;font-weight:700;cursor:pointer}
.pv-nv-cibo-chips button[aria-pressed="true"]{background:#0b4f4a;color:#fff;border-color:#0b4f4a}
html[data-pv-theme="dark"] .pv-nv-cibo-chips button[aria-pressed="true"]{background:#0e665e;border-color:#7fd1c0}
.pv-nv-cibo-phrase{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.pv-nv-vaccini{display:grid;gap:10px;margin:12px 0 18px}.pv-nv-vaccino{cursor:default}.pv-nv-vaccino p{margin:6px 0 0;line-height:1.5;overflow-wrap:anywhere}.pv-nv-vaccino .pv-nv-row{margin-top:12px}.pv-nv-vaccino .pv-nv-row :is(button,a){min-height:48px;display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:999px;font-weight:800;text-decoration:none;overflow-wrap:anywhere}.pv-nv-vaccino-done{margin-left:6px}
.pv-nv .pv-nv-hero .pv-nv-row button{min-height:40px;padding:7px 11px;font-size:.82em;background:rgba(7,51,47,.72)!important;border:1.5px solid rgba(255,255,255,.65)!important;color:#fff!important}

/* Interfaccia unica: Panoramica separata, Itinerario immediato,
   Cusco una volta, menu/float senza coprire contenuti. */
.pv-nv-sticky{position:sticky;top:0;z-index:80}
.pv-nv-compact{padding-top:calc(88px + env(safe-area-inset-top,0px))!important}
.pv-nv-bottomnav{position:fixed;top:auto!important;height:auto;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:90;max-width:980px;margin-inline:auto}
.pv-nv-inner{padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))!important}
.pv-nv-cusco-bubble{bottom:calc(92px + env(safe-area-inset-bottom,0px))!important;z-index:91}
.pv-nv-navmore[hidden]{display:none!important}
.pv-nv-sections{mask-image:linear-gradient(90deg,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent)}
.pv-nv-day-empty{padding:6px 10px!important;margin:0 0 6px!important;border:1px dashed var(--bozza-line);border-radius:14px;background:transparent}
.pv-nv-day-empty .pv-nv-day-head{margin:0;min-height:32px}
.pv-nv-day-empty .pv-nv-note{margin:0 0 2px 26px}
.pv-nv-tl{position:relative}
.pv-nv-tl::before{content:"";position:absolute;left:34px;top:8px;bottom:-8px;width:3px;border-radius:99px;background:var(--bozza-line)}
.pv-nv-dayjump{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none;mask-image:linear-gradient(90deg,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent)}
.pv-nv-dayjump::-webkit-scrollbar{display:none}
.pv-nv-dayjump button{flex:none;min-height:44px}
.pv-nv-person{display:flex;align-items:center;gap:12px;min-width:0}
.pv-nv-person .grow{flex:1;min-width:0}
.pv-nv-crud .pv-nv-danger-quiet{margin-left:auto;background:transparent!important;border-color:rgba(179,38,30,.45)!important;color:#b3261e!important;font-weight:600}
html[data-pv-theme="dark"] .pv-nv-crud .pv-nv-danger-quiet{color:#ffb4ab!important}
.pv-nv-scope-legend{display:grid;gap:8px;margin:10px 0 14px}
.pv-nv-scope-legend span{display:flex;align-items:center;gap:8px;line-height:1.4}
.pv-nv-idea{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.pv-nv-idea>span{min-width:min(260px,100%)}
.pv-nv-pronty-head{display:flex;align-items:center;gap:14px}
.pv-nv-cusco-head{flex:none;width:76px;height:76px}
.pv-nv-cusco-head .pv-nv-cusco-ring{width:76px;height:76px}
.pv-nv-note{color:var(--bozza-muted);opacity:1}
@media (min-width:760px){.pv-nv-inner{max-width:980px}.pv-nv-money{grid-template-columns:repeat(2,minmax(0,1fr))}.pv-nv-scope-legend{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:380px){.pv-nv-sticky .pv-nv-back{padding-inline:9px}.pv-nv-idea button{width:100%}}
/* ===== Navigazione senza doppioni (20261228l) =====
   Mobile: 5 voci principali + Altro (pannello con le secondarie e
   Cusco). Desktop >=760: tutte le voci complete in riga/wrap, senza
   tagli. Cusco resta pallino + Altro, mai voce principale mobile. */
.pv-nv-inner{padding-bottom:calc(198px + env(safe-area-inset-bottom,0px))!important}
.pv-nv-content{scroll-margin-top:84px;scroll-margin-bottom:calc(212px + env(safe-area-inset-bottom,0px))}
.pv-nv-sticky{position:sticky;top:0;z-index:80;padding:calc(8px + env(safe-area-inset-top,0px)) 4px 8px;background:var(--bozza-paper)!important;border-radius:0 0 18px 18px;box-shadow:0 8px 20px rgba(7,51,47,.14)!important}
.pv-nv-compact{padding-top:10px!important}
.pv-nv-hero{min-height:238px!important}
.pv-nv-hero-txt{padding-top:20px!important}
.pv-nv-hero :is(h1,h2){font-size:1.72em!important}
.pv-nv-hero-actions{display:flex;gap:8px;flex-wrap:nowrap;margin-top:12px}
.pv-nv-hero-actions button{flex:1 1 0;min-width:0;min-height:48px;padding:10px 8px!important;font-size:.92em!important;white-space:normal}
.pv-nv-hero-foto{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.pv-nv-hero-foto button{min-height:38px!important;padding:6px 11px!important;font-size:.8em!important;opacity:.95}
.pv-nv-bottomnav{display:block!important;max-width:980px}
.pv-nv-nav-desktop{display:none!important}
.pv-nv-nav-mobile{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;overflow:visible!important;padding:1px;mask-image:none!important;-webkit-mask-image:none!important}
.pv-nv-nav-mobile button{min-width:0!important;min-height:60px;padding:7px 2px!important;flex-direction:column;gap:3px;font-size:.68em!important;line-height:1.12;text-align:center}
.pv-nv-nav-mobile button span{overflow-wrap:anywhere}
.pv-nv-nav-mobile .pv-nv-icon{width:20px;height:20px}
.pv-nv-altro-panel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:8px 2px 10px;border-bottom:1.5px solid var(--bozza-line);margin-bottom:7px}
.pv-nv-altro-panel button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:64px;padding:9px 6px;border-radius:18px;border:1.5px solid var(--bozza-line);background:var(--bozza-card-2);color:var(--bozza-ink);font-family:inherit;font-weight:700;font-size:.86em;cursor:pointer}
.pv-nv-altro-panel button[aria-pressed="true"]{background:var(--bozza-teal);border-color:var(--bozza-teal);color:#fff}
html[data-pv-theme="dark"] .pv-nv-altro-panel button[aria-pressed="true"]{background:#0e665e;border-color:#7fd1c0}
.pv-nv-altro-panel .pv-nv-icon{width:21px;height:21px}
.pv-nv-cibo-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))!important;align-items:start}
.pv-nv-cibo-img{height:165px!important}
.pv-nv-member-card{padding:10px 14px!important;margin-bottom:8px!important}
.pv-nv-member-card .pv-nv-avatar{width:36px;height:36px;font-size:.85em}
.pv-nv-member-card .pv-nv-crud{margin-top:6px}
.pv-nv-member-card .pv-nv-crud button{min-height:40px;height:40px;padding:6px 12px}
.pv-nv-day-empty{padding:2px 10px!important;margin-bottom:4px!important}
.pv-nv-day-empty .pv-nv-day-head{min-height:28px;gap:8px}
.pv-nv-day-empty h3{font-size:.98em!important}
.pv-nv-day-empty .pv-nv-free{font-size:.86em;color:var(--bozza-muted)}
.pv-nv-idea{align-items:flex-start!important}
.pv-nv-idea-photo{width:84px;height:84px;flex:none;object-fit:cover;border-radius:14px}
.pv-nv-idea-desc{display:block;margin-top:4px;line-height:1.45}
.pv-nv-tre button{text-align:left;font-family:inherit;color:var(--bozza-ink);cursor:pointer}
.pv-nv-form>.pv-nv-row:has(>button[type="submit"]){position:sticky;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:6;background:var(--bozza-card);border:1.5px solid var(--bozza-line);border-radius:18px;padding:8px;margin-top:16px;box-shadow:0 12px 28px rgba(7,51,47,.22)}
.pv-nv-form>.pv-nv-row:has(>button[type="submit"]) :is(button,a){flex:1 1 auto;justify-content:center}
.pv-nv-inner:has(.pv-nv-form){padding-bottom:calc(228px + env(safe-area-inset-bottom,0px))!important}
@media (min-width:760px){
.pv-nv-nav-mobile,.pv-nv-altro-panel{display:none!important}
.pv-nv-nav-desktop{display:flex!important;flex-wrap:wrap;gap:7px;overflow:visible!important;padding:1px;mask-image:none!important;-webkit-mask-image:none!important}
.pv-nv-nav-desktop button{flex:1 1 104px;min-width:0;min-height:48px;padding:9px 13px!important;flex-direction:row;gap:7px;font-size:.92em!important;white-space:normal;text-align:center}
.pv-nv-hero{min-height:282px!important}
.pv-nv-cibo-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
}
@media (max-width:380px){.pv-nv-nav-mobile button{font-size:.63em!important;padding-inline:1px!important}.pv-nv-hero{min-height:224px!important}}
/* Layout iPhone 20261229c */
.pv-nv-nav-mobile{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px}
.pv-nv-bottomnav .pv-nv-nav-mobile button{display:flex!important;flex-direction:column!important;align-items:center;justify-content:center;min-height:58px;padding:7px 2px!important;font-size:.8em!important;line-height:1.15}
.pv-nv-nav-mobile button span{white-space:nowrap;overflow-wrap:normal;word-break:normal;hyphens:none}
.pv-nv-nav-mobile .pv-nv-icon{width:21px;height:21px}
.pv-nv-altro-panel button span{white-space:nowrap;overflow-wrap:normal;word-break:normal}
.pv-nv-cusco-bubble{width:56px!important;right:max(6px,env(safe-area-inset-right,0px))!important;bottom:calc(86px + env(safe-area-inset-bottom,0px))!important;opacity:.97;transition:transform .25s ease,opacity .25s ease}
.pv-nv-cusco-ring{width:52px!important;height:52px!important;border-width:2.5px}
.pv-nv-cusco-name{display:none!important}
.pv-nv-cusco-bubble.pv-retracted{transform:translateX(20px);opacity:.78}
.pv-nv-hero{height:clamp(300px,44vh,340px);min-height:300px!important;max-height:340px}
.pv-nv-hero-txt{padding:16px 64px 14px 18px!important}
.pv-nv-hero :is(h1,h2){font-size:1.62em!important;overflow-wrap:normal}
.pv-nv-hero .pv-nv-chips{margin-top:8px}
.pv-nv-hero .pv-nv-chip{min-height:30px;padding:4px 10px;font-size:.78em;white-space:nowrap}
.pv-nv-hero .pv-nv-cover-credit{margin-top:7px;font-size:.66em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-nv-hero-menu-btn{position:absolute;top:14px;right:14px;z-index:3;width:48px;height:48px;min-height:48px;border-radius:50%;border:1.5px solid rgba(255,255,255,.65);background:rgba(7,51,47,.66);color:#fff;font-size:26px;line-height:1;font-family:inherit;cursor:pointer;backdrop-filter:blur(10px)}
.pv-nv-hero-menu{position:absolute;top:70px;right:14px;z-index:4;display:grid;gap:6px;width:min(248px,calc(100vw - 44px));padding:10px;border-radius:20px;background:var(--bozza-card);color:var(--bozza-ink);border:1.5px solid var(--bozza-line);box-shadow:0 22px 48px rgba(7,51,47,.38)}
.pv-nv-hero-menu button{min-height:48px;padding:11px 14px;border-radius:14px;border:1.5px solid var(--bozza-line);background:var(--bozza-card-2);color:var(--bozza-ink);font-family:inherit;font-weight:750;font-size:.95em;text-align:left;cursor:pointer}
.pv-nv-mode button{min-height:52px;padding:8px 4px!important}
.pv-nv-mode button span{white-space:nowrap}
.pv-nv-mode button small{white-space:nowrap;font-size:.78em}
.pv-nv-sticky{background:var(--bozza-paper)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
html[data-pv-theme="dark"] .pv-nv-sticky{background:#0d2026!important}
.pv-nv-content :is(h2,h3,.pv-nv-h2){scroll-margin-top:calc(84px + env(safe-area-inset-top,0px))}
.pv-nv-dayjump,.pv-nv-docnav{position:relative;scrollbar-width:none}
.pv-nv-dayjump::after,.pv-nv-docnav::after{content:"›";position:sticky;right:0;flex:none;align-self:center;display:grid;place-items:center;width:28px;height:44px;margin-left:auto;border-radius:999px;background:var(--bozza-card);color:var(--bozza-ink);border:1.5px solid var(--bozza-line);font-size:22px;font-weight:900;pointer-events:none}
.pv-nv-docnav{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;-webkit-overflow-scrolling:touch}
.pv-nv-docnav::-webkit-scrollbar{display:none}
.pv-nv-docnav button{flex:none;min-height:44px;white-space:nowrap}
.pv-nv-member-card{padding:9px 12px!important}
.pv-nv-member-card .pv-nv-crud button{min-height:44px;height:44px}
.pv-nv-tre button{min-height:56px;padding:9px 11px}
@media (max-width:380px){.pv-nv-nav-mobile button{font-size:.76em!important}.pv-nv-hero{height:300px;min-height:300px!important}.pv-nv-hero :is(h1,h2){font-size:1.5em!important}}
@media (min-width:760px){.pv-nv-hero{height:340px;max-height:340px}.pv-nv-cusco-bubble{width:60px!important}.pv-nv-cusco-ring{width:56px!important;height:56px!important}}

/* ===== Contrasto hero/sezioni + sticker alfa (20261229c) =====
   Hero: velo scuro sempre dietro titolo/date/credito anche in Chiaro
   (mai velo crema con testo bianco); chip glass opache .78 e credito
   su pillola scura .85: su foto bianca bianco 6,9:1 / 8,7:1. */
.pv-nv-hero-txt{background:linear-gradient(180deg,rgba(7,51,47,.62) 0,rgba(7,51,47,.85) 52%,rgba(7,51,47,.97) 100%)!important}
.pv-nv-hero small{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(7,51,47,.85)!important;color:#ffd9a0!important}
.pv-nv-hero :is(h1,h2,p){color:#fff!important}
.pv-nv-hero .pv-nv-chip{background:rgba(7,51,47,.78)!important;border:1px solid rgba(255,255,255,.65)!important;color:#fff!important;backdrop-filter:none!important}
.pv-nv-hero .pv-nv-cover-credit{display:inline-block;max-width:100%;padding:4px 10px;border-radius:999px;background:rgba(7,51,47,.85)!important;color:#fff!important;opacity:1!important;text-shadow:none!important}
.pv-nv-hero .pv-nv-cover-credit a{color:#fff!important;text-decoration:underline}
.pv-nv-cibo-credit{color:#17302c!important}
.pv-nv-cibo-credit a,.pv-nv-cibo-credit a:visited{color:#0b4f4a!important;font-weight:800;text-decoration:underline}
html[data-pv-theme="dark"] .pv-nv-cibo-credit{color:#eef3ec!important}
html[data-pv-theme="dark"] .pv-nv-cibo-credit a,html[data-pv-theme="dark"] .pv-nv-cibo-credit a:visited{color:#7fd1c0!important}
.pv-nv-day-empty .pv-nv-free{color:#3d564d!important;opacity:1!important;font-weight:750}
html[data-pv-theme="dark"] .pv-nv-day-empty .pv-nv-free{color:#c9dcd2!important}
.pv-nv a:not(.pv-nv-btn){color:#0b4f4a}
html[data-pv-theme="dark"] .pv-nv a:not(.pv-nv-btn){color:#7fd1c0}
.pv-cusco-char{background:transparent!important}
.pv-cusco-sticker{filter:drop-shadow(0 6px 10px rgba(7,51,47,.35))}
.pv-nv-cusco-ring{background:var(--bozza-card,#fff)!important;border-color:var(--bozza-teal,#0b4f4a)!important;box-shadow:0 16px 36px rgba(7,51,47,.42)!important}
.pv-nv-cusco-nav{background:transparent!important}
.pv-nv-bubble[data-who="pronty"]::before{background:var(--bozza-card,#fff) url("./brand/cusco-ghana-192.svg") center/cover!important;border-color:var(--bozza-teal,#0b4f4a)!important}

/* ===== Semplice + colori con significato (20261229c) =====
   Petrolio navigazione/principali, arancione importante ora,
   verde completato/salvato/entrata, rosso tenue cancella,
   blu info/meteo/link, viola Cusco/idee. Solo attiva piena. */
.pv-nv{--pv-c-petrol:#0b5a52;--pv-c-orange:#b45309;--pv-c-green:#177245;--pv-c-red:#b3261e;--pv-c-blue:#175cd3;--pv-c-violet:#6d28a8;--pv-c-grey:#52665f}
html[data-pv-theme="dark"] .pv-nv{--pv-c-petrol:#2dd4bf;--pv-c-orange:#f5a65b;--pv-c-green:#5fd598;--pv-c-red:#ff9d94;--pv-c-blue:#8ab8ff;--pv-c-violet:#cfa6ff;--pv-c-grey:#a9beb6}
/* barre e menu compatti: niente contenuti coperti */
.pv-nv-sticky{gap:7px!important;padding-top:calc(5px + env(safe-area-inset-top,0px))!important;padding-bottom:5px!important}
.pv-nv-brand{width:28px!important;height:28px!important;border-radius:8px!important}
.pv-nv-sticky .pv-nv-back{min-height:44px!important;padding:7px 12px!important;font-size:.86em!important}
.pv-nv-sticky .pv-nv-save{padding:6px 10px!important;font-size:.74em!important}
.pv-nv-bottomnav{padding-top:6px!important}
.pv-nv-bottomnav .pv-nv-nav-mobile button{min-height:52px!important;padding:5px 2px!important;font-size:.78em!important;gap:2px!important}
.pv-nv-nav-mobile .pv-nv-icon{width:20px!important;height:20px!important}
.pv-nv-inner{padding-bottom:calc(124px + env(safe-area-inset-bottom,0px))!important}
.pv-nv-inner:has(.pv-nv-form){padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))!important}
.pv-nv-content :is(h2,h3,.pv-nv-h2){scroll-margin-top:calc(76px + env(safe-area-inset-top,0px))!important}
/* icone menu colorate, solo attiva piena */
.pv-nv-bottomnav button[data-nv-section="panoramica"] .pv-nv-icon{color:var(--pv-c-petrol)}
.pv-nv-bottomnav button[data-nv-section="itinerario"] .pv-nv-icon{color:var(--pv-c-blue)}
.pv-nv-bottomnav button[data-nv-section="lista"] .pv-nv-icon{color:var(--pv-c-green)}
.pv-nv-bottomnav button[data-nv-section="spese"] .pv-nv-icon{color:var(--pv-c-orange)}
.pv-nv-bottomnav button[data-nv-section="cibo"] .pv-nv-icon{color:var(--pv-c-orange)}
.pv-nv-bottomnav button[data-nv-section="gruppo"] .pv-nv-icon{color:var(--pv-c-blue)}
.pv-nv-bottomnav button[data-nv-section="soldi"] .pv-nv-icon{color:var(--pv-c-green)}
.pv-nv-bottomnav button[data-nv-section="documenti"] .pv-nv-icon{color:var(--pv-c-blue)}
.pv-nv-bottomnav button[data-nv-section="ricordi"] .pv-nv-icon{color:var(--pv-c-red)}
.pv-nv-bottomnav button[data-nv-section="strumenti"] .pv-nv-icon{color:var(--pv-c-grey)}
.pv-nv-bottomnav button[data-nv="nav-more"] .pv-nv-icon{color:var(--pv-c-grey)}
.pv-nv-bottomnav button[aria-pressed="true"]{background:#0b5a52!important;border-color:#0b5a52!important;color:#fff!important}
html[data-pv-theme="dark"] .pv-nv-bottomnav button[aria-pressed="true"]{background:#0e665e!important;border-color:#7fd1c0!important;color:#fff!important}
.pv-nv-bottomnav button[aria-pressed="true"] .pv-nv-icon{color:#fff!important}
.pv-nv-bottomnav button[data-nv="nav-more"].pv-nv-open{outline:2.5px solid var(--pv-c-petrol);outline-offset:-2.5px}
.pv-nv-altro-panel button[data-nv-section="pronty"]{grid-column:1/-1;flex-direction:row!important;min-height:52px!important;color:var(--pv-c-violet)}
.pv-nv-altro-panel button[data-nv-section="pronty"][aria-pressed="true"]{color:#fff!important}
/* azioni per significato */
.pv-nv .pv-nv-primary{background:#0b5a52!important;border-color:#0b5a52!important;color:#fff!important}
.pv-nv .pv-nv-add-expense,.pv-nv [aria-label="Prossima cosa da fare"] .pv-nv-primary{background:#b45309!important;border-color:#b45309!important;color:#fff!important}
.pv-nv button[data-crud$=":delete"],.pv-nv button[data-nv="delete-booking"],.pv-nv button[data-nv-delete-check],.pv-nv button[data-nv-doc-del-personal],.pv-nv button[data-nv-del-personal-booking],.pv-nv button[data-nv-del-personal-note],.pv-nv .pv-nv-danger-quiet{background:#fdecec!important;border-color:#e5a49e!important;color:#8c1d18!important}
html[data-pv-theme="dark"] .pv-nv button[data-crud$=":delete"],html[data-pv-theme="dark"] .pv-nv button[data-nv="delete-booking"],html[data-pv-theme="dark"] .pv-nv button[data-nv-delete-check],html[data-pv-theme="dark"] .pv-nv button[data-nv-doc-del-personal],html[data-pv-theme="dark"] .pv-nv .pv-nv-danger-quiet{background:#3d1717!important;border-color:#8c4a44!important;color:#ffb4ab!important}
.pv-nv a:not(.pv-nv-btn){color:var(--pv-c-blue)!important}
.pv-nv-save[data-state="online"]{background:#dcf2e4!important;color:#0e5c34!important}
html[data-pv-theme="dark"] .pv-nv-save[data-state="online"]{background:#123a26!important;color:#7fe0ab!important}
.pv-nv-check[data-done="true"] .box{background:#177245!important;border-color:#177245!important;color:#fff!important}
.pv-nv-check .box{border-color:var(--pv-c-green)!important;color:var(--pv-c-green)!important}
/* card importanti con accento, secondarie neutre */
.pv-nv [aria-label="Prossima cosa da fare"]{border-left:7px solid #b45309!important}
.pv-nv [aria-label="Meteo di oggi"]{border-left:7px solid var(--pv-c-blue)!important;padding:14px 16px!important}
.pv-nv [aria-label="Meteo di oggi"] h3{font-size:1.08em!important}
.pv-nv-savings{border-left:7px solid #177245!important}
.pv-nv-savings .pv-nv-bar{height:18px!important}
.pv-nv-savings .pv-nv-bar i{background:linear-gradient(90deg,#177245,#2e9e62)!important}
.pv-nv .pv-nv-bar{height:14px}
.pv-nv-phase{border-left:7px solid var(--pv-c-petrol)}
.pv-nv [aria-label^="Cusco"],.pv-nv .pv-nv-pronty-head h3{color:var(--pv-c-violet)}
/* indice sezione + torna su */
.pv-nv-index{position:sticky;top:calc(54px + env(safe-area-inset-top,0px));z-index:55;display:flex;gap:6px;overflow-x:auto;padding:7px 2px;margin:2px -2px 12px;scrollbar-width:none;-webkit-overflow-scrolling:touch;background:var(--bozza-paper,#eef4f4)}
html[data-pv-theme="dark"] .pv-nv-index{background:#0d2026}
.pv-nv-index::-webkit-scrollbar{display:none}
.pv-nv-index button{flex:none;min-height:44px;padding:8px 14px;border-radius:999px;border:1.5px solid var(--bozza-line,rgba(20,52,58,.25));background:var(--bozza-card,#fff);color:var(--bozza-ink,#102f36);font-family:inherit;font-weight:750;font-size:.86em;cursor:pointer;white-space:nowrap}
.pv-nv-index button[aria-current="true"]{background:#0b5a52;border-color:#0b5a52;color:#fff}
html[data-pv-theme="dark"] .pv-nv-index button{background:#16282c;color:#edf5f5}
html[data-pv-theme="dark"] .pv-nv-index button[aria-current="true"]{background:#0e665e;border-color:#7fd1c0;color:#fff}
.pv-nv-topsu{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:99991;min-height:48px;padding:10px 16px;border-radius:999px;border:1.5px solid var(--bozza-line,rgba(20,52,58,.3));background:var(--bozza-card,#fff);color:var(--bozza-ink,#102f36);font-family:inherit;font-weight:800;font-size:.9em;box-shadow:0 12px 30px rgba(7,51,47,.3);cursor:pointer}
html[data-pv-theme="dark"] .pv-nv-topsu{background:#16282c;color:#edf5f5}
.pv-nv-topsu[hidden]{display:none!important}
body.pv-keyboard-open .pv-nv-topsu{display:none!important}
/* tastiera: menu e bubble via, form raggiungibile, Salva una volta sola */
body.pv-keyboard-open .pv-nv-bottomnav{display:none!important}
body.pv-keyboard-open .pv-nv-inner{padding-bottom:calc(40px + env(safe-area-inset-bottom,0px))!important}
.pv-nv-form>.pv-nv-row:has(>button[type="submit"]){position:static!important;box-shadow:none!important}
.pv-nv-form{overflow:hidden}
.pv-nv-form :is(input,select,textarea){max-width:100%!important;min-width:0}
.pv-nv-form input[type="date"],.pv-nv-form input[type="time"]{-webkit-appearance:none;appearance:none;text-align:left}
.pv-nv :focus-visible{outline:2.5px solid var(--pv-c-petrol)!important;outline-offset:2px!important}
.pv-nv-form :is(input,select,textarea):focus{outline:2.5px solid var(--pv-c-petrol)!important;outline-offset:1px!important;border-color:var(--pv-c-petrol)!important}
/* bubble piu' piccola, non copre */
.pv-nv-cusco-bubble{width:50px!important;bottom:calc(78px + env(safe-area-inset-bottom,0px))!important}
.pv-nv-cusco-ring{width:46px!important;height:46px!important}
.pv-nv-cusco-bubble.pv-retracted{transform:translateX(26px);opacity:.72}
/* hero menu compatto con chiusura, fasi non coperte */
.pv-nv-hero-menu{width:min(224px,calc(100vw - 40px))!important;top:66px!important}
.pv-nv-hero-menu button{min-height:44px!important;padding:9px 13px!important}
.pv-nv-hero-menu .pv-nv-hero-close{justify-content:center;text-align:center;font-weight:850}
.pv-nv-mode button{min-height:50px!important}
/* Piano: giorni liberi raggruppati, linea pulita, copia evento */
.pv-nv-free-run{display:flex;align-items:center;gap:9px;padding:9px 12px;margin:0 0 8px;border:1.5px dashed var(--bozza-line,rgba(20,52,58,.3));border-radius:14px;color:var(--bozza-muted,#33545c);font-size:.92em}
html[data-pv-theme="dark"] .pv-nv-free-run{color:#c9dcd2}
.pv-nv-free-run strong{color:inherit}
.pv-nv-tl::before{left:60px!important;opacity:.55}
.pv-nv-tl-time{position:relative;z-index:1;background:var(--bozza-paper,#eef4f4);padding:14px 4px 4px!important;border-radius:8px}
html[data-pv-theme="dark"] .pv-nv-tl-time{background:#0d2026}
.pv-nv-copy-btn{position:absolute;top:8px;right:8px;z-index:2;width:44px;height:44px;min-height:44px;border-radius:50%;border:1.5px solid var(--bozza-line,rgba(20,52,58,.3));background:var(--bozza-card,#fff);color:var(--pv-c-petrol);font-size:20px;font-weight:900;font-family:inherit;cursor:pointer;display:grid;place-items:center}
html[data-pv-theme="dark"] .pv-nv-copy-btn{background:#16282c}
.pv-nv-tl .pv-nv-card{padding-right:58px!important}
.pv-nv-copy-summary{border-left:7px solid var(--pv-c-blue);padding:10px 14px;border-radius:14px;background:var(--bozza-card-2,rgba(20,52,58,.06));margin-bottom:6px;line-height:1.5}
/* blocchi richiudibili */
.pv-nv-fold{border:1.5px solid var(--bozza-line,rgba(20,52,58,.2));border-radius:16px;padding:4px 14px;margin:12px 0}
.pv-nv-fold>summary{min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:850;cursor:pointer;list-style:none}
.pv-nv-fold>summary::-webkit-details-marker{display:none}
.pv-nv-fold>summary::after{content:"›";font-size:24px;line-height:1;transform:rotate(90deg);color:var(--pv-c-petrol)}
.pv-nv-fold[open]>summary::after{transform:rotate(-90deg)}
.pv-nv-fold .pv-nv-fold-sum{font-weight:600;font-size:.88em;color:var(--bozza-muted,#33545c)}
html[data-pv-theme="dark"] .pv-nv-fold .pv-nv-fold-sum{color:#c9dcd2}
@media (min-width:760px){.pv-nv-index{top:calc(58px + env(safe-area-inset-top,0px))}.pv-nv-bottomnav .pv-nv-nav-desktop button{min-height:48px}}

        `;
  }

  const state = {
  open: false,
  view: "elenco",
  auth: null,
  data: null,
  selectedId: "",
  selectedBookingId: "",
  section: "panoramica",
  form: null,
  error: "",
  saveLabel: "In attesa di connessione",
  busy: false,
  autoOpenedFor: "",
  offlinePrep: null,
  offlineBusy: false,
  conflict: null,
  notice: "", formScroll: false,
  nextAction: null,
  modeOverride: "",
  showAllTimeline: false,
  mapAck: false,
  searchQuery: "",
  weather: null, weatherBusy: false, weatherError: "",
  coverAuto: null, coverAlternatives: [], coverBusy: false, coverError: "", coverPlaceKey: "",
  invites: null, invitesError: "", inviteLink: "", inviteBusy: false, scrollToContent: false, preview: null, inviteDraft: { name: "", role: "viewer", days: 30, memberId: "" },
  rotation: null, rotationConfirm: false, rotationBusy: false,
  prontyTab: "idee", prontyReturn: "strumenti", prontyIdeas: null, prontyBusy: false,
  prontyError: "", prontySelected: {}, prontyChat: [], prontyChatBusy: false,
  prontyPhrases: null, prontyPhraseBusy: false, prontySituation: "essential",
  prontyTranslated: "", prontyTranslateError: "", prontyPhraseNote: "", navMoreOpen: false, heroMenuOpen: false, cuscoMood: "greeting", cuscoHello: "", cuscoBubbleDraggedUntil: 0,
  ciboLib: null, ciboQuery: "", ciboKind: "", ciboSelected: "", ciboError: "", vacciniLib: null, vacciniError: "", vacciniPreviewDone: {},
  undo: null, highlight: null, highlightPending: false,
  showAll: { expenses: false, transfers: false, documents: false, memories: false, reminders: false },
  geoCandidates: null, geoBusy: false, geoError: "", geoPin: null,
  transferPreset: null, notifiedReminders: {}, importData: null, importBusy: false,
  };

  let launchBtn = null;
  let root = null;
  let coverNode = null; // foto riusata
  let mapNode = null; // iframe mappa riusato
  let exitedFor = "";

  function dayLabel(key) {
  if (!key) return "Senza giorno";
  try {
  return new Intl.DateTimeFormat("it-IT", {
  weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  }).format(new Date(`${key}T12:00:00Z`));
  } catch {
  return "Senza giorno";
  }
  }
  function dayLabelFull(key) {
  if (!key) return "Senza giorno";
  try {
  return new Intl.DateTimeFormat("it-IT", {
  weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${key}T12:00:00Z`));
  } catch { return dayLabel(key); }
  }
  const capName = (name) => {
  const s = String(name || "").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  };
  // Indice compatto della sezione (20261229c): vedi subito cosa c'e'
  // sotto, tocchi e vai li'. Le voci senza bersaglio spariscono.
  const SECTION_INDEX = {
  panoramica: [["prossima","Prossima cosa"],["fasi","Prima · Durante · Ricordi"],["preparazione","Preparazione"],["promemoria","Promemoria"],["meteo","Meteo"]],
  itinerario: [["giorni","Giorni"],["eventi","Eventi"],["mappa","Mappa"]],
  lista: [["vaccini","Vaccini Ghana"],["preparazione","Preparazione"],["dafare","Da preparare"],["valigia","Valigia"]],
  spese: [["riepilogo","Riepilogo"],["saldi","Saldi"],["chideve","Chi deve a chi"],["ultime","Ultime spese"],["rimborsi","Rimborsi"]],
  gruppo: [["compagni","Compagni"],["votazioni","Votazioni"],["inviti","Inviti"]],
  soldi: [["riepilogo","Riepilogo"],["preventivo","Preventivo"],["valute","Valute"],["risparmio","Risparmio"],["movimenti","Movimenti"]],
  documenti: [["fissati","Fissati"],["assicurazione","Assicurazione"],["cassaforte","Cassaforte"],["offline","Offline e copie"],["frasi","Frasi utili"]],
  ricordi: [["diario","Diario"],["ricordi","Ricordi"],["archivio","Archivio"]],
  strumenti: [["cerca","Cerca"],["esplora","Esplora"],["luoghi","Luoghi salvati"],["note","Note"],["account","Account"],["modelli","Modelli"],["dati","Dati"]],
  cibo: [["cerca","Cerca"],["cibi","Cibi"],["regole","Regole e frasi"]],
  };
  function sectionIndexHtml(trip) {
  if (state.form) return "";
  let items = SECTION_INDEX[state.section] || [];
  if (state.section === "lista" && !ghanaTrip(trip)) items = items.filter(([k]) => k !== "vaccini");
  if (state.section === "panoramica" && !state.nextAction) items = items.filter(([k]) => k !== "prossima");
  if (items.length < 2) return "";
  return `<nav class="pv-nv-index" aria-label="In questa sezione: vai a">${items.map(([k,label]) =>
  `<button type="button" data-nv-index="${k}">${label}</button>`).join("")}</nav>`;
  }
  function tagIndexTargets() {
  const content = root?.querySelector(".pv-nv-content");
  if (!content) return;
  const heads = [...content.querySelectorAll("h2,h3,.pv-nv-h2")];
  const find = (re) => heads.find((h) => !h.dataset.nvIdx && re.test((h.textContent || "").trim()));
  const tag = (key, el) => { if (el && !el.dataset.nvIdx && !content.querySelector(`[data-nv-idx="${key}"]`)) el.dataset.nvIdx = key; };
  tag("prossima", content.querySelector('[aria-label="Prossima cosa da fare"]'));
  tag("fasi", content.querySelector(".pv-nv-mode"));
  tag("preparazione", find(/Preparazione prima|Utile durante|Ricordi dopo|^Preparazione/));
  tag("promemoria", find(/Promemoria e scadenze/));
  tag("meteo", content.querySelector('[aria-label="Meteo di oggi"]'));
  tag("giorni", content.querySelector(".pv-nv-dayjump"));
  tag("eventi", content.querySelector(".pv-nv-day:not(.pv-nv-free-run)") || content.querySelector(".pv-nv-empty"));
  tag("mappa", content.querySelector(".pv-nv-switch"));
  tag("vaccini", find(/Vaccini Ghana/));
  tag("dafare", find(/^Da preparare(?! · Vaccini)/));
  tag("valigia", find(/Valigia/));
  tag("riepilogo", find(/^Dividi spese/));
  tag("saldi", find(/^Saldi/));
  tag("chideve", find(/Chi deve a chi/));
  tag("ultime", find(/Ultime spese/));
  tag("rimborsi", find(/Rimborsi registrati/));
  tag("compagni", find(/^Compagni/));
  tag("votazioni", find(/^Votazioni/));
  tag("inviti", find(/Inviti|Chi puo|Chi può/));
  tag("preventivo", find(/Preventivo dettagliato/));
  tag("valute", find(/^Valute/));
  tag("risparmio", find(/^Risparmio/));
  tag("movimenti", content.querySelector(".pv-nv-savings") || find(/Movimenti per settimana/));
  tag("fissati", content.querySelector("#pv-nv-doc-fissati"));
  tag("assicurazione", content.querySelector("#pv-nv-doc-assicurazione"));
  tag("cassaforte", content.querySelector("#pv-nv-doc-cassaforte"));
  tag("offline", content.querySelector("#pv-nv-doc-offline"));
  tag("frasi", find(/Frasi utili/));
  tag("diario", find(/Diario e ricordi|Diario del viaggio/));
  tag("ricordi", find(/^Ricordi/));
  tag("archivio", find(/^Archivio/));
  tag("cerca", content.querySelector(".pv-nv-search"));
  tag("esplora", find(/Esplora/));
  tag("luoghi", find(/Luoghi salvati/));
  tag("note", find(/Note del viaggio/));
  tag("account", find(/Account e impostazioni/));
  tag("modelli", content.querySelector("#pv-nv-tools-modelli") || find(/Modelli viaggio/));
  tag("dati", find(/Dati e condivisione/));
  tag("cibi", content.querySelector(".pv-nv-cibo-grid") || find(/Cibo in Ghana/));
  tag("regole", find(/Regole semplici/));
  root.querySelectorAll("[data-nv-index]").forEach((btn) => {
  if (!content.querySelector(`[data-nv-idx="${btn.dataset.nvIndex}"]`)) btn.remove();
  });
  const nav = root.querySelector(".pv-nv-index");
  if (nav && nav.children.length < 2) nav.remove();
  syncIndexSpy();
  }
  function syncIndexSpy() {
  if (!root) return;
  const topsu = root.querySelector(".pv-nv-topsu");
  if (topsu) topsu.hidden = !(Math.max(root.scrollTop || 0, window.scrollY || 0) > 350);
  const btns = [...root.querySelectorAll("[data-nv-index]")];
  if (!btns.length) return;
  if (Date.now() < (state.indexLockUntil || 0)) return;
  const line = root.getBoundingClientRect().top + 175;
  let current = btns[0];
  for (const btn of btns) {
  const target = root.querySelector(`[data-nv-idx="${btn.dataset.nvIndex}"]`);
  if (target && target.getBoundingClientRect().top <= line) current = btn;
  }
  btns.forEach((b) => b.setAttribute("aria-current", String(b === current)));
  }
  function datesLabel(trip) {
  const fmt = (d) => {
  try {
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
  .format(new Date(`${d}T12:00:00Z`));
  } catch {
  return "";
  }
  };
  if (trip?.start && trip?.end) return `${fmt(trip.start)} – ${fmt(trip.end)}`;
  return trip?.destination || "";
  }

  const safeDateTime=(v)=>{const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString("it-IT"):"";};
  const safeDate=(v)=>{const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleDateString("it-IT"):"";};
  async function fetchTrip() {
  const auth = tripAuth();
  if (!auth) throw new Error("Apri un viaggio per continuare.");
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
  state.offlinePrep = readJsonKey(`pv-offline-prep:${auth.id}`) || data.trip?.meta?.offlinePrep || null;
  await refreshConflict();
  return data;
  }

  function readJsonKey(key) {
  try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; }
  }
  function personalFiles() {
  if (state.preview) return [];
  const db = readJsonKey("viavia-local-trip-files-v1");
  const rows = db && typeof db === "object" ? db[state.auth?.id] : null;
  return Array.isArray(rows) ? rows : [];
  }
  function writePersonalFiles(rows) {
  const db = readJsonKey("viavia-local-trip-files-v1");
  const next = db && typeof db === "object" ? { ...db } : {};
  next[state.auth.id] = rows;
  localStorage.setItem("viavia-local-trip-files-v1", JSON.stringify(next));
  }
  function personalPins() {
  if (state.preview) return [];
  const rows = readJsonKey(`pv-nv-personal-pins:${state.auth?.id || ""}`);
  return Array.isArray(rows) ? rows.map(String) : [];
  }
  function savedTemplates() {
  if (state.preview) return [];
  return lib.sanitizeSavedTemplates(readJsonKey("pv-nv-trip-templates-v1") || []);
  }
  function queueInfo() {
  const rows = typeof window.__pvReadOutbox === "function" ? window.__pvReadOutbox() : [];
  return lib.queueForTrip(rows, state.auth?.id || tripAuth()?.id || "");
  }
  function saveLabelFor(data) {
  const q = queueInfo();
  const trial = lib.trialIsActive(readJsonKey("viavia-account-v1"), readJsonKey("pv-trial-v1"));
  return lib.saveStateLabel({
  queued: q.count > 0,
  online: navigator.onLine !== false,
  trial,
  localOnly: Boolean(data?.local || data?.source === "memory" || data?.durable === false),
  server: Boolean(data?.trip && !data?.local && data?.source !== "memory"),
  });
  }
  function refreshSaveLabel() {
  if (state.data) state.saveLabel = saveLabelFor(state.data);
  return state.saveLabel;
  }

  async function refreshConflict() {
  const auth = state.auth || tripAuth();
  if (!auth || typeof window.__pvHasTripConflict !== "function" ||
  !window.__pvHasTripConflict(auth.id, auth.key)) {
  state.conflict = null;
  return null;
  }
  if (state.conflict?.reviewed) return state.conflict;
  try {
  const reviewed = await window.__pvCompareTripConflict(auth.id, auth.key);
  state.conflict = reviewed
  ? { reviewed, summary: lib.conflictSummary(reviewed.local, reviewed.server) }
  : { reviewed: null, summary: null };
  } catch {
  state.conflict = { reviewed: null, summary: null };
  }
  return state.conflict;
  }

  async function saveTrip(nextTrip, deltas = {}, beforeTrip = null) {
  if (state.preview) throw new Error("Anteprima come un amico: niente viene salvato davvero. Esci dall'anteprima per modificare.");
  if (typeof deltas === "number") deltas = { stopsDelta: deltas };
  const before = lib.tripCounts(beforeTrip || state.data.trip);
  const after = lib.tripCounts(nextTrip);
  if (!lib.countsPreserved(before, after, deltas)) {
  throw new Error("Mi sono fermato per sicurezza: qualcosa non torna nei conteggi. Niente è stato salvato e i tuoi dati sono intatti.");
  }
  let res;
  try {
  res = await fetch(`/api/trips/${encodeURIComponent(state.auth.id)}`, {
  method: "PUT",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.auth.key}` },
  body: JSON.stringify({ trip: nextTrip, revision: state.data.revision }),
  });
  } catch {
  const q = queueInfo();
  state.saveLabel = "In attesa di connessione";
  throw new Error(q.count
  ? "Senza connessione: la modifica è conservata su questo telefono e partirà da sola quando torna la rete."
  : "Salvataggio non riuscito. Controlla la connessione e tocca Riprova: la modifica non è andata persa finché resti qui.");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 409) {
  await refreshConflict();
  state.saveLabel = "In attesa di connessione";
  throw new Error("Il viaggio è cambiato anche online. La tua copia è conservata su questo telefono: scegli sotto quale versione tenere, niente è stato sovrascritto.");
  }
  if (!res.ok || !data.trip) {
  throw new Error("Salvataggio non riuscito. Controlla la connessione e tocca Riprova: la modifica non è andata persa finché resti qui.");
  }
  state.data = data;
  state.saveLabel = saveLabelFor(data);
  return data;
  }

  async function saveOptimistic(nextTrip, deltas = {}) {
  const previous = state.data;
  state.data = { ...previous, trip: nextTrip };
  state.saveLabel = "In attesa di connessione";
  render();
  try {
  await saveTrip(nextTrip, deltas, previous.trip);
  } catch (err) {
  state.data = previous;
  throw err;
  }
  }

  const cloneTrip = (trip) => JSON.parse(JSON.stringify(trip || {}));

  async function saveWithUndo(nextTrip, deltas, label) {
  const snapshot = cloneTrip(state.data.trip);
  await saveTrip(nextTrip, deltas);
  state.undo = { label, snapshot };
  state.notice = "";
  return state.data;
  }

  async function undoLast() {
  if (!state.undo || state.busy) return;
  const { snapshot, label } = state.undo;
  state.busy = true;
  try {
  const deltas = lib.countsDeltas(lib.tripCounts(state.data.trip), lib.tripCounts(snapshot));
  await saveTrip(snapshot, deltas);
  state.undo = null;
  state.selectedId = "";
  state.selectedBookingId = "";
  state.notice = `Annullato: tutto come prima (${label}).`;
  } catch (err) {
  state.error = err?.message || "Annulla non riuscito. Tocca Riprova: la modifica resta, niente è perso.";
  } finally {
  state.busy = false;
  render();
  }
  }

  function undoHtml() {
  if (!state.undo) return "";
  return `<section class="pv-nv-undo" role="status" aria-label="Modifica fatta, puoi annullare">
  <p>Fatto: ${esc(state.undo.label)}.</p>
  <button type="button" class="pv-nv-undo-main" data-nv="undo">Annulla</button>
  <button type="button" data-nv="undo-close">Va bene così</button>
  </section>`;
  }

  function anchor(kind, id) {
  return ` data-nv-anchor="${esc(kind)}:${esc(id)}"`;
  }
  function highlightClass(kind, id) {
  return state.highlight && state.highlight.kind === kind &&
  String(state.highlight.id) === String(id) ? " pv-nv-highlight" : "";
  }
  function showAllButton(key, total, limit, label) {
  if (total <= limit) return "";
  const open = state.showAll[key];
  return `<div class="pv-nv-actions pv-nv-showall"><button type="button" data-nv-showall="${key}">${
  open ? "Mostra meno" : `Mostra tutte (${total} ${label})`}</button></div>`;
  }
  function crudButtons(kind, id, { edit = true, del = true, editLabel = "Modifica", delLabel = "Cancella" } = {}) {
  if (!canEdit()) return "";
  return `<span class="pv-nv-crud">
  ${edit ? `<button type="button" data-crud="${kind}:edit" data-crud-id="${esc(id)}">${editLabel}</button>` : ""}
  ${del ? `<button type="button" data-crud="${kind}:delete" data-crud-id="${esc(id)}">${delLabel}</button>` : ""}
  </span>`;
  }

  function canEdit() {
  if (state.preview) return state.preview === "editor";
  return state.data?.canEdit !== false;
  }
  function isPersonalViewer() {
  return state.preview === "viewer" || state.data?.personalRole === "viewer";
  }
  function isOwner() {
  return !state.preview && canEdit() && !state.data?.personalRole;
  }
  const vis = (k) => lib?.visBadge ? lib.visBadge(k) : "";
  function scrollActiveNav() {
  const nav = root?.querySelector(".pv-nv-sections");
  const active = nav?.querySelector('button[aria-pressed="true"]');
  if (!nav || !active) return;
  const navRect = nav.getBoundingClientRect();
  const rect = active.getBoundingClientRect();
  if (rect.left < navRect.left + 4) {
  nav.scrollTo({ left: Math.max(0, nav.scrollLeft - (navRect.left + 4 - rect.left)), behavior: "auto" });
  } else if (rect.right > navRect.right - 36) {
  nav.scrollTo({ left: nav.scrollLeft + (rect.right - (navRect.right - 40)), behavior: "auto" });
  }
  }
  function syncNavMore() {
  const nav = root?.querySelector(".pv-nv-sections");
  const more = root?.querySelector("[data-nv-navmore]");
  if (!nav || !more) return;
  const canScroll = nav.scrollWidth > nav.clientWidth + 4;
  const atEnd = nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 4;
  more.hidden = !canScroll || atEnd;
  }
  function compactHeaderHtml(trip) {
  return `<div class="pv-nv-compact"><h1>${esc(trip.title || "Il tuo viaggio")}</h1>
  <span>${esc([trip.destination, datesLabel(trip)].filter(Boolean).join(" · "))}</span></div>`;
  }

  function render() {
  if (!root) return;
  const oldCover = root.querySelector(".pv-nv-hero-img") || coverNode;
  const oldCoverSrc = oldCover?.getAttribute("src") || "";
  if (oldCover) coverNode = oldCover;
  const restoreCover = () => {
  const fresh = root.querySelector(".pv-nv-hero-img");
  if (!fresh) return;
  if (oldCover && oldCoverSrc && fresh !== oldCover && fresh.getAttribute("src") === oldCoverSrc) {
  fresh.replaceWith(oldCover);
  coverNode = oldCover;
  } else {
  coverNode = fresh;
  }
  };
  const oldMap = root.querySelector(".pv-nv-map") || mapNode;
  if (oldMap) mapNode = oldMap;
  const restoreMap = () => {
  const fresh = root.querySelector(".pv-nv-map");
  if (!fresh) return;
  if (oldMap && fresh !== oldMap) {
  fresh.replaceWith(oldMap);
  mapNode = oldMap;
  if (state.mapAck) root.querySelector("[data-nv-map-loading]")?.remove();
  } else mapNode = fresh;
  };
  const oldBubble = root.querySelector(".pv-nv-cusco-bubble");
  const restoreBubble = () => {
  const fresh = root.querySelector(".pv-nv-cusco-bubble");
  if (!fresh || !oldBubble || fresh === oldBubble) return;
  oldBubble.dataset.mood = fresh.dataset.mood;
  oldBubble.setAttribute("aria-label", fresh.getAttribute("aria-label") || "Apri Cusco");
  if (fresh.getAttribute("style")) oldBubble.setAttribute("style", fresh.getAttribute("style"));
  fresh.replaceWith(oldBubble);
  };
  const oldNavScroll = root.querySelector(".pv-nv-sections")?.scrollLeft || 0;
  const activeEl = document.activeElement;
  const focusKey = activeEl && root.contains(activeEl)
  ? (activeEl.dataset.nvSection ? `section:${activeEl.dataset.nvSection}`
  : activeEl.dataset.nv ? `nv:${activeEl.dataset.nv}` : "") : "";
  const trip = state.preview && state.data?.trip ? lib.friendPreviewTrip(state.data.trip) : state.data?.trip;
  if (!trip) {
  root.innerHTML = `<div class="pv-nv-inner">
  <div class="pv-nv-top"><button type="button" class="pv-nv-back" data-nv="close">← Viaggi</button></div>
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
  const selectedBooking = (trip.bookings || []).find((b) => String(b.id) === String(state.selectedBookingId));
  refreshSaveLabel();
  const saveState = state.saveLabel === "Salvato online" ? "online" : state.saveLabel === "Salvato solo qui" ? "local" : "waiting";
  const isHome = state.section === "panoramica" && !state.form;
  root.innerHTML = `<div class="pv-nv-inner">
  <div class="pv-nv-sticky"><img class="pv-nv-brand" src="./brand/pronti-via-icona.svg?v=${STAMP}" alt="">  <button class="pv-nv-back" data-nv="close">← Viaggi</button><button class="pv-nv-back" data-nv="close-home">Inizio</button>
  <span class="pv-nv-save" data-state="${saveState}" role="status">${esc(state.saveLabel)}</span>
  </div>
  ${isHome ? heroHtml(trip, counts) : compactHeaderHtml(trip)}
  ${state.error ? `<div class="pv-nv-error" role="alert">${esc(state.error)}<br><button type="button" data-nv="retry">Riprova</button></div>` : ""}
  ${state.preview ? lib.previewBannerHtml(state.preview) : ""}
  ${state.notice ? `<section class="pv-nv-sheet" role="status"><p>${esc(state.notice)}</p></section>` : ""}
  ${undoHtml()}
  ${conflictHtml()}
  ${queueHtml()}
  <div class="pv-nv-content" id="pv-nv-content">
  ${sectionIndexHtml(trip)}
  ${state.form ? anyFormHtml(trip) : `
  ${isHome ? `${nextActionHtml(trip)}${phaseHtml(trip)}` : ""}
  ${state.section === "itinerario" ? `
  <div class="pv-nv-switch" role="group" aria-label="Elenco o mappa">
  <button type="button" data-nv="view-elenco" aria-pressed="${state.view === "elenco"}">Elenco</button>
  <button type="button" data-nv="view-mappa" aria-pressed="${state.view === "mappa"}">Mappa</button>
  </div>
  <div class="pv-nv-actions">
  ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add">+ Aggiungi tappa</button>
  <button type="button" data-nv="add-booking">+ Prenotazione</button>` : ""}
  </div>
  ${selected ? sheetHtml(selected, timeline) : ""}
  ${selectedBooking ? bookingSheetHtml(selectedBooking) : ""}
  ${state.view === "mappa" ? mapHtml(trip, timeline) : timelineHtml(timeline, trip)}` : ""}
  ${state.section === "spese" ? expensesHtml(trip) : ""}
  ${state.section === "gruppo" ? groupHtml(trip) : ""}
  ${state.section === "lista" ? checklistHtml(trip) : ""}
  ${state.section === "soldi" ? moneyHtml(trip) : ""}
  ${state.section === "documenti" ? documentsHtml(trip) : ""}
  ${state.section === "ricordi" ? memoriesHtml(trip) : ""}
  ${state.section === "strumenti" ? toolsHtml(trip) : ""}
  ${state.section === "pronty" ? prontyHtml(trip) : ""}
  ${state.section === "cibo" ? ciboHtml(trip) : ""}`}
  </div>
  <nav class="pv-nv-bottomnav" aria-label="Menu sezioni del viaggio">
  ${state.navMoreOpen ? `<div class="pv-nv-altro-panel" aria-label="Altre sezioni del viaggio">
  ${navMore(trip).map(([id,label]) =>
          `<button type="button" data-nv-section="${id}" aria-pressed="${state.section === id}">${id==="pronty"?`<img class="pv-nv-cusco-nav" src="./brand/cusco-ghana-192.svg?v=${STAMP}" alt="" aria-hidden="true">`:icon(id)}<span>${label}</span></button>`).join("")}
  </div>` : ""}
  <div class="pv-nv-sections pv-nv-nav-mobile" data-nv-tabscroll aria-label="Sezioni principali del viaggio">
  ${navMain().map(([id,label]) =>
          `<button type="button" data-nv-section="${id}" aria-pressed="${state.section === id}">${icon(id)}<span>${label}</span></button>`).join("")}
  <button type="button" data-nv="nav-more" class="${state.navMoreOpen ? "pv-nv-open" : ""}" aria-expanded="${state.navMoreOpen}" aria-pressed="${navMore(trip).some(([id]) => id === state.section)}">${icon("altro")}<span>Altro</span></button>
  </div>
  <div class="pv-nv-sections pv-nv-nav-desktop" data-nv-tabscroll aria-label="Tutte le sezioni del viaggio">
  ${navOrder(trip).map(([id,label]) =>
          `<button type="button" data-nv-section="${id}" aria-pressed="${state.section === id}">${id==="pronty"?`<img class="pv-nv-cusco-nav" src="./brand/cusco-ghana-192.svg?v=${STAMP}" alt="" aria-hidden="true">`:icon(id)}<span>${label}</span></button>`).join("")}
  </div>
  </nav>
  ${cuscoBubbleHtml()}
  <button type="button" class="pv-nv-topsu" data-nv="torna-su" hidden>↑ Torna su</button>
  </div>`;
  restoreBubble();
  tagIndexTargets();
  restoreCover();
  restoreMap();
  bind();
  if (focusKey && !state.form) {
  const [fk, fv] = focusKey.split(":");
  const sel = fk === "section" ? `[data-nv-section="${fv}"]` : `[data-nv="${fv}"]`;
  root.querySelector(sel)?.focus({ preventScroll: true });
  }
  const freshNav = root.querySelector(".pv-nv-sections");
  if (freshNav) {
  freshNav.scrollLeft = oldNavScroll;
  freshNav.addEventListener("scroll", syncNavMore, { passive: true });
  requestAnimationFrame(syncNavMore);
  }
  if (state._lastNavSection !== state.section) {
  state._lastNavSection = state.section;
  scrollActiveNav();
  }
  if (state.form && state.formScroll) {
  state.formScroll = false;
  const formEl = root.querySelector(".pv-nv-form");
  formEl?.scrollIntoView({ block: "start" });
  formEl?.querySelector("input,select,textarea")?.focus({ preventScroll: true });
  } else if (state.scrollToMap) {
  state.scrollToMap = false;
  const toMap = () => root.querySelector(".pv-nv-map-wrap, .pv-nv-map-empty")
  ?.scrollIntoView({ block: "start" });
  requestAnimationFrame(toMap);
  setTimeout(toMap, 350);
  } else if (state.scrollToContent) {
  state.scrollToContent = false;
  root.querySelector("#pv-nv-content")?.scrollIntoView({ block: "start" });
  }
  if (state.highlightPending && state.highlight) {
  state.highlightPending = false;
  const target = root.querySelector(
        `[data-nv-anchor="${state.highlight.kind}:${CSS.escape(String(state.highlight.id))}"]`);
  if (target) {
  requestAnimationFrame(() => target.scrollIntoView({ block: "center", behavior: "smooth" }));
  setTimeout(() => {
  target.classList.remove("pv-nv-highlight");
  if (state.highlight) state.highlight = null;
  }, 4000);
  } else {
  state.highlight = null;
  }
  }
  if (state.view === "mappa") mountMap(trip, timeline);
  }

  function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function currentMode(trip) {
  return lib.tripPhase(trip, todayIso(), state.modeOverride);
  }
  function coverUrl(trip) {
  const cover = lib.coverForTrip(trip, state.coverAuto);
  if (/^https?:\/\//i.test(cover.src)) return cover.src;
  try { return new URL(cover.src.replace(/^\//, ""), new URL(".", location.href)).href; }
  catch { return cover.src; }
  }
  function coverCreditHtml(trip) {
  const cover = lib.coverForTrip(trip, state.coverAuto);
  const place = lib.coverPlace(trip);
  if (cover.kind === "automatica") {
  const where = [cover.city, cover.country].filter(Boolean).join(", ") || place.label;
  const credit = `Foto di ${where} · Wikimedia Commons${cover.artist ? ` · ${cover.artist}` : ""}${cover.license ? ` · ${cover.license}` : ""}`;
  return `<p class="pv-nv-cover-credit" title="${esc(credit)}">Foto: ${esc(cover.artist || "Wikimedia Commons")}` +
        `${cover.license ? ` · ${esc(cover.license)}` : ""}` +
        `${cover.sourceUrl ? ` · <a href="${esc(cover.sourceUrl)}" target="_blank" rel="noopener">pagina della foto</a>` : ""}</p>`;
  }
  if (state.coverBusy && place.label) {
  return `<p class="pv-nv-cover-credit" role="status">Cerco una foto di ${esc(place.label)}… intanto vedi la copertina di riserva.</p>`;
  }
  if (state.coverError && place.label) {
  return `<p class="pv-nv-cover-credit" role="status">${esc(state.coverError)}</p>`;
  }
  return "";
  }
  function heroHtml(trip, counts) {
  const cover = lib.coverForTrip(trip, state.coverAuto);
  const place = lib.coverPlace(trip);
  const alt = cover.kind === "automatica"
  ? `Foto di ${[cover.city, cover.country].filter(Boolean).join(", ") || place.label || "destinazione del viaggio"}`
  : `Immagine del viaggio ${trip.destination || trip.title || ""}`;
  const reserve = (() => {
  try { return new URL("coast.jpg", new URL(".", location.href)).href; }
  catch { return "coast.jpg"; }
  })();
  return `<section class="pv-nv-hero">
  <img class="pv-nv-hero-img" src="${esc(coverUrl(trip))}" alt="${esc(alt)}"
  fetchpriority="high" decoding="async" data-pv-cover-kind="${esc(cover.kind)}"
  onload="this.classList.add('pv-nv-loaded')"
  onerror="if(this.dataset.fallback){this.classList.add('pv-nv-loaded')}else{this.dataset.fallback='1';this.src='${esc(reserve)}'}">
  <div class="pv-nv-hero-txt">
  <small>${esc(trip.destination || "Il tuo viaggio")} · sei dentro il viaggio</small>
  <h1>${esc(trip.title || "Il tuo viaggio")}</h1>
  <p>${esc([trip.destination, datesLabel(trip)].filter(Boolean).join(" · "))}</p>
  ${(() => { const pr = lib.tripProgress(trip, todayIso()); const nx = lib.nextUpView(trip, todayIso()).next;
  return `<div class="pv-nv-chips"><span class="pv-nv-chip">${esc(pr.label)}</span>
  ${state.weather ? `<span class="pv-nv-chip">${esc(state.weather.place || "")} ${state.weather.temp}° ${esc(state.weather.label || "")}</span>` : ""}
  <span class="pv-nv-chip">${esc(lib.countLabel(counts.stops, "tappa", "tappe"))}</span>
  <span class="pv-nv-chip">${esc(lib.countLabel(counts.bookings, "prenotazione", "prenotazioni"))}</span></div>
  ${pr.known && pr.pct > 0 ? `<div class="pv-nv-progress" role="progressbar" aria-valuenow="${pr.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso del viaggio"><i style="width:${pr.pct}%"></i></div>` : ""}
  `; })()}
  ${coverCreditHtml(trip)}
  </div>
  <button type="button" class="pv-nv-hero-menu-btn" data-nv="hero-menu" aria-expanded="${state.heroMenuOpen}" aria-haspopup="true" aria-label="Azioni viaggio: modifica, condividi, archivia, foto">⋯</button>
  ${state.heroMenuOpen ? `<div class="pv-nv-hero-menu" role="menu" aria-label="Azioni viaggio">
  <button type="button" class="pv-nv-hero-close" data-nv="hero-menu-close">Chiudi ✕</button>
  ${canEdit() ? `<button type="button" role="menuitem" data-nv="edit-trip">Modifica viaggio</button>` : ""}
  <button type="button" role="menuitem" data-nv="share-summary">Condividi riepilogo</button>
  ${canEdit() ? `<button type="button" role="menuitem" data-nv="toggle-archive">${lib.memoriesView(trip).archived ? "Togli dall'archivio" : "Archivia viaggio"}</button>
  <button type="button" role="menuitem" data-nv="cover">Foto copertina</button>
  ${cover.kind !== "scelta" && cover.kind !== "viaggio" ? `<button type="button" role="menuitem" data-nv="cover-another" ${state.coverBusy ? "disabled" : ""}>${state.coverBusy ? "Cerco la foto…" : "Altra foto"}</button>` : ""}
  ${state.coverError ? `<button type="button" role="menuitem" data-nv="cover-retry" ${state.coverBusy ? "disabled" : ""}>Riprova foto</button>` : ""}` : ""}
  </div>` : ""}
  </section>`;
  }
  async function loadCover({ force = false } = {}) {
  const trip = state.data?.trip;
  if (!trip || state.coverBusy) return;
  const place = lib.coverPlace(trip);
  if (!place.queries.length) return;
  const base = lib.coverForTrip(trip, null);
  if (!force && (base.kind === "scelta" || base.kind === "viaggio")) return;
  const cacheKey = `pv-cover-v2:${state.auth?.id || ""}:${place.key}`;
  const cached = readJsonKey(cacheKey);
  if (cached?.cover && cached.placeKey === place.key && lib.validAutoCover(cached.cover, place)) {
  state.coverAuto = lib.validAutoCover(cached.cover, place);
  state.coverAlternatives = Array.isArray(cached.alternatives) ? cached.alternatives : [];
  state.coverPlaceKey = place.key;
  if (!force) { if (state.open && !state.form) render(); return; }
  }
  state.coverBusy = true;
  state.coverError = "";
  if (state.open && !state.form) render();
  try {
  let found = [];
  for (const query of place.queries) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
  const res = await fetch(lib.commonsCoverSearchUrl(query),
  controller ? { signal: controller.signal } : undefined);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("commons");
  found = lib.parseCommonsCovers(json, place);
  } finally {
  if (timer) clearTimeout(timer);
  }
  if (found.length) break;
  }
  if (!found.length) throw new Error("nessuna foto pertinente");
  const fetchedAt = new Date().toISOString();
  const alternatives = found.map((c) => ({ ...c, fetchedAt }));
  const savedChoice = lib.validAutoCover(trip.meta?.coverAuto, place);
  const current = savedChoice && alternatives.some((c) => c.src === savedChoice.src)
  ? savedChoice : alternatives[0];
  state.coverAuto = current;
  state.coverAlternatives = alternatives;
  state.coverPlaceKey = place.key;
  try {
  localStorage.setItem(cacheKey, JSON.stringify({
  placeKey: place.key, cover: current, alternatives, fetchedAt,
  }));
  } catch { /* resta a schermo */ }
  } catch {
  if (!state.coverAuto) {
  state.coverError = "Foto automatica non trovata ora: tocca ⋯ e Riprova foto.";
  }
  } finally {
  state.coverBusy = false;
  if (state.open && !state.form) render();
  }
  }
  const NAV_LABELS = { panoramica: "Panoramica", itinerario: "Itinerario", spese: "Dividi spese", gruppo: "Gruppo", lista: "Lista", cibo: "Cibo", soldi: "Budget", documenti: "Documenti", ricordi: "Ricordi", strumenti: "Strumenti", pronty: "Cusco" };
  const NAV_LABELS_MOBILE = { panoramica: "Home", itinerario: "Piano", lista: "Lista", spese: "Spese" };
  const ghanaTrip = (trip) => /\bghana\b|\baccra\b/i.test([trip?.title, trip?.destination, ...(trip?.stops || []).map((s) => s.title || "")].join(" "));
  async function loadCibo() { if (state.ciboLib) return state.ciboLib; try { state.ciboLib = await importExtraLib("cibo-ghana.mjs"); state.ciboError = ""; } catch { state.ciboError = "Lista cibo non caricata ora. Controlla la connessione e tocca Riprova: i tuoi dati sono al sicuro."; } if (state.open && state.section === "cibo") render(); return state.ciboLib; }
  async function loadVaccini(){if(state.vacciniLib)return state.vacciniLib;try{state.vacciniLib=await importExtraLib("vaccini-ghana.mjs");state.vacciniError="";}catch{state.vacciniError="Vaccini Ghana non caricati ora. Controlla la connessione e tocca Riprova: i tuoi dati sono al sicuro.";}if(state.open&&state.section==="lista")render();return state.vacciniLib;}
  const vacciniDone=()=>{if(state.preview)return state.vacciniPreviewDone||{};try{const x=JSON.parse(localStorage.getItem(`pv-vaccini-ghana-v1:${state.auth?.id||"viaggio"}`)||"{}");return x&&typeof x==="object"&&!Array.isArray(x)?x:{};}catch{return{};}};
  function toggleVaccino(id){const next={...vacciniDone(),[id]:!vacciniDone()[id]};if(state.preview)state.vacciniPreviewDone=next;else{try{localStorage.setItem(`pv-vaccini-ghana-v1:${state.auth?.id||"viaggio"}`,JSON.stringify(next));}catch{}}render();}
  const navMain = () => (lib.NAV_MAIN || ["panoramica", "itinerario", "lista", "spese"])
    .map((id) => [id, NAV_LABELS_MOBILE[id] || NAV_LABELS[id]]);
  function navMore(trip) {
  const ids = [...(lib.NAV_MORE || ["gruppo", "soldi", "documenti", "ricordi", "strumenti", "pronty"])];
  if (trip && ghanaTrip(trip)) ids.unshift("cibo");
  return ids.map((id) => [id, NAV_LABELS[id]]);
  }
  function navOrder(trip) {
  // Desktop: tutte le voci complete, Cusco incluso, in riga/wrap.
  const ids = [...(lib.NAV_MAIN || ["panoramica", "itinerario", "lista", "spese"]), ...navMore(trip).map(([id]) => id)];
  return ids.map((id) => [id, NAV_LABELS[id]]);
  }

  function oggiHtml(trip) {
  const v = lib.todayTrueView(trip, todayIso());
  const pinned = v.pinnedDocs.length
  ? v.pinnedDocs.slice(0, 4).map((d) => d.url
  ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a>`
  : esc(d.title)).join(" · ")
  : "Nessun documento fissato: fissane uno in Documenti e lo ritrovi qui.";
  const rems = v.remindersToday.length
  ? v.remindersToday.slice(0, 4).map((r) =>
        `${esc(r.title)}${r.time ? ` alle ${esc(r.time)}` : ""}${r.overdue ? " (scaduto)" : " (oggi)"}`).join("<br>")
  : "Nessun promemoria per oggi.";
  return `<p><strong>Oggi vero</strong> · ${esc(v.countdown)}</p>
  <div class="pv-nv-today">
  <div class="pv-nv-stat"><small>Prossima tappa</small><strong>${v.nextStop ? esc(v.nextStop.title) : "Nessuna"}</strong>
  <span class="pv-nv-note">${v.nextStop ? esc([v.nextStop.isToday ? "oggi" : dayLabel(v.nextStop.day), v.nextStop.time && `alle ${v.nextStop.time}`].filter(Boolean).join(" ")) : "Nessuna prossima tappa in programma"}</span></div>
  <div class="pv-nv-stat"><small>Spesa di oggi</small><strong>${esc(lib.formatEuroCents(v.spentTodayCents))}</strong>
  <span class="pv-nv-note">${v.expensesTodayCount ? esc(lib.countLabel(v.expensesTodayCount, "spesa registrata", "spese registrate")) : "Nessuna spesa registrata oggi"}</span></div>
  <div class="pv-nv-stat"><small>Prenotazione di oggi</small><strong>${v.bookingToday ? esc(v.bookingToday.title) : "Nessuna"}</strong>
  <span class="pv-nv-note">${v.bookingToday?.time ? `alle ${esc(v.bookingToday.time)}` : "Nessuna prenotazione oggi"}</span></div>
  <div class="pv-nv-stat"><small>Documenti fissati</small><strong>${v.pinnedDocs.length || "Nessuno"}</strong>
  <span class="pv-nv-note">${pinned}</span></div>
  </div>
  <p><strong>Promemoria di oggi:</strong><br>${rems}</p>
  ${notifyHtml()}`;
  }
  function notifyHtml() {
  const perm = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  if (perm === "granted") {
  return `<p class="pv-nv-note">Avvisi attivi su questo telefono: quando apri l'app, i promemoria di oggi con l'ora già passata ti avvisano. A app chiusa iPhone non garantisce l'avviso per questa web app: l'ora resta scritta qui.</p>`;
  }
  if (perm === "unsupported") {
  return `<p class="pv-nv-note">Questo telefono non supporta gli avvisi della web app: i promemoria con l'ora restano scritti qui in Oggi.</p>`;
  }
  return `<div class="pv-nv-row"><button type="button" data-nv="notify-on">Attiva avvisi promemoria su questo telefono</button></div>
  <p class="pv-nv-note">Onestamente: l'avviso parte quando apri l'app (o la riapri dopo l'ora del promemoria). A app chiusa iPhone non garantisce avvisi a ora certa per questa web app.</p>`;
  }
  function checkReminderNotifications(trip) {
  try {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  for (const r of lib.todayTrueView(trip, todayIso()).remindersToday) {
  if (!r.time || r.time > hhmm || state.notifiedReminders[r.id]) continue;
  state.notifiedReminders[r.id] = true;
  new Notification("Promemoria viaggio", { body: `${r.title} · ore ${r.time}` });
  }
  } catch { /* avvisi facoltativi, promemoria resta in Oggi */ }
  }

  function remindersHtml(trip) {
  const rows = lib.prepRemindersView(trip, todayIso());
  const shown = state.showAll.reminders ? rows : rows.slice(0, 12);
  return `<h3 class="pv-nv-h2">Promemoria e scadenze ${vis("soloTu")}</h3>
  ${rows.length ? shown.map((r) => `
  <div class="pv-nv-docrow${highlightClass("promemoria", r.id)}"${anchor("promemoria", r.id)}>
  <button type="button" class="pv-nv-check" style="flex:1;margin:0" data-nv-reminder="${esc(r.id)}" data-kind="${esc(r.kind)}"
  data-done="${r.done}" ${canEdit() && (r.kind === "promemoria" || r.kind === "lista") ? "" : "disabled"} aria-pressed="${r.done}">
  <span class="box">${r.done ? "✓" : ""}</span>
  <span class="t"><strong>${esc(r.title)}</strong><br>
  <span class="pv-nv-note">${esc(r.source)}${r.due ? ` · entro ${esc(dayLabel(r.due))}` : " · senza scadenza"}${r.time ? ` alle ${esc(r.time)}` : ""}${r.overdue ? " · scaduto" : ""}</span></span>
  </button>
  ${canEdit() && r.editable ? `<button type="button" class="pv-nv-pin" data-nv-edit-reminder="${esc(r.id)}">Modifica</button>
  <button type="button" class="pv-nv-pin" data-crud="reminder:delete" data-crud-id="${esc(r.id)}">Cancella</button>` : ""}
  </div>`).join("") + showAllButton("reminders", rows.length, 12, "promemoria")
  : `<p class="pv-nv-note">Nessuna scadenza in lista, documenti o risparmio. Aggiungi un promemoria con la sua data.</p>`}
  ${canEdit() ? `<div class="pv-nv-row"><button type="button" data-nv="add-reminder">+ Aggiungi promemoria</button></div>` : ""}`;
  }

  function weatherHtml(trip) {
  const target = lib.weatherTarget(trip);
  if (!target) return "";
  const w = state.weather;
  const link = `https://www.google.com/search?q=${encodeURIComponent(`meteo ${target.place}`)}`;
  if (w) {
  const when = w.fetchedAt ? safeDateTime(w.fetchedAt) : "";
  return `<section class="pv-nv-sheet" aria-label="Meteo di oggi">
  <h3>Meteo di oggi a ${esc(w.place || target.place)}: ${esc(w.label)}, ${w.temp}°</h3>
  ${w.days?.length ? `<p>${esc(dayLabel(w.days[0].day))}: ${esc(w.days[0].label)}${w.days[0].min != null && w.days[0].max != null ? ` ${w.days[0].min}°–${w.days[0].max}°` : ""}</p>` : ""}
  <details class="pv-nv-fold"><summary>Dettagli meteo <span class="pv-nv-fold-sum">fonte e prossimi giorni</span></summary>
  <p class="pv-nv-note">Fonte Open-Meteo (gratis, senza chiave)${w.time ? ` · misura ${esc(w.time.replace("T", " alle "))}` : ""}${when ? ` · scaricato ${esc(when)}` : ""}${navigator.onLine === false ? " · senza connessione: è l'ultimo meteo salvato, controlla la data" : ""}.</p>
  ${w.days?.length ? `<p>${w.days.map((d) => `${esc(dayLabel(d.day))}: ${esc(d.label)}${d.min != null && d.max != null ? ` ${d.min}°–${d.max}°` : ""}`).join("<br>")}</p>` : ""}
  </details>
  <div class="pv-nv-row"><button type="button" data-nv="weather-retry" ${state.weatherBusy ? "disabled" : ""}>${state.weatherBusy ? "Aggiorno…" : "Aggiorna meteo"}</button>
  <a href="${esc(link)}" target="_blank" rel="noopener">Meteo sul web</a></div>
  </section>`;
  }
  return `<section class="pv-nv-sheet" aria-label="Meteo di oggi">
  <h3>Meteo di oggi a ${esc(target.place)}</h3>
  <p>${state.weatherBusy ? "Sto scaricando il meteo vero da Open-Meteo…"
  : state.weatherError || "Meteo non disponibile ora: non invento temperature."}</p>
  <div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv="weather-retry" ${state.weatherBusy ? "disabled" : ""}>Riprova</button>
  <a href="${esc(link)}" target="_blank" rel="noopener">Meteo sul web</a></div>
  </section>`;
  }

  async function loadWeather() {
  const trip = state.data?.trip;
  if (!trip || state.weatherBusy) return;
  const target = lib.weatherTarget(trip);
  if (!target) return;
  const cacheKey = `pv-weather:${state.auth?.id || ""}`;
  if (!state.weather) state.weather = readJsonKey(cacheKey);
  if (navigator.onLine === false) {
  if (!state.weather) state.weatherError = "Senza connessione e nessun meteo salvato: non invento temperature.";
  return;
  }
  state.weatherBusy = true;
  try {
  let { lat, lng } = target;
  if (lat == null) {
  const geoRes = await fetch(lib.openMeteoGeocodeUrl(target.place));
  const geo = await geoRes.json().catch(() => ({}));
  const first = geo?.results?.[0];
  if (!first) throw new Error("luogo");
  lat = first.latitude; lng = first.longitude;
  }
  const res = await fetch(lib.openMeteoForecastUrl(lat, lng));
  const json = await res.json().catch(() => ({}));
  const parsed = lib.parseWeather(json, target.place, new Date().toISOString());
  if (!parsed) throw new Error("meteo");
  state.weather = parsed;
  state.weatherError = "";
  try { localStorage.setItem(cacheKey, JSON.stringify(parsed)); } catch { /* resta a schermo */ }
  } catch {
  if (!state.weather) {
  state.weatherError = "Meteo non disponibile ora (Open-Meteo non ha risposto): non invento temperature. Tocca Riprova o apri il meteo sul web.";
  }
  } finally {
  state.weatherBusy = false;
  if (state.open && !state.form) render();
  }
  }

  function searchHtml(trip) {
  const q = state.searchQuery;
  const results = q.trim().length >= 2 ? lib.searchTrip(trip, q, 30, { personalFiles: personalFiles() }) : [];
  return `<div class="pv-nv-search" role="search">
  <label class="pv-nv-note" for="pv-nv-search-input"><strong>Cerca nel viaggio</strong>: tappe, spese, documenti, lista, compagni, votazioni, luoghi, frasi, promemoria, ricordi e note</label>
  <input id="pv-nv-search-input" type="search" autocomplete="off" placeholder="Es. hotel, cena, passaporto…"
  value="${esc(q)}" data-nv-search>
  ${q.trim().length >= 2 ? (results.length
  ? `<p class="pv-nv-note" role="status">${results.length} ${results.length === 1 ? "risultato" : "risultati"}: tocca per andare alla voce, la evidenzio.</p>` + results.map((r) => `<button type="button" class="pv-nv-card" data-nv-result="${esc(r.section)}|${esc(r.kind)}|${esc(r.id)}">
  <span class="pv-nv-kind">${esc(r.label)}</span><strong>${esc(r.title)}</strong>
  ${r.detail ? `<span class="pv-nv-meta">${esc(r.detail)}</span>` : ""}</button>`).join("")
  : `<p class="pv-nv-note">Nessun risultato per «${esc(q)}» nel viaggio.</p>`) : ""}
  </div>`;
  }

  function phrasesHtml(trip) {
  const phrases = lib.usefulPhrasesView(trip);
  return `<h3 class="pv-nv-h2" id="pv-nv-doc-frasi">Frasi utili ${vis("gruppo")}</h3>
  <p class="pv-nv-note">Frasi salvate da te nel viaggio: restano qui anche senza connessione.</p>
  ${phrases.length ? phrases.map((f) => `<div class="pv-nv-docrow${highlightClass("frase", f.id)}"${anchor("frase", f.id)}>
  <div class="pv-nv-card" role="article"><strong>${esc(f.text)}</strong>
  ${f.meaning ? `<span class="pv-nv-meta">${esc(f.meaning)}</span>` : ""}</div>
  ${canEdit() ? `<button type="button" class="pv-nv-pin" data-nv-edit-phrase="${esc(f.id)}">Modifica</button>
  <button type="button" class="pv-nv-pin" data-crud="phrase:delete" data-crud-id="${esc(f.id)}">Cancella</button>` : ""}
  </div>`).join("")
  : `<div class="pv-nv-empty"><strong>Nessuna frase salvata.</strong><br>Aggiungi ad esempio «Grazie» e «Dov'è…?» nella lingua del posto.</div>`}
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-primary" data-nv="add-phrase">+ Aggiungi frase</button></div>` : ""}`;
  }

  /* ---------- Cusco nuovo: Idee / Chiedi / Lingua, dentro il viaggio ---------- */
  function prontyHtml(trip) {
  const tab = state.prontyTab;
  const lang = lib.prontyLanguage(trip.destination || trip.title || "");
  const tabs = [["idee", "Idee"], ["chiedi", "Chiedi"], ["lingua", "Lingua"]]
  .map(([id, label]) => `<button type="button" data-nv-pronty-tab="${id}" aria-pressed="${tab === id}">${label}</button>`).join("");
  let body = "";
  if (tab === "idee") {
  if (state.prontyBusy) body = `<p class="pv-nv-note" role="status">Cerco luoghi veri intorno a ${esc(trip.destination || "la destinazione")}…</p>`;
  else if (state.prontyError) body = `<div class="pv-nv-error" role="alert">${esc(state.prontyError)}<br><button type="button" data-nv="pronty-retry">Riprova</button></div>`;
  else if (!state.prontyIdeas) body = `<p class="pv-nv-note">Tocca «Cerca idee» e ti propongo luoghi veri intorno a ${esc(trip.destination || "la destinazione")}.</p>
  <div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv="pronty-retry">Cerca idee</button></div>`;
  else if (!state.prontyIdeas.length) body = `<div class="pv-nv-empty">Nessun luogo trovato qui intorno. Riprova più tardi o aggiungi una tappa a mano in Itinerario.</div>`;
  else body = `<p class="pv-nv-note">Solo visite intorno a <strong>${esc(trip.destination || "")}</strong>: niente banche, ministeri, strade, uffici, scuole, ospedali o stazioni. Aggiungi solo quelle che vuoi: il giorno lo decidi dopo in Itinerario.</p>
  ${state.prontyIdeas.map((idea) => `<div class="pv-nv-idea" data-already="${idea.already}">
  ${idea.photo ? `<img class="pv-nv-idea-photo" src="${esc(idea.photo)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""}
  <span><strong>${esc(idea.title)}</strong>
  <span class="pv-nv-meta">${esc([idea.kindLabel, idea.distanceLabel, "giorno da decidere", idea.already ? "già in itinerario" : ""].filter(Boolean).join(" · "))}</span>
  ${idea.description ? `<span class="pv-nv-meta pv-nv-idea-desc">${esc(idea.description)}</span>` : ""}</span>
  ${canEdit() && !idea.already ? `<button type="button" class="pv-nv-primary" data-nv-idea-add="${esc(idea.id)}">+ Aggiungi all'itinerario (Gruppo)</button>` : ""}
  </div>`).join("")}
  <div class="pv-nv-row"><button type="button" data-nv="pronty-retry">Cerca di nuovo</button></div>
  ${canEdit() ? "" : `<p class="pv-nv-note">Stai guardando in sola lettura: puoi leggere le idee, ma non aggiungerle.</p>`}`;
  } else if (tab === "chiedi") {
  const chips = ["Posti da vedere giorno per giorno", "Dove mangiare di tipico?", "Cosa mettere in valigia?", "Consigli pratici per oggi"]
  .map((q) => `<button type="button" class="pv-nv-chip-btn" data-nv-pronty-q="${esc(q)}">${esc(q)}</button>`).join("");
  body = `<div class="pv-nv-row" style="margin:0 0 10px"><button type="button" class="pv-nv-primary" data-nv="cusco-hello">Chiedi un saluto a Cusco</button></div>
  <div class="pv-nv-choice">${chips}</div>
  ${state.prontyChat.length ? state.prontyChat.map((m) =>
          `<div class="pv-nv-bubble" data-who="${m.role === "user" ? "tu" : "pronty"}">${esc(m.content)}</div>`).join("")
  : `<div class="pv-nv-bubble" data-who="pronty">Ciao! Sono Cusco, dentro il tuo viaggio a ${esc(trip.destination || "destinazione")}. Chiedimi idee, valigia, spese o consigli pratici.</div>`}
  ${state.prontyChatBusy ? `<p class="pv-nv-note" role="status">Cusco sta pensando…</p>` : ""}
  <form class="pv-nv-form" data-nv-pronty-chat>
  <label for="pv-nv-pronty-input">Scrivi a Cusco</label>
  <input id="pv-nv-pronty-input" name="q" type="text" autocomplete="off" placeholder="Es. Dove mangiare di tipico?">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary" ${state.prontyChatBusy ? "disabled" : ""}>Invia</button></div>
  </form>`;
  } else {
  const situations = [["essential", "Essenziali"], ["food", "Ristorante"], ["directions", "Direzioni"], ["emergency", "Emergenza"]]
  .map(([id, label]) => `<button type="button" data-nv-pronty-sit="${id}" aria-pressed="${state.prontySituation === id}">${label}</button>`).join("");
  const localBook = lib.PRONTY_PHRASEBOOK[lang.code] || null;
  const phrases = (state.prontyPhrases || localBook || []).filter((f) => f.situation === state.prontySituation);
  body = `<p class="pv-nv-note">${lang.home
  ? "Sei in Italia: la lingua del posto è l'italiano. Qui sotto trovi frasi utili e la traduzione verso un'altra lingua."
  : `Frasi da dire in <strong>${esc(lang.name)}</strong> a ${esc(trip.destination || "destinazione")}. Tocca «Ascolta» per la pronuncia.`}</p>
  <div class="pv-nv-choice">${situations}</div>
  ${state.prontyPhraseNote ? `<p class="pv-nv-note" role="status">${esc(state.prontyPhraseNote)}</p>
  <div class="pv-nv-row"><button type="button" data-nv="pronty-phrases-retry">Riprova traduzioni</button></div>` : ""}
  ${phrases.length ? phrases.map((f) => `<div class="pv-nv-phrase">
  <strong lang="${esc(lang.code)}">${esc(f.local)}</strong>
  <span class="pv-nv-meta">${esc(f.it)}</span>
  <div class="pv-nv-row"><button type="button" data-nv-pronty-speak="${esc(f.local)}">Ascolta</button>
  <button type="button" data-nv-pronty-copy="${esc(f.local)}">Copia</button></div>
  </div>`).join("")
  : `<p class="pv-nv-note">Preparo il frasario… se la rete non risponde, riprovo da solo.</p>
  <div class="pv-nv-row"><button type="button" data-nv="pronty-phrases-retry">Riprova traduzioni</button></div>`}
  <form class="pv-nv-form" data-nv-pronty-translate>
  <label for="pv-nv-pronty-tr">Come si dice in ${esc(lang.name)}…</label>
  <input id="pv-nv-pronty-tr" name="text" type="text" autocomplete="off" placeholder="Es. Dove posso comprare l'acqua?">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">Traduci</button></div>
  </form>
  ${state.prontyTranslated ? `<div class="pv-nv-phrase"><strong lang="${esc(lang.code)}">${esc(state.prontyTranslated)}</strong>
  <div class="pv-nv-row"><button type="button" data-nv-pronty-speak="${esc(state.prontyTranslated)}">Ascolta</button>
  <button type="button" data-nv-pronty-copy="${esc(state.prontyTranslated)}">Copia</button></div></div>` : ""}
  ${state.prontyTranslateError ? `<p class="pv-nv-note" role="alert">${esc(state.prontyTranslateError)}</p>` : ""}`;
  }
  return `<section aria-label="Cusco">
  <div class="pv-nv-sheet">
  <div class="pv-nv-pronty-head">
  <span class="pv-nv-cusco pv-nv-cusco-head" data-mood="${cuscoMood()}" aria-hidden="true"><span class="pv-nv-cusco-ring">${cuscoCharacterHtml("head")}</span></span>
  <div><h3>Cusco</h3><p class="pv-nv-note" style="margin:2px 0 0">${state.cuscoHello ? esc(state.cuscoHello) : `Ciao Andrea! Sono Cusco, dentro il tuo viaggio a ${esc(trip.destination || "destinazione")}. Scegli Idee, Chiedi o Lingua.`}</p></div>
  </div>
  <div class="pv-nv-tabs" role="group" aria-label="Schede di Cusco">${tabs}</div>
  ${body}
  <div class="pv-nv-row"><button type="button" data-nv="pronty-close">← Torna a ${esc(NAV_LABELS[state.prontyReturn] || "Itinerario")}</button></div>
  </div>
  </section>`;
  }
  function openPronty(tab = "idee", prompt = "") {
  if (state.section !== "pronty") state.prontyReturn = state.section || "strumenti";
  state.navMoreOpen = false;
  state.section = "pronty";
  state.prontyTab = ["idee", "chiedi", "lingua"].includes(tab) ? tab : "idee";
  state.form = null;
  state.scrollToContent = true;
  render();
  if (state.prontyTab === "idee" && !state.prontyIdeas && !state.prontyBusy) void loadProntyIdeas();
  if (state.prontyTab === "lingua" && !state.prontyPhrases && !state.prontyPhraseBusy) void loadProntyPhrases();
  if (prompt) void askPronty(prompt);
  }
  async function prontyGeocode(q) {
  try {
  const res = await fetch(`/api/places?scope=destination&q=${encodeURIComponent(q)}`);
  const data = await res.json().catch(() => ({}));
  const place = (data.places || []).find((x) => x.lat != null && x.lng != null);
  if (place) return { lat: Number(place.lat), lng: Number(place.lng) };
  } catch { /* provo Photon */ }
  const photon = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=default`,
  { signal: AbortSignal.timeout(12000) }).then((r) => r.json());
  for (const f of photon.features || []) {
  const c = f.geometry?.coordinates || [];
  if (Number.isFinite(Number(c[1])) && Number.isFinite(Number(c[0]))) return { lat: Number(c[1]), lng: Number(c[0]) };
  }
  throw new Error("Non trovo coordinate per la destinazione. Controlla il nome della destinazione e tocca Riprova.");
  }
  async function loadProntyIdeas() {
  const trip = state.data?.trip;
  if (!trip || state.prontyBusy) return;
  state.prontyBusy = true; state.prontyError = "";
  if (state.section === "pronty") render();
  try {
  const dest = String(trip.destination || trip.title || "").trim();
  if (!dest) throw new Error("Scrivi prima la destinazione del viaggio: senza, Cusco non sa dove cercare.");
  const center = await prontyGeocode(dest);
  let items = [];
  for (const host of ["it.wikipedia.org", "en.wikipedia.org"]) {
  try {
  // Query arricchita: geosearch + foto (pageimages) + estratto +
  // coordinate in una sola richiesta; il filtro visite e' in lib.
  const url = `https://${host}/w/api.php?action=query&generator=geosearch&ggscoord=${center.lat}|${center.lng}&ggsradius=10000&ggslimit=30&prop=pageimages|extracts|coordinates&piprop=thumbnail&pithumbsize=400&exintro=1&explaintext=1&exsentences=2&format=json&origin=*`;
  const data = await fetch(url, { signal: AbortSignal.timeout(15000) }).then((r) => r.json());
  const pages = Object.values(data?.query?.pages || {})
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  items = pages.map((pg) => ({
  title: pg.title, lat: pg.coordinates?.[0]?.lat, lon: pg.coordinates?.[0]?.lon,
  kind: "attraction", description: pg.extract || "", photo: pg.thumbnail?.source || "",
  }));
  if (items.length) break;
  } catch { /* altra lingua */ }
  }
  if (!items.length) {
  const res = await fetch(`/api/pois?lat=${encodeURIComponent(center.lat)}&lng=${encodeURIComponent(center.lng)}&radius=10000`,
  { cache: "no-store", signal: AbortSignal.timeout(30000) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Ricerca luoghi non disponibile ora. Controlla la connessione e tocca Riprova.");
  items = (Array.isArray(data.elements) ? data.elements : []).map((el) => ({
  title: el.tags?.name || el.tags?.["name:it"] || el.tags?.["name:en"],
  lat: el.lat ?? el.center?.lat, lon: el.lon ?? el.center?.lon,
  kind: el.tags?.tourism || el.tags?.historic || el.tags?.leisure || el.tags?.amenity || "luogo",
  description: el.tags?.description || el.tags?.["description:it"] || "",
  photo: /^https:\/\//i.test(el.tags?.image || "") ? el.tags.image : "",
  address: [el.tags?.["addr:street"], el.tags?.["addr:housenumber"]].filter(Boolean).join(" "),
  }));
  }
  state.prontyCenter = center;
  state.prontyIdeas = lib.prontyIdeasView(trip, items, center);
  state.prontySelected = {}; // nessuna preselezione: sceglie Andrea
  if (!state.prontyIdeas.length) state.prontyError = "Nessun luogo trovato qui intorno. Tocca Riprova o aggiungi una tappa a mano in Itinerario.";
  } catch (err) {
  state.prontyError = err?.message?.includes("Riprova") ? err.message
  : "Non riesco a cercare idee ora. Controlla la connessione e tocca Riprova: i tuoi dati sono al sicuro.";
  } finally {
  state.prontyBusy = false;
  if (state.open && state.section === "pronty") render();
  }
  }
  async function askPronty(text) {
  const q = String(text || "").trim();
  if (!q || state.prontyChatBusy) return;
  const trip = state.data?.trip || {};
  state.prontyChat = [...state.prontyChat, { role: "user", content: q }];
  state.prontyChatBusy = true;
  render();
  let reply = "";
  try {
  const messages = [
  { role: "system", content: `Sei Cusco, aiuto viaggio in italiano semplice. Viaggio: ${trip.title || ""}, destinazione ${trip.destination || ""}, date ${trip.start || ""} ${trip.end || ""}, tappe ${(trip.stops || []).map((x) => x.title).slice(0, 20).join(", ")}. Rispondi breve e concreto, senza inventare prenotazioni o prezzi certi.` },
  ...state.prontyChat.slice(-10).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
  ];
  for (const model of ["openai", "openai-fast"]) {
  try {
  const res = await fetch("https://text.pollinations.ai/openai", {
  method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify({ model, messages, temperature: 0.65 }),
  signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) continue;
  const data = await res.json().catch(() => ({}));
  reply = String(data?.choices?.[0]?.message?.content || "").trim()
  .replace(/```[\s\S]*?```/g, "").replace(/\*\*([^*]+)\*\*/g, "$1").trim();
  if (reply) break;
  } catch { /* modello successivo, poi risposta locale */ }
  }
  } catch { reply = ""; }
  if (!reply) reply = lib.prontyLocalReply(trip, q) +
      "\n\n(Cusco online non ha risposto ora: questa è una risposta dai tuoi dati veri. Riprova tra un attimo per consigli più ricchi.)";
  state.prontyChat = [...state.prontyChat, { role: "assistant", content: reply }]; state.cuscoMood = "happy";
  state.prontyChatBusy = false;
  if (state.open && state.section === "pronty") render();
  }
  async function loadProntyPhrases() {
  const trip = state.data?.trip;
  if (!trip || state.prontyPhraseBusy) return;
  const lang = lib.prontyLanguage(trip.destination || trip.title || "");
  // Frasario locale (en/fr/es/de/pt/it): subito, anche senza rete.
  if (lib.PRONTY_PHRASEBOOK[lang.code]) {
  state.prontyPhrases = lib.PRONTY_PHRASEBOOK[lang.code];
  state.prontyPhraseNote = "";
  return;
  }
  state.prontyPhraseBusy = true;
  if (state.section === "pronty") render();
  const out = [];
  for (const seed of lib.PRONTY_PHRASE_SEEDS) {
  let local = "";
  for (let attempt = 0; attempt < 3 && !local; attempt++) {
  if (attempt) await new Promise((r) => setTimeout(r, 600 * attempt));
  try {
  const data = await fetch(lib.prontyTranslateUrl(seed.it, lang.pair),
  { signal: AbortSignal.timeout(12000) }).then((r) => r.json());
  local = lib.prontyParseTranslation(data);
  } catch { /* retry automatico */ }
  }
  if (local) out.push({ local, it: seed.it, situation: seed.situation });
  }
  if (out.length === lib.PRONTY_PHRASE_SEEDS.length) {
  state.prontyPhrases = out; state.prontyPhraseNote = "";
  } else if (out.length) {
  const have = new Set(out.map((f) => f.it));
  const fill = lib.PRONTY_PHRASEBOOK.en.filter((f) => !have.has(f.it));
  state.prontyPhrases = [...out, ...fill];
  state.prontyPhraseNote = "Alcune frasi sono in inglese per ora: tocca «Riprova traduzioni» quando torna la rete.";
  } else {
  // Rete giu': frasi base in inglese, nessun errore bloccante.
  state.prontyPhrases = lib.PRONTY_PHRASEBOOK.en;
  state.prontyPhraseNote = "Senza connessione ti mostro le frasi base in inglese: tocca «Riprova traduzioni» quando torna la rete.";
  }
  state.prontyPhraseBusy = false;
  if (state.open && state.section === "pronty") render();
  }
  function speakPronty(text) {
  const lang = lib.prontyLanguage(state.data?.trip?.destination || "");
  try {
  if (!window.speechSynthesis) throw new Error("no");
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(String(text || ""));
  utter.lang = lang.speech; utter.rate = 0.92;
  window.speechSynthesis.speak(utter);
  } catch {
  state.notice = "Sintesi vocale non disponibile su questo dispositivo: leggi la frase qui sopra.";
  render();
  }
  }

  function appearanceHtml() {
  const dest = document.documentElement.dataset.pvDest || "";
  return `<h3 class="pv-nv-h2" id="pv-nv-tools-aspetto">Aspetto</h3>
  <section class="pv-nv-sheet" aria-label="Aspetto">
  <p><strong>Tema destinazione:</strong> ${dest && dest !== "default"
  ? "attivo per questa destinazione, colori e copertina lo seguono."
  : "segue la destinazione del viaggio quando c'è un tema dedicato."}</p>
  <p><strong>Chiaro o scuro</strong></p>
  <div class="pv-nv-choice" role="group" aria-label="Tema chiaro scuro automatico">
  ${[["system", "Automatico (segue il dispositivo)"], ["light", "Chiaro"], ["dark", "Scuro"]].map(([m, label]) =>
            `<button type="button" data-nv-theme="${m}" aria-pressed="${themeMode() === m}">${label}</button>`).join("")}
  </div>
  <p><strong>Grandezza del testo</strong></p>
  <div class="pv-nv-choice" role="group" aria-label="Grandezza del testo">
  ${Object.entries(TEXT_SIZES).map(([k, [label]]) =>
            `<button type="button" data-nv-text="${k}" aria-pressed="${textSize() === k}">${label}</button>`).join("")}
  </div>
  <p class="pv-nv-note">Valgono per tutta l'app, subito, senza uscire dal viaggio.</p>
  </section>`;
  }

  function accountHtml(trip) {
  const session = readJsonKey("viavia-account-v1");
  const trial = lib.trialIsActive(session, readJsonKey("pv-trial-v1"));
  const name = session?.user?.displayName || session?.user?.username || "";
  const role = state.data?.personalRole === "viewer"
  ? "Invito personale in sola lettura: leggi e voti, non modifichi."
  : state.data?.personalRole === "editor"
  ? "Invito personale con modifica: programma e spese."
  : "Questo viaggio è tuo: puoi modificare tutto e gestire inviti e compagni.";
  return `<h3 class="pv-nv-h2">Account e impostazioni</h3>
  <section class="pv-nv-sheet" aria-label="Account e impostazioni">
  <p><strong>${trial ? "Prova senza account" : name ? `Account: ${esc(name)}` : "Account"}</strong></p>
  <p>${trial
  ? "Stai provando senza account: i viaggi sono salvati solo su questo telefono."
  : "Sei dentro con il tuo account."} ${esc(role)}</p>
  <p class="pv-nv-note">Salvataggio ora: <strong>${esc(state.saveLabel)}</strong>.
  Tema e grandezza testo sono qui sotto, senza uscire dal viaggio.
  Profilo e password restano fuori dal viaggio, in «Altro» dalla lista viaggi:
  qui dentro non li cambio per non farti perdere il posto.</p>
  </section>
  ${appearanceHtml()}
  <h3 class="pv-nv-h2">Viaggio</h3>
  <section class="pv-nv-sheet" aria-label="Dati del viaggio">
  <p><strong>${esc(trip.title || "Il tuo viaggio")}</strong><br>
  ${esc([trip.destination, datesLabel(trip)].filter(Boolean).join(" · "))}</p>
  ${canEdit() ? `<div class="pv-nv-row"><button type="button" data-nv="edit-trip">Modifica titolo, destinazione e date</button></div>`
  : `<p class="pv-nv-note">Sola lettura: titolo e date non si cambiano da qui.</p>`}
  </section>`;
  }

  function templatesHtml(trip) {
  const saved = savedTemplates();
  const row = (t, mine) => `<div class="pv-nv-card" role="article"><strong>${esc(t.title)}</strong>
  <span class="pv-nv-meta">${esc([t.destination, t.days ? `${t.days} giorni` : "",
  t.checklist?.length ? `${t.checklist.length} voci lista` : "",
  t.stops?.length ? `${t.stops.length} tappe` : "",
  t.preventivoLines?.length ? `${t.preventivoLines.length} voci preventivo` : ""].filter(Boolean).join(" · "))}</span>
  ${t.notes ? `<span class="pv-nv-meta">${esc(t.notes)}</span>` : ""}
  ${canEdit() ? `<span class="pv-nv-crud">
  <button type="button" data-nv-template="${esc(t.id)}" data-nv-template-mine="${mine ? "1" : ""}">Usa in questo viaggio</button>
  ${mine ? `<button type="button" data-nv-template-del="${esc(t.id)}">Cancella modello</button>` : ""}
  </span>` : ""}</div>`;
  return `<h3 class="pv-nv-h2" id="pv-nv-tools-modelli">Modelli viaggio</h3>
  <p class="pv-nv-note">Usare un modello unisce tappe, lista e voci preventivo a questo viaggio senza cancellare niente: i doppioni vengono saltati e dopo puoi annullare.</p>
  ${lib.BUILTIN_TEMPLATES.map((t) => row(t, false)).join("")}
  <h3 class="pv-nv-h2">I tuoi modelli ${vis("telefono")}</h3>
  ${saved.length ? saved.map((t) => row(t, true)).join("")
  : `<div class="pv-nv-empty">Nessun modello tuo ancora. Salva questo viaggio come modello: restano tappe, lista e preventivo, senza spese né compagni.</div>`}
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-primary" data-nv="save-template">Salva questo viaggio come modello</button></div>` : ""}`;
  }

  function toolsHtml(trip) {
  const v = lib.toolsView(trip);
  const counts = lib.tripCounts(trip);
  return `<h3 class="pv-nv-h2">Strumenti del viaggio</h3>
  <div class="pv-nv-tre" aria-label="Gruppi di strumenti">
  <button type="button" data-nv-tooljump="aspetto"><strong>Aspetto</strong><span>Automatico, chiaro, scuro e testo.</span></button>
  <button type="button" data-nv-next="documenti"><strong>Offline e copie</strong><span>Prepara senza rete e salva copie.</span></button>
  <button type="button" data-nv-tooljump="modelli"><strong>Modelli</strong><span>Riusa un viaggio senza spese e compagni.</span></button>
  </div>
  <p class="pv-nv-note"><strong>Dati e condivisione:</strong> qui sotto vedi cosa è Solo tu, Gruppo o Solo questo telefono.</p>
  ${searchHtml(trip)}
  <section class="pv-nv-sheet"><h3>🧭 Esplora</h3>
  <p>Idee per ${esc(trip.destination || "la destinazione")} dai tuoi dati: ${esc(lib.countLabel(counts.stops, "tappa", "tappe"))} già in programma. Chiedi a Cusco cosa aggiungere, oppure tocca «Aggiungi all'itinerario (Gruppo)» su un luogo salvato qui sotto: diventa una tappa del gruppo e il luogo salvato resta.</p>
  <div class="pv-nv-row"><button type="button" data-nv-next="itinerario">Apri Itinerario</button></div></section>
  <h3 class="pv-nv-h2">Luoghi salvati ${vis("gruppo")}</h3>
  ${v.places.length ? v.places.map((pl) => `<div class="pv-nv-card${highlightClass("luogo", pl.id)}" role="article"${anchor("luogo", pl.id)}><strong>${esc(pl.title)}</strong>
  ${pl.detail ? `<span class="pv-nv-meta">${esc(pl.detail)}</span>` : ""}
  ${pl.url ? `<span class="pv-nv-meta"><a href="${esc(pl.url)}" target="_blank" rel="noopener">Apri luogo</a></span>` : ""}
  ${canEdit() ? `<span class="pv-nv-crud">
  <button type="button" data-nv-place-add="${esc(pl.id)}">+ Aggiungi all'itinerario (Gruppo)</button>
  <button type="button" data-crud="place:edit" data-crud-id="${esc(pl.id)}" data-crud-source="${esc(pl.sourceKey)}">Modifica</button>
  <button type="button" data-crud="place:delete" data-crud-id="${esc(pl.id)}" data-crud-source="${esc(pl.sourceKey)}">Cancella</button>
  </span>` : ""}</div>`).join("")
  : `<div class="pv-nv-empty">${cuscoStickerHtml("map")}Nessun luogo salvato. Salva un posto da non perdere.</div>`}
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-primary" data-nv="add-place">+ Salva un luogo</button></div>` : ""}
  <h3 class="pv-nv-h2">📝 Note del viaggio ${vis("gruppo")}</h3>
  ${v.notesList.length ? v.notesList.map((n) => `<section class="pv-nv-sheet${highlightClass("nota", n.id)}"${anchor("nota", n.id)}><p>${esc(n.text)}</p>
  ${crudButtons("note", n.id)}</section>`).join("")
  : `<div class="pv-nv-empty">${cuscoStickerHtml("think")}Nessuna nota ancora.</div>`}
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" data-nv="add-note">+ Aggiungi nota</button></div>` : ""}
  ${personalNotes().length ? `<h3 class="pv-nv-h2">Note personali ${vis("telefono")}</h3>` +
  personalNotes().map((n) => `<section class="pv-nv-sheet"><p>${esc(n.text)}</p>
  ${canEdit() ? `<span class="pv-nv-crud"><button type="button" data-nv-del-personal-note="${esc(n.id)}">Cancella</button></span>` : ""}</section>`).join("") : ""}
  ${accountHtml(trip)}
  <section class="pv-nv-sheet"><h3>Attività del viaggio</h3>
  <p>${esc(lib.countLabel(counts.stops, "tappa", "tappe"))} · ${esc(lib.countLabel(counts.bookings, "prenotazione", "prenotazioni"))} · ${esc(lib.countLabel(counts.expenses, "spesa", "spese"))} · ${esc(lib.countLabel(counts.checklist, "voce lista", "voci lista"))} · ${esc(lib.countLabel(counts.members, "compagno", "compagni"))}. Tutto qui, in un posto solo.</p></section>
  ${templatesHtml(trip)}
  <section class="pv-nv-sheet"><h3>Dati e condivisione</h3>
  <p>Versione <strong>20261229c</strong>. Sito principale: <strong>Vercel</strong>; GitHub Pages è lo specchio con la stessa versione; Netlify tiene le funzioni server e la sua pagina può restare indietro.</p>
  <p>${vis("telefono")} lista e valigia, budget, documenti e pin personali, prenotazioni e note personali, i tuoi modelli. ${vis("soloTu")} risparmio, assicurazione, promemoria tuoi e consigli reflusso sul cibo: non vengono mandati agli invitati. ${vis("gruppo")} tappe, prenotazioni del viaggio, spese, preventivo, compagni, documenti condivisi, note del viaggio, ricordi, lista cibo in Ghana con consigli generali e vaccini Ghana in Lista.</p>
  <p class="pv-nv-note">I tuoi dati non si cancellano mai senza conferma e anteprima. Se vedi una versione vecchia, chiudi e riapri l'app: non rimuoverla e riaggiungerla.</p>
  </section>
  <section class="pv-nv-sheet"><h3>Importa da file</h3>
  <p>Copia Pronti? VIA! (.json) o foglio .csv di spese/tappe: prima vedi l'anteprima con conteggi e conflitti, poi scegli tu. Niente viene scritto prima.</p>
  <div class="pv-nv-row"><button type="button" data-nv-next="documenti">Vai a Copie e import</button></div>
  </section>`;
  }
  function noteFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? lib.toolsView(trip).notesList.find((n) => String(n.id) === String(state.form.id)) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="note" aria-label="${editing ? "Modifica nota" : "Aggiungi nota"}">
  <h3>${editing ? "Modifica nota" : "Nuova nota"}</h3>
  <label for="pv-nv-note-text">La tua nota</label>
  <textarea id="pv-nv-note-text" name="text" rows="6" maxlength="20000" required>${esc(editing?.text || "")}</textarea>
  ${editing ? `<p>${vis("gruppo")} Nota del viaggio: la vedono gli invitati.</p>`
  : lib.scopeChoiceHtml({ personalNote: "Solo questo telefono: il gruppo non la vede.",
  sharedNote: "Nota del viaggio: la vedono gli invitati." })}
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">${editing ? "Salva modifiche" : "Salva nota"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div></form>`;
  }
  function diaryFormHtml(trip) {
  const view = lib.memoriesView(trip);
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="diary" aria-label="Modifica diario">
  <h3>Diario del viaggio ${vis("gruppo")}</h3>
  <label for="pv-nv-diary-text">Com'è andata?</label>
  <textarea id="pv-nv-diary-text" name="text" rows="7" maxlength="20000">${esc(view.diary)}</textarea>
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">Salva diario</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div></form>`;
  }
  function documentFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? lib.documentsView(trip).all.find((d) => d.key === String(state.form.id) &&
  d.sourceKey === String(state.form.source || "")) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="document" aria-label="${editing ? "Modifica documento" : "Aggiungi documento o link"}">
  <h3>${editing ? "Modifica documento" : "Nuovo documento o link"}</h3>
  <label for="pv-nv-doc-title">Nome</label>
  <input id="pv-nv-doc-title" name="title" maxlength="160" required value="${esc(editing?.title || "")}" placeholder="Es. Voucher hotel, biglietti…">
  <label for="pv-nv-doc-url">Link https (facoltativo)</label>
  <input id="pv-nv-doc-url" name="url" type="url" maxlength="500" value="${esc(editing?.url || "")}" placeholder="https://…">
  <label for="pv-nv-doc-category">Categoria</label>
  <input id="pv-nv-doc-category" name="category" maxlength="40" value="${esc(editing?.category || "Link")}">
  <label for="pv-nv-doc-due">Scadenza (facoltativo)</label>
  <input id="pv-nv-doc-due" name="due" type="date" value="${esc(editing?.due || "")}">
  ${editing ? `<p>${vis("gruppo")} Link condiviso: gli invitati possono aprirlo.</p>`
  : lib.scopeChoiceHtml({ personalNote: "Solo questo telefono: il gruppo non vede nome e link.",
  sharedNote: "Nel viaggio del gruppo: gli invitati possono aprire il link." })}
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">${editing ? "Salva modifiche" : "Salva documento"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div>
  <p class="pv-nv-note">Per un PDF o una foto dal telefono usa «Carica file» in Documenti.</p></form>`;
  }
  function tripFormHtml(trip) {
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="trip" aria-label="Modifica viaggio">
  <h3>Modifica viaggio</h3>
  <label for="pv-nv-trip-title">Titolo</label>
  <input id="pv-nv-trip-title" name="title" maxlength="120" required value="${esc(trip.title || "")}">
  <label for="pv-nv-trip-destination">Destinazione</label>
  <input id="pv-nv-trip-destination" name="destination" maxlength="160" value="${esc(trip.destination || "")}" placeholder="Es. Accra, Ghana">
  <label for="pv-nv-trip-start">Partenza</label>
  <input id="pv-nv-trip-start" name="start" type="date" value="${esc(trip.start || "")}">
  <label for="pv-nv-trip-end">Ritorno</label>
  <input id="pv-nv-trip-end" name="end" type="date" value="${esc(trip.end || "")}">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">Salva viaggio</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div>
  <p class="pv-nv-note">Tappe e prenotazioni restano: se cambi le date, controlla che i giorni tornino.</p></form>`;
  }
  function placeFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? lib.toolsView(trip).places.find((pl) => String(pl.id) === String(state.form.id) &&
  pl.sourceKey === String(state.form.source || "")) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="place" aria-label="${editing ? "Modifica luogo" : "Salva un luogo"}">
  <h3>${editing ? "Modifica luogo" : "Salva un luogo"}</h3>
  <label for="pv-nv-pl-title">Nome del luogo</label>
  <input id="pv-nv-pl-title" name="title" maxlength="160" required value="${esc(editing?.title || "")}">
  <label for="pv-nv-pl-address">Indirizzo o nota</label>
  <input id="pv-nv-pl-address" name="address" maxlength="300" value="${esc(editing?.detail || "")}">
  <label for="pv-nv-pl-url">Link https (facoltativo)</label>
  <input id="pv-nv-pl-url" name="url" type="url" maxlength="500" value="${esc(editing?.url || "")}" placeholder="https://…">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">${editing ? "Salva modifiche" : "Salva luogo"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div></form>`;
  }
  function pollFormHtml() {
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="poll" aria-label="Nuova votazione">
  <h3>Nuova votazione</h3>
  <label for="pv-nv-poll-title">Domanda</label>
  <input id="pv-nv-poll-title" name="title" maxlength="160" required>
  <label for="pv-nv-poll-options">Scelte, una per riga</label>
  <textarea id="pv-nv-poll-options" name="options" rows="4" required placeholder="Prima scelta&#10;Seconda scelta"></textarea>
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">Crea votazione</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div></form>`;
  }
  function memberFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? (trip.members || []).find((m) => String(m.id) === String(state.form.id)) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="member" aria-label="${editing ? "Rinomina compagno" : "Aggiungi compagno"}">
  <h3>${editing ? "Rinomina compagno" : "Aggiungi compagno"}</h3>
  <label for="pv-nv-member-name">Nome</label>
  <input id="pv-nv-member-name" name="name" maxlength="80" required value="${esc(editing?.name || editing?.username || "")}">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">${editing ? "Salva nome" : "Aggiungi"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div></form>`;
  }

  function ciboHtml(trip) {
  if (!ghanaTrip(trip)) return `<div class="pv-nv-empty"><strong>Lista cibo del Ghana</strong><br>Compare nei viaggi in Ghana o ad Accra.</div>`;
  if (!state.ciboLib) { void loadCibo(); return `<section class="pv-nv-sheet" aria-label="Cibo in Ghana"><h3>Cibo in Ghana ${vis("gruppo")}</h3>${state.ciboError ? `<p role="alert">${esc(state.ciboError)}</p><div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv="cibo-retry">Riprova</button></div>` : `<p class="pv-nv-note" role="status">Un attimo, carico la lista cibo…</p>`}</section>`; }
  const personal = isOwner();
  const view = state.ciboLib.ciboView(trip, { personal, query: state.ciboQuery, kind: state.ciboKind });
  const card = (f) => `<article class="pv-nv-card pv-nv-cibo-card" aria-label="${esc(f.name)}">
  <figure class="pv-nv-cibo-fig"><img class="pv-nv-cibo-img" src="${esc(f.img.src)}" alt="${esc(f.img.alt)}" loading="lazy" decoding="async">
  <figcaption class="pv-nv-cibo-credit">Foto: ${esc(f.img.author)} · ${esc(f.img.license)} · <a href="${esc(f.img.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>
  <div class="pv-nv-cibo-body"><span class="pv-nv-kind">${esc(f.kind)}</span>
  <h3>${esc(f.name)}</h3><p>${esc(f.desc)}</p>
  <p><strong>Ingredienti:</strong> ${esc((f.ingredients || []).join(", "))}</p>
  <p><strong>Consiglio:</strong> ${esc(f.advice)}</p>
  ${personal && f.reflux ? `<div class="pv-nv-cibo-reflux"><strong>Per il tuo reflusso: ${esc(state.ciboLib.REFLUX_LABELS[f.reflux.level] || "")} ${vis("soloTu")}</strong><br>${esc(f.reflux.note)}</div>` : ""}
  <div class="pv-nv-row" style="margin-top:10px"><button type="button" data-nv-cibo="${esc(f.id)}" aria-expanded="${state.ciboSelected === f.id}">${state.ciboSelected === f.id ? "Chiudi dettaglio" : "Dettaglio e frase da dire"}</button></div>
  ${state.ciboSelected === f.id ? `<div class="pv-nv-cibo-phrase" style="margin-top:10px"><p style="margin:0"><strong>Da dire:</strong> “Not spicy, please”<br><span class="pv-nv-meta">Non piccante, per favore</span></p>
  <span class="pv-nv-row" style="margin:0"><button type="button" data-nv-pronty-speak="Not spicy, please">Ascolta</button>
  <button type="button" data-nv-pronty-copy="Not spicy, please">Copia</button></span></div>` : ""}
  </div></article>`;
  return `<h3 class="pv-nv-h2">Cibo in Ghana ${vis("gruppo")}</h3>
  <p class="pv-nv-note">Consigli generali ${vis("gruppo")}${personal ? ` · reflusso ${vis("soloTu")}` : ""}. Ricerca offline nel catalogo.</p>
  <div class="pv-nv-search" role="search"><label class="pv-nv-note" for="pv-nv-cibo-input"><strong>Cerca un cibo</strong> per nome o ingrediente, es. riso, platano, pesce</label>
  <input id="pv-nv-cibo-input" type="search" autocomplete="off" placeholder="Es. jollof, arachidi, platano…" value="${esc(state.ciboQuery)}" data-nv-cibo-search></div>
  <div class="pv-nv-cibo-chips" role="group" aria-label="Tipo di cibo">
  <button type="button" data-nv-cibo-kind="" aria-pressed="${!state.ciboKind}">Tutti</button>
  ${view.kinds.map((k) => `<button type="button" data-nv-cibo-kind="${esc(k)}" aria-pressed="${state.ciboKind === k}">${esc(k)}</button>`).join("")}</div>
  <p class="pv-nv-note" role="status">${view.foods.length} ${view.foods.length === 1 ? "cibo" : "cibi"}${state.ciboQuery || state.ciboKind ? " trovati" : " nel catalogo"}: tocca «Dettaglio e frase da dire» su una scheda.</p>
  ${view.foods.length ? `<div class="pv-nv-cibo-grid">${view.foods.map(card).join("")}</div>`
    : `<div class="pv-nv-empty">${cuscoStickerHtml("happy")}<strong>Nessun cibo trovato.</strong><br>Prova con un ingrediente, es. riso o pesce, oppure tocca «Tutti».<div class="pv-nv-row" style="justify-content:center;margin-top:10px"><button type="button" data-nv="cibo-reset">Mostra tutti i cibi</button></div></div>`}
  <section class="pv-nv-sheet" aria-label="Regole semplici e frasi utili">
  <h3>Regole semplici là</h3>
  <ul>${view.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
  <h3>Frasi utili</h3>
  ${view.phrases.map((f) => `<div class="pv-nv-cibo-phrase" style="margin:10px 0"><p style="margin:0"><strong>“${esc(f.en)}”</strong><br><span class="pv-nv-meta">${esc(f.it)}</span></p>
  <span class="pv-nv-row" style="margin:0"><button type="button" data-nv-pronty-speak="${esc(f.en)}">Ascolta</button>
  <button type="button" data-nv-pronty-copy="${esc(f.en)}">Copia</button></span></div>`).join("")}
  </section>`;
  }

  function phaseHtml(trip) {
  const mode = currentMode(trip);
  const auto = lib.tripPhase(trip, todayIso(), "");
  const view = lib.checklistView(trip);
  const money = lib.moneyView(trip);
  const suggestions = lib.settlementSuggestions(trip);
  const v = lib.todayTrueView(trip, todayIso());
  const stats = lib.tripStats(trip);
  const mem = lib.memoriesView(trip);
  const body = mode === "prepara" ? `
  <h3>Preparazione prima della partenza</h3>
  <p><strong>${esc(v.countdown)}</strong></p>
  <p>Lista ${view.done} di ${view.total} fatte${money.savings ? ` · risparmio ${esc(lib.formatEuroCents(Math.round(money.savings.savedEur * 100)))} su ${esc(lib.formatEuroCents(Math.round(money.savings.goalEur * 100)))}` : ""}${state.offlinePrep?.ready ? " · offline pronto" : ""}</p>
  <p>${v.pinnedDocs.length
  ? `Documenti fissati pronti: ${v.pinnedDocs.slice(0, 4).map((d) => esc(d.title)).join(" · ")}`
  : "Nessun documento fissato: fissane uno in Documenti e lo ritrovi qui e in Oggi."}</p>
  <p class="pv-nv-note">Lista, documenti e budget sono nel menu in basso: le voci principali si vedono subito, le altre stanno in «Altro».</p>
  ${remindersHtml(trip)}${ghanaTrip(trip) ? `<div class="pv-nv-row" style="margin-top:12px"><button type="button" class="pv-nv-primary" data-nv-next="cibo">Cibo in Ghana: lista, foto e consigli</button></div>` : ""}`
  : mode === "ricordi" ? `
  <h3>Ricordi dopo il viaggio</h3>
  <p><strong>${auto === "ricordi" ? esc(v.countdown) : "Stai guardando i Ricordi in anticipo: il viaggio non è ancora finito."}</strong></p>
  <p>Hai registrato ${esc(lib.formatEuroCents(stats.spentCents))} di spese, ${stats.counts.stops} tappe e ${mem.memories.length} ${mem.memories.length === 1 ? "ricordo" : "ricordi"}${mem.diary ? ", con il diario scritto" : ""}.</p>
  <p>${suggestions.length ? suggestions.length === 1 ? "Resta 1 rimborso da sistemare nel gruppo: lo trovi toccabile in Dividi spese." : `Restano ${suggestions.length} rimborsi da sistemare nel gruppo: li trovi toccabili in Dividi spese.` : "Saldi del gruppo in pari: niente da rimborsare."}</p>
  <div class="pv-nv-row">
  <button type="button" class="pv-nv-primary" data-nv-next="ricordi">Apri Ricordi e diario</button>
  <button type="button" data-nv-next="spese">Vedi saldi e rimborsi</button>
  </div>
  <p class="pv-nv-note">Niente è stato cancellato a fine viaggio: tappe, spese, documenti e note restano qui.</p>`
  : `
  <h3>Utile durante il viaggio</h3>
  ${oggiHtml(trip)}
  <p>${suggestions.length ? `${suggestions.length} ${suggestions.length === 1 ? "rimborso" : "rimborsi"} da sistemare nel gruppo.` : "Saldi del gruppo in pari."}</p>
  <p class="pv-nv-note">Documenti e saldi sono nel menu in basso (le altre voci stanno in «Altro»); la mappa si apre dallo switch in Itinerario.</p>${ghanaTrip(trip) ? `<div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv-next="cibo">Cibo in Ghana: lista, foto e consigli</button></div>` : ""}`;
  const modeBtn = (id, label, small) =>
      `<button type="button" data-nv-mode="${id}" aria-pressed="${mode === id}"><span>${label}</span>${mode === id ? `<small>${small}</small>` : ""}</button>`;
  return `<div class="pv-nv-mode" role="group" aria-label="Momento del viaggio">
  ${modeBtn("prepara", "Prima", "Preparazione")}
  ${modeBtn("durante", "Durante", "Oggi vero")}
  ${modeBtn("ricordi", "Ricordi", "Dopo il viaggio")}
  </div>
  <div class="pv-nv-tre" aria-label="Le tre cose utili adesso">
  <button type="button" data-nv-next="${mode === "ricordi" ? "ricordi" : "lista"}"><strong>${mode === "ricordi" ? "Ricordi" : mode === "durante" ? "Oggi" : "Lista"}</strong><span>${mode === "ricordi" ? `${mem.memories.length} ricordi` : mode === "durante" ? esc(v.countdown) : `${view.done} di ${view.total} fatte`}</span></button>
  <button type="button" data-nv-next="documenti"><strong>Documenti</strong><span>${v.pinnedDocs.length ? `${v.pinnedDocs.length} fissati` : "Nessuno fissato"}</span></button>
  <button type="button" data-nv-next="spese"><strong>Dividi spese</strong><span>${suggestions.length ? `${suggestions.length} rimborsi` : "Saldi in pari"}</span></button>
  </div>
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-add-expense" data-nv="add-expense">+ Spesa</button></div>` : ""}
  <section class="pv-nv-phase" aria-label="${mode === "prepara" ? "Preparazione prima della partenza" : mode === "ricordi" ? "Ricordi dopo il viaggio" : "Utile durante il viaggio"}">
  ${cuscoStickerHtml(mode === "ricordi" ? "camera" : mode === "durante" ? "map" : "wave")}${body}
  ${mode === "ricordi" ? "" : weatherHtml(trip)}
  <p class="pv-nv-note">${state.modeOverride
  ? "Scelta tua, ricordata per questo viaggio. Tocca un altro pulsante per cambiare."
  : auto === "durante"
  ? "Sei nelle date del viaggio: ti mostro prima le cose utili adesso. Puoi cambiare sopra."
  : auto === "ricordi"
  ? "Il viaggio è finito: ti mostro prima i Ricordi. Puoi cambiare sopra, niente è cancellato."
  : "Prima della partenza: ti mostro prima la preparazione. Puoi cambiare sopra."}</p>
  </section>`;
  }

  function queueHtml() {
  const q = queueInfo();
  if (!q.count || q.conflict) return "";
  return `<section class="pv-nv-sheet" role="status"><h3>In attesa di connessione</h3>
  <p>${q.count === 1 ? "Una modifica è conservata" : `${q.count} modifiche sono conservate`} su questo telefono e ${q.count === 1 ? "partirà" : "partiranno"} da sole quando torna la rete, senza doppioni.</p>
  <div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv="flush-queue">Invia adesso</button></div></section>`;
  }

  function conflictHtml() {
  if (!state.conflict) return "";
  const rows = state.conflict.summary?.rows || [];
  return `<section class="pv-nv-sheet" role="alert" aria-label="Versione da scegliere">
  <h3>Il viaggio è cambiato anche online</h3>
  <p>La tua copia è conservata su questo telefono e quella online è intatta: nessuna delle due è stata sovrascritta. Scegli tu quale tenere.</p>
  ${rows.length ? `<p>${rows.map((r) => `${esc(r.label)}: tu ${r.mine} · online ${r.online}`).join("<br>")}</p>` : ""}
  <div class="pv-nv-row">
  <button type="button" class="pv-nv-primary" data-nv="conflict-mine" ${state.busy ? "disabled" : ""}>Tieni le mie modifiche</button>
  <button type="button" data-nv="conflict-online" ${state.busy ? "disabled" : ""}>Ricarica la versione online</button>
  </div>
  <p class="pv-nv-note">«Tieni le mie» invia la copia di questo telefono sopra quella online. «Ricarica online» scarta la copia in attesa di questo telefono e mostra quella online. Finché non scegli, restano entrambe.</p>
  </section>`;
  }

  function readPersonalBookings() {
  if (state.preview) return [];
  try {
  const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
  const owner = String(session?.user?.username || "anon").trim().toLowerCase() || "anon";
  const db = JSON.parse(localStorage.getItem("viavia-private-bookings-v1") || "{}");
  const rows = db[`${owner}::${state.auth?.id}`];
  return Array.isArray(rows) ? rows : [];
  } catch {
  return [];
  }
  }

  function personalNotes() {
  if (state.preview) return [];
  const rows = readJsonKey(`pv-nv-personal-notes:${state.auth?.id || ""}`);
  return Array.isArray(rows) ? rows : [];
  }
  function writePersonal(kind, rows) {
  if (kind === "notes") { localStorage.setItem(`pv-nv-personal-notes:${state.auth.id}`, JSON.stringify(rows)); return; }
  const session = readJsonKey("viavia-account-v1");
  const owner = String(session?.user?.username || "anon").trim().toLowerCase() || "anon";
  const db = readJsonKey("viavia-private-bookings-v1") || {};
  db[`${owner}::${state.auth.id}`] = rows;
  localStorage.setItem("viavia-private-bookings-v1", JSON.stringify(db));
  }
  function timelineHtml(timeline, trip = {}) {
  const visible = timeline.filter((d) => d.items.length || d.key);
  if (!visible.some((d) => d.items.length)) {
  return `<div class="pv-nv-empty">${cuscoStickerHtml("map")}<strong>Nessuna tappa ancora.</strong><br>Tocca «+ Aggiungi tappa» per iniziare, oppure esplora idee con Cusco.</div>`;
  }
  const personal = readPersonalBookings();
  const personalHtml = personal.length ? `<section class="pv-nv-day"><div class="pv-nv-day-head"><h3>Prenotazioni personali</h3>${vis("telefono")}</div>
  ${personal.map((b) => `<div class="pv-nv-card" role="article"><span class="pv-nv-kind">${esc(b.type || "Altro")}</span> ${vis("telefono")}<strong>${esc(b.title || "Prenotazione")}</strong><span class="pv-nv-meta">${esc([b.date, b.reference && `rif. ${b.reference}`].filter(Boolean).join(" · "))} · il gruppo non la vede</span>${canEdit() ? `<span class="pv-nv-crud"><button type="button" data-nv-del-personal-booking="${esc(b.id || "")}">Cancella</button></span>` : ""}</div>`).join("")}</section>` : "";
  const today = todayIso();
  const jumpDays = visible.filter((d) => d.key);
  const jumpHtml = jumpDays.length > 1 ? `<div class="pv-nv-dayjump" aria-label="Salta a un giorno">
  ${jumpDays.some((d) => d.key === today)
  ? `<button type="button" data-nv-dayjump="${today}" aria-current="date">Salta a oggi</button>` : ""}
  ${jumpDays.map((d) => `<button type="button" data-nv-dayjump="${esc(d.key)}" ${d.key === today ? `aria-current="date"` : ""}>${esc(dayLabel(d.key))}</button>`).join("")}
  </div>` : "";
  let shown = 0;
  const limit = state.showAllTimeline ? Infinity : 30;
  // Giorni liberi consecutivi raggruppati in una riga sola (20261229c)
  const grouped = [];
  for (const day of visible) {
  const last = grouped[grouped.length - 1];
  if (!day.items.length && last?.freeRun) last.freeRun.push(day);
  else if (!day.items.length) grouped.push({ freeRun: [day] });
  else grouped.push(day);
  }
  const daysHtml = grouped.map((day) => {
  if (day.freeRun) {
  const run = day.freeRun;
  const label = run.length === 1
  ? `${dayLabel(run[0].key)} · Giorno libero`
  : `${dayLabel(run[0].key)} – ${dayLabel(run[run.length - 1].key)} · ${run.length} giorni liberi`;
  return `<div class="pv-nv-free-run" data-nv-day="${esc(run[0].key)}" aria-label="${esc(label)}">
  <span class="pv-nv-dot" style="background:${run[0].color}"></span><strong>${esc(label)}</strong>
  ${run.slice(1).map((d) => `<span data-nv-day="${esc(d.key)}" hidden></span>`).join("")}</div>`;
  }
  const items = day.items.filter(() => { shown += 1; return shown <= limit; });
  return `
  <section class="pv-nv-day" data-nv-day="${esc(day.key)}" aria-label="${esc(dayLabel(day.key))}">
  <div class="pv-nv-day-head">
  <span class="pv-nv-dot" style="background:${day.color}"></span>
  <h3>${esc(dayLabel(day.key))}</h3>
  <span>${day.items.length} ${day.items.length === 1 ? "voce" : "voci"}</span>
  </div>
  ${items.length ? items.map(({ kind, item, time }, idx) => {
  const nextStop = items.slice(idx + 1).find((e) => e.kind === "stop");
  const est = kind === "stop" && nextStop
  ? lib.estimateBetweenStops(item, nextStop.item) : null;
  return cardHtml(kind, item, time, day.color) +
  (est ? `<p class="pv-nv-estimate">→ ${esc(nextStop.item.title || "Prossima tappa")}: ${esc(est.label)}.</p>` : "");
  }).join("")
  : ""}
  </section>`;
  }).join("");
  const totalItems = visible.reduce((n, d) => n + d.items.length, 0);
  return jumpHtml + personalHtml + daysHtml + (totalItems > 30
  ? `<div class="pv-nv-actions"><button type="button" data-nv="show-all">${state.showAllTimeline ? "Mostra meno" : `Mostra tutte le ${totalItems} voci`}</button></div>` : "");
  }

  function cardHtml(kind, item, time, color) {
  if (kind === "booking") {
  const title = item.title || item.name || [item.from, item.to].filter(Boolean).join(" → ") || item.type || "Prenotazione";
  const meta = [item.type && item.type !== "Altro" ? item.type : "", item.address || item.location, item.reference || item.confirmation]
  .filter(Boolean).join(" · ");
  return `<div class="pv-nv-tl"><span class="pv-nv-tl-time">${esc(time || "—")}</span><button type="button" class="pv-nv-card${highlightClass("prenotazione", item.id)}" data-kind="booking" style="border-left-color:${color}" data-nv-booking="${esc(item.id)}"${anchor("prenotazione", item.id)} aria-label="Apri prenotazione ${esc(title)}">
  <span class="pv-nv-kind">Prenotazione${item.type && item.type !== "Altro" ? ` · ${esc(item.type)}` : ""}</span> ${vis("gruppo")}
  <strong>${esc(title)}</strong>
  ${meta ? `<span class="pv-nv-meta">${esc(meta)}</span>` : ""}
  </button>${canEdit() ? `<button type="button" class="pv-nv-copy-btn" data-nv-copy="booking:${esc(item.id)}" aria-label="Copia ${esc(title)} in un altro giorno" title="Copia in un altro giorno">⋯</button>` : ""}</div>`;
  }
  const photo = lib.stopPhoto(item);
  const meta = [item.category && item.category !== "Altro" ? item.category : "", item.address, lib.stopHours(item)].filter(Boolean).join(" · ");
  return `<div class="pv-nv-tl"><span class="pv-nv-tl-time">${esc(time || "—")}</span><button type="button" class="pv-nv-card${highlightClass("tappa", item.id)}" style="border-left-color:${color}" data-nv-stop="${esc(item.id)}"${anchor("tappa", item.id)} aria-label="Apri tappa ${esc(item.title || "Tappa")}">
  ${photo ? `<img class="pv-nv-thumb" src="${esc(photo)}" alt="" loading="lazy">` : ""}
  <span class="pv-nv-kind">Tappa${item.category && item.category !== "Altro" ? ` · ${esc(item.category)}` : ""}</span> ${vis("gruppo")}
  <strong>${esc(item.title || "Tappa")}</strong>
  ${meta ? `<span class="pv-nv-meta">${esc(meta)}</span>` : ""}
  </button>${canEdit() ? `<button type="button" class="pv-nv-copy-btn" data-nv-copy="stop:${esc(item.id)}" aria-label="Copia ${esc(item.title || "tappa")} in un altro giorno" title="Copia in un altro giorno">⋯</button>` : ""}</div>`;
  }

  function sheetHtml(stop, timeline) {
  const photo = lib.stopPhoto(stop);
  const day = timeline.find((d) => d.items.some(({ kind, item }) => kind === "stop" && String(item.id) === String(stop.id)));
  const coords = lib.stopCoords(stop);
  const point = coords ? `${coords.lat},${coords.lng}` : [stop.address || stop.title].filter(Boolean).join(", ");
  const notes = String(stop.notes || "").replace(/Foto:\s*https?:\/\/\S+/i, "").trim();
  return `<section class="pv-nv-sheet" data-nv-detail aria-label="Scheda luogo">
  ${photo ? `<img src="${esc(photo)}" alt="">` : ""}
  <h3>${esc(stop.title || "Tappa")}</h3>
  <p>${esc([dayLabel(day?.key || ""), lib.itemTime(stop), stop.category].filter(Boolean).join(" · "))}</p>
  ${stop.address ? `<p>${esc(stop.address)}</p>` : ""}
  ${lib.stopHours(stop) ? `<p>🕐 ${esc(lib.stopHours(stop))}</p>` : ""}
  ${notes ? `<p>${esc(notes)}</p>` : ""}
  <div class="pv-nv-row">
  ${point ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(point)}" target="_blank" rel="noopener">Indicazioni</a>` : ""}
  ${canEdit() ? `<button type="button" data-nv="edit">Modifica</button>
  <button type="button" data-crud="stop:delete" data-crud-id="${esc(stop.id)}">Cancella tappa</button>
  <button type="button" data-nv-copy="stop:${esc(stop.id)}">⋯ Copia in un altro giorno</button>
  <button type="button" data-nv="up" aria-label="Sposta su">↑ Su</button>
  <button type="button" data-nv="down" aria-label="Sposta giù">↓ Giù</button>` : ""}
  <button type="button" data-nv="close-sheet">Chiudi scheda</button>
  </div>
  </section>`;
  }

  function anyFormHtml(trip) {
  const kind = state.form?.kind || "stop";
  if (kind === "booking") return bookingFormHtml(trip);
  if (kind === "expense") return expenseFormHtml(trip);
  if (kind === "transfer") return transferFormHtml(trip);
  if (kind === "checklist") return checklistFormHtml(trip);
  if (kind === "budget") return budgetFormHtml(trip);
  if (kind === "savings") return savingsFormHtml(trip);
  if (kind === "savings-movement") return savingsMovementFormHtml(trip);
  if (kind === "memory") return memoryFormHtml(trip);
  if (kind === "cover") return coverFormHtml(trip);
  if (kind === "reminder") return reminderFormHtml(trip);
  if (kind === "phrase") return phraseFormHtml(trip);
  if (kind === "notes" || kind === "note") return noteFormHtml(trip);
  if (kind === "diary") return diaryFormHtml(trip);
  if (kind === "document") return documentFormHtml(trip);
  if (kind === "trip") return tripFormHtml(trip);
  if (kind === "place") return placeFormHtml(trip);
  if (kind === "poll") return pollFormHtml();
  if (kind === "member") return memberFormHtml(trip);
  if (kind === "preventivo-line") return preventivoLineFormHtml(trip);
  if (kind === "document-file") return documentFileFormHtml(trip);
  if (kind === "template") return templateFormHtml(trip);
  if (kind === "copy-event") return copyEventFormHtml(trip);
  return formHtml(trip);
  }

  function copyEventFormHtml(trip) {
  const isBooking = state.form.copyKind === "booking";
  const item = isBooking
  ? (trip.bookings || []).find((b) => String(b.id) === String(state.form.id))
  : (trip.stops || []).find((s) => String(s.id) === String(state.form.id));
  if (!item) return `<section class="pv-nv-sheet"><h3>Evento non trovato</h3><p>Ricarica e riprova: niente è stato copiato.</p><div class="pv-nv-row"><button type="button" data-nv="cancel-form">Chiudi</button></div></section>`;
  const days = lib.tripDayList(trip);
  const fromDay = isBooking ? lib.bookingDayKey(item) : lib.stopDayKey(item, days);
  const title = item.title || item.name || (isBooking ? "Prenotazione" : "Tappa");
  const place = item.address || item.location || "";
  const photo = isBooking ? "" : lib.stopPhoto(item);
  const nextDay = days.find((d) => d > fromDay) || fromDay || days[0] || todayIso();
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="copy-event" aria-label="Copia evento in un altro giorno">
  <h3>Copia in un altro giorno</h3>
  <div class="pv-nv-copy-summary"><strong>${esc(title)}</strong> ${vis("gruppo")}<br>
  <span class="pv-nv-note">${esc([fromDay ? `ora: ${dayLabelFull(fromDay)}` : "ora: senza giorno", lib.itemTime(item) && `alle ${lib.itemTime(item)}`, place, photo ? "con foto" : "", item.notes ? "con note" : ""].filter(Boolean).join(" · "))}. L'originale resta intatto.</span></div>
  <label for="pv-nv-copy-day">Giorno della copia</label>
  ${days.length ? `<select id="pv-nv-copy-day" name="day">${days.map((d) =>
  `<option value="${d}" ${d === nextDay ? "selected" : ""}>${esc(dayLabelFull(d))}${d === fromDay ? " (stesso giorno)" : ""}</option>`).join("")}</select>`
  : `<input id="pv-nv-copy-day" name="day" type="date" required value="${esc(nextDay)}">`}
  <label for="pv-nv-copy-time">Ora della copia (se la sai)</label>
  <input id="pv-nv-copy-time" name="time" type="time" value="${esc(lib.itemTime(item))}">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva copia"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p class="pv-nv-note">La copia ha lo stesso titolo, luogo, foto e note, ed è Gruppo come l'originale. Dopo aver salvato puoi annullare con «Annulla» qui sopra.</p>
  </form>`;
  }

  function bookingFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? (trip.bookings || []).find((b) => String(b.id) === String(state.form.id)) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="booking" aria-label="${editing ? "Modifica prenotazione" : "Aggiungi prenotazione"}">
  <h3>${editing ? "Modifica prenotazione" : "Nuova prenotazione"}</h3>
  <label for="pv-nv-b-title">Nome</label>
  <input id="pv-nv-b-title" name="title" required maxlength="120" value="${esc(editing?.title || "")}" placeholder="Es. Volo per Accra, Hotel…">
  <label for="pv-nv-b-type">Tipo</label>
  <select id="pv-nv-b-type" name="type">${lib.BOOKING_TYPES.map((t) =>
        `<option value="${t}" ${editing?.type === t ? "selected" : ""}>${t}</option>`).join("")}</select>
  <label for="pv-nv-b-date">Data</label>
  <input id="pv-nv-b-date" name="date" type="date" required value="${esc(lib.bookingDayKey(editing || {}))}">
  <label for="pv-nv-b-time">Ora (se la sai)</label>
  <input id="pv-nv-b-time" name="time" type="time" value="${esc(lib.itemTime(editing || {}))}">
  <label for="pv-nv-b-checkout">Fine / check-out (se serve)</label>
  <input id="pv-nv-b-checkout" name="checkOut" type="date" value="${esc(String(editing?.checkOut || "").slice(0, 10))}">
  <label for="pv-nv-b-address">Indirizzo o luogo</label>
  <input id="pv-nv-b-address" name="address" maxlength="300" value="${esc(editing?.address || "")}">
  <label for="pv-nv-b-ref">Codice prenotazione</label>
  <input id="pv-nv-b-ref" name="reference" maxlength="80" value="${esc(editing?.reference || "")}">
  <label for="pv-nv-b-url">Link prenotazione</label>
  <input id="pv-nv-b-url" name="url" type="url" maxlength="500" value="${esc(editing?.url || "")}" placeholder="https://…">
  <label for="pv-nv-b-notes">Note</label>
  <textarea id="pv-nv-b-notes" name="notes" rows="3" maxlength="1500">${esc(editing?.notes || "")}</textarea>
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva prenotazione"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  ${editing ? `<p>${vis("gruppo")} Prenotazione del viaggio: la vedono gli invitati.</p>`
  : lib.scopeChoiceHtml({ checked: "condiviso",
  personalNote: "Solo questo telefono: il gruppo non la vede, codice e note restano tuoi.",
  sharedNote: "Nel viaggio del gruppo: gli invitati vedono nome, data, luogo e codice." })}
  <p class="pv-nv-note">Compare nella linea del tempo.</p>
  </form>`;
  }

  function peopleCheckboxes(trip, name, selected = null) {
  const me = myMemberId(trip);
  const chosen = Array.isArray(selected) && selected.length
  ? new Set(selected.map(String)) : null;
  return `<div class="pv-nv-people">${(trip.members || []).map((m) =>
      `<label><input type="checkbox" name="${name}" value="${esc(m.id)}" ${!chosen || chosen.has(String(m.id)) ? "checked" : ""}> ${esc(m.name || m.username || "Compagno")}${String(m.id) === me ? " (tu)" : ""}</label>`).join("")}</div>`;
  }

  function expenseSavedDefaults() {
  return readJsonKey(`pv-nv-expense-defaults:${state.auth?.id || ""}`);
  }

  function expenseFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? (trip.expenses || []).find((e) => String(e.id) === String(state.form.id)) : null;
  const me = myMemberId(trip);
  const defaults = lib.lastExpenseDefaults(trip, me, expenseSavedDefaults());
  const categories = ["Cibo", "Trasporti", "Alloggio", "Attività", "Spesa", "Altro"];
  const category = editing?.category || defaults.category;
  if (!categories.includes(category)) categories.unshift(category);
  const tag = editing ? lib.parseExpenseCurrencyTag(editing.title) : null;
  const cents = editing
  ? Math.trunc(Number.isFinite(editing.amountCents) ? editing.amountCents : Number(editing.amount) || 0) : 0;
  const amountValue = editing
  ? (tag.localAmount || (cents / 100).toFixed(2).replace(".", ",")) : "";
  const payer = editing ? String(editing.payer || editing.paidBy || "") : defaults.payer;
  const participants = editing
  ? (editing.shares || []).map((sh) => String(sh.member || sh.memberId || ""))
  : defaults.participants;
  const currency = editing ? tag.currency : defaults.currency;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="expense" aria-label="${editing ? "Modifica spesa" : "Spesa rapida"}">
  <h3>${editing ? "Modifica spesa" : "Spesa in 3 tocchi"} ${vis("gruppo")}</h3>
  <p class="pv-nv-note">${editing
  ? "Cambia quello che serve e salva: dopo puoi annullare con il pulsante Annulla."
  : `1) Importo grande qui sotto. 2) Salva. Il titolo è facoltativo.
  ${defaults.remembered ? "Chi ha pagato, categoria e divisione sono quelli dell'ultima volta: controlla e cambia se serve." : ""}`}</p>
  <label for="pv-nv-e-amount">Importo</label>
  <input id="pv-nv-e-amount" class="pv-nv-amount" name="amount" required inputmode="decimal" placeholder="12,50" value="${esc(amountValue)}">
  <label for="pv-nv-e-title">Cosa hai pagato? (facoltativo)</label>
  <input id="pv-nv-e-title" name="title" maxlength="120" placeholder="Se vuoto uso la categoria" value="${esc(editing ? tag.title : "")}">
  <label for="pv-nv-e-payer">Chi ha pagato?</label>
  <select id="pv-nv-e-payer" name="payer">${(trip.members || []).map((m) =>
        `<option value="${esc(m.id)}" ${String(m.id) === payer ? "selected" : ""}>${esc(capName(m.name || m.username || "Compagno"))}</option>`).join("")}</select>
  <label for="pv-nv-e-category">Categoria</label>
  <select id="pv-nv-e-category" name="category">${categories.map((c) =>
        `<option value="${esc(c)}" ${c === category ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
  <label for="pv-nv-e-date">Data</label>
  <input id="pv-nv-e-date" name="date" type="date" value="${esc(editing?.date || todayIso())}">
  <details class="pv-nv-details" ${editing && (currency !== "EUR" || editing.notes || editing.receipt) ? "open" : ""}>
  <summary>Dettagli: divisione, valuta, note, foto scontrino</summary>
  <label>Dividi tra</label>
  ${peopleCheckboxes(trip, "participants", participants)}
  <label for="pv-nv-e-currency">Valuta</label>
  <select id="pv-nv-e-currency" name="currency">
  ${["EUR", "GHS", "ISK", "USD", "GBP", "CHF"].map((c) => `<option value="${c}" ${c === currency ? "selected" : ""}>${c}</option>`).join("")}
  </select>
  <label for="pv-nv-e-rate">Cambio, solo se non è euro: quanti soldi locali vale 1 euro?</label>
  <input id="pv-nv-e-rate" name="rate" inputmode="decimal" placeholder="Es. 15,2 per GHS" value="${esc(editing ? tag.rate : "")}">
  <label for="pv-nv-e-notes">Note (facoltativo)</label>
  <input id="pv-nv-e-notes" name="notes" maxlength="500" value="${esc(editing?.notes || "")}">
  <label for="pv-nv-e-receipt">Foto scontrino (facoltativo, viene ridotta sul telefono)</label>
  <input id="pv-nv-e-receipt" name="receiptFile" type="file" accept="image/*" data-nv-receipt>
  <input type="hidden" name="receiptData" value="${esc(editing?.receipt || "")}">
  <img class="pv-nv-receipt-preview" data-nv-receipt-preview alt="Foto scontrino" ${editing?.receipt ? `src="${esc(editing.receipt)}"` : "hidden"}>
  <div class="pv-nv-row"><button type="button" data-nv="receipt-remove" ${editing?.receipt ? "" : "hidden"}>Rimuovi foto</button></div>
  <p class="pv-nv-note">La foto viene ridimensionata qui sul telefono e salvata piccola con la spesa (massimo circa 120 KB). In altra valuta serve il cambio scritto da te: non invento tassi.</p>
  </details>
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : editing ? "Salva modifiche" : "Salva spesa"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  </form>`;
  }

  function transferFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? (trip.transfers || []).find((t) => String(t.id) === String(state.form.id)) : null;
  const suggestions = lib.settlementSuggestions(trip);
  const preset = !editing && state.transferPreset ? state.transferPreset : null;
  const first = editing ? null : (preset
  ? { from: preset.from, to: preset.to, amount: Number(preset.amount) || 0 }
  : suggestions[0]);
  const options = (selected) => (trip.members || []).map((m) =>
      `<option value="${esc(m.id)}" ${String(m.id) === String(selected || "") ? "selected" : ""}>${esc(m.name || m.username || "Compagno")}</option>`).join("");
  const cents = editing ? Math.trunc(Number(editing.amountCents ?? editing.amount) || 0) : 0;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="transfer" aria-label="${editing ? "Modifica rimborso" : "Registra rimborso"}">
  <h3>${editing ? "Modifica rimborso" : "Registra rimborso"}</h3>
  ${first ? `<p class="pv-nv-note">${preset ? "Dal saldo che hai toccato" : "Suggerito"}: ${esc(memberName(trip, first.from))} → ${esc(memberName(trip, first.to))} ${esc(lib.formatEuroCents(first.amount))}. Controlla e salva, oppure cambia.</p>` : ""}
  <label for="pv-nv-t-from">Chi rimborsa?</label>
  <select id="pv-nv-t-from" name="from">${options(editing?.from || first?.from)}</select>
  <label for="pv-nv-t-to">Chi riceve?</label>
  <select id="pv-nv-t-to" name="to">${options(editing?.to || first?.to)}</select>
  <label for="pv-nv-t-amount">Importo in euro</label>
  <input id="pv-nv-t-amount" name="amount" required inputmode="decimal" value="${editing ? esc((cents / 100).toFixed(2).replace(".", ",")) : first ? esc((first.amount / 100).toFixed(2).replace(".", ",")) : ""}" placeholder="12,50">
  <label for="pv-nv-t-date">Data</label>
  <input id="pv-nv-t-date" name="date" type="date" value="${esc(editing?.date || todayIso())}">
  <label for="pv-nv-t-notes">Note (facoltativo)</label>
  <input id="pv-nv-t-notes" name="notes" maxlength="300" value="${esc(editing?.notes || "")}">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : editing ? "Salva modifiche" : "Salva rimborso"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  </form>`;
  }

  function checklistFormHtml(trip) {
  const view = lib.checklistView(trip);
  const editing = state.form.mode === "edit"
  ? view.groups.flatMap((g) => g.items.map((i) => ({ ...i, section: g.section })))
  .find((i) => String(i.id) === String(state.form.id)) : null;
  const sections = ["Documenti", "Abbigliamento", "Igiene", "Farmaci", "Elettronica", "Da preparare", "Altro"];
  if (editing?.section && !sections.includes(editing.section)) sections.unshift(editing.section);
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="checklist" aria-label="${editing ? "Modifica voce della lista" : "Aggiungi alla lista"}">
  <h3>${editing ? "Modifica voce" : "Aggiungi alla lista"}</h3>
  <label for="pv-nv-c-title">Cosa serve?</label>
  <input id="pv-nv-c-title" name="title" required maxlength="120" placeholder="Es. Passaporto, caricabatterie…" value="${esc(editing?.title || "")}">
  <label for="pv-nv-c-section">Categoria</label>
  <select id="pv-nv-c-section" name="section">${sections.map((c) => `<option value="${esc(c)}" ${editing?.section === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
  <p>${vis("telefono")} Voce della tua lista: il gruppo non la vede.</p>
  <label for="pv-nv-c-due">Entro quando? (facoltativo)</label>
  <input id="pv-nv-c-due" name="due" type="date" value="${esc(editing?.due || "")}">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : editing ? "Salva modifiche" : "Aggiungi"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  </form>`;
  }

  function budgetFormHtml(trip) {
  const m = lib.moneyView(trip);
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="budget" aria-label="Imposta budget">
  <h3>Budget del viaggio</h3>
  <label for="pv-nv-budget">Quanto vuoi spendere in tutto, in euro?</label>
  <input id="pv-nv-budget" name="amount" required inputmode="decimal" value="${m.budgetCents ? esc((m.budgetCents / 100).toFixed(2).replace(".", ",")) : ""}" placeholder="Es. 1200">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva budget"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p>${vis("telefono")} Budget solo su questo telefono: il gruppo non lo vede.</p>
  </form>`;
  }

  function savingsFormHtml(trip) {
  const s = lib.moneyView(trip).savings;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="savings" aria-label="Risparmio">
  <h3>Risparmio per il viaggio</h3>
  <label for="pv-nv-s-saved">Quanto hai già messo da parte, in euro?</label>
  <input id="pv-nv-s-saved" name="savedEur" required inputmode="decimal" value="${s ? esc(String(s.savedEur).replace(".", ",")) : "0"}">
  <label for="pv-nv-s-goal">Obiettivo, in euro</label>
  <input id="pv-nv-s-goal" name="goalEur" required inputmode="decimal" value="${s ? esc(String(s.goalEur).replace(".", ",")) : "2250"}">
  <label for="pv-nv-s-deadline">Entro quando?</label>
  <input id="pv-nv-s-deadline" name="deadline" type="date" value="${esc(s?.deadline || trip.start || "")}">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva risparmio"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p>${vis("soloTu")} Importo scritto da te, nessun collegamento alla banca. Agli invitati non viene mandato.</p>
  </form>`;
  }

  function formHtml(trip) {
  const editing = state.form.mode === "edit"
  ? (trip.stops || []).find((s) => String(s.id) === String(state.form.stopId))
  : null;
  const days = lib.tripDayList(trip);
  const currentDay = editing ? lib.stopDayKey(editing, days) : (days[0] || "");
  const dayOptions = currentDay && !days.includes(currentDay) ? [currentDay, ...days] : days;
  const categories = ["Visita", "Spiaggia", "Cibo", "Trasporto", "Alloggio", "Altro"];
  if (editing?.category && !categories.includes(editing.category)) categories.unshift(editing.category);
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="stop" aria-label="${editing ? "Modifica tappa" : "Aggiungi tappa"}">
  <h3>${editing ? "Modifica tappa" : "Nuova tappa"}</h3>
  <label for="pv-nv-title">Nome della tappa</label>
  <input id="pv-nv-title" name="title" required maxlength="120" value="${esc(editing?.title || "")}" placeholder="Es. Museo, spiaggia, cena…">
  <label for="pv-nv-day">Giorno</label>
  <select id="pv-nv-day" name="day">
  <option value="" ${currentDay === "" ? "selected" : ""}>Senza giorno</option>
  ${dayOptions.map((d) => `<option value="${d}" ${d === currentDay ? "selected" : ""}>${esc(dayLabel(d))}${!days.includes(d) ? " (giorno attuale, fuori dalle date)" : ""}</option>`).join("")}
  </select>
  <label for="pv-nv-time">Ora (se la sai)</label>
  <input id="pv-nv-time" name="time" type="time" value="${esc(lib.itemTime(editing || {}))}">
  <label for="pv-nv-address">Indirizzo (se lo sai)</label>
  <input id="pv-nv-address" name="address" maxlength="300" value="${esc(editing?.address || "")}" placeholder="Via, città…">
  <input type="hidden" name="lat" value="${esc(lib.stopCoords(editing || {})?.lat ?? "")}">
  <input type="hidden" name="lng" value="${esc(lib.stopCoords(editing || {})?.lng ?? "")}">
  <div class="pv-nv-row"><button type="button" data-nv-geo="search">Cerca il luogo sulla mappa</button></div>
  <p class="pv-nv-note" data-nv-geo-status>${lib.stopCoords(editing || {})
  ? "Pin già salvato per questa tappa: cercalo di nuovo solo se vuoi spostarlo, poi conferma il nuovo punto."
  : "Cerco il luogo per nome e indirizzo: il pin si salva solo quando tocchi tu il punto giusto qui sotto. Niente viene spostato da solo."}</p>
  <div data-nv-geo-results></div>
  <label for="pv-nv-category">Tipo</label>
  <select id="pv-nv-category" name="category">
  ${categories.map((c) =>
          `<option value="${esc(c)}" ${editing?.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
  </select>
  <label for="pv-nv-notes">Note</label>
  <textarea id="pv-nv-notes" name="notes" rows="3" maxlength="3000">${esc(editing?.notes || "")}</textarea>
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva tappa"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p>${vis("gruppo")} Tappa del viaggio: la vedono gli invitati.</p>
  </form>`;
  }

  function coverFormHtml(trip) {
  const chosen = typeof trip.meta?.coverChoice === "string" ? trip.meta.coverChoice : "";
  const cover = lib.coverForTrip(trip, state.coverAuto);
  const place = lib.coverPlace(trip);
  const kindLabel = cover.kind === "scelta" ? "la tua foto"
  : cover.kind === "automatica" ? `foto automatica di ${[cover.city, cover.country].filter(Boolean).join(", ")} da Wikimedia Commons${cover.license ? ` (${cover.license})` : ""}`
  : cover.kind === "viaggio" ? "foto già presente nel viaggio" : "riserva del viaggio";
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="cover" aria-label="Foto copertina">
  <h3>Foto copertina scelta da te</h3>
  <p class="pv-nv-note">Cerco sempre io una foto di ${esc(place.label || "città e paese del viaggio")} su Wikimedia Commons, con autore e licenza dichiarati.
  Se incolli il link https di una tua foto, la tua scelta vince su quella automatica.
  ${chosen ? "Ora stai usando la tua foto." : "Ora vedi la foto automatica o la riserva."}
  Per sicurezza qui accetto solo link https, non file dal telefono.</p>
  <label for="pv-nv-cover-url">Link https della tua foto (facoltativo)</label>
  <input id="pv-nv-cover-url" name="url" type="url" maxlength="500" value="${esc(chosen)}" placeholder="https://…">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Usa questa foto"}</button>
  <button type="button" data-nv="cover-another" ${state.coverBusy ? "disabled" : ""}>Cerca un'altra foto</button>
  ${chosen ? `<button type="button" data-nv="cover-remove">Rimuovi la mia e torna all'automatica</button>` : ""}
  ${trip.meta?.coverAuto ? `<button type="button" data-nv="cover-auto-remove">Torna alla prima foto automatica</button>` : ""}
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p class="pv-nv-note">Copertina attuale: ${esc(kindLabel)}.${state.coverError ? ` ${esc(state.coverError)}` : ""}</p>
  </form>`;
  }

  function reminderFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? (trip.meta?.prepReminders || []).find((r) => String(r.id) === String(state.form.id)) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="reminder" aria-label="${editing ? "Modifica promemoria" : "Aggiungi promemoria"}">
  <h3>${editing ? "Modifica promemoria" : "Nuovo promemoria"}</h3>
  <label for="pv-nv-r-title">Cosa ricordare?</label>
  <input id="pv-nv-r-title" name="title" required maxlength="120" value="${esc(editing?.title || "")}" placeholder="Es. Rinnova il passaporto">
  <label for="pv-nv-r-due">Entro quando?</label>
  <input id="pv-nv-r-due" name="due" type="date" value="${esc(editing?.due || "")}">
  <label for="pv-nv-r-time">A che ora? (facoltativo)</label>
  <input id="pv-nv-r-time" name="time" type="time" value="${esc(editing?.time || "")}">
  <p class="pv-nv-note">Con l'ora, il promemoria compare in «Oggi vero» e, se hai attivato gli avvisi, ti avvisa quando apri l'app dopo quell'ora. A app chiusa iPhone non garantisce avvisi a ora certa per questa web app.</p>
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva promemoria"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p>${vis("soloTu")} Promemoria tuo: agli invitati non viene mandato.</p>
  </form>`;
  }

  function phraseFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? lib.usefulPhrasesView(trip).find((f) => f.id === String(state.form.id)) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="phrase" aria-label="${editing ? "Modifica frase utile" : "Aggiungi frase utile"}">
  <h3>${editing ? "Modifica frase utile" : "Nuova frase utile"}</h3>
  <label for="pv-nv-f-text">Frase nella lingua del posto</label>
  <input id="pv-nv-f-text" name="text" required maxlength="200" value="${esc(editing?.text || "")}" placeholder="Es. Medaase">
  <label for="pv-nv-f-meaning">Cosa vuol dire in italiano</label>
  <input id="pv-nv-f-meaning" name="meaning" maxlength="200" value="${esc(editing?.meaning || "")}" placeholder="Es. Grazie">
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva frase"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p>${vis("gruppo")} Frase del viaggio, disponibile anche senza connessione.</p>
  </form>`;
  }

  function memberName(trip, id) {
  const m = (trip.members || []).find((x) => String(x.id) === String(id));
  return capName(m?.name || m?.username || "Compagno");
  }
  function myMemberId(trip) {
  let account = {};
  try { account = JSON.parse(localStorage.getItem("viavia-account-v1") || "null")?.user || {}; } catch { /* identita' dall'invito */ }
  if (typeof lib.selfMemberId === "function") {
  return lib.selfMemberId(trip, { personalMemberId: state.data?.personalMemberId,
  personalName: state.data?.personalName, account });
  }
  return "";
  }

  function bookingSheetHtml(b) {
  const meta = [b.type, lib.bookingDayKey(b) && dayLabel(lib.bookingDayKey(b)), lib.itemTime(b),
  b.checkOut && `fino a ${dayLabel(String(b.checkOut).slice(0, 10))}`,
  b.address || b.location, b.reference && `rif. ${b.reference}`].filter(Boolean).join(" · ");
  return `<section class="pv-nv-sheet" data-nv-detail aria-label="Scheda prenotazione">
  <h3>${esc(b.title || b.name || "Prenotazione")}</h3>
  <p>${esc(meta)}</p>
  ${b.notes ? `<p>${esc(b.notes)}</p>` : ""}
  <div class="pv-nv-row">
  ${b.url && /^https?:\/\//i.test(b.url) ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">Apri prenotazione</a>` : ""}
  ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="edit-booking">Modifica prenotazione</button>
  <button type="button" data-nv-copy="booking:${esc(b.id)}">⋯ Copia in un altro giorno</button>
  <button type="button" data-nv="delete-booking">Cancella prenotazione</button>` : ""}
  <button type="button" data-nv="close-booking">Chiudi scheda</button>
  </div>
  <p class="pv-nv-note">Cancellare chiede conferma e riguarda solo questa prenotazione.</p>
  </section>`;
  }

  function expensesHtml(trip) {
  const balances = lib.shareBalances(trip);
  const suggestions = lib.settlementSuggestions(trip);
  const expenses = (trip.expenses || []).slice().reverse();
  const total = expenses.reduce((sum, e) => sum + Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0), 0);
  return `<h3 class="pv-nv-h2">Dividi spese ${vis("gruppo")}</h3><p class="pv-nv-note">Qui registri le spese già fatte, i saldi e i rimborsi. Il preventivo prima di partire sta in <strong>Budget</strong>.</p>
  <div class="pv-nv-money">
  <div class="pv-nv-stat"><small>Spese registrate</small><strong>${esc(lib.formatEuroCents(total))}</strong><span class="pv-nv-note">${expenses.length} spese</span></div>
  <div class="pv-nv-stat"><small>Rimborsi da fare</small><strong>${suggestions.length}</strong><span class="pv-nv-note">${suggestions.length ? "vedi sotto chi deve a chi" : "tutti in pari"}</span></div>
  </div>
  <div class="pv-nv-actions">
  ${canEdit() ? `<button type="button" class="pv-nv-add-expense" data-nv="add-expense">+ Spesa</button>
  <button type="button" data-nv="add-transfer">Registra rimborso</button>` : ""}
  </div>
  <h3 class="pv-nv-h2">Saldi</h3>
  ${(trip.members || []).map((m) => {
  const v = balances[String(m.id)] || 0;
  const label = v > 0 ? `deve ricevere ${lib.formatEuroCents(v)}` : v < 0 ? `deve dare ${lib.formatEuroCents(-v)}` : "in pari";
  return `<div class="pv-nv-card" role="article"><div class="pv-nv-person">${avatar(m.name || m.username)}<div class="grow"><strong>${esc(capName(m.name || m.username || "Compagno"))}</strong><span class="pv-nv-meta">${esc(label)}</span></div></div></div>`;
  }).join("") || `<div class="pv-nv-empty">Nessun compagno ancora.</div>`}
  ${suggestions.length ? `<h3 class="pv-nv-h2">Chi deve a chi</h3>
  <p class="pv-nv-note">${canEdit() ? "Tocca un rimborso per registrarlo già compilato: controlli e salvi." : "Sola lettura: vedi chi deve a chi, senza registrare rimborsi."}</p>` + suggestions.map((t) =>
  canEdit()
  ? `<button type="button" class="pv-nv-card" data-nv-settle="${esc(t.from)}|${esc(t.to)}|${t.amount}" aria-label="Registra rimborso da ${esc(memberName(trip, t.from))} a ${esc(memberName(trip, t.to))} di ${esc(lib.formatEuroCents(t.amount))}"><strong>${esc(memberName(trip, t.from))} → ${esc(memberName(trip, t.to))}</strong><span class="pv-nv-meta">${esc(lib.formatEuroCents(t.amount))} · tocca per registrare il rimborso</span></button>`
  : `<div class="pv-nv-card" role="article"><strong>${esc(memberName(trip, t.from))} → ${esc(memberName(trip, t.to))}</strong><span class="pv-nv-meta">${esc(lib.formatEuroCents(t.amount))}</span></div>`).join("") : ""}
  <h3 class="pv-nv-h2">Ultime spese</h3>
  ${expenses.length ? (state.showAll.expenses ? expenses : expenses.slice(0, 30)).map((e) => {
  const cents = Math.trunc(Number.isFinite(e.amountCents) ? e.amountCents : Number(e.amount) || 0);
  return `<div class="pv-nv-card${highlightClass("spesa", e.id)}" role="article"${anchor("spesa", e.id)}><span class="pv-nv-kind">${esc(e.category || "Spesa")}</span> ${vis("gruppo")}
  <strong>${esc(e.title || "Spesa")} · ${esc(lib.formatEuroCents(cents))}</strong>
  <span class="pv-nv-meta">${esc([e.date ? dayLabelFull(e.date) : "", `pagato da ${memberName(trip, e.payer || e.paidBy)}`,
  (e.shares || []).length ? `diviso tra ${e.shares.length}` : "", e.notes || ""].filter(Boolean).join(" · "))}</span>
  ${e.receipt ? `<img class="pv-nv-receipt-preview" src="${esc(e.receipt)}" alt="Foto scontrino">` : ""}
  ${crudButtons("expense", e.id)}</div>`;
  }).join("") + showAllButton("expenses", expenses.length, 30, "spese")
  : `<div class="pv-nv-empty">${cuscoStickerHtml("coin")}<strong>Nessuna spesa ancora.</strong><br>Usa «+ Spesa» qui sopra in Dividi spese: importo, chi ha pagato, divisione.</div>`}
  ${(trip.transfers || []).length ? `<h3 class="pv-nv-h2">Rimborsi registrati</h3>` +
  (state.showAll.transfers ? (trip.transfers || []).slice().reverse()
  : (trip.transfers || []).slice().reverse().slice(0, 15)).map((t) =>
        `<div class="pv-nv-card${highlightClass("rimborso", t.id)}" role="article"${anchor("rimborso", t.id)}><strong>${esc(memberName(trip, t.from))} → ${esc(memberName(trip, t.to))} · ${esc(lib.formatEuroCents(t.amount || t.amountCents || 0))}</strong><span class="pv-nv-meta">${esc([t.date, t.notes].filter(Boolean).join(" · "))}</span>
  ${crudButtons("transfer", t.id)}</div>`).join("") +
  showAllButton("transfers", (trip.transfers || []).length, 15, "rimborsi") : ""}`;
  }

  function myVoterAliases(trip) {
  let username = "";
  try {
  const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
  username = String(session?.user?.username || "").trim();
  } catch { /* identità dal compagno */ }
  const me = (trip.members || []).find((m) => String(m.id) === myMemberId(trip));
  const ordered = state.data?.personalRole
  ? [state.data?.personalMemberId, me?.id, state.data?.personalName, me?.name]
  : [username, me?.id, me?.name];
  return ordered.map((v) => String(v || "")).filter(Boolean)
  .filter((v, i, a) => a.indexOf(v) === i);
  }

  async function loadInvites() {
  if (!isOwner() || state.inviteBusy) return;
  state.inviteBusy = true;
  try {
  const res = await fetch(`/api/trips/${encodeURIComponent(state.auth.id)}/access`, {
  headers: { Authorization: `Bearer ${state.auth.key}` }, cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !Array.isArray(data.invites)) throw new Error("inviti");
  state.invites = data.invites;
  state.rotation = data.rotation || null;
  state.invitesError = "";
  } catch {
  state.invitesError = "Non riesco a leggere gli inviti ora. Controlla la connessione e tocca Riprova inviti.";
  } finally {
  state.inviteBusy = false;
  if (state.open && state.section === "gruppo" && !state.form) render();
  }
  }
  function invitesHtml(trip) {
  return lib.invitesSectionHtml({ trip, invites: state.invites, invitesError: state.invitesError,
  inviteLink: state.inviteLink, inviteBusy: state.inviteBusy, draft: state.inviteDraft,
  rotation: state.rotation, rotationConfirm: state.rotationConfirm, rotationBusy: state.rotationBusy,
  personalRole: state.preview || state.data?.personalRole,
  personalExpiresAt: state.preview ? "" : state.data?.personalExpiresAt, isOwner: isOwner() });
  }
  function groupHtml(trip) {
  const polls = Array.isArray(trip.meta?.polls) ? trip.meta.polls : [];
  const me = myMemberId(trip);
  const balances = lib.shareBalances(trip);
  return `<h3 class="pv-nv-h2">Compagni</h3>
  ${(trip.members || []).map((m) => {
  const v = balances[String(m.id)] || 0;
  const linkedInvite = (state.invites || []).find((inv) =>
  String(inv.memberId || "") === String(m.id) && !inv.expired);
  return `<div class="pv-nv-card pv-nv-member-card${highlightClass("compagno", m.id)}" role="article"${anchor("compagno", m.id)}><div class="pv-nv-person">${avatar(m.name || m.username)}<div class="grow"><strong>${esc(m.name || m.username || "Compagno")}${String(m.id) === me ? " (tu)" : ""}</strong>
  <span class="pv-nv-meta">${esc(v > 0 ? `deve ricevere ${lib.formatEuroCents(v)}` : v < 0 ? `deve dare ${lib.formatEuroCents(-v)}` : "in pari")}${linkedInvite ? ` · invito personale collegato (${linkedInvite.role === "editor" ? "può modificare" : "sola lettura e voto"}${linkedInvite.expiresAt ? `, scade il ${safeDate(linkedInvite.expiresAt)}` : ""})` : ""}</span>
  ${canEdit() && isOwner() ? `<span class="pv-nv-crud">
  <button type="button" data-crud="member:edit" data-crud-id="${esc(m.id)}">Rinomina</button>
  ${String(m.id) === me ? "" : `<button type="button" class="pv-nv-danger-quiet" data-crud="member:delete" data-crud-id="${esc(m.id)}">Rimuovi</button>`}
  </span>` : ""}</div></div></div>`;
  }).join("") || `<div class="pv-nv-empty">Nessun compagno ancora.</div>`}
  <div class="pv-nv-actions">
  ${canEdit() && isOwner() ? `<button type="button" data-nv="add-member">+ Aggiungi compagno</button>` : ""}
  ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add-poll">+ Nuova votazione</button>` : ""}
  </div>
  <h3 class="pv-nv-h2">Votazioni</h3>
  ${polls.length ? polls.map((poll) => `<section class="pv-nv-sheet${highlightClass("votazione", poll.id)}" aria-label="Votazione ${esc(poll.title || "")}"${anchor("votazione", poll.id)}>
  <h3>${esc(poll.title || "Votazione")} ${vis("gruppo")}</h3>
  ${poll.description ? `<p>${esc(poll.description)}</p>` : ""}
  <p class="pv-nv-note">${poll.status === "closed" ? "Votazione chiusa" : "Votazione aperta"}${me ? (isPersonalViewer() ? " · con la sola lettura puoi votare" : "") : " · per votare devi essere tra i compagni"}</p>
  <p><strong>${esc(lib.pollResultView(poll).label)}</strong></p>
  <div class="pv-nv-row">
${(poll.options || []).map((o) => {
const votes = (o.votes || []).length;
const totalVotes = Math.max(1, (poll.options || []).reduce((n, x) => n + (x.votes || []).length, 0));
const pct = Math.round((votes / totalVotes) * 100);
const mine = me && (o.votes || []).map(String).some((v) => myVoterAliases(trip).includes(v));
const voterNames=(o.votes||[]).map(v=>(trip.members||[]).find(m=>String(m.id)===String(v))?.name||"Compagno");
const btn = (canEdit() || isPersonalViewer()) && me && poll.status !== "closed"
? `<button type="button" class="${mine ? "pv-nv-primary" : ""}" data-nv-vote="${esc(poll.id)}|${esc(o.id)}"><span>${esc(o.label)}${mine ? " · il tuo voto" : ""}</span><strong>${votes} · ${pct}%</strong></button>`
: `<span class="pv-nv-kind">${esc(o.label)} · ${votes} voti · ${pct}%</span>`;
return `<div class="pv-nv-vote">${btn}<div class="pv-nv-votebar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${pct}%"><i style="width:${pct}%"></i></div>${voterNames.length ? `<div class="pv-nv-voters">${voterNames.slice(0, 8).map((n) => avatar(n)).join("")}</div>` : ""}</div>`;
}).join("")}
  </div>
  ${canEdit() ? `<div class="pv-nv-crud">
  <button type="button" data-crud="poll:toggle" data-crud-id="${esc(poll.id)}">${poll.status === "closed" ? "Riapri votazione" : "Chiudi votazione"}</button>
  <button type="button" data-crud="poll:delete" data-crud-id="${esc(poll.id)}">Cancella votazione</button>
  </div>` : ""}
  </section>`).join("")
  : `<div class="pv-nv-empty">${cuscoStickerHtml("happy")}<strong>Nessuna votazione.</strong><br>Tocca «+ Nuova votazione» qui sopra: la crei e la voti senza uscire dal viaggio.</div>`}${invitesHtml(trip)}`;
  }

  function vacciniGhanaHtml(trip){if(!ghanaTrip(trip))return"";if(!state.vacciniLib){void loadVaccini();return `<section class="pv-nv-sheet" aria-label="Da preparare, vaccini Ghana"><h3>Da preparare · Vaccini Ghana ${vis("gruppo")}</h3>${state.vacciniError?`<p role="alert">${esc(state.vacciniError)}</p><div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv="vaccini-retry">Riprova</button></div>`:`<p class="pv-nv-note" role="status">Un attimo, carico le cose da fare per i vaccini…</p>`}</section>`;}let gruppoShown=false;const visOnce=(k)=>{if(k!=="gruppo")return vis(k);if(gruppoShown)return "";gruppoShown=true;return vis(k);};return state.vacciniLib.vacciniGhanaHtml(vacciniDone(),{esc,vis:visOnce});}
  function checklistHtml(trip) {
  const view = lib.checklistView(trip);
  return `${vacciniGhanaHtml(trip)}<h3 class="pv-nv-h2">Lista e valigia ${vis("telefono")}</h3><p class="pv-nv-note">La tua lista resta personale su questo dispositivo: il gruppo non la vede e non la spunta.</p>
  <div class="pv-nv-stat" style="margin-bottom:14px">${cuscoStickerHtml("check")}<small>Preparazione</small>
  <strong>${view.done} di ${view.total} fatte</strong>
  <div class="pv-nv-bar"><i style="width:${view.total ? Math.round((view.done / view.total) * 100) : 0}%"></i></div>
  <span class="pv-nv-note">Lista personale.${view.duplicates ? ` ${view.duplicates} doppioni salvati nascosti in lettura, non cancellati.` : ""}</span></div>
  <div class="pv-nv-tre" aria-label="Gruppi lista">
  <div class="pv-nv-card"><strong>Da preparare</strong><span class="pv-nv-meta">${view.groups.filter(g=>g.section==="Da preparare").reduce((n,g)=>n+g.items.filter(i=>!i.done).length,0)} da fare</span></div>
  <div class="pv-nv-card"><strong>Valigia</strong><span class="pv-nv-meta">${view.groups.filter(g=>g.section!=="Da preparare").reduce((n,g)=>n+g.items.filter(i=>!i.done).length,0)} da mettere</span></div>
  <div class="pv-nv-card"><strong>Fatto</strong><span class="pv-nv-meta">${view.done} spuntate</span></div>
  </div>
  <div class="pv-nv-actions">${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add-checklist">+ Aggiungi alla lista</button>` : ""}</div>
  ${view.groups.length ? view.groups.map((g) => `
  <h3 class="pv-nv-h2">${esc(g.section)}</h3>
  ${g.items.map((item) => `<div class="pv-nv-docrow${highlightClass("lista", item.id)}"${anchor("lista", item.id)}><button type="button" class="pv-nv-check" style="flex:1;margin:0" data-nv-check="${esc(item.id)}" data-done="${item.done}" ${canEdit() ? "" : "disabled"} aria-pressed="${item.done}">
  <span class="box">${item.done ? "✓" : ""}</span><span class="t">${esc(item.title)}${item.due ? ` · entro ${esc(item.due)}` : ""}</span></button>${canEdit() ? `<button type="button" class="pv-nv-pin" data-crud="checklist:edit" data-crud-id="${esc(item.id)}">Modifica</button><button type="button" class="pv-nv-pin" data-nv-delete-check="${esc(item.id)}">Cancella</button>` : ""}</div>`).join("")}`).join("")
  : `<div class="pv-nv-empty">${cuscoStickerHtml("suitcase")}<strong>Lista vuota.</strong><br>Aggiungi la prima cosa da preparare.</div>`}
  <p class="pv-nv-note">Seleziona una voce per spuntarla. Per cancellarla usa «Cancella» accanto: chiede conferma.</p>`;
  }

  function preventivoLinesHtml(trip) {
  const v = lib.preventivoLinesView(trip);
  return `<section class="pv-nv-sheet" aria-label="Preventivo dettagliato">
  <h3>Preventivo dettagliato ${vis("gruppo")}</h3>
  <p>Totale <strong>${esc(lib.formatEuroCents(v.groupCents))}</strong> · ${esc(lib.formatEuroCents(v.perPersonCents))} a persona (${v.travelers} ${v.travelers === 1 ? "persona" : "persone"}) · ${esc(lib.formatEuroCents(v.perDayPpCents))} al giorno a persona${v.scenario ? ` · scenario ${esc(v.scenario)}` : ""}.</p>
  ${v.lines.length ? `<details class="pv-nv-fold" ${v.lines.length <= 3 ? "open" : ""}><summary>Voci del preventivo <span class="pv-nv-fold-sum">${v.lines.length} voci, tocca per vedere</span></summary>` + v.lines.map((l) => `<div class="pv-nv-card" role="article">
  <strong>${esc(l.title)}</strong>
  <span class="pv-nv-meta">${esc(l.category)} · ${String(l.qty).replace(".", ",")} × ${esc(lib.formatEuroCents(l.unitCents))} = <strong>${esc(lib.formatEuroCents(l.totalCents))}</strong>${l.status ? ` · ${esc(l.status)}` : ""}</span>
  ${canEdit() ? `<span class="pv-nv-crud">
  <button type="button" data-crud="preventivo:edit" data-crud-id="${esc(l.id)}">Modifica</button>
  <button type="button" data-crud="preventivo:delete" data-crud-id="${esc(l.id)}">Cancella</button>
  </span>` : ""}</div>`).join("") + `</details>`
  : `<p class="pv-nv-note">Nessuna voce dettagliata ancora: aggiungi volo, alloggio, cibo e il resto. Il totale si aggiorna da solo e si confronta con le spese reali qui in Budget.</p>`}
  </section>`;
  }
  function preventivoLineFormHtml(trip) {
  const editing = state.form.mode === "edit"
  ? lib.preventivoLinesView(trip).lines.find((l) => l.id === String(state.form.id)) : null;
  const cats = ["Voli", "Alloggio", "Cibo", "Trasporti", "Attività", "Assicurazione", "Telefono e internet", "Altre voci"];
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="preventivo-line" aria-label="${editing ? "Modifica voce preventivo" : "Nuova voce preventivo"}">
  <h3>${editing ? "Modifica voce preventivo" : "Nuova voce preventivo"}</h3>
  <label for="pv-nv-pv-title">Nome della voce</label>
  <input id="pv-nv-pv-title" name="title" required maxlength="140" value="${esc(editing?.title || "")}" placeholder="Es. Volo andata e ritorno">
  <label for="pv-nv-pv-cat">Categoria</label>
  <select id="pv-nv-pv-cat" name="category">${cats.map((c) =>
        `<option value="${c}" ${editing?.category === c ? "selected" : ""}>${c}</option>`).join("")}</select>
  <label for="pv-nv-pv-qty">Quantità</label>
  <input id="pv-nv-pv-qty" name="qty" inputmode="decimal" value="${esc(editing ? String(editing.qty).replace(".", ",") : "1")}">
  <label for="pv-nv-pv-unit">Prezzo per una in euro</label>
  <input id="pv-nv-pv-unit" name="unitEur" required inputmode="decimal" value="${esc(editing ? String(editing.unitCents / 100).replace(".", ",") : "")}" placeholder="Es. 450">
  <label for="pv-nv-pv-status">Stato (facoltativo)</label>
  <select id="pv-nv-pv-status" name="status">${["", "Da pagare", "Pagata", "Da confermare"].map((x) =>
        `<option value="${x}" ${editing?.status === x ? "selected" : ""}>${x || "Non indicato"}</option>`).join("")}</select>
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">${editing ? "Salva modifiche" : "Salva voce"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div>
  <p>${vis("gruppo")} Voce del preventivo del gruppo. Totale = quantità × prezzo.</p>
  </form>`;
  }

  function moneyHtml(trip) {
  const m = lib.moneyView(trip);
  const s = m.savings;
  const pace = lib.savingsPaceView(trip, todayIso());
  const currencies = lib.currenciesView(trip);
  const eur = (v) => esc(lib.formatEuroCents(Math.round(v * 100)));
  const savedPct = s?.goalEur ? Math.min(100, Math.round((s.savedEur / s.goalEur) * 100)) : 0;
  return `<h3 class="pv-nv-h2">Budget: preventivo e risparmio</h3><p class="pv-nv-note">Qui prevedi quanto spenderai e segui il risparmio. Le spese già fatte e i rimborsi stanno in <strong>Dividi spese</strong>.</p><div class="pv-nv-scope-legend" aria-label="Chi vede cosa"><span>${vis("gruppo")} preventivo e confronto</span><span>${vis("telefono")} budget su questo telefono</span><span>${vis("soloTu")} risparmio, non mandato agli invitati</span></div>
  <div class="pv-nv-money">
  <div class="pv-nv-stat"><small>Spese reali registrate</small><strong>${esc(lib.formatEuroCents(m.expensesCents))}</strong></div>
  <div class="pv-nv-stat"><small>${esc(m.capLabel || "Preventivo o budget")}</small><strong>${m.capCents ? esc(lib.formatEuroCents(m.capCents)) : "Non impostato"}</strong></div>
  </div>
  ${m.capCents ? `<section class="pv-nv-sheet"><h3>Confronto preventivo e spese</h3>
  <div class="pv-nv-bar"><i style="width:${Math.min(100, m.usedPct || 0)}%"></i></div>
  <p>Usato il <strong>${m.usedPct}%</strong> di ${esc(m.capLabel.toLowerCase())}.
  ${m.remainingCents >= 0 ? `Restano <strong>${esc(lib.formatEuroCents(m.remainingCents))}</strong>.` : `Sei oltre di <strong>${esc(lib.formatEuroCents(-m.remainingCents))}</strong>.`}</p>
  ${m.preventivoCents && m.budgetCents ? `<p class="pv-nv-note">Preventivo salvato ${esc(lib.formatEuroCents(m.preventivoCents))} · budget personale ${esc(lib.formatEuroCents(m.budgetCents))}.</p>` : ""}
  </section>` : `<div class="pv-nv-empty">Imposta un budget qui sotto oppure salva un preventivo completo: poi vedrai il confronto con le spese reali.</div>`}
  ${preventivoLinesHtml(trip)}
  ${currencies.length ? `<section class="pv-nv-sheet" aria-label="Valute delle spese">
  <h3>Valute</h3>
  ${currencies.map((c) => `<p><strong>${esc(c.code)}</strong> · ${esc(lib.countLabel(c.count, "spesa", "spese"))} · in euro ${esc(lib.formatEuroCents(c.eurCents))}${c.code !== "EUR" && c.localAmount ? ` · importo locale dichiarato ${esc(String(c.localAmount).replace(".", ","))} ${esc(c.code)}` : ""}</p>`).join("")}
  <p class="pv-nv-note">Il totale in euro viene dagli importi salvati. Per le altre valute il cambio lo scrivi tu nella spesa: non invento tassi.</p>
  </section>` : ""}
  <div class="pv-nv-actions">
  ${canEdit() ? `<button type="button" data-nv="edit-budget">Imposta budget</button>` : ""}
  ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add-preventivo-line">+ Voce preventivo</button>` : ""}
  </div>
  <h3 class="pv-nv-h2">Risparmio ${vis("soloTu")}</h3>
  ${s ? `<section class="pv-nv-sheet pv-nv-savings"><h3>${eur(s.savedEur)} su ${eur(s.goalEur)}</h3>
  <div class="pv-nv-bar"><i style="width:${savedPct}%"></i></div>
  <p>${savedPct}% dell'obiettivo${s.deadline ? ` · entro ${esc(dayLabelFull(s.deadline))}` : ""}. Importo scritto da te, nessun collegamento alla banca.</p>
  ${pace?.reached ? `<p><strong>Obiettivo raggiunto.</strong> Complimenti: il resto è margine.</p>`
  : pace ? `<p>Mancano <strong>${eur(pace.remainingEur)}</strong>${pace.weeksLeft ? ` in ${pace.weeksLeft} ${pace.weeksLeft === 1 ? "settimana" : "settimane"}: servono circa <strong>${eur(pace.perWeekNeededEur)} a settimana</strong>` : ""}.</p>
  ${pace.pacePerWeekEur != null ? `<p>Il tuo ritmo vero, dai movimenti registrati nelle ultime 4 settimane: <strong>${eur(pace.pacePerWeekEur)} a settimana</strong>${pace.perWeekNeededEur ? (pace.pacePerWeekEur >= pace.perWeekNeededEur ? " · sei in linea con l'obiettivo." : " · sotto il ritmo che serve: aggiungi qualcosa o sposta la scadenza.") : "."}</p>`
  : `<p class="pv-nv-note">Registra i movimenti settimanali qui sotto e vedrai il tuo ritmo vero, non una stima inventata.</p>`}` : ""}
  ${(pace?.weekly?.length || pace?.movements?.length) ? `<details class="pv-nv-fold"><summary>Movimenti <span class="pv-nv-fold-sum">${pace.movements?.length || 0} registrati, tocca per vedere</span></summary>
  ${pace?.weekly?.length ? `<h3 style="margin-top:10px">Movimenti per settimana</h3>
  ${pace.weekly.map((w) => `<p>Settimana del ${esc(dayLabelFull(w.weekStart))}: <strong>${w.totalEur >= 0 ? "+" : "−"}${eur(Math.abs(w.totalEur))}</strong> in ${esc(lib.countLabel(w.count, "movimento", "movimenti"))}</p>`).join("")}` : ""}
  ${pace?.movements?.length ? `<h3 style="margin-top:16px">Ultimi movimenti</h3>
  ${pace.movements.slice(0, 10).map((mv) => `<p>${esc(dayLabelFull(mv.date))}: <strong>${mv.amountEur >= 0 ? "+" : "−"}${eur(Math.abs(mv.amountEur))}</strong>${mv.note ? ` · ${esc(mv.note)}` : ""}</p>`).join("")}` : ""}
  </details>` : ""}
  ${canEdit() ? `<div class="pv-nv-row">
  <button type="button" class="pv-nv-primary" data-nv="add-savings-movement">+ Movimento settimanale</button>
  <button type="button" data-nv="edit-savings">Aggiorna obiettivo</button></div>` : ""}
  </section>` : `<div class="pv-nv-empty"><strong>Nessun obiettivo di risparmio.</strong><br>${canEdit() ? "Impostalo qui: quanto hai messo da parte e quanto vuoi raggiungere. Poi registri i movimenti settimana per settimana." : ""}</div>
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-primary" data-nv="edit-savings">Imposta risparmio</button></div>` : ""}`}`;
  }
  function savingsMovementFormHtml(trip) {
  const pace = lib.savingsPaceView(trip, todayIso());
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="savings-movement" aria-label="Movimento di risparmio">
  <h3>Movimento settimanale</h3>
  <p class="pv-nv-note">${pace ? `Ora hai messo da parte ${esc(lib.formatEuroCents(Math.round(pace.savedEur * 100)))} su ${esc(lib.formatEuroCents(Math.round(pace.goalEur * 100)))}.` : ""}
  Scrivi quanto hai messo da parte questa settimana: si aggiunge alla storia e aggiorna il totale. Se hai tolto soldi, scrivi un numero negativo.</p>
  <label for="pv-nv-sm-amount">Importo in euro</label>
  <input id="pv-nv-sm-amount" name="amountEur" required inputmode="decimal" placeholder="Es. 67">
  <label for="pv-nv-sm-date">Data</label>
  <input id="pv-nv-sm-date" name="date" type="date" value="${esc(todayIso())}">
  <label for="pv-nv-sm-note">Nota (facoltativo)</label>
  <input id="pv-nv-sm-note" name="note" maxlength="200" placeholder="Es. Settimana 3">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : "Salva movimento"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div>
  </form>`;
  }

  function nextActionHtml(trip) {
  const a = state.nextAction;
  if (!a || state.section !== "panoramica" || state.form) return "";
  const target = { itinerary: "itinerario", packing: "lista", documents: "documenti",
  bookings: "itinerario", expenses: "spese" }[a.section] || "itinerario";
  return `<section class="pv-nv-sheet" aria-label="Prossima cosa da fare">
  <span class="pv-nv-kind">Prossima cosa da fare</span>
  <h3>${esc(a.title)}</h3>
  ${a.detail ? `<p>${esc(a.detail)}</p>` : ""}
  <div class="pv-nv-row"><button type="button" class="pv-nv-primary" data-nv-next="${target}">${esc(a.cta || "Apri")}</button></div>
  </section>`;
  }

  function themeMode() {
  const saved = readJsonKey("viavia-theme-v1");
  const raw = String((typeof saved === "string" ? saved : saved?.mode) ||
    document.documentElement.dataset.pvThemeMode || "system").toLowerCase();
  if (["system", "auto", "automatico", "automatic"].includes(raw)) return "system";
  return ["light", "dark"].includes(raw) ? raw : "system";
  }
  function applyThemeMode(mode) {
  const m = ["system", "light", "dark"].includes(mode) ? mode : "system";
  try { localStorage.setItem("viavia-theme-v1", JSON.stringify({ mode: m })); } catch { /* solo ora */ }
  const dark = m === "dark" || (m === "system" &&
  window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const rootEl = document.documentElement;
  rootEl.dataset.pvTheme = dark ? "dark" : "light";
  rootEl.dataset.pvThemeMode = m;
  rootEl.style.colorScheme = dark ? "dark" : "light";
  rootEl.classList.toggle("dark", dark);
  try { window.dispatchEvent(new CustomEvent("pv-theme-changed", { detail: { mode: m, dark } })); } catch { /* ok */ }
  }
  const TEXT_SIZES = { sm: ["Piccolo", "0.9"], md: ["Normale", "1"], lg: ["Grande", "1.125"], xl: ["Extra", "1.1875"] };
  function textSize() {
  const v = readJsonKey("viavia-text-size-v1")?.size;
  return TEXT_SIZES[v] ? v : "md";
  }
  function applyTextSize(size) {
  const key = TEXT_SIZES[size] ? size : "md";
  try { localStorage.setItem("viavia-text-size-v1", JSON.stringify({ size: key })); } catch { /* solo ora */ }
  document.documentElement.dataset.pvText = key;
  document.documentElement.style.setProperty("--pv-text-zoom", TEXT_SIZES[key][1]);
  try { window.dispatchEvent(new CustomEvent("pv-text-size-changed", { detail: { size: key } })); } catch { /* ok */ }
  }

  function memoriesHtml(trip) {
  const view = lib.memoriesView(trip);
  const index = readJsonKey("viavia-archive-index-v1");
  const archivedTrips = Array.isArray(index) ? index : [];
  return `<h3 class="pv-nv-h2">Diario e ricordi ${vis("gruppo")}</h3>
  ${view.diary ? `<section class="pv-nv-sheet${highlightClass("diario", "diary")}"${anchor("diario", "diary")}><h3>Diario del viaggio</h3><p>${esc(view.diary)}</p>
  ${crudButtons("diary", "diary", { delLabel: "Cancella diario" })}</section>` : ""}
  ${view.memories.length ? (state.showAll.memories ? view.memories : view.memories.slice(0, 40)).map((m) =>
        `<div class="pv-nv-card${highlightClass("ricordo", m.id)}" role="article"${anchor("ricordo", m.id)}><span class="pv-nv-kind">Ricordo${m.day ? ` \u00b7 ${esc(dayLabel(m.day))}` : ""}</span>
  ${m.photo ? `<img class="pv-nv-memory-photo" src="${esc(m.photo)}" alt="Foto ricordo" loading="lazy" onerror="this.remove()">` : ""}
  <strong>${esc(m.text || "Foto del viaggio")}</strong>
  ${m.photo ? `<span class="pv-nv-meta"><a href="${esc(m.photo)}" target="_blank" rel="noopener">Apri foto</a></span>` : ""}
  ${crudButtons("memory", m.id)}</div>`).join("") +
  showAllButton("memories", view.memories.length, 40, "ricordi")
  : `<div class="pv-nv-empty">${cuscoStickerHtml("camera")}<strong>Nessun ricordo ancora.</strong><br>Aggiungi una nota, una foto dal telefono o il link di una foto: restano nel viaggio di sempre.</div>`}
  <p class="pv-nv-note">Anteprima riepilogo: contiene titolo, date, tappe, spese totali e ricordi del gruppo. Non contiene lista, budget, risparmio, assicurazione n\u00e9 documenti personali.</p>
  <div class="pv-nv-actions">
  <button type="button" data-nv="share-summary">Condividi riepilogo</button>
  ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add-memory">+ Aggiungi ricordo</button>` : ""}
  </div>
  ${view.archived ? `<p class="pv-nv-note">Questo viaggio \u00e8 archiviato: dati e ricordi restano. Per toglierlo dall'archivio usa «Togli dall'archivio» in Panoramica.</p>` : ""}
  <h3 class="pv-nv-h2">Archivio ${vis("telefono")}</h3>
  ${archivedTrips.length ? archivedTrips.slice(0, 20).map((a) =>
        `<div class="pv-nv-card" role="article"><strong>${esc(a.title || "Viaggio")}</strong>
  <span class="pv-nv-meta">${esc([a.destination, a.start && a.end ? `${a.start} \u2013 ${a.end}` : "",
            `spese ${lib.formatEuroCents(a.spentCents || 0)}`].filter(Boolean).join(" \u00b7 "))}</span></div>`).join("")
  : `<div class="pv-nv-empty">Nessun viaggio archiviato su questo dispositivo.</div>`}
`;
  }

  function memoryFormHtml(trip) {
  const view = lib.memoriesView(trip);
  const editing = state.form.mode === "edit"
  ? view.memories.find((m) => String(m.id) === String(state.form.id)) : null;
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="memory" aria-label="${editing ? "Modifica ricordo" : "Aggiungi ricordo"}">
  <h3>${editing ? "Modifica ricordo" : "Nuovo ricordo"}</h3>
  <label for="pv-nv-m-text">Nota o luogo</label>
  <input id="pv-nv-m-text" name="text" maxlength="500" placeholder="Es. Tramonto sul mare…" value="${esc(editing?.text || "")}">
  <label for="pv-nv-m-photo-file">Foto dal telefono (se vuoi)</label>
  <input id="pv-nv-m-photo-file" type="file" accept="image/jpeg,image/png,image/webp" data-nv-memory-photo>
  <img data-nv-memory-preview alt="Anteprima foto ricordo" ${editing?.photo ? `src="${esc(editing.photo)}"` : "hidden"} style="max-width:100%;border-radius:14px;margin:8px 0">
  <input type="hidden" name="photoData" value="${esc(editing?.photo?.startsWith("data:") ? editing.photo : "")}">
  <label for="pv-nv-m-photo">Oppure link a una foto</label>
  <input id="pv-nv-m-photo" name="photo" type="url" maxlength="500" placeholder="https://…" value="${esc(editing?.photo?.startsWith("data:") ? "" : editing?.photo || "")}">
  <label for="pv-nv-m-day">Giorno del ricordo</label>
  <input id="pv-nv-m-day" name="day" type="date" value="${esc(editing?.day || trip.start || "")}">
  ${editing ? "" : `<label for="pv-nv-m-diary">Diario del viaggio</label>
  <textarea id="pv-nv-m-diary" name="diary" rows="4" maxlength="20000" placeholder="Com'è andata?">${esc(view.diary)}</textarea>`}
  <div class="pv-nv-row">
  <button type="submit" class="pv-nv-primary" ${state.busy ? "disabled" : ""}>${state.busy ? "Salvo…" : editing ? "Salva modifiche" : "Salva ricordo"}</button>
  <button type="button" data-nv="cancel-form">Annulla</button>
  </div>
  <p>${vis("gruppo")} Ricordo del viaggio: lo vedono gli invitati. Foto ridotta sul telefono, massimo circa 390 KB.</p>
  </form>`;
  }

  function documentFileFormHtml(trip) {
  const cat = state.form.category || "Documenti";
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="document-file" aria-label="Carica documento dal telefono">
  <h3>Carica PDF o foto dal telefono</h3>
  <label for="pv-nv-df-file">File (PDF, JPG, PNG o WebP)</label>
  <input id="pv-nv-df-file" name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required>
  <label for="pv-nv-df-title">Nome (se vuoto uso il nome del file)</label>
  <input id="pv-nv-df-title" name="title" maxlength="160" placeholder="Es. Certificato assicurazione">
  <label for="pv-nv-df-cat">Categoria</label>
  <input id="pv-nv-df-cat" name="category" maxlength="40" value="${esc(cat)}">
  <label for="pv-nv-df-due">Scadenza (facoltativo)</label>
  <input id="pv-nv-df-due" name="due" type="date">
  ${lib.scopeChoiceHtml({
  personalNote: "Solo questo telefono, massimo 2 MB. Il gruppo non lo vede.",
  sharedNote: "Nel viaggio del gruppo, massimo 500 KB. Gli invitati possono aprirlo." })}
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">Salva documento</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div>
  <p class="pv-nv-note">Su iPhone scegli il file da File o dalle foto. Niente viene caricato finché non tocchi «Salva documento».</p>
  </form>`;
  }
  function templateFormHtml(trip) {
  return `<form class="pv-nv-sheet pv-nv-form" data-nv-form data-kind="template" aria-label="Salva modello viaggio">
  <h3>Salva questo viaggio come modello</h3>
  <p class="pv-nv-note">Nel modello restano tappe (con il giorno relativo), lista e voci preventivo. Spese, compagni, prenotazioni e documenti non entrano nel modello. Il modello resta su questo telefono. ${vis("telefono")}</p>
  <label for="pv-nv-tpl-name">Nome del modello</label>
  <input id="pv-nv-tpl-name" name="name" required maxlength="80" value="${esc(trip.title || "")}" placeholder="Es. Weekend al mare">
  <div class="pv-nv-row"><button type="submit" class="pv-nv-primary">Salva modello</button>
  <button type="button" data-nv="cancel-form">Annulla</button></div>
  </form>`;
  }

  function documentsHtml(trip) {
  const ins = trip.meta?.insurance || null;
  const view = lib.documentsView(trip, personalFiles(), personalPins());
  const docRow = (d) => {
  const exp = lib.documentExpiryState(d.due, todayIso());
  const meta = [
  d.category || d.source, d.fileName || "",
  d.fileSize ? `${Math.max(1, Math.round(d.fileSize / 1024))} KB` : "",
  d.due ? `entro ${dayLabel(d.due)}${exp.label ? ` (${exp.label})` : ""}` : ""].filter(Boolean).join(" · ");
  return `<div class="pv-nv-docrow${highlightClass("documento", d.key)}"${anchor("documento", d.key)}>
  <div class="pv-nv-card" role="article"><strong>${esc(d.title)}</strong> ${vis(d.personal ? "telefono" : "gruppo")}
  <span class="pv-nv-meta">${esc(meta)}</span>
  <span class="pv-nv-crud">
  ${d.hasFile ? `<button type="button" data-nv-doc-open="${esc(d.key)}">Apri file</button>` : ""}
  ${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">Apri link</a>` : ""}
  ${canEdit() ? `<button type="button" data-nv-pin="${esc(d.key)}" aria-pressed="${d.pinned}">${d.pinned ? "Fissato" : "Fissa in cima"}</button>` : ""}
  ${canEdit() && d.personal ? `<button type="button" data-nv-doc-del-personal="${esc(d.docId)}">Cancella</button>` : ""}
  ${canEdit() && !d.personal ? `<button type="button" data-crud="document:edit" data-crud-id="${esc(d.key)}" data-crud-source="${esc(d.sourceKey)}" data-crud-docid="${esc(d.docId)}" data-crud-sourcelabel="${esc(d.source)}">Modifica</button>
  <button type="button" data-crud="document:delete" data-crud-id="${esc(d.key)}" data-crud-source="${esc(d.sourceKey)}" data-crud-docid="${esc(d.docId)}" data-crud-sourcelabel="${esc(d.source)}">Cancella</button>` : ""}
  </span></div>
  </div>`;
  };
  return `  <h3 class="pv-nv-h2" id="pv-nv-doc-fissati">Documenti rapidi fissati</h3>
  ${view.pinned.length ? view.pinned.map(docRow).join("")
  : `<p class="pv-nv-note">Nessun documento fissato. Tocca «Fissa in cima» su un documento qui sotto: resterà in cima e sarà dichiarato nella preparazione senza connessione.</p>`}
  ${state.preview ? "" : `<h3 class="pv-nv-h2" id="pv-nv-doc-assicurazione">Assicurazione ${vis("soloTu")}</h3><p class="pv-nv-note">Polizza e certificato personale non vengono mandati agli invitati. Se condividi un file col gruppo, lo vedrà: scegli tu nel caricamento.</p>
  ${ins ? `<section class="pv-nv-sheet"><h3>${esc(ins.product || "Assicurazione viaggio")}</h3>
  <p>${esc([ins.provider, ins.policyNumber && `polizza n. ${ins.policyNumber}`,
  [ins.startDate, ins.endDate].filter(Boolean).join(" → ")].filter(Boolean).join(" · "))}</p>
  ${ins.emergencyPhone ? `<p>Assistenza 24h: <a href="tel:${esc(String(ins.emergencyPhone).replace(/[^+\d]/g, ""))}">${esc(ins.emergencyPhone)}</a></p>` : ""}
  ${(ins.limits || []).length ? `<p class="pv-nv-note">Massimali: ${esc(ins.limits.map((l) => `${l.label} ${l.value}`).join(" · "))}</p>` : ""}
  </section>` : `<div class="pv-nv-empty"><strong>Nessuna polizza salvata.</strong><br>Carica il certificato PDF dal telefono: personale solo qui, oppure condiviso col gruppo.</div>`}
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" data-nv="add-insurance-file">Carica certificato PDF</button></div>` : ""}`}
  <h3 class="pv-nv-h2" id="pv-nv-doc-cassaforte">Cassaforte documenti</h3>
  <p class="pv-nv-note">Personale = solo su questo telefono, il gruppo non lo vede (massimo 2 MB). Condiviso = nel viaggio, chi ha il link lo apre (massimo 500 KB). Fissa in cima quelli importanti: i personali fissati restano fissati solo per te.</p>
  ${canEdit() ? `<div class="pv-nv-actions"><button type="button" class="pv-nv-primary" data-nv="add-document-file">+ Carica PDF o foto</button>
  <button type="button" data-nv="add-document">+ Aggiungi link</button></div>` : ""}
  ${view.others.length ? (state.showAll.documents ? view.others : view.others.slice(0, 40)).map(docRow).join("") +
  showAllButton("documents", view.others.length, 40, "documenti")
  : view.pinned.length ? `<p class="pv-nv-note">Tutti i documenti collegati sono fissati in cima.</p>`
  : `<div class="pv-nv-empty">${cuscoStickerHtml("point")}Nessun documento ancora. Carica un PDF o una foto dal telefono, oppure aggiungi un link.</div>`}
  <div class="pv-nv-actions">
  <button type="button" class="pv-nv-primary" data-nv="ics">Scarica per il calendario</button>
  </div>
  <p class="pv-nv-note">Il file calendario (.ics) contiene partenza, ritorno, prenotazioni e tappe: su iPhone aprilo per aggiungerlo al Calendario, oppure salvalo in File.</p>
  ${reliabilityHtml(trip)}
  ${phrasesHtml(trip)}`;
  }

  function importPreviewHtml(trip) {
  const data = state.importData;
  if (!data) return "";
  const labels = { stops: "tappe", bookings: "prenotazioni", expenses: "spese", transfers: "rimborsi",
  checklist: "voci lista", members: "compagni", polls: "votazioni", reminders: "promemoria",
  phrases: "frasi", memories: "ricordi", documents: "documenti", places: "luoghi", notes: "note" };
  const preview = lib.importPreview(trip, data.trip);
  const addedRows = Object.entries(preview.added).filter(([, n]) => n > 0)
  .map(([k, n]) => `${n} ${k}`).join(", ");
  return `<section class="pv-nv-sheet" role="status" aria-label="Anteprima import">
  <h3>Anteprima: ${esc(data.fileName || "file")}</h3>
  <p>${data.kind === "copia" ? "Copia di sicurezza Pronti? VIA!" : data.kind.startsWith("csv") ? "Foglio .csv" : "Viaggio da file"}${data.exportedAt ? ` del ${esc(safeDateTime(data.exportedAt))}` : ""} · viaggio nel file: <strong>${esc(data.trip.title || "Senza titolo")}</strong></p>
  <p>${preview.rows.filter((r) => r.incoming || r.current).map((r) =>
        `${labels[r.key] || r.key}: qui ${r.current} · nel file ${r.incoming}`).join("<br>")}</p>
  ${preview.conflicts.length ? `<p><strong>Da sapere:</strong><br>${preview.conflicts.map(esc).join("<br>")}</p>` : ""}
  <p>Con <strong>Unisci senza cancellare</strong> entrano solo le voci nuove${addedRows ? `: ${esc(addedRows)}` : ": nessuna, è già tutto qui"}. Titolo, date e voci già presenti restano quelli di qui. Dopo puoi annullare.</p>
  <p>Con <strong>Sostituisci con il file</strong> questo viaggio diventa quello del file: scarica prima la copia di sicurezza qui sopra. Dopo puoi annullare.</p>
  <div class="pv-nv-row">
  <button type="button" class="pv-nv-primary" data-nv="import-merge" ${state.importBusy ? "disabled" : ""}>Unisci senza cancellare</button>
  <button type="button" data-nv="import-replace" ${state.importBusy ? "disabled" : ""}>Sostituisci con il file</button>
  <button type="button" data-nv="import-cancel">Annulla import</button>
  </div>
  </section>`;
  }

  function reliabilityHtml(trip) {
  const prep = state.offlinePrep;
  const rows = (prep?.checks || []).map((c) =>
      `<p>${c.ok ? "✓" : "!"} ${esc(c.label)}${c.detail ? `<br><span class="pv-nv-note">${esc(c.detail)}</span>` : ""}</p>`).join("");
  const versions = lib.versionsView(readJsonKey("viavia-trip-revisions-v1")?.[state.auth?.id] || []);
  const trial = lib.trialIsActive(readJsonKey("viavia-account-v1"), readJsonKey("pv-trial-v1"));
  return `<h3 class="pv-nv-h2" id="pv-nv-doc-offline">Senza connessione e copie</h3>
  <section class="pv-nv-sheet" aria-label="Prepara per offline">
  <h3>${prep?.ready ? "Pronto: puoi partire senza connessione" : prep ? "Non è ancora tutto pronto" : "Prepara per offline"}</h3>
  <p>Un tocco scarica su questo telefono dati del viaggio, sezioni, documenti collegati (prima quelli fissati in cima) e la mappa della zona attorno alle tappe.</p>
  ${(() => { const mv = lib.offlineMapView(trip, prep); return `<p><strong>Area mappa:</strong> ${esc(mv.area)}${mv.preparedAt ? ` · preparata il ${esc(safeDateTime(mv.preparedAt))}` : " · non ancora preparata"}.</p>
  <div class="pv-nv-bar" role="progressbar" aria-valuenow="${mv.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Preparazione senza connessione"><i style="width:${mv.pct}%"></i></div>
  <p class="pv-nv-note">Preparazione al ${mv.pct}%. ${esc(mv.limits)}${mv.hasPoints ? "" : " Nessuna tappa ha una posizione: la mappa non si può preparare, l'elenco sì."}</p>`; })()}
  ${trial ? `<p class="pv-nv-note">Prova senza account: i viaggi sono salvati solo qui, su questo telefono.</p>` : ""}
  ${prep?.at ? `<p class="pv-nv-note">Ultima preparazione: ${esc(safeDateTime(prep.at))}</p>` : ""}
  ${rows}
  ${prep && !prep.ready && prep.missing?.length ? `<p>Manca: ${esc(prep.missing.join(", "))}. Controlla la connessione e tocca Riprova.</p>` : ""}
  <div class="pv-nv-row">
  <button type="button" class="pv-nv-primary" data-nv="offline-prep" ${state.offlineBusy ? "disabled" : ""}>${state.offlineBusy ? "Preparazione in corso…" : prep ? "Prepara di nuovo" : "Prepara per offline"}</button>
  ${prep && !prep.ready ? `<button type="button" data-nv="offline-prep">Riprova</button>` : ""}
  </div>
  </section>
  <section class="pv-nv-sheet" aria-label="Copie e versioni">
  <h3>Copie di sicurezza</h3>
  <p>Copia del viaggio, riepilogo PDF e versioni salvate su questo telefono. Su iPhone scegli «Salva su File» per tenerli in File; se scarichi, li trovi in File → Download.</p>
  <div class="pv-nv-row">
  <button type="button" data-nv="backup">Scarica copia di sicurezza</button>
  <button type="button" data-nv="summary-pdf">Riepilogo PDF</button>
  </div>
  <h3 style="margin-top:18px">Ricarica copia o importa da file</h3>
  <p>Copia Pronti? VIA! (.json) o foglio .csv di spese/tappe. Prima vedi anteprima, conteggi e conflitti: niente viene scritto finché non confermi. Su iPhone scegli il file da File → Download o iCloud Drive.</p>
  ${canEdit() ? `<label for="pv-nv-import-file"><strong>Scegli il file da importare</strong></label>
  <input id="pv-nv-import-file" type="file" accept=".json,.csv,application/json,text/csv" data-nv-import>
  ${importPreviewHtml(trip)}` : `<p class="pv-nv-note">Sola lettura: da qui non si importa niente.</p>`}
  <h3 style="margin-top:18px">Versioni locali</h3>
  ${versions.length ? versions.map((v) => `<p>${esc(v.at ? safeDateTime(v.at) : "Copia locale")} · ${v.counts.stops} tappe, ${v.counts.bookings} prenotazioni, ${v.counts.expenses} spese
  ${canEdit() ? `<br><button type="button" data-nv-version="${v.index}" style="min-height:48px;margin-top:6px;padding:10px 16px;border-radius:999px;border:1px solid rgba(20,52,58,.3);background:transparent;color:inherit;font-weight:700;font-size:0.875em;font-family:inherit;cursor:pointer">Ripristina questa versione</button>` : ""}</p>`).join("")
  : `<p class="pv-nv-note">Nessuna versione locale ancora: si crea quando salvi il viaggio.</p>`}
  <p class="pv-nv-note">Ripristinare chiede conferma e sovrascrive la versione online con la copia scelta: fallo solo se è quello che vuoi.</p>
  </section>`;
  }

  async function cacheUrls(urls, cacheName) {
  if (!("caches" in window)) return { ok: 0, failed: urls.length };
  const cache = await caches.open(cacheName);
  let ok = 0; let failed = 0;
  for (const url of urls) {
  try {
  const res = await fetch(url, { mode: url.startsWith("http") && !url.startsWith(location.origin) ? "no-cors" : "same-origin" });
  if (res && (res.ok || res.type === "opaque")) { await cache.put(url, res.clone()); ok += 1; }
  else failed += 1;
  } catch { failed += 1; }
  }
  return { ok, failed };
  }

  const OFFLINE_FILES = [
    "index.html", `travel-diary.css?v=${STAMP}`,
    `assets/nuovo-viaggio-${STAMP}.js?v=${STAMP}`,
    `assets/ux-suite-20261216b.js?v=${STAMP}`, `lib/nuovo-viaggio.mjs?v=${STAMP}`,
    `lib/offline-ghana.mjs?v=${STAMP}`, `lib/vaccini-ghana.mjs?v=${STAMP}`, `lib/sync-state.mjs?v=${STAMP}`,
    `lib/shared-helpers.mjs?v=${STAMP}`, "vendor/leaflet/leaflet.css", "vendor/leaflet/leaflet.js",
  ];

  async function prepareOffline() {
  if (state.offlineBusy) return;
  state.offlineBusy = true;
  state.error = "";
  render();
  try {
  const offline = await importExtraLib("offline-ghana.mjs");
  await fetchTrip();
  const trip = state.data.trip;
  const checks = [{ label: "Dati del viaggio aggiornati", ok: true, required: true,
  detail: `${lib.tripCounts(trip).stops} tappe, ${lib.tripCounts(trip).bookings} prenotazioni, ${lib.tripCounts(trip).expenses} spese sul telefono.` }];
  const suites = await cacheUrls(OFFLINE_FILES.map((f) => new URL(f, location.href).href), "pv-offline-trip-v1");
  checks.push({ label: "Sezioni del viaggio sul telefono", ok: suites.failed === 0, required: true,
  detail: suites.failed ? `${suites.failed} parti non scaricate: controlla la connessione e riprova.` : "Itinerario, Dividi spese, gruppo, lista, Budget e documenti si aprono senza connessione." });
  const pinnedDocs = lib.documentsView(trip).pinned;
  if (pinnedDocs.length) {
  checks.push({ label: "Documenti rapidi fissati", ok: true, required: false,
  detail: `${lib.countLabel(pinnedDocs.length, "documento fissato", "documenti fissati")} in cima: ${pinnedDocs.map((d) => d.title).join(", ")}. ${pinnedDocs.some((d) => d.url) ? "I loro link sono nella preparazione qui sotto." : "Senza link: il file resta sul telefono."}` });
  }
  const docUrls = lib.offlineDocUrls(trip);
  if (docUrls.length) {
  const docs = await cacheUrls(docUrls, "pv-offline-docs-v1");
  checks.push({ label: "Documenti collegati", ok: docs.failed === 0, required: true,
  detail: docs.failed ? `${docs.failed} documenti non scaricati: alcuni siti non lo permettono.` : `${docs.ok} documenti pronti senza connessione.` });
  } else {
  checks.push({ label: "Documenti collegati", ok: true, required: false, detail: "Nessun documento collegato da scaricare." });
  }
  const plan = offline.tilePlan(lib.offlinePoints(trip));
  if (plan.points) {
  const tiles = await cacheUrls(plan.urls, "pv-offline-tiles-v1");
  checks.push({ label: "Mappa attorno alle tappe", ok: tiles.failed === 0, required: true,
  detail: `Mappa della zona attorno alle tappe salvata sul telefono${plan.capped ? " (area limitata per non consumare troppi dati)" : ""}. Lontano dalle tappe può restare vuota senza connessione: l'elenco funziona sempre.` });
  } else {
  checks.push({ label: "Mappa attorno alle tappe", ok: false, required: false,
  detail: "Nessuna tappa con posizione: la mappa non è preparata, l'elenco funziona senza connessione." });
  }
  const verdict = lib.offlineVerdict(checks);
  const prep = { at: new Date().toISOString(), ready: verdict.ready, missing: verdict.missing, checks, tiles: plan.urls.length };
  try { localStorage.setItem(`pv-offline-prep:${state.auth.id}`, JSON.stringify(prep)); } catch { /* esito resta a schermo */ }
  state.offlinePrep = prep;
  state.notice = verdict.ready
  ? "Pronto: puoi partire senza connessione."
  : `Preparazione incompleta: manca ${verdict.missing.join(", ")}. Controlla la connessione e tocca Riprova.`;
  if (canEdit()) {
  const next = { ...trip, meta: { ...(trip.meta || {}), offlinePrep: { at: prep.at, ready: prep.ready, missing: prep.missing } } };
  await saveTrip(next, {}).catch(() => {});
  }
  } catch (err) {
  state.error = `Preparazione non riuscita: ${err?.message || "controlla la connessione"}. I tuoi dati sono al sicuro: tocca Riprova.`;
  } finally {
  state.offlineBusy = false;
  render();
  }
  }

  async function downloadSummaryPdf() {
  const offline = await importExtraLib("offline-ghana.mjs");
  const bytes = offline.buildSimplePdf(offline.summaryLines(state.data.trip));
  const name = offline.summaryFileName(state.data.trip);
  const file = new File([bytes], name, { type: "application/pdf" });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
  await navigator.share({ files: [file], title: name });
  state.notice = "Riepilogo PDF pronto: scegli «Salva su File» per tenerlo sul telefono.";
  render();
  return;
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  state.notice = "Riepilogo PDF scaricato: su iPhone lo trovi in File → Download.";
  render();
  }

  function mapHtml(trip, timeline) {
  const basePoints = mapPoints(timeline);
  const have = new Set(basePoints.map((p) => String(p.id)));
  const points = [...basePoints,
  ...(Array.isArray(state._geoPoints) ? state._geoPoints.filter((p) => !have.has(String(p.id))) : [])];
  const stops = (trip.stops || []).length;
  return `<div class="pv-nv-map-wrap">
  <iframe class="pv-nv-map" title="Mappa delle tappe" src="${esc(mapPageUrl())}"></iframe>
  <div class="pv-nv-map-loading" data-nv-map-loading role="status"><span data-nv-map-loading-text>Sto caricando la mappa…</span><button type="button" data-nv="map-retry" hidden>Riprova mappa</button></div>
  </div>
  ${points.length ? `<div class="pv-nv-map-legend" aria-label="Legenda colori per giorno">${[...new Map(points.map((pt) => [pt.day, pt.color])).entries()].map(([day, color]) => `<span><i class="pv-nv-dot" style="background:${esc(color)}"></i>${esc(day)}</span>`).join("")}</div>` : ""}
  <p class="pv-nv-map-note">${points.length
  ? `${esc(lib.countLabel(points.length, "tappa", "tappe"))} sulla mappa, colori per giorno. Tocca un segnaposto per il nome.`
  : stops
  ? `Cerco sulla mappa le tue tappe per nome e indirizzo. Se una tappa non si trova, resta nell'elenco: non è persa.`
  : `Ancora nessuna tappa: intanto vedi la zona di ${esc(trip.destination || "destinazione")}. Aggiungi una tappa e apparirà qui.`}
  La mappa richiede connessione; l'elenco funziona anche senza.</p>
  <div class="pv-nv-actions"><button type="button" data-nv="map-retry">Riprova mappa</button>
  ${canEdit() ? `<button type="button" class="pv-nv-primary" data-nv="add">+ Aggiungi tappa</button>` : ""}</div>`;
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

  function mapPageUrl() {
  try { return new URL("map.html", new URL(".", location.href)).href; }
  catch { return "./map.html"; }
  }
  async function geocodeStops(trip, timeline) {
  const have = new Set(mapPoints(timeline).map((p) => String(p.id)));
  const missing = [];
  for (const day of timeline) for (const { kind, item, time } of day.items) {
  if (kind === "stop" && !have.has(String(item.id))) missing.push({ item, day, time });
  }
  const found = [];
  for (const { item, day, time } of missing.slice(0, 8)) {
  const query = [item.address, item.title, trip.destination].filter(Boolean).join(", ");
  if (!query) continue;
  const cacheKey = `pv-geocode:${query.toLowerCase()}`;
  let coords = readJsonKey(cacheKey);
  if (!coords) {
  try {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
  { headers: { Accept: "application/json" } });
  const rows = await res.json().catch(() => []);
  const first = Array.isArray(rows) ? rows[0] : null;
  if (first && Number.isFinite(Number(first.lat)) && Number.isFinite(Number(first.lon))) {
  coords = { lat: Number(first.lat), lng: Number(first.lon) };
  try { localStorage.setItem(cacheKey, JSON.stringify(coords)); } catch { /* resta a schermo */ }
  }
  } catch { /* senza rete la mappa mostra la destinazione */ }
  }
  if (coords) found.push({ id: item.id, title: item.title || "Tappa", lat: coords.lat, lng: coords.lng,
  color: day.color, day: dayLabel(day.key), time });
  }
  return found;
  }
  function mountMap(trip, timeline) {
  const frame = root.querySelector(".pv-nv-map");
  if (!frame) return;
  mapNode = frame;
  let points = mapPoints(timeline);
  if (Array.isArray(state._geoPoints)) {
  const have0 = new Set(points.map((p) => String(p.id)));
  points = [...points, ...state._geoPoints.filter((p) => !have0.has(String(p.id)))];
  }
  const post = () => {
  state._mapPayload = { type: "viavia-map", points,
  destination: trip.destination || "", selected: state.selectedId };
  frame.contentWindow?.postMessage(state._mapPayload, location.origin);
  };
  const postRetries = () => { post(); setTimeout(post, 400); setTimeout(post, 1200); setTimeout(post, 2500); };
  const addGeocoded = () => void geocodeStops(trip, timeline).then((extra) => {
  if (!extra.length) return;
  const have = new Set(points.map((p) => String(p.id)));
  points = [...points, ...extra.filter((p) => !have.has(String(p.id)))];
  state._geoPoints = points.filter((p) => extra.some((e) => String(e.id) === String(p.id)));
  if (root.contains(frame)) postRetries();
  else if (mapNode?.contentWindow) {
  state._mapPayload = { type: "viavia-map", points,
  destination: trip.destination || "", selected: state.selectedId };
  mapNode.contentWindow.postMessage(state._mapPayload, location.origin);
  }
  });
  if (!state._mapListener) {
  state._mapListener = true;
  window.addEventListener("message", (event) => {
  if (event.origin !== location.origin || event.source !== mapNode?.contentWindow) return;
  if (event.data?.type === "viavia-ready" || event.data?.type === "viavia-map-ack") {
  state.mapAck = true;
  root.querySelector("[data-nv-map-loading]")?.remove();
  if (event.data?.type === "viavia-ready" && state._mapPayload) {
  mapNode.contentWindow.postMessage(state._mapPayload, location.origin);
  }
  }
  if (event.data?.type === "viavia-pin" && event.data.id) {
  state.returnScroll = root.scrollTop;
  state.selectedId = String(event.data.id);
  state.selectedBookingId = "";
  render(); // resta in mappa, scheda visibile
  requestAnimationFrame(() => root.querySelector("[data-nv-detail]")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  }
  });
  }
  if (frame.dataset.pvMounted === "1") {
  postRetries();
  addGeocoded();
  return;
  }
  frame.dataset.pvMounted = "1";
  state.mapAck = false;
  const showMapError = () => {
  const box = root.querySelector("[data-nv-map-loading]");
  if (!box || state.mapAck) return;
  box.classList.add("pv-nv-map-error");
  const text = box.querySelector("[data-nv-map-loading-text]");
  if (text) text.textContent = "La mappa non si è caricata. Controlla la connessione e tocca Riprova mappa: le tappe sono al sicuro nell'elenco.";
  const retry = box.querySelector('[data-nv="map-retry"]');
  if (retry) retry.hidden = false;
  };
  frame.addEventListener("load", postRetries);
  frame.addEventListener("error", showMapError);
  setTimeout(showMapError, 9000);
  postRetries();
  addGeocoded();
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

  async function downloadIcs() {
  const candidates = window.__pvShared?.libImportCandidates
  ? window.__pvShared.libImportCandidates("ics.mjs", document.baseURI, STAMP)
  : [`../lib/ics.mjs?v=${STAMP}`, `./lib/ics.mjs?v=${STAMP}`, `/lib/ics.mjs?v=${STAMP}`];
  let ics = null;
  for (const url of candidates) {
  try { ics = await import(url); break; } catch { /* prova il prossimo */ }
  }
  if (!ics) throw new Error("Calendario non disponibile ora. Tocca Riprova: i tuoi dati sono al sicuro.");
  const text = ics.buildIcs(ics.buildTripEvents(state.data.trip), { calendarName: state.data.trip.title || "Pronti? VIA!" });
  const name = "pronti-via-calendario.ics";
  const file = new File([text], name, { type: "text/calendar" });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
  await navigator.share({ files: [file], title: "Calendario viaggio" });
  alert("File calendario pronto: aprilo per aggiungerlo al Calendario, oppure scegli «Salva su File».");
  return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  alert("Calendario scaricato: su iPhone lo trovi in File → Download, aprilo per aggiungerlo al Calendario.");
  }

  function openOldSection(section) {
  const map = { explore: "strumenti", places: "strumenti", notes: "strumenti",
  preventivo: "soldi", insurance: "documenti", documents: "documenti" };
  state.section = map[section] || "itinerario";
  state.form = null;
  state.notice = section === "preventivo"
  ? "Preventivo dettagliato e confronto sono qui in Budget."
  : "";
  render(); root.scrollTo({ top: 0 });
  }

  async function geoSearch(el) {
  const form = el.closest("form");
  if (!form) return;
  const status = form.querySelector("[data-nv-geo-status]");
  const box = form.querySelector("[data-nv-geo-results]");
  const title = form.querySelector('[name="title"]')?.value || "";
  const address = form.querySelector('[name="address"]')?.value || "";
  const dest = state.data?.trip?.destination || "";
  const query = [address, title, dest].filter(Boolean).join(", ").trim();
  if (!query) {
  if (status) status.textContent = "Scrivi prima nome o indirizzo della tappa, poi tocca di nuovo «Cerca il luogo sulla mappa».";
  return;
  }
  el.disabled = true;
  if (status) status.textContent = `Cerco «${query}» su OpenStreetMap…`;
  try {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(query)}`,
  { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
  const rows = await res.json().catch(() => []);
  if (!res.ok) throw new Error("geo");
  const candidates = lib.parseGeocodeCandidates(rows);
  if (!candidates.length) {
  if (box) box.innerHTML = "";
  if (status) status.textContent = "Nessun punto trovato per questo nome. Controlla nome e indirizzo e tocca Riprova: la tappa si salva anche senza pin.";
  el.textContent = "Riprova cerca il luogo";
  return;
  }
  if (status) status.textContent = "Tocca il punto giusto per confermare il pin: solo allora le coordinate si salvano con la tappa.";
  if (box) box.innerHTML = candidates.map((c) =>
        `<button type="button" class="pv-nv-geo-result" data-nv-geo-pin="${c.lat}|${c.lng}" aria-pressed="false">
  <strong>Conferma questo pin</strong><br>${esc(c.label)}<br>
  <span class="pv-nv-note">Coordinate ${c.lat.toFixed(5)}, ${c.lng.toFixed(5)} · fonte OpenStreetMap</span></button>`).join("");
  } catch {
  if (status) status.textContent = "Ricerca del luogo non riuscita. Controlla la connessione e tocca Riprova: la tappa si salva anche senza pin, niente è perso.";
  el.textContent = "Riprova cerca il luogo";
  } finally {
  el.disabled = false;
  }
  }
  function geoConfirm(el) {
  const form = el.closest("form");
  if (!form) return;
  const [lat, lng] = String(el.dataset.nvGeoPin || "").split("|");
  const latInput = form.querySelector('[name="lat"]');
  const lngInput = form.querySelector('[name="lng"]');
  if (latInput) latInput.value = lat || "";
  if (lngInput) lngInput.value = lng || "";
  form.querySelectorAll("[data-nv-geo-pin]").forEach((b) =>
  b.setAttribute("aria-pressed", String(b === el)));
  const status = form.querySelector("[data-nv-geo-status]");
  if (status) status.textContent = "Pin confermato da te: le coordinate si salvano con la tappa quando tocchi «Salva tappa».";
  }
  async function placeAddToTrip(placeId) {
  if (!canEdit() || state.busy) return;
  const trip = state.data.trip;
  const today = todayIso();
  const day = isDayInTrip(trip, today) ? today : (trip.start || "");
  try {
  const { trip: next, stop, duplicate, place } = lib.placeToStop(trip, placeId, day,
  window.crypto?.randomUUID ? crypto.randomUUID() : `stop-${Date.now().toString(36)}`);
  if (duplicate) {
  state.notice = `«${place.title}» è già in itinerario quel giorno: non ho creato un doppione.`;
  render(); return;
  }
  await saveWithUndo(next, { stopsDelta: 1 }, `«${place.title}» aggiunto all'itinerario`);
  state.selectedId = String(stop.id);
  state.section = "itinerario"; state.view = "elenco";
  state.notice = `Fatto: «${place.title}» è ora una tappa${day ? ` del ${dayLabel(day)}` : ""}. Il luogo salvato resta in Strumenti.`;
  } catch (err) {
  state.error = err?.message || "Aggiunta non riuscita. Tocca Riprova: i tuoi dati sono al sicuro.";
  }
  render();
  }
  function isDayInTrip(trip, day) {
  return Boolean(day && trip?.start && trip?.end && day >= trip.start && day <= trip.end);
  }
  async function prontyAddOne(ideaId) {
  if (!canEdit() || state.busy) return;
  const { trip: next, added, skipped } = lib.addProntyIdeas(
  state.data.trip, state.prontyIdeas || [], [ideaId],
  () => (window.crypto?.randomUUID ? crypto.randomUUID() : `stop-${Date.now().toString(36)}`));
  try {
  if (!added) {
  state.notice = "Questo luogo è già in itinerario: non ho creato un doppione.";
  } else {
  await saveWithUndo(next, { stopsDelta: added }, "luogo aggiunto all'itinerario");
  state.notice = "Aggiunto al viaggio: lo trovi in Itinerario.";
  }
  state.prontyIdeas = lib.prontyIdeasView(state.data.trip, state.prontyIdeas || [], state.prontyCenter || null);
  } catch (err) {
  state.error = err?.message || "Aggiunta non riuscita. Tocca Riprova.";
  }
  render();
  }

  function updateLocalKeys(newKey, newViewToken) {
  const id = state.auth.id;
  const oldKey = state.auth.key;
  const patch = (value) => {
  if (!value || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(patch);
  const out = { ...value };
  if (String(out.id || out.trip || "") === String(id)) {
  if (out.key === oldKey || out.key) out.key = newKey;
  if ("viewToken" in out) out.viewToken = newViewToken;
  }
  for (const k of Object.keys(out)) out[k] = patch(out[k]);
  return out;
  };
  for (const storeKey of ["viavia-local-trips-v1", "viavia-recent-links-v1", "viavia-account-v1", "viavia-accounts-db-v1"]) {
  try {
  const raw = localStorage.getItem(storeKey);
  if (raw) localStorage.setItem(storeKey, JSON.stringify(patch(JSON.parse(raw))));
  } catch { /* copia locale non aggiornata: resta l'account online */ }
  }
  try {
  const params = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
  params.set("trip", id); params.set("key", newKey); params.delete("s");
  history.replaceState(null, "", `#${params.toString()}`);
  } catch { /* hash resta, state.auth e' gia' nuovo */ }
  state.auth = { id, key: newKey };
  if (state.data) state.data = { ...state.data, key: newKey, viewToken: newViewToken };
  }

  async function rotateKeys() {
  if (!isOwner() || state.rotationBusy) return;
  if (queueInfo().count > 0 || state.conflict) {
  state.error = "Prima lascia partire le modifiche in attesa (o risolvi il conflitto): poi cambia chiave, così niente resta bloccato con la vecchia.";
  state.rotationConfirm = false; render(); return;
  }
  state.rotationBusy = true; render();
  try {
  const res = await fetch(`/api/trips/${encodeURIComponent(state.auth.id)}/access`, {
  method: "POST", cache: "no-store",
  headers: { Authorization: `Bearer ${state.auth.key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ action: "rotate-keys", confirm: true }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !/^[a-f0-9]{64}$/.test(data.key || "")) {
  throw new Error(data.error || "rotazione");
  }
  updateLocalKeys(data.key, data.viewToken || "");
  state.rotation = { active: true, generation: data.generation, rotatedAt: data.rotatedAt };
  state.rotationConfirm = false;
  state.invites = null;
  state.notice = `Chiave cambiata: i vecchi link non funzionano più. Tu sei ancora dentro e gli inviti personali (${data.invitesPreserved || 0}) restano validi.`;
  render();
  await loadInvites();
  await fetchTrip();
  render();
  } catch (err) {
  state.error = err?.message && err.message !== "rotazione"
  ? err.message
  : "Cambio chiave non riuscito. Controlla la connessione e tocca Riprova: niente è stato revocato.";
  render();
  } finally {
  state.rotationBusy = false;
  render();
  }
  }

  async function act(action, el) {
  state.error = "";
  try {
  if (action === "nav-more") { state.navMoreOpen = !state.navMoreOpen; return render(); }
  if (action === "hero-menu") { state.heroMenuOpen = !state.heroMenuOpen; return render(); }
  if (["edit-trip", "share-summary", "toggle-archive", "cover", "cover-another", "cover-retry"].includes(action)) state.heroMenuOpen = false;
  if (action === "close" || action === "close-home") return closeTo(action === "close" ? "trips" : "home");
  if (action === "cibo-retry") { state.ciboError = ""; void loadCibo(); return render(); }
  if (action === "vaccini-retry") { state.vacciniError = ""; void loadVaccini(); return render(); }
  if (action === "cibo-reset") { state.ciboQuery = ""; state.ciboKind = ""; return render(); }
  if (action === "retry") { await fetchTrip(); return render(); }
  if (action === "view-elenco") { state.view = "elenco"; state.section = "itinerario"; return render(); }
  if (action === "view-mappa") { state.view = "mappa"; state.section = "itinerario"; state.form = null;
  state.scrollToMap = true; render(); return; }
  if (action === "map-retry") { state.view = "mappa"; state.section = "itinerario"; state.form = null;
  mapNode = null; state.mapAck = false;
  state.scrollToMap = true; render(); return; }
  if (action === "show-all") { state.showAllTimeline = !state.showAllTimeline; return render(); }
  if (action === "preview-viewer" || action === "preview-editor") {
  state.preview = action === "preview-editor" ? "editor" : "viewer";
  state.form = null; state.undo = null; state.section = "gruppo"; state.scrollToContent = true;
  state.notice = ""; return render();
  }
  if (action === "preview-exit") {
  state.preview = null; state.form = null; state.section = "gruppo"; state.scrollToContent = true;
  state.notice = "Anteprima chiusa: sei di nuovo tu, con tutti i tuoi dati."; return render();
  }
  if (action === "rotate-keys") { state.rotationConfirm = true; return render(); }
  if (action === "rotate-cancel") { state.rotationConfirm = false; state.notice = "Cambio chiave annullato: tutto come prima."; return render(); }
  if (action === "rotate-confirm") return await rotateKeys();
  if (action === "undo") return await undoLast();
  if (action === "undo-close") { state.undo = null; return render(); }
  if (action === "edit-trip") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "trip", mode: "edit" }; state.section = "strumenti"; return render(); }
  if (action === "add-note") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "note", mode: "add" }; return render(); }
  if (action === "add-document") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "document", mode: "add" }; return render(); }
  if (action === "add-document-file") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "document-file", mode: "add" }; return render(); }
  if (action === "add-insurance-file") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "document-file", mode: "add", category: "Assicurazione" }; return render(); }
  if (action === "add-preventivo-line") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "preventivo-line", mode: "add" }; state.section = "soldi"; render(); root.querySelector("#pv-nv-pv-title")?.focus({ preventScroll: true }); return; }
  if (action === "save-template") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "template", mode: "add" }; return render(); }
  if (action === "import-cancel") { state.importData = null; state.notice = "Import annullato: niente è stato scritto."; return render(); }
  if (action === "import-merge" || action === "import-replace") return await applyImport(action === "import-replace");
  if (action === "share-summary") return await shareSummary();
  if (action === "receipt-remove") {
  const form = el.closest("form");
  const hidden = form?.querySelector('[name="receiptData"]');
  if (hidden) hidden.value = "";
  const preview = form?.querySelector("[data-nv-receipt-preview]");
  if (preview) { preview.hidden = true; preview.removeAttribute("src"); }
  el.hidden = true;
  return;
  }
  if (action === "add") { state.formScroll = true; state.form = { kind: "stop", mode: "add" }; render(); root.querySelector("#pv-nv-title")?.focus({ preventScroll: true }); return; }
  if (action === "edit") { state.formScroll = true; state.form = { kind: "stop", mode: "edit", stopId: state.selectedId }; render(); root.querySelector("#pv-nv-title")?.focus({ preventScroll: true }); return; }
  if (action === "add-booking") { state.formScroll = true; state.form = { kind: "booking", mode: "add" }; render(); root.querySelector("#pv-nv-b-title")?.focus({ preventScroll: true }); return; }
  if (action === "edit-booking") { state.formScroll = true; state.form = { kind: "booking", mode: "edit", id: state.selectedBookingId }; render(); root.querySelector("#pv-nv-b-title")?.focus({ preventScroll: true }); return; }
  if (action === "close-booking") { state.selectedBookingId = ""; return render(); }
  if (action === "add-expense") { state.formScroll = true; state.form = { kind: "expense", mode: "add" }; render(); root.querySelector("#pv-nv-e-amount")?.focus({ preventScroll: true }); return; }
  if (action === "add-transfer") { state.formScroll = true; state.form = { kind: "transfer", mode: "add" }; render(); return; }
  if (action === "add-checklist") { state.formScroll = true; state.form = { kind: "checklist", mode: "add" }; render(); root.querySelector("#pv-nv-c-title")?.focus({ preventScroll: true }); return; }
  if (action === "edit-budget") { state.formScroll = true; state.form = { kind: "budget", mode: "edit" }; render(); return; }
  if (action === "edit-savings") { state.formScroll = true; state.form = { kind: "savings", mode: "edit" }; render(); return; }
  if (action === "add-savings-movement") { if (!canEdit()) return; state.formScroll = true; state.form = { kind: "savings-movement", mode: "add" }; render(); root.querySelector("#pv-nv-sm-amount")?.focus({ preventScroll: true }); return; }
  if (action === "cover") { state.formScroll = true; state.form = { kind: "cover", mode: "edit" }; render(); return; }
  if (action === "cover-remove") {
  const { trip: next } = lib.setCoverChoice(state.data.trip, "");
  await saveOptimistic(next, {});
  state.undo = null;
  state.form = null;
  state.notice = "Foto rimossa: torno alla foto automatica di città e paese.";
  render();
  void loadCover({ force: true });
  return;
  }
  if (action === "cover-retry") { render(); await loadCover({ force: true }); return render(); }
  if (action === "cover-another") {
  if (!state.coverAlternatives.length) {
  await loadCover({ force: true });
  if (!state.coverAlternatives.length) return render();
  }
  const currentSrc = lib.coverForTrip(state.data.trip, state.coverAuto).src;
  const idx = state.coverAlternatives.findIndex((c) => c.src === currentSrc);
  const nextCover = state.coverAlternatives[(idx + 1) % state.coverAlternatives.length];
  state.coverAuto = nextCover;
  state.form = null;
  render();
  if (canEdit()) {
  state.notice = "Nuova foto copertina ricordata su questo telefono.";
  } else {
  state.notice = "Nuova foto copertina per questa apertura.";
  }
  try {
  const place = lib.coverPlace(state.data.trip);
  localStorage.setItem(`pv-cover:${state.auth?.id || ""}:${place.key}`, JSON.stringify({
  placeKey: place.key, cover: nextCover,
  alternatives: state.coverAlternatives, fetchedAt: new Date().toISOString(),
  }));
  } catch { /* scelta salvata nel viaggio */ }
  return render();
  }
  if (action === "cover-auto-remove") {
  state.coverAuto = null;
  try {
  const place = lib.coverPlace(state.data.trip);
  localStorage.removeItem(`pv-cover:${state.auth?.id || ""}:${place.key}`);
  } catch { /* cache resta, scelta viaggio rimossa */ }
  state.form = null;
  state.notice = "Torno alla prima foto automatica di città e paese.";
  render();
  void loadCover({ force: true });
  return;
  }
  if (action === "add-reminder") { state.formScroll = true; state.form = { kind: "reminder", mode: "add" }; render(); root.querySelector("#pv-nv-r-title")?.focus({ preventScroll: true }); return; }
  if (action === "add-phrase") { state.formScroll = true; state.form = { kind: "phrase", mode: "add" }; render(); root.querySelector("#pv-nv-f-text")?.focus({ preventScroll: true }); return; }
  if (action === "weather-retry") { state.weatherBusy = false; render(); await loadWeather(); return render(); }
  if (action === "section-spese") { state.section = "spese"; render(); root.scrollTo({ top: 0 }); return; }
  if (action === "invite" || action === "invites-retry") {
  state.section = "gruppo"; state.form = null; state.scrollToContent = true;
  state.invites = null; render(); await loadInvites(); return;
  }
  if (action === "invite-copy") {
  await navigator.clipboard.writeText(state.inviteLink);
  state.notice = "Link personale copiato: incollalo dove vuoi, solo per questa persona.";
  return render();
  }
  if (action === "invite-share") {
  if (navigator.share) { await navigator.share({ title: "Invito viaggio Pronti? VIA!", url: state.inviteLink }); return; }
  await navigator.clipboard.writeText(state.inviteLink);
  state.notice = "Link personale copiato: incollalo dove vuoi, solo per questa persona.";
  return render();
  }
  if (action === "preventivo") { state.section = "soldi"; state.form = null; state.scrollToContent = true; return render(); }
  if (action === "insurance" || action === "documents") { state.section = "documenti"; state.form = null; state.scrollToContent = true; return render(); }
  if (action === "ics") return await downloadIcs();
  if (action === "cancel-form") { state.form = null; state.transferPreset = null; render();
  if (Number.isFinite(state.returnScroll)) root.scrollTo({ top: state.returnScroll, behavior: "auto" });
  return; }
  if (action === "close-sheet") { state.selectedId = ""; state.selectedBookingId = ""; render();
  if (Number.isFinite(state.returnScroll)) root.scrollTo({ top: state.returnScroll, behavior: "auto" });
  return; }
  if (action === "up" || action === "down") {
  if (state.busy) return;
  const { trip: next, moved } = lib.moveStop(state.data.trip, state.selectedId, action === "up" ? -1 : 1);
  if (!moved) { state.error = "Questa tappa è già al limite del suo giorno."; return render(); }
  await saveWithUndo(next, {}, action === "up" ? "Tappa spostata su: guarda il nuovo ordine qui sotto" : "Tappa spostata giù: guarda il nuovo ordine qui sotto");
  render();
  root.querySelector(".pv-nv-sheet")?.scrollIntoView({ block: "center" });
  return;
  }
  if (action === "torna-su") { root.scrollTo({ top: 0, behavior: "smooth" }); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  if (action === "hero-menu-close") { state.heroMenuOpen = false; return render(); }
  if (action === "duplicate-stop") {
  if (!canEdit()) return;
  state.formScroll = true;
  state.form = { kind: "copy-event", mode: "add", copyKind: "stop", id: state.selectedId };
  return render();
  }
  if (action === "notify-on") {
  if (typeof Notification === "undefined") {
  state.notice = "Questo telefono non supporta gli avvisi della web app: i promemoria restano in Oggi.";
  return render();
  }
  const perm = await Notification.requestPermission();
  state.notice = perm === "granted"
  ? "Avvisi attivi: quando apri l'app, i promemoria di oggi con l'ora passata ti avvisano."
  : "Avvisi non attivati: i promemoria con l'ora restano scritti in Oggi.";
  if (perm === "granted") checkReminderNotifications(state.data.trip);
  return render();
  }
  if (action === "cusco-bubble") {
  if (Date.now() < state.cuscoBubbleDraggedUntil) return;
  if (state.section === "pronty") {
  state.cuscoMood = "happy"; state.cuscoHello = "Ciao Andrea! Pronto a partire? Scegli Idee, Chiedi o Lingua."; render();
  setTimeout(() => { if (state.section === "pronty" && !state.prontyBusy && !state.prontyChatBusy && !state.prontyPhraseBusy) { state.cuscoMood = "idle"; render(); } }, 2100);
  } else {
  state.cuscoMood = "greeting"; state.cuscoHello = "";
  openPronty(state.prontyTab || "idee");
  setTimeout(() => { if (state.section === "pronty" && !state.prontyBusy && !state.prontyChatBusy && !state.prontyPhraseBusy) { state.cuscoMood = "idle"; render(); } }, 3200);
  }
  return;
  }
  if (action === "cusco-hello") {
  const dest = state.data?.trip?.destination || "destinazione";
  state.cuscoMood = "greeting";
  state.cuscoHello = `Ciao Andrea! Pronto per ${dest}? Io sono qui con te.`;
  state.prontyChat = [...state.prontyChat, { role: "assistant", content: `Ciao Andrea! Pronto per ${dest}? Scegli Idee, Chiedi o Lingua, oppure scrivimi qui sotto.` }];
  render();
  setTimeout(() => { if (state.section === "pronty" && !state.prontyBusy && !state.prontyChatBusy && !state.prontyPhraseBusy) { state.cuscoMood = "idle"; render(); } }, 3200);
  return;
  }
  if (action === "pronty") { openPronty("idee"); return; }
  if (action === "pronty-close") {
  state.section = state.prontyReturn || "strumenti";
  state.form = null; state.scrollToContent = true; render(); return;
  }
  if (action === "pronty-retry") { state.prontyIdeas = null; render(); await loadProntyIdeas(); return; }
  if (action === "pronty-phrases-retry") { state.prontyPhrases = null; state.prontyPhraseNote = ""; render(); await loadProntyPhrases(); return; }
  if (action === "pronty-add") {
  if (state.busy) return;
  const selected = Object.keys(state.prontySelected).filter((id) => state.prontySelected[id]);
  if (!selected.length) { state.error = "Seleziona almeno un luogo da aggiungere."; return render(); }
  const { trip: next, added, skipped } = lib.addProntyIdeas(
  state.data.trip, state.prontyIdeas || [], selected, () => (window.crypto?.randomUUID ? crypto.randomUUID() : `stop-${Date.now().toString(36)}`));
  if (!added) {
  state.notice = "Nessun nuovo luogo da aggiungere: quelli scelti sono già in itinerario.";
  state.prontyIdeas = lib.prontyIdeasView(state.data.trip, state.prontyIdeas || [], state.prontyCenter || null);
  return render();
  }
  await saveWithUndo(next, { stopsDelta: added }, `aggiunti ${added} luoghi all'itinerario`);
  state.prontyIdeas = lib.prontyIdeasView(state.data.trip, state.prontyIdeas || [], state.prontyCenter || null);
  state.prontySelected = {};
  state.notice = `Aggiunti ${added} ${added === 1 ? "luogo" : "luoghi"} all'itinerario${skipped ? `, ${skipped} già presenti saltati` : ""}. Li trovi in Itinerario.`;
  return render();
  }
  if (action === "explore") return openOldSection("explore");
  if (action === "places") return openOldSection("places");
  if (action === "notes") return openOldSection("notes");
  if (action === "backup") return await downloadBackup();
  if (action === "add-place") { state.formScroll = true; state.form = { kind: "place", mode: "add" }; render(); return; }
  if (action === "edit-notes") { if (!canEdit()) return; state.formScroll = true;
  state.form = String(state.data.trip.notes || "").trim()
  ? { kind: "note", mode: "edit", id: "main" } : { kind: "note", mode: "add" };
  render(); return; }
  if (action === "add-poll") { state.formScroll = true; state.form = { kind: "poll", mode: "add" }; render(); return; }
  if (action === "add-member") { state.formScroll = true; state.form = { kind: "member", mode: "add" }; render(); return; }
  if (action === "delete-booking") {
  if (!canEdit()) return;
  if (!window.confirm("Cancellare questa prenotazione? Solo questa, il resto del viaggio resta. Dopo puoi annullare.")) return;
  const { trip: next } = lib.deleteBooking(state.data.trip, state.selectedBookingId);
  await saveWithUndo(next, { bookingsDelta: -1 }, "prenotazione cancellata");
  state.selectedBookingId = ""; return render();
  }
  if (action === "add-memory") { state.formScroll = true; state.form = { kind: "memory", mode: "add" }; render(); root.querySelector("#pv-nv-m-text")?.focus({ preventScroll: true }); return; }
  if (action === "toggle-archive") {
  if (state.busy) return;
  const view = lib.memoriesView(state.data.trip);
  const { trip: next } = lib.setArchived(state.data.trip, !view.archived);
  await saveOptimistic(next, {});
  state.undo = null;
  if (!view.archived) {
  try {
  const index = readJsonKey("viavia-archive-index-v1");
  const rows = (Array.isArray(index) ? index : []).filter((a) => String(a?.id) !== String(state.auth.id));
  rows.unshift(lib.archiveIndexEntry(state.data.trip, state.auth.id));
  localStorage.setItem("viavia-archive-index-v1", JSON.stringify(rows.slice(0, 100)));
  } catch { /* archivio viaggio salvato comunque */ }
  } else {
  try {
  const index = readJsonKey("viavia-archive-index-v1");
  const rows = (Array.isArray(index) ? index : []).filter((a) => String(a?.id) !== String(state.auth.id));
  localStorage.setItem("viavia-archive-index-v1", JSON.stringify(rows));
  } catch { /* archivio viaggio salvato comunque */ }
  }
  state.notice = view.archived
  ? "Viaggio tolto dall'archivio: dati e ricordi intatti."
  : "Viaggio archiviato: dati e ricordi restano, lo ritrovi in Archivio in Ricordi.";
  return render();
  }
  if (action === "offline-prep") return await prepareOffline();
  if (action === "summary-pdf") return await downloadSummaryPdf();
  if (action === "flush-queue") {
  if (typeof window.__pvFlushOutbox !== "function") throw new Error("Invio non disponibile ora. Tocca Riprova tra un momento.");
  const result = await window.__pvFlushOutbox();
  await fetchTrip();
  const q = queueInfo();
  state.notice = q.conflict
  ? "Il viaggio è cambiato anche online: scegli sotto quale versione tenere."
  : q.count
  ? "Non è ancora partita: la modifica resta conservata su questo telefono. Controlla la connessione e tocca Riprova."
  : "Fatto: modifiche inviate, salvato online.";
  return render();
  }
  if (action === "conflict-mine" || action === "conflict-online") {
  if (state.busy) return;
  state.busy = true;
  try {
  await refreshConflict();
  const reviewed = state.conflict?.reviewed;
  if (!reviewed) throw new Error("Non riesco a leggere le due versioni. Controlla la connessione e tocca Riprova: entrambe sono conservate.");
  const chosen = action === "conflict-mine" ? reviewed.local : reviewed.server;
  await window.__pvResolveTripConflict(state.auth.id, state.auth.key, reviewed, chosen);
  state.conflict = null;
  await fetchTrip();
  state.notice = action === "conflict-mine"
  ? "Fatto: ho tenuto le tue modifiche e le ho salvate online."
  : "Fatto: ora vedi la versione online.";
  } finally {
  state.busy = false;
  }
  return render();
  }
  } catch (err) {
  if (err?.name === "AbortError") return;
  state.error = "Qualcosa non ha funzionato: controlla la connessione e riprova. I tuoi dati sono al sicuro.";
  render();
  }
  }

  let bound = false;
  function bind() {
  if (bound || !root) return;
  bound = true;
  let cuscoRetractTimer = 0;
  const onCuscoScroll = () => {
  syncIndexSpy();
  const bubble = root?.querySelector(".pv-nv-cusco-bubble");
  if (!bubble || bubble.classList.contains("pv-dragging")) return;
  bubble.classList.add("pv-retracted");
  clearTimeout(cuscoRetractTimer);
  cuscoRetractTimer = setTimeout(() => bubble.classList.remove("pv-retracted"), 900);
  };
  window.addEventListener("scroll", onCuscoScroll, { passive: true });
  root.addEventListener("scroll", onCuscoScroll, { passive: true, capture: true });
  root.addEventListener("error", (event) => { const im = event.target.closest?.(".pv-nv-cibo-img"); if (im) im.style.display = "none"; }, true);
  root.addEventListener("pointerdown", (event) => {
  const el = event.target.closest("button, a");
  if (!el || el.disabled) return;
  el.classList.add("pv-nv-tapped");
  setTimeout(() => el.classList.remove("pv-nv-tapped"), 350);
  }, { passive: true });
  let cuscoDrag = null;
  const clampCuscoBubble = (bubble, left, top) => {
  const rect = bubble.getBoundingClientRect();
  const width = rect.width || 74;
  const height = rect.height || 84;
  return {
  left: Math.min(Math.max(8, left), Math.max(8, window.innerWidth - width - 8)),
  top: Math.min(Math.max(8, top), Math.max(8, window.innerHeight - height - 92)),
  };
  };
  root.addEventListener("pointerdown", (event) => {
  const bubble = event.target.closest(".pv-nv-cusco-bubble");
  if (!bubble || event.button > 0) return;
  const rect = bubble.getBoundingClientRect();
  cuscoDrag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, left: rect.left, top: rect.top, moved: false };
  try { bubble.setPointerCapture(event.pointerId); } catch { /* il tocco resta valido */ }
  });
  window.addEventListener("pointermove", (event) => {
  if (!cuscoDrag || event.pointerId !== cuscoDrag.id) return;
  const bubble = root.querySelector(".pv-nv-cusco-bubble");
  if (!bubble) return;
  const dx = event.clientX - cuscoDrag.startX;
  const dy = event.clientY - cuscoDrag.startY;
  if (!cuscoDrag.moved && Math.hypot(dx, dy) < 8) return;
  cuscoDrag.moved = true;
  const pos = clampCuscoBubble(bubble, cuscoDrag.left + dx, cuscoDrag.top + dy);
  bubble.classList.add("pv-dragging");
  bubble.style.left = `${Math.round(pos.left)}px`;
  bubble.style.top = `${Math.round(pos.top)}px`;
  bubble.style.right = "auto";
  bubble.style.bottom = "auto";
  event.preventDefault();
  }, { passive: false });
  const endCuscoDrag = (event) => {
  if (!cuscoDrag || event.pointerId !== cuscoDrag.id) return;
  const bubble = root.querySelector(".pv-nv-cusco-bubble");
  if (cuscoDrag.moved && bubble) {
  const rect = bubble.getBoundingClientRect();
  const pos = clampCuscoBubble(bubble, rect.left, rect.top);
  bubble.style.left = `${Math.round(pos.left)}px`;
  bubble.style.top = `${Math.round(pos.top)}px`;
  try { localStorage.setItem(CUSCO_BUBBLE_POS_KEY, JSON.stringify(pos)); } catch { /* posizione solo per questa apertura */ }
  state.cuscoBubbleDraggedUntil = Date.now() + 400;
  }
  bubble?.classList.remove("pv-dragging");
  cuscoDrag = null;
  };
  window.addEventListener("pointerup", endCuscoDrag);
  window.addEventListener("pointercancel", endCuscoDrag);
  window.addEventListener("resize", () => {
  const bubble = root?.querySelector(".pv-nv-cusco-bubble");
  if (!bubble || !bubble.style.left) return;
  const rect = bubble.getBoundingClientRect();
  const pos = clampCuscoBubble(bubble, rect.left, rect.top);
  bubble.style.left = `${Math.round(pos.left)}px`;
  bubble.style.top = `${Math.round(pos.top)}px`;
  try { localStorage.setItem(CUSCO_BUBBLE_POS_KEY, JSON.stringify(pos)); } catch { /* posizione solo per questa apertura */ }
  }, { passive: true });
  root.addEventListener("click", (event) => {
  const el = event.target.closest("[data-nv],[data-nv-section],[data-nv-mode],[data-nv-theme],[data-nv-text],[data-nv-next],[data-nv-booking],[data-nv-stop],[data-nv-check],[data-nv-vote],[data-nv-version],[data-nv-pin],[data-nv-reminder],[data-nv-edit-reminder],[data-nv-edit-phrase],[data-nv-result],[data-nv-delete-check],[data-nv-revoke],[data-nv-pronty-tab],[data-nv-pronty-q],[data-nv-pronty-sit],[data-nv-pronty-speak],[data-nv-pronty-copy],[data-crud],[data-nv-showall],[data-nv-dayjump],[data-nv-geo],[data-nv-geo-pin],[data-nv-settle],[data-nv-place-add],[data-nv-idea-add],[data-nv-template],[data-nv-template-del],[data-nv-doc-open],[data-nv-doc-del-personal],[data-nv-del-personal-booking],[data-nv-del-personal-note],[data-nv-cibo],[data-nv-cibo-kind],[data-nv-vaccino],[data-nv-docjump],[data-nv-tooljump],[data-nv-index],[data-nv-copy]");
  if (!el || el.disabled) return;
  const d = el.dataset;
  if (!state.form && !["cancel-form","close-sheet"].includes(d.nv)) state.returnScroll = root.scrollTop;
  if (d.nvIndex) {
  const target = root.querySelector(`[data-nv-idx="${d.nvIndex}"]`);
  state.indexLockUntil = Date.now() + 1400;
  if (target) target.scrollIntoView({ block: "start", behavior: "smooth" });
  root.querySelectorAll("[data-nv-index]").forEach((b) => b.setAttribute("aria-current", String(b === el)));
  return;
  }
  if (d.nvCopy) {
  if (!canEdit()) return;
  const [copyKind, copyId] = String(d.nvCopy).split(/:(.+)/).filter(Boolean);
  state.formScroll = true;
  state.form = { kind: "copy-event", mode: "add", copyKind, id: copyId };
  state.section = "itinerario";
  render();
  return;
  }
  if (d.nvDocjump) { root.querySelector(`#pv-nv-doc-${d.nvDocjump}`)?.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
  if (d.nvTooljump) { root.querySelector(`#pv-nv-tools-${d.nvTooljump}`)?.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
  if (d.nvVaccino) { toggleVaccino(d.nvVaccino); return; }
  if (d.nvCibo) { state.ciboSelected = state.ciboSelected === d.nvCibo ? "" : d.nvCibo; render(); return; }
  if (d.nvCiboKind != null) { state.ciboKind = d.nvCiboKind; render(); return; }
  if (d.nvProntyTab) { openPronty(d.nvProntyTab); return; }
  if (d.nvProntyQ) { state.prontyTab = "chiedi"; void askPronty(d.nvProntyQ); return; }
  if (d.nvProntySit) { state.prontySituation = d.nvProntySit; render(); return; }
  if (d.nvProntySpeak) { speakPronty(d.nvProntySpeak); return; }
  if (d.nvProntyCopy) {
  void navigator.clipboard?.writeText(d.nvProntyCopy).then(() => {
  state.notice = "Frase copiata."; render();
  }).catch(() => { state.notice = "Copia non disponibile: leggi la frase qui sopra."; render(); });
  return;
  }
  if (d.nvDayjump) {
  state.showAllTimeline = true;
  render();
  requestAnimationFrame(() => root.querySelector(`[data-nv-day="${CSS.escape(d.nvDayjump)}"]`)
  ?.scrollIntoView({ block: "start", behavior: "smooth" }));
  return;
  }
  if (d.nvGeo) return void geoSearch(el);
  if (d.nvGeoPin) return geoConfirm(el);
  if (d.nvSettle) {
  if (!canEdit()) return;
  const [from, to, amount] = String(d.nvSettle).split("|");
  state.transferPreset = { from, to, amount };
  state.formScroll = true; state.form = { kind: "transfer", mode: "add" };
  state.section = "spese"; render(); return;
  }
  if (d.nvTemplate) return void applyTemplate(d.nvTemplate, d.nvTemplateMine === "1");
  if (d.nvTemplateDel) {
  if (!window.confirm("Cancellare questo modello tuo? Il viaggio resta intatto.")) return;
  try {
  localStorage.setItem("pv-nv-trip-templates-v1",
  JSON.stringify(savedTemplates().filter((t) => t.id !== d.nvTemplateDel)));
  state.notice = "Modello cancellato: il viaggio è intatto.";
  } catch { state.error = "Modello non cancellato. Tocca Riprova."; }
  render(); return;
  }
  if (d.nvDocOpen) return void openDocumentFile(d.nvDocOpen);
  if (d.nvDocDelPersonal) {
  if (!window.confirm("Cancellare questo documento personale da questo telefono? Solo questo file.")) return;
  try {
  writePersonalFiles(personalFiles().filter((f) => String(f.id) !== d.nvDocDelPersonal));
  state.notice = "Documento personale cancellato da questo telefono.";
  } catch { state.error = "Cancellazione non riuscita. Tocca Riprova."; }
  render(); return;
  }
  if (d.nvDelPersonalBooking || d.nvDelPersonalNote) {
  if (!window.confirm("Cancellare solo questa voce da questo telefono?")) return;
  try {
  if (d.nvDelPersonalBooking) writePersonal("bookings", readPersonalBookings().filter((b) => String(b.id) !== d.nvDelPersonalBooking));
  else writePersonal("notes", personalNotes().filter((n) => String(n.id) !== d.nvDelPersonalNote));
  state.notice = "Voce personale cancellata da questo telefono.";
  } catch { state.error = "Cancellazione non riuscita. Tocca Riprova."; }
  render(); return;
  }
  if (d.nvPlaceAdd) return void placeAddToTrip(d.nvPlaceAdd);
  if (d.nvIdeaAdd) return void prontyAddOne(d.nvIdeaAdd);
  if (d.crud) return void crudAction(d.crud, el);
  if (d.nvShowall) { state.showAll[d.nvShowall] = !state.showAll[d.nvShowall]; render(); return; }
  if (d.nv) return void act(d.nv, el);
  if (d.nvMode) {
  state.modeOverride = d.nvMode;
  try { localStorage.setItem(lib.MODE_KEY_PREFIX + (state.auth?.id || ""), d.nvMode); } catch { /* solo ora */ }
  state.form = null;
  state.scrollToContent = true;
  render();
  return;
  }
  if (d.nvSection) {
  state.navMoreOpen = false;
  state.section = d.nvSection;
  state.form = null;
  state.error = "";
  state.notice = "";
  state.scrollToContent = true;
  render();
  if (d.nvSection === "gruppo" && isOwner() && state.invites === null) void loadInvites();
  if (d.nvSection === "pronty" && state.prontyTab === "idee" && !state.prontyIdeas && !state.prontyBusy) void loadProntyIdeas();
  if (d.nvSection === "pronty" && state.prontyTab === "lingua" && !state.prontyPhrases && !state.prontyPhraseBusy) void loadProntyPhrases();
  if (d.nvSection === "cibo" && !state.ciboLib) void loadCibo();
  if (d.nvSection === "lista" && !state.vacciniLib) void loadVaccini();
  return;
  }
  if (d.nvRevoke) {
  if (!window.confirm("Revocare questo invito? Il link smetterà di funzionare subito.")) return;
  void (async () => {
  try {
  const res = await fetch(`/api/trips/${encodeURIComponent(state.auth.id)}/access`, {
  method: "DELETE", cache: "no-store",
  headers: { Authorization: `Bearer ${state.auth.key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ id: d.nvRevoke }),
  });
  if (!res.ok) throw new Error("revoca");
  state.invites = null; state.inviteLink = "";
  state.notice = "Invito revocato: quel link non funziona più.";
  render(); await loadInvites();
  } catch {
  state.error = "Revoca non riuscita. Controlla la connessione e tocca Riprova.";
  render();
  }
  })();
  return;
  }
  if (d.nvTheme) { applyThemeMode(d.nvTheme); render(); return; }
  if (d.nvText) { applyTextSize(d.nvText); render(); return; }
  if (d.nvNext) {
  state.navMoreOpen = false;
  state.section = d.nvNext;
  if (d.nvNext === "lista" && !state.vacciniLib) void loadVaccini();
  state.form = null;
  state.scrollToContent = true;
  render();
  return;
  }
  if (d.nvBooking || d.nvStop) {
  state.returnScroll = root.scrollTop;
  state.selectedBookingId = d.nvBooking || "";
  state.selectedId = d.nvStop || "";
  state.form = null;
  render();
  requestAnimationFrame(() => root.querySelector("[data-nv-detail]")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  return;
  }
  if (d.nvPin) return void togglePin(d.nvPin);
  if (d.nvReminder) return void toggleReminder(el);
  if (d.nvEditReminder) {
  state.formScroll = true; state.form = { kind: "reminder", mode: "edit", id: d.nvEditReminder };
  render(); root.scrollTo({ top: 0 }); return;
  }
  if (d.nvEditPhrase) {
  state.formScroll = true; state.form = { kind: "phrase", mode: "edit", id: d.nvEditPhrase };
  render(); root.scrollTo({ top: 0 }); return;
  }
  if (d.nvResult) {
  const [section, kind, id] = String(d.nvResult).split("|");
  state.section = section || "itinerario";
  state.form = null;
  state.view = "elenco";
  if (kind === "tappa") { state.selectedId = id || ""; state.selectedBookingId = ""; }
  if (kind === "prenotazione") { state.selectedBookingId = id || ""; state.selectedId = ""; }
  if (kind === "promemoria") state.modeOverride = "prepara";
  if (kind === "spesa") state.showAll.expenses = true;
  if (kind === "rimborso") state.showAll.transfers = true;
  if (kind === "documento") state.showAll.documents = true;
  if (kind === "ricordo") state.showAll.memories = true;
  if (kind === "promemoria") state.showAll.reminders = true;
  if (kind === "tappa" || kind === "prenotazione") state.showAllTimeline = true;
  state.highlight = { kind, id: id || "" };
  state.highlightPending = true;
  state.notice = "Ecco la voce cercata: è evidenziata qui sotto.";
  render();
  return;
  }
  if (d.nvDeleteCheck) {
  if (!canEdit()) return;
  if (!window.confirm("Cancellare questa voce della lista? Solo questa voce. Dopo puoi annullare.")) return;
  void (async () => { try {
  const { trip: next, removed } = lib.deleteChecklistItem(state.data.trip, d.nvDeleteCheck);
  await saveWithUndo(next, { checklistDelta: -(removed || 1) }, "voce cancellata dalla lista");
  } catch (err) { state.error = err?.message || "Cancellazione non riuscita. Tocca Riprova."; }
  render(); })();
  return;
  }
  if (d.nvCheck) return void toggleCheck(d.nvCheck);
  if (d.nvVote) return void castVote(d.nvVote);
  if (d.nvVersion != null) return void restoreVersion(d.nvVersion);
  });
  root.addEventListener("input", (event) => {
  const inv = event.target.closest("[data-nv-invite-form]");
  if (inv) {
  const fd = new FormData(inv);
  state.inviteDraft = { name: String(fd.get("name") || ""), role: fd.get("role") === "editor" ? "editor" : "viewer",
  days: Number(fd.get("days")) || 30, memberId: String(fd.get("memberId") || "") };
  const box = inv.querySelector("[data-nv-invite-preview]");
  if (box) box.outerHTML = lib.invitePreviewHtml(state.inviteDraft.name, state.inviteDraft.role, state.inviteDraft.days);
  return;
  }
  const ciboInput = event.target.closest("[data-nv-cibo-search]");
  if (ciboInput) {
  state.ciboQuery = ciboInput.value;
  const pos = ciboInput.selectionStart;
  render();
  const again = root.querySelector("[data-nv-cibo-search]");
  if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(pos, pos); } catch { /* ok */ } }
  return;
  }
  const input = event.target.closest("[data-nv-search]");
  if (!input) return;
  state.searchQuery = input.value;
  const pos = input.selectionStart;
  render();
  const again = root.querySelector("[data-nv-search]");
  if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(pos, pos); } catch { /* ok */ } }
  });
  root.addEventListener("change", (event) => {
  if (event.target.closest("[data-nv-invite-form]")) {
  event.target.dispatchEvent(new Event("input", { bubbles: true })); return;
  }
  const receiptInput = event.target.closest("[data-nv-receipt]");
  if (receiptInput) { void shrinkReceipt(receiptInput); return; }
  const memoryInput = event.target.closest("[data-nv-memory-photo]");
  if (memoryInput) { void shrinkMemoryPhoto(memoryInput); return; }
  const importInput = event.target.closest("[data-nv-import]");
  if (importInput) { void readImportFile(importInput); return; }
  const box = event.target.closest("[data-nv-idea]");
  if (!box) return;
  state.prontySelected[box.dataset.nvIdea] = box.checked;
  render();
  });
  root.addEventListener("submit", (event) => {
  const chatForm = event.target.closest("[data-nv-pronty-chat]");
  if (chatForm) {
  event.preventDefault();
  const q = new FormData(chatForm).get("q");
  chatForm.reset();
  void askPronty(q);
  return;
  }
  const trForm = event.target.closest("[data-nv-pronty-translate]");
  if (trForm) {
  event.preventDefault();
  const text = String(new FormData(trForm).get("text") || "").trim();
  if (!text) return;
  void (async () => {
  const lang = lib.prontyLanguage(state.data?.trip?.destination || "");
  state.prontyTranslateError = "";
  try {
  const localBase = typeof lib.prontyLocalTranslation === "function"
  ? lib.prontyLocalTranslation(text, lang.code) : "";
  if (lang.home) { state.prontyTranslated = text; }
  else if (localBase) { state.prontyTranslated = localBase; }
  else {
  let out = "";
  for (let attempt = 0; attempt < 3 && !out; attempt++) {
  if (attempt) await new Promise((r) => setTimeout(r, 600 * attempt));
  try {
  const data = await fetch(lib.prontyTranslateUrl(text, lang.pair),
  { signal: AbortSignal.timeout(12000) }).then((r) => r.json());
  out = lib.prontyParseTranslation(data);
  } catch { /* retry automatico */ }
  }
  if (!out) throw new Error("traduzione");
  state.prontyTranslated = out;
  }
  } catch {
  state.prontyTranslated = "";
  state.prontyTranslateError = "Traduzione non disponibile ora (ho riprovato 3 volte). Le frasi base qui sopra restano disponibili anche senza rete.";
  }
  render();
  })();
  return;
  }
  const inviteForm = event.target.closest("[data-nv-invite-form]");
  if (inviteForm) { void submitInvite(event, inviteForm); return; }
  const form = event.target.closest("[data-nv-form]");
  if (form) void submitForm(event, form);
  });
  }

  async function applyTemplate(id, mine) {
  if (!canEdit() || state.busy) return;
  const template = mine ? savedTemplates().find((t) => t.id === id)
  : lib.BUILTIN_TEMPLATES.find((t) => t.id === id);
  if (!template) { state.error = "Modello non trovato. Tocca Riprova."; return render(); }
  if (!window.confirm(`Usare il modello «${template.title}» in questo viaggio? Unisce tappe, lista e preventivo senza cancellare niente. Dopo puoi annullare.`)) return;
  state.busy = true;
  try {
  let trip = state.data.trip;
  if (id === "congresso-ghana" && !mine) {
  try {
  const ghana = await importExtraLib("offline-ghana.mjs");
  trip = ghana.applyGhanaTemplate(trip, () => (window.crypto?.randomUUID ? crypto.randomUUID() : `ghana-${Date.now().toString(36)}`));
  } catch { /* modello generico sotto */ }
  }
  const { trip: next, added } = lib.applyTripTemplate(trip, template,
  () => (window.crypto?.randomUUID ? crypto.randomUUID() : `tpl-${Date.now().toString(36)}`));
  const deltas = lib.countsDeltas(lib.tripCounts(state.data.trip), lib.tripCounts(next));
  await saveWithUndo(next, deltas, `modello «${template.title}» applicato`);
  const parts = Object.entries(added).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${k}`).join(", ");
  state.notice = parts
  ? `Modello «${template.title}» applicato: aggiunti ${parts}. Niente è stato cancellato.`
  : `Modello «${template.title}» già presente: nessun doppione creato.`;
  } catch (err) {
  state.error = err?.message || "Modello non applicato. Tocca Riprova: niente è stato cancellato.";
  } finally { state.busy = false; render(); }
  }

  async function openDocumentFile(key) {
  const view = lib.documentsView(state.data.trip, personalFiles(), personalPins());
  const doc = view.all.find((d) => d.key === key);
  if (!doc?.dataUrl) { state.error = "File non trovato su questo telefono. Tocca Riprova."; return render(); }
  try {
  const res = await fetch(doc.dataUrl);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.target = "_blank"; a.rel = "noopener";
  a.download = doc.fileName || doc.title;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  state.notice = "File aperto: su iPhone, se si scarica, lo trovi in File → Download.";
  } catch { state.error = "Non riesco ad aprire questo file. Tocca Riprova."; }
  render();
  }

  async function readImportFile(input) {
  const file = input.files?.[0];
  if (!file) return;
  state.importBusy = true; render();
  try {
  const text = await file.text();
  const parsed = lib.parseTripImport(text, file.name);
  let chosen = parsed.trips.find((t) => t.id && t.id === state.auth.id) || parsed.trips[0];
  if (parsed.trips.length > 1 && chosen.id !== state.auth.id) {
  state.notice = `La copia contiene ${parsed.trips.length} viaggi: anteprima del primo («${chosen.trip.title || "Senza titolo"}»). Gli altri non vengono toccati.`;
  }
  state.importData = { ...parsed, trip: chosen.trip, fileName: file.name };
  state.error = "";
  } catch (err) {
  state.importData = null;
  state.error = err?.message || "File non leggibile: niente è stato scritto. Tocca Riprova.";
  } finally { state.importBusy = false; render(); }
  }

  async function applyImport(replace) {
  if (!state.importData || state.importBusy || !canEdit()) return;
  if (replace && !window.confirm("Sostituire questo viaggio con quello del file? Hai scaricato la copia di sicurezza attuale? Dopo puoi annullare.")) return;
  state.importBusy = true;
  try {
  const incoming = state.importData.trip;
  const next = replace ? JSON.parse(JSON.stringify(incoming))
  : lib.mergeImportedTrip(state.data.trip, incoming).trip;
  const deltas = lib.countsDeltas(lib.tripCounts(state.data.trip), lib.tripCounts(next));
  await saveWithUndo(next, deltas, replace ? "viaggio sostituito dal file" : "import unito senza cancellare");
  state.importData = null;
  state.notice = replace
  ? "Fatto: viaggio sostituito con quello del file. Se non va bene, tocca Annulla qui sopra."
  : "Fatto: voci nuove unite, niente cancellato. Se non va bene, tocca Annulla qui sopra.";
  } catch (err) {
  state.error = err?.message || "Import non riuscito. Tocca Riprova: niente è stato scritto.";
  } finally { state.importBusy = false; render(); }
  }

  async function shareSummary() {
  const text = lib.memoriesSummaryText(state.data.trip);
  const name = `riepilogo-${new Date().toISOString().slice(0, 10)}.txt`;
  try {
  const file = new File([text], name, { type: "text/plain" });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
  await navigator.share({ files: [file], title: "Riepilogo viaggio Pronti? VIA!", text });
  state.notice = "Riepilogo pronto: scegli dove mandarlo, oppure «Salva su File» per tenerlo in File.";
  } else if (navigator.share) {
  await navigator.share({ title: "Riepilogo viaggio Pronti? VIA!", text });
  state.notice = "Riepilogo condiviso.";
  } else {
  await navigator.clipboard.writeText(text);
  state.notice = "Riepilogo copiato: incollalo dove vuoi.";
  }
  } catch (err) {
  if (err?.name !== "AbortError") state.error = "Condivisione non riuscita. Tocca Riprova.";
  }
  render();
  }

  async function shrinkMemoryPhoto(input) {
  const file = input.files?.[0];
  const form = input.closest("form");
  if (!file || !form) return;
  try {
  if (!String(file.type || "").startsWith("image/")) throw new Error("Scegli una foto (immagine).");
  const url = URL.createObjectURL(file);
  try {
  const image = new Image(); image.src = url; await image.decode();
  let dataUrl = "";
  for (const [maxSide, quality] of [[1200, 0.78], [900, 0.72], [700, 0.65], [520, 0.58]]) {
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  dataUrl = canvas.toDataURL("image/jpeg", quality);
  if (dataUrl.length <= lib.MEMORY_PHOTO_MAX_CHARS) break;
  }
  if (!dataUrl || dataUrl.length > lib.MEMORY_PHOTO_MAX_CHARS) {
  throw new Error("La foto è troppo grande anche ridotta: riprova con una foto più piccola.");
  }
  const hidden = form.querySelector('[name="photoData"]');
  if (hidden) hidden.value = dataUrl;
  const preview = form.querySelector("[data-nv-memory-preview]");
  if (preview) { preview.src = dataUrl; preview.hidden = false; }
  } finally { URL.revokeObjectURL(url); }
  } catch (err) {
  state.error = err?.message || "Foto non leggibile: riprova, il ricordo non è stato salvato.";
  render();
  }
  }

  async function shrinkReceipt(input) {
  const file = input.files?.[0];
  const form = input.closest("form");
  if (!file || !form) return;
  try {
  if (!String(file.type || "").startsWith("image/")) {
  throw new Error("Scegli una foto dello scontrino (immagine).");
  }
  const url = URL.createObjectURL(file);
  try {
  const image = new Image();
  image.src = url;
  await image.decode();
  let dataUrl = "";
  for (const [maxSide, quality] of [[900, 0.72], [700, 0.65], [520, 0.58], [380, 0.5]]) {
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  dataUrl = canvas.toDataURL("image/jpeg", quality);
  if (dataUrl.length <= lib.RECEIPT_MAX_CHARS) break;
  }
  if (!dataUrl || dataUrl.length > lib.RECEIPT_MAX_CHARS) {
  throw new Error("La foto è troppo grande anche ridotta: riprova con una foto più piccola.");
  }
  const hidden = form.querySelector('[name="receiptData"]');
  if (hidden) hidden.value = dataUrl;
  const preview = form.querySelector("[data-nv-receipt-preview]");
  if (preview) { preview.src = dataUrl; preview.hidden = false; }
  const removeBtn = form.querySelector('[data-nv="receipt-remove"]');
  if (removeBtn) removeBtn.hidden = false;
  } finally {
  URL.revokeObjectURL(url);
  }
  } catch (err) {
  state.error = err?.message || "Foto non leggibile: riprova, la spesa non è stata salvata.";
  render();
  }
  }

  const CRUD_CONFIRM = {
  expense: "Cancellare questa spesa? I saldi si aggiornano. Dopo puoi annullare.",
  transfer: "Cancellare questo rimborso? I saldi si aggiornano. Dopo puoi annullare.",
  stop: "Cancellare questa tappa? Solo questa, il resto resta. Dopo puoi annullare.",
  member: "Rimuovere questo compagno dal viaggio? Se ha spese, rimborsi o voti, te lo blocco e te lo spiego. Dopo puoi annullare.",
  poll: "Cancellare questa votazione e i suoi voti? Dopo puoi annullare.",
  reminder: "Cancellare questo promemoria? Dopo puoi annullare.",
  document: "Cancellare questo documento o link? Dopo puoi annullare.",
  note: "Cancellare questa nota? Dopo puoi annullare.",
  place: "Cancellare questo luogo salvato? Dopo puoi annullare.",
  phrase: "Cancellare questa frase utile? Dopo puoi annullare.",
  memory: "Cancellare questo ricordo? Dopo puoi annullare.",
  diary: "Cancellare tutto il diario del viaggio? Dopo puoi annullare.",
  preventivo: "Cancellare questa voce del preventivo? Il totale si aggiorna. Dopo puoi annullare.",
  };

  async function crudAction(raw, el) {
  if (!canEdit() || state.busy) return;
  const [kind, op] = String(raw).split(":");
  const id = el.dataset.crudId || "";
  const ref = { id, key: id, sourceKey: el.dataset.crudSource || "",
  docId: el.dataset.crudDocid || "", source: el.dataset.crudSourcelabel || "" };
  const openForm = (form, section) => {
  state.formScroll = true;
  state.form = form;
  if (section) state.section = section;
  render();
  root.scrollTo({ top: 0 });
  };
  if (op === "edit") {
  if (kind === "expense") return openForm({ kind: "expense", mode: "edit", id }, "spese");
  if (kind === "transfer") return openForm({ kind: "transfer", mode: "edit", id }, "spese");
  if (kind === "checklist") return openForm({ kind: "checklist", mode: "edit", id }, "lista");
  if (kind === "member") return openForm({ kind: "member", mode: "edit", id }, "gruppo");
  if (kind === "document") return openForm({ kind: "document", mode: "edit", id, source: ref.sourceKey, docId: ref.docId, sourceLabel: ref.source }, "documenti");
  if (kind === "note") return openForm({ kind: "note", mode: "edit", id }, "strumenti");
  if (kind === "place") return openForm({ kind: "place", mode: "edit", id, source: ref.sourceKey }, "strumenti");
  if (kind === "memory") return openForm({ kind: "memory", mode: "edit", id }, "ricordi");
  if (kind === "diary") return openForm({ kind: "diary", mode: "edit" }, "ricordi");
  if (kind === "preventivo") return openForm({ kind: "preventivo-line", mode: "edit", id }, "soldi");
  return;
  }
  const trip = state.data.trip;
  try {
  if (kind === "poll" && op === "toggle") {
  const poll = (trip.meta?.polls || []).find((x) => String(x.id) === id);
  const closing = poll?.status !== "closed";
  const { trip: next } = lib.setPollStatus(trip, id, closing ? "closed" : "open");
  await saveWithUndo(next, {}, closing ? "votazione chiusa" : "votazione riaperta");
  render();
  return;
  }
  if (op !== "delete") return;
  if (!window.confirm(CRUD_CONFIRM[kind] || "Cancellare questa voce? Dopo puoi annullare.")) return;
  state.busy = true;
  const del = {
  expense: () => [lib.deleteExpense(trip, id).trip, { expensesDelta: -1 }, "spesa cancellata"],
  transfer: () => [lib.deleteTransfer(trip, id).trip, { transfersDelta: -1 }, "rimborso cancellato"],
  stop: () => [lib.deleteStop(trip, id).trip, { stopsDelta: -1 }, "tappa cancellata"],
  member: () => [lib.removeMember(trip, id).trip, { membersDelta: -1 }, "compagno rimosso"],
  poll: () => [lib.deletePoll(trip, id).trip, { pollsDelta: -1 }, "votazione cancellata"],
  reminder: () => [lib.deletePrepReminder(trip, id).trip, { remindersDelta: -1 }, "promemoria cancellato"],
  document: () => [lib.deleteDocument(trip, ref).trip, { documentsDelta: -1 }, "documento cancellato"],
  note: () => [lib.deleteTripNote(trip, id).trip, { notesDelta: -1 }, "nota cancellata"],
  place: () => [lib.deleteSavedPlace(trip, ref).trip, { placesDelta: -1 }, "luogo cancellato"],
  phrase: () => [lib.deleteUsefulPhrase(trip, id).trip, { phrasesDelta: -1 }, "frase cancellata"],
  memory: () => [lib.deleteMemory(trip, id).trip, { memoriesDelta: -1 }, "ricordo cancellato"],
  diary: () => [lib.setDiary(trip, "").trip, {}, "diario cancellato"],
  preventivo: () => [lib.deletePreventivoLine(trip, id).trip, {}, "voce preventivo cancellata"],
  }[kind];
  if (!del) return;
  const [next, deltas, label] = del();
  await saveWithUndo(next, deltas, label);
  if (kind === "stop" && state.selectedId === id) state.selectedId = "";
  } catch (err) {
  state.error = err?.message || "Operazione non riuscita. Tocca Riprova: niente è stato cancellato.";
  } finally {
  state.busy = false;
  render();
  }
  }

  async function togglePin(key) {
  if (state.busy) return;
  if (String(key).startsWith("personal:")) {
  try {
  const { pins, pinned } = lib.togglePersonalPin(personalPins(), key);
  localStorage.setItem(`pv-nv-personal-pins:${state.auth?.id || ""}`, JSON.stringify(pins));
  state.notice = pinned
  ? "Documento personale fissato in cima, solo per te su questo telefono."
  : "Documento personale tolto dai fissati: resta nella cassaforte, niente è cancellato.";
  } catch { state.error = "Salvataggio non riuscito. Tocca Riprova."; }
  render(); return;
  }
  state.busy = true;
  try {
  const { trip: next, pinned } = lib.togglePinnedDoc(state.data.trip, key);
  await saveOptimistic(next, {});
  state.undo = null;
  state.notice = pinned
  ? "Documento fissato in cima: sarà dichiarato anche nella preparazione senza connessione."
  : "Documento tolto dai fissati: resta tra i documenti, niente è cancellato.";
  } catch (err) {
  state.error = err?.message || "Salvataggio non riuscito. Tocca Riprova.";
  } finally {
  state.busy = false;
  render();
  }
  }

  async function toggleReminder(el) {
  if (state.busy) return;
  state.busy = true;
  try {
  const next = el.dataset.kind === "lista"
  ? lib.toggleChecklistItem(state.data.trip, el.dataset.nvReminder).trip
  : lib.togglePrepReminder(state.data.trip, el.dataset.nvReminder).trip;
  await saveOptimistic(next, {});
  state.undo = null;
  } catch (err) {
  state.error = err?.message || "Salvataggio non riuscito. Tocca Riprova.";
  } finally {
  state.busy = false;
  render();
  }
  }

  async function toggleCheck(id) {
  if (state.busy) return;
  state.busy = true;
  try {
  const { trip: next } = lib.toggleChecklistItem(state.data.trip, id);
  await saveOptimistic(next, {});
  state.undo = null;
  } catch (err) {
  state.error = err?.message || "Salvataggio non riuscito. Tocca Riprova.";
  } finally {
  state.busy = false;
  render();
  }
  }

  async function castVote(raw) {
  if (state.preview) { state.notice = "Anteprima come un amico: il voto vero non viene registrato."; return render(); }
  if (state.busy) return;
  const [pollId, optionId] = String(raw).split("|");
  state.busy = true;
  try {
  const { trip: next } = lib.castPollVote(state.data.trip, pollId, optionId, myVoterAliases(state.data.trip));
  await saveOptimistic(next, {});
  state.undo = null;
  } catch (err) {
  state.error = err?.message || "Voto non salvato. Tocca Riprova.";
  } finally {
  state.busy = false;
  render();
  }
  }

  async function restoreVersion(rawIndex) {
  if (state.busy) return;
  const list = readJsonKey("viavia-trip-revisions-v1")?.[state.auth?.id] || [];
  const snap = list[Number(rawIndex)];
  if (!snap?.trip) { state.error = "Versione non trovata. Tocca Riprova."; return render(); }
  if (!window.confirm("Ripristinare questa versione locale? La versione online verrà sovrascritta con questa copia.")) return;
  state.busy = true;
  try {
  const deltas = lib.countsDeltas(
  lib.tripCounts(state.data.trip), lib.tripCounts(snap.trip));
  await saveTrip(snap.trip, deltas);
  state.undo = null;
  state.notice = "Versione locale ripristinata e salvata.";
  } catch (err) {
  state.error = err?.message || "Ripristino non riuscito. Tocca Riprova: i tuoi dati sono al sicuro.";
  } finally {
  state.busy = false;
  render();
  }
  }

  async function submitInvite(event, form) {
  event.preventDefault();
  if (state.preview) { state.notice = "Anteprima come un amico: nessun invito viene creato."; return render(); }
  if (state.inviteBusy) return;
  const fd = new FormData(form);
  const name = String(fd.get("name") || "").trim();
  const role = fd.get("role") === "editor" ? "editor" : "viewer";
  const days = Number(fd.get("days")) || 30;
  let memberId = String(fd.get("memberId") || "");
  if (!memberId) {
  const match = (state.data.trip.members || []).find((m) =>
  String(m?.name || m?.username || "").trim().toLowerCase() === name.toLowerCase());
  if (match) memberId = String(match.id);
  }
  state.inviteBusy = true;
  render();
  try {
  const res = await fetch(`/api/trips/${encodeURIComponent(state.auth.id)}/access`, {
  method: "POST", cache: "no-store",
  headers: { Authorization: `Bearer ${state.auth.key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ name, role, expiresInDays: days, memberId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !/^pv-personal-[a-f0-9]{64}$/.test(data.token || "")) {
  throw new Error(data.error || "Invito non creato.");
  }
  state.inviteLink = `${location.origin}/invito-personale#trip=${encodeURIComponent(state.auth.id)}&key=${encodeURIComponent(data.token)}`;
  state.invites = null;
  state.notice = role === "editor"
  ? `Invito creato per ${name}: potrà modificare il viaggio. Scade tra ${days} giorni.`
  : `Invito creato per ${name}: potrà leggere e votare, senza modificare altro. Scade tra ${days} giorni.`;
  } catch (err) {
  state.error = "Invito non creato. Controlla la connessione e tocca Riprova: nessun link è stato mandato.";
  } finally {
  state.inviteBusy = false;
  render();
  if (!state.error) await loadInvites();
  }
  }

  async function submitForm(event, form) {
  event.preventDefault();
  if (state.busy) return;
  if (!canEdit()) {
  state.error = "Sola lettura: da qui non si modifica niente.";
  render();
  return;
  }
  const fd = new FormData(form);
  const get = (k) => fd.get(k);
  const kind = state.form?.kind || "stop";
  const editing = state.form?.mode === "edit";
  const newId = (prefix) => window.crypto?.randomUUID ? crypto.randomUUID() : `${prefix}-${Date.now().toString(36)}`;
  state.busy = true;
  state.error = "";
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Salvo…"; }
  try {
  const trip = state.data.trip;
  if (kind === "copy-event") {
  const day = String(get("day") || "");
  const time = get("time");
  if (state.form.copyKind === "booking") {
  const { trip: next, booking } = lib.copyBookingToDay(trip, state.form.id, newId("book"), day, time);
  await saveWithUndo(next, { bookingsDelta: 1 }, `prenotazione copiata il ${dayLabelFull(day)}`);
  state.selectedBookingId = String(booking.id);
  state.selectedId = "";
  state.notice = `Copiata «${booking.title || "Prenotazione"}» il ${dayLabelFull(day)}${time ? ` alle ${time}` : ""}. L'originale è intatta: se hai sbagliato, tocca Annulla qui sopra.`;
  } else {
  const { trip: next, stop } = lib.copyStopToDay(trip, state.form.id, newId("stop"), day, time);
  await saveWithUndo(next, { stopsDelta: 1 }, `evento copiato il ${dayLabelFull(day)}`);
  state.selectedId = String(stop.id);
  state.selectedBookingId = "";
  state.notice = `Copiato «${stop.title || "Evento"}» il ${dayLabelFull(day)}${time ? ` alle ${time}` : ""}. L'originale è intatto: se hai sbagliato, tocca Annulla qui sopra.`;
  }
  state.section = "itinerario";
  state.view = "elenco";
  state.showAllTimeline = true;
  } else if (kind === "booking") {
  const input = { title: get("title"), type: get("type"), date: get("date"), time: get("time"),
  checkOut: get("checkOut"), address: get("address"), reference: get("reference"),
  url: get("url"), notes: get("notes") };
  if (!editing && get("scope") === "personale") {
  if (!String(input.title || "").trim() || !input.date) throw new Error("Scrivi nome e data della prenotazione.");
  writePersonal("bookings", [...readPersonalBookings(), { ...input, id: newId("book") }]);
  state.notice = "Prenotazione personale salvata solo su questo telefono: il gruppo non la vede.";
  } else if (!editing) {
  const { trip: next, booking } = lib.addBooking(trip, input, newId("book"));
  await saveWithUndo(next, { bookingsDelta: 1 }, "prenotazione salvata");
  state.selectedBookingId = String(booking.id);
  state.selectedId = "";
  } else {
  const { trip: next } = lib.editBooking(trip, state.form.id, input);
  await saveWithUndo(next, {}, "prenotazione aggiornata");
  }
  state.section = "itinerario";
  } else if (kind === "expense") {
  const input = {
  title: get("title"), amount: get("amount"), currency: get("currency"), rate: get("rate"),
  payer: get("payer"), participants: fd.getAll("participants"), category: get("category"),
  date: get("date"), notes: get("notes"), receipt: get("receiptData"),
  };
  if (editing) {
  const { trip: next } = lib.editExpense(trip, state.form.id, input);
  await saveWithUndo(next, {}, "spesa aggiornata");
  } else {
  const { trip: next } = lib.addExpense(trip, input, newId("exp"));
  await saveWithUndo(next, { expensesDelta: 1 }, "spesa salvata");
  }
  try {
  localStorage.setItem(`pv-nv-expense-defaults:${state.auth?.id || ""}`, JSON.stringify({
  payer: String(input.payer || ""), category: String(input.category || ""),
  participants: input.participants.map(String), currency: String(input.currency || "EUR"),
  }));
  } catch { /* resta l'ultima spesa come memoria */ }
  state.section = "spese";
  } else if (kind === "transfer") {
  const input = { from: get("from"), to: get("to"), amount: get("amount"),
  date: get("date"), notes: get("notes") };
  if (editing) {
  const { trip: next } = lib.editTransfer(trip, state.form.id, input);
  await saveWithUndo(next, {}, "rimborso aggiornato");
  } else {
  const { trip: next } = lib.addTransfer(trip, input, newId("tr"));
  await saveWithUndo(next, { transfersDelta: 1 }, "rimborso salvato");
  }
  state.section = "spese";
  } else if (kind === "checklist") {
  const input = { title: get("title"), section: get("section"), due: get("due") };
  if (editing) {
  const { trip: next } = lib.editChecklistItem(trip, state.form.id, input);
  await saveWithUndo(next, {}, "voce della lista aggiornata");
  } else {
  const { trip: next, duplicate } = lib.addChecklistItem(trip, input, newId("check"));
  if (duplicate) {
  state.notice = "Voce già presente in questa categoria: non ho creato un doppione.";
  } else {
  await saveWithUndo(next, { checklistDelta: 1 }, "voce aggiunta alla lista");
  }
  }
  state.section = "lista";
  } else if (kind === "budget") {
  const { trip: next } = lib.setBudget(trip, get("amount"));
  await saveTrip(next, {});
  state.undo = null;
  state.section = "soldi";
  } else if (kind === "savings-movement") {
  const { trip: next, movement } = lib.addSavingsMovement(trip,
  { amountEur: get("amountEur"), date: get("date"), note: get("note") }, newId("mov"));
  await saveWithUndo(next, {}, `movimento di risparmio ${movement.amountEur >= 0 ? "+" : ""}${String(movement.amountEur).replace(".", ",")} €`);
  state.section = "soldi";
  } else if (kind === "savings") {
  const { trip: next } = lib.setSavings(trip, { savedEur: get("savedEur"), goalEur: get("goalEur"), deadline: get("deadline") });
  await saveTrip(next, {});
  state.undo = null;
  state.section = "soldi";
  } else if (kind === "cover") {
  const { trip: next } = lib.setCoverChoice(trip, get("url"));
  await saveTrip(next, {});
  state.undo = null;
  state.notice = "Copertina aggiornata: ora vedi la tua foto in cima al viaggio. Rimuovendola torno alla foto automatica.";
  } else if (kind === "reminder") {
  const input = { title: get("title"), due: get("due"), time: get("time") };
  if (editing) {
  const { trip: next } = lib.editPrepReminder(trip, state.form.id, input);
  await saveWithUndo(next, {}, "promemoria aggiornato");
  } else {
  const { trip: next, duplicate } = lib.addPrepReminder(trip, input, newId("rem"));
  if (duplicate) {
  state.notice = "Promemoria già presente con la stessa scadenza: non ho creato un doppione.";
  } else {
  await saveWithUndo(next, { remindersDelta: 1 }, "promemoria salvato");
  }
  }
  } else if (kind === "phrase") {
  const { trip: next, duplicate } = lib.saveUsefulPhrase(trip, {
  id: editing ? state.form.id : "",
  text: get("text"), meaning: get("meaning"),
  }, newId("frase"));
  if (duplicate) {
  state.notice = "Frase già salvata: non ho creato un doppione.";
  } else {
  await saveWithUndo(next, editing ? {} : { phrasesDelta: 1 },
  editing ? "frase aggiornata" : "frase utile salvata");
  state.section = "documenti";
  }
  } else if (kind === "note" || kind === "notes") {
  if (editing) {
  const { trip: next } = lib.editTripNote(trip, state.form.id, get("text") ?? get("notes"));
  await saveWithUndo(next, {}, "nota aggiornata");
  } else if (get("scope") === "personale") {
  const text = String(get("text") || "").trim();
  if (!text) throw new Error("Scrivi la nota.");
  writePersonal("notes", [{ id: newId("note"), text }, ...personalNotes()]);
  state.notice = "Nota personale salvata solo su questo telefono: il gruppo non la vede.";
  } else {
  const { trip: next } = lib.addTripNote(trip, get("text"), newId("note"));
  await saveWithUndo(next, { notesDelta: 1 }, "nota salvata");
  }
  state.section = "strumenti";
  } else if (kind === "diary") {
  const { trip: next } = lib.setDiary(trip, get("text"));
  await saveWithUndo(next, {}, "diario salvato");
  state.section = "ricordi";
  } else if (kind === "document") {
  const input = { title: get("title"), url: get("url"),
  category: get("category"), due: get("due") };
  if (editing) {
  const { trip: next } = lib.editDocument(trip,
  { key: state.form.id, sourceKey: state.form.source, docId: state.form.docId,
  source: state.form.sourceLabel }, input);
  await saveWithUndo(next, {}, "documento aggiornato");
  } else if (get("scope") === "personale") {
  if (!String(input.title || "").trim()) throw new Error("Scrivi il nome del documento.");
  if (input.url && !/^https?:\/\//i.test(String(input.url))) throw new Error("Il link deve iniziare con https://.");
  writePersonalFiles([...personalFiles(), { id: newId("file"), title: input.title, name: input.title,
  url: input.url || "", category: input.category || "Personale", due: input.due || "", size: 0, type: "", dataUrl: "" }]);
  state.notice = "Link personale salvato solo su questo telefono: il gruppo non lo vede.";
  } else {
  const { trip: next, duplicate } = lib.addDocumentLink(trip, input, newId("doc"));
  if (duplicate) state.notice = "Documento già presente con stesso nome e link: non ho creato un doppione.";
  else await saveWithUndo(next, { documentsDelta: 1 }, "documento salvato");
  }
  state.section = "documenti";
  } else if (kind === "trip") {
  const beforeDest = trip.destination || "";
  const { trip: next } = lib.editTripInfo(trip, {
  title: get("title"), destination: get("destination"),
  start: get("start"), end: get("end") });
  await saveWithUndo(next, {}, "viaggio aggiornato");
  state.section = "strumenti";
  if ((next.destination || "") !== beforeDest) {
  state.coverAuto = null;
  state.coverAlternatives = [];
  void loadCover({ force: true });
  }
  } else if (kind === "place") {
  const input = { title: get("title"), address: get("address"), url: get("url") };
  if (editing) {
  const { trip: next } = lib.editSavedPlace(trip,
  { id: state.form.id, sourceKey: state.form.source }, input);
  await saveWithUndo(next, {}, "luogo aggiornato");
  } else {
  const { trip: next, duplicate } = lib.addSavedPlace(trip, input, newId("place"));
  if (duplicate) state.notice = "Luogo già salvato: non ho creato un doppione.";
  else await saveWithUndo(next, { placesDelta: 1 }, "luogo salvato");
  }
  state.section = "strumenti";
  } else if (kind === "poll") {
  const { trip: next } = lib.addPoll(trip, { title: get("title"), options: get("options") }, newId("poll"));
  await saveWithUndo(next, { pollsDelta: 1 }, "votazione creata");
  state.section = "gruppo";
  } else if (kind === "member") {
  if (editing) {
  const { trip: next } = lib.renameMember(trip, state.form.id, get("name"));
  await saveWithUndo(next, {}, "compagno rinominato");
  } else {
  const { trip: next, duplicate } = lib.addMember(trip, { name: get("name") }, newId("member"));
  if (duplicate) state.notice = "Compagno già presente: non ho creato un doppione.";
  else await saveWithUndo(next, { membersDelta: 1 }, "compagno aggiunto");
  }
  state.section = "gruppo";
  } else if (kind === "preventivo-line") {
  const input = { title: get("title"), category: get("category"), qty: get("qty"),
  unitEur: get("unitEur"), status: get("status") };
  if (editing) {
  const { trip: next } = lib.editPreventivoLine(trip, state.form.id, input);
  await saveWithUndo(next, {}, "voce preventivo aggiornata");
  } else {
  const { trip: next, duplicate } = lib.addPreventivoLine(trip, input, newId("prev"));
  if (duplicate) state.notice = "Voce già presente con stesso nome e importo: non ho creato un doppione.";
  else await saveWithUndo(next, {}, "voce preventivo salvata");
  }
  state.section = "soldi";
  } else if (kind === "document-file") {
  const file = fd.get("file");
  if (!file || !file.size) throw new Error("Scegli il file PDF o la foto da salvare.");
  const scope = get("scope") === "condiviso" ? "condiviso" : "personale";
  const err = lib.documentFileError({ type: file.type, size: file.size }, scope);
  if (err) throw new Error(err);
  const dataUrl = await new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result || ""));
  reader.onerror = () => reject(new Error("Non riesco a leggere questo file: riprova, niente è stato salvato."));
  reader.readAsDataURL(file);
  });
  const title = String(get("title") || "").trim() || file.name.replace(/\.[^.]+$/, "");
  if (scope === "personale") {
  const rows = personalFiles();
  if (rows.some((f) => String(f.name) === file.name && Number(f.size) === file.size)) {
  state.notice = "Documento personale già presente con stesso nome e dimensione: non ho creato un doppione.";
  } else {
  try {
  writePersonalFiles([...rows, { id: newId("file"), name: file.name, title,
  size: file.size, type: file.type, dataUrl,
  category: String(get("category") || "Personale"),
  due: String(get("due") || ""), at: new Date().toISOString() }]);
  } catch {
  throw new Error("Spazio sul telefono pieno per questo file: scegli un file più piccolo o salvalo condiviso se sotto 500 KB. Niente è stato salvato.");
  }
  state.notice = "Documento personale salvato solo su questo telefono: il gruppo non lo vede.";
  }
  } else {
  const { trip: next, duplicate } = lib.addSharedDocumentFile(trip, {
  title, category: get("category"), due: get("due"),
  fileName: file.name, fileType: file.type, fileSize: file.size, dataUrl,
  }, newId("doc"));
  if (duplicate) state.notice = "Documento condiviso già presente: non ho creato un doppione.";
  else await saveWithUndo(next, { documentsDelta: 1 }, "documento condiviso salvato");
  }
  state.section = "documenti";
  } else if (kind === "template") {
  const model = lib.tripTemplateFromTrip(trip, get("name"), newId("modello"));
  const rows = savedTemplates().filter((t) => t.title.toLowerCase() !== model.title.toLowerCase());
  try {
  localStorage.setItem("pv-nv-trip-templates-v1", JSON.stringify([model, ...rows].slice(0, 30)));
  } catch {
  throw new Error("Spazio sul telefono pieno per il modello: cancella un modello vecchio e riprova.");
  }
  state.notice = `Modello «${model.title}» salvato su questo telefono: lo riusi da Strumenti → Modelli viaggio.`;
  state.section = "strumenti";
  } else if (kind === "memory") {
  if (editing) {
  const { trip: next } = lib.editMemory(trip, state.form.id, {
  text: get("text"), photo: get("photoData") || get("photo"), day: get("day") });
  await saveWithUndo(next, {}, "ricordo aggiornato");
  } else {
  const hasMemory = Boolean(String(get("text") || "").trim() || String(get("photoData") || get("photo") || "").trim());
  const { trip: next } = lib.addMemory(trip, {
  id: newId("memory"),
  text: get("text"), photo: get("photoData") || get("photo"), day: get("day"), diary: get("diary"),
  });
  await saveWithUndo(next, hasMemory ? { memoriesDelta: 1 } : {}, "ricordo salvato");
  }
  state.section = "ricordi";
  } else if (!editing) {
  const input = { title: get("title"), day: get("day"), time: get("time"),
  address: get("address"), category: get("category"), notes: get("notes"),
  lat: get("lat"), lng: get("lng") };
  const { trip: next, stop, duplicate } = lib.addStop(trip, input, newId("stop"));
  if (duplicate) {
  state.notice = "Tappa già presente con stesso nome, giorno e ora: non ho creato un doppione.";
  } else {
  await saveWithUndo(next, { stopsDelta: 1 }, "tappa salvata");
  state.selectedId = String(stop.id);
  }
  } else {
  const input = { title: get("title"), day: get("day"), time: get("time"),
  address: get("address"), category: get("category"), notes: get("notes"),
  lat: get("lat"), lng: get("lng") };
  const { trip: next } = lib.editStop(trip, state.form.stopId, input);
  await saveWithUndo(next, {}, "tappa aggiornata");
  }
  state.form = null;
  state.transferPreset = null;
  state.busy = false;
  render();
  root.scrollTo({ top: 0 });
  } catch (err) {
  state.busy = false;
  form.querySelector(".pv-nv-error")?.remove();
  const box = document.createElement("div");
  box.className = "pv-nv-error";
  box.setAttribute("role", "alert");
  box.textContent = err?.message || "Salvataggio non riuscito. Controlla e riprova: i tuoi dati sono al sicuro.";
  form.prepend(box);
  if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Riprova a salvare"; }
  box.scrollIntoView({ block: "center" });
  }
  }

  async function open() {
  const authNow = tripAuth();
  if (state.auth && authNow && authNow.id !== state.auth.id) {
  state.data = null; state.auth = null; state.selected = null;
  state.notice = ""; state.error = ""; state.form = null; state.showAllTimeline = false;
  state.coverAuto = null; state.coverAlternatives = []; state.coverError = ""; state.weather = null;
  }
  ensureStyles();
  if (!root) {
  root = document.createElement("div");
  root.className = "pv-nv";
  root.id = "pv-nuova-schermata";
  root.setAttribute("role", "region");
  root.setAttribute("aria-label", "Schermata viaggio");
  document.body.appendChild(root);
  }
  state.open = true;
  root.hidden = false;
  if (!window.__pvNvSyncBound) {
  window.__pvNvSyncBound = true;
  const sync = async () => {
  if (!state.open || state._syncing) return;
  state._syncing = true;
  try {
  refreshSaveLabel();
  if (navigator.onLine !== false && typeof window.__pvFlushOutbox === "function") {
  await window.__pvFlushOutbox().catch(() => {});
  if (state.open && !state.form && !state.busy) await fetchTrip().catch(() => {});
  try {
  const place = lib.coverPlace(state.data?.trip || {});
  if (place.key && state.coverPlaceKey && place.key !== state.coverPlaceKey) {
  state.coverAuto = null; state.coverAlternatives = []; state.coverError = "";
  void loadCover({ force: true });
  }
  } catch { /* copertina resta riserva */ }
  }
  if (state.open && !state.form && !state.busy) render();
  } finally {
  state._syncing = false;
  }
  };
  window.addEventListener("online", () => void sync());
  window.addEventListener("offline", () => { if (state.open) { const before = state.saveLabel; refreshSaveLabel(); if (state.saveLabel !== before) render(); } });
  window.addEventListener("pv-outbox-changed", () => {
  if (state.open && !state.form && !state.busy) { const before = state.saveLabel; refreshSaveLabel(); if (state.saveLabel !== before) render(); }
  });
  window.addEventListener("pv-save-status", () => void sync());
  }
  document.body.classList.add("pv-nv-open"); document.body.dataset.pvView = "trip";
  if (launchBtn) launchBtn.hidden = true;
  state.error = "";
  try {
  const savedMode = localStorage.getItem(lib?.MODE_KEY_PREFIX ? lib.MODE_KEY_PREFIX + (tripAuth()?.id || "") : "");
  state.modeOverride = ["prepara", "durante", "ricordi"].includes(savedMode) ? savedMode : "";
  } catch { state.modeOverride = ""; }
  render();
  try {
  await importLib();
  try {
  const savedMode = localStorage.getItem(lib.MODE_KEY_PREFIX + (tripAuth()?.id || ""));
  state.modeOverride = ["prepara", "durante", "ricordi"].includes(savedMode) ? savedMode : "";
  } catch { /* automatico dalle date */ }
  await fetchTrip();
  checkReminderNotifications(state.data.trip);
  if (ghanaTrip(state.data.trip)) { void loadCibo(); void loadVaccini(); }
  void loadCover();
  void loadWeather();
  try {
  const na = await importExtraLib("next-action.mjs");
  const today = new Date().toISOString().slice(0, 10);
  state.nextAction = na.nextActionForTrip({ ...state.data.trip, __personalBookings: readPersonalBookings() }, today);
  } catch { state.nextAction = null; }
  } catch (err) {
  state.error = err?.message?.includes("Riprova")
  ? err.message
  : "Non sono riuscito ad aprire il viaggio. Tocca Riprova: i tuoi dati sono al sicuro.";
  }
  render();
  }

  function closeTo(destination = "trips") {
  const authNow = tripAuth();
  if (authNow) { state.autoOpenedFor = authNow.id; exitedFor = authNow.id; }
  state.open = false; state.form = null; state.undo = null; state.highlight = null;
  if (root) root.hidden = true;
  document.body.classList.remove("pv-nv-open", "pv-trip-open");
  document.body.dataset.pvView = destination === "home" ? "home" : "trips";
  if (destination === "home") {
  window.__pvSetPrimaryNav?.("home");
  // Non rimuovere prima l'hash: la navigazione deve sapere che
  // stiamo uscendo dal viaggio, altrimenti dice «sei già in Inizio»
  // e lascia la vecchia schermata sotto.
  if (typeof window.__pvNavHome === "function") window.__pvNavHome();
  else {
  if (location.hash.includes("trip=")) { try { history.replaceState(null, "", location.pathname + location.search); } catch { location.hash = ""; } }
  window.dispatchEvent(new Event("hashchange"));
  window.scrollTo(0, 0);
  }
  } else {
  if (location.hash.includes("trip=")) { try { history.replaceState(null, "", location.pathname + location.search); } catch { location.hash = ""; } }
  window.dispatchEvent(new Event("hashchange"));
  window.__pvClearPrimaryNavLock?.(); window.__pvSetPrimaryNav?.("trips");
  window.__pvOpenManageTrips?.() || window.scrollTo(0, 0);
  }
  }
  function close() { return closeTo("trips"); }

  function syncLaunch() {
  ensureStyles();
  const auth = tripAuth();
  if (launchBtn) { launchBtn.remove(); launchBtn = null; }
  if (auth && exitedFor && exitedFor !== auth.id) exitedFor = "";
  if (auth && !state.open && state.autoOpenedFor !== auth.id && exitedFor !== auth.id) {
  state.autoOpenedFor = auth.id;
  void open();
  }
  if (!auth) state.autoOpenedFor = "";
  }

  document.addEventListener("click", (event) => {
  if (!exitedFor || state.open) return;
  if (event.target.closest("#pv-nuova-schermata")) return;
  if (!event.target.closest("a,button")) return;
  setTimeout(() => { exitedFor = ""; state.autoOpenedFor = ""; syncLaunch(); }, 80);
  }, true);
  window.__pvNuovaSchermata = { open, close, closeTo, enabled, setEnabled, defaultOn, setDefaultOn, openPronty: async (tab, prompt) => { await open(); openPronty(tab || "chiedi", prompt || ""); },
  openSection: async (section) => {
  state.section = section || "gruppo"; state.form = null; state.scrollToContent = true;
  await open();
  if (state.section === "gruppo" && isOwner() && state.invites === null) void loadInvites();
  } };
  window.addEventListener("hashchange", syncLaunch);
  window.addEventListener("popstate", syncLaunch);
  const observer = new MutationObserver(() => syncLaunch());
  observer.observe(document.body, { childList: true });
  setTimeout(() => observer.disconnect(), 30000);
  syncLaunch();
})();
