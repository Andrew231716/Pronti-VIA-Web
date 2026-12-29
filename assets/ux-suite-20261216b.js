/**
 * Pronti? VIA! — free UX suite (layout-safe).
 * Tools live in a modal from the account chip — no sticky strips over the trip.
 */
(() => {
  if (window.__pvUxSuiteBound) return;
  window.__pvUxSuiteBound = true;

  const STYLE_ID = "pv-ux-suite-css";
  const STYLE_VER = "20261229c";
  const ACTIVITY_KEY = "viavia-activity-v1";
  const REVISIONS_KEY = "viavia-trip-revisions-v1";
  const ONBOARD_KEY = "viavia-onboard-v1";
  const INVITE_LOCAL_KEY = "viavia-invite-codes-v1";
  const TRIP_PHASE_KEY = "pv-trip-phase-v1";
  const TRIP_TAB_META = {
    itinerary: { phase: "both", label: "Itinerario", icon: "itinerary" },
    explore: { phase: "both", label: "Esplora", icon: "explore" },
    places: { phase: "both", label: "Luoghi", icon: "places" },
    preventivo: { phase: "prep", label: "Preventivo", icon: "preventivo" },
    bookings: { phase: "both", label: "Prenotazioni", icon: "bookings" },
    insurance: { phase: "both", label: "Assicurazione", icon: "insurance" },
    expenses: { phase: "trip", label: "Spese", icon: "spese" },
    documents: { phase: "prep", label: "Documenti", icon: "docs" },
    packing: { phase: "prep", label: "Lista", icon: "packing" },
    overview: { phase: "both", label: "Panoramica", icon: "itinerary" },
    notes: { phase: "trip", label: "Note", icon: "notes" },
  };
  const TRIP_PHASE_COPY = {
    prep: {
      title: "Prepara",
      hint: "Panoramica, itinerario, prenotazioni e lista. Il resto in Altri strumenti.",
    },
    trip: {
      title: "In viaggio",
      hint: "Panoramica, itinerario, prenotazioni e spese. Il resto in Altri strumenti.",
    },
  };
  const SECTION_GUIDE = {
    itinerary: "Organizza i giorni: tappe e orari in preparazione, check-in mentre viaggi.",
    explore: "Idee e posti da scoprire — salva i preferiti in Luoghi.",
    places: "I tuoi posti salvati, a portata di mappa.",
    preventivo: "Stima costi e budget prima di impegnare le prenotazioni.",
    bookings: "Voli, hotel e biglietti: tieni tutto sotto controllo.",
    insurance: "Assistenza e massimali della polizza di gruppo.",
    expenses: "Spese condivise e saldi tra compagni, in tempo reale.",
    documents: "Passaporti, voucher e PDF utili al check-in.",
    packing: "Lista personale e condivisa: valigia e cose da fare.",
    overview: "Il viaggio in breve: date, salvataggio e prossima cosa da fare.",
    notes: "Appunti rapidi, liste e promemoria durante il viaggio.",
  };
  const ICON_SVG = {
    itinerary:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>',
    explore:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    places:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    preventivo:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a2 2 0 0 1 0-4"/><path d="M3 5v14a2 2 0 0 0 2 2h15"/></svg>',
    bookings:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5v2"/><path d="M15 11v2"/><path d="M15 17v2"/><path d="M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 1 2-2"/></svg>',
    spese:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5V6.5"/></svg>',
    docs:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
    packing:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6h12l1 14H5L6 6Z"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M10 11v5M14 11v5"/></svg>',
    notes:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>',
    insurance:
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>',
  };
  window.__pvInsuranceIconSvg = ICON_SVG.insurance;

  const TEMPLATES = [
    {
      id: "congresso-ghana",
      title: "Congresso Ghana",
      days: 14,
      notes: "Accra, 31/07/2027 – 13/08/2027. Lista con scadenze, cedi (GHS) e risparmio verso 2.250 €. Date modificabili.",
      checklist: [],
    },
    {
      id: "congresso",
      title: "Congresso / evento",
      days: 5,
      notes: "Hotel vicino alla sede, trasferimenti e compagni.",
      checklist: ["Badge / biglietto evento", "Biglietti viaggio", "Hotel confermato", "eSIM (SIM digitale) / roaming"],
    },
    {
      id: "weekend",
      title: "Weekend fuori porta",
      days: 3,
      notes: "Ritmi leggeri, 1–2 tappe al giorno.",
      checklist: ["Alloggio", "Trasporto", "Lista posti da vedere"],
    },
    {
      id: "road",
      title: "Viaggio in auto",
      days: 8,
      notes: "Tappe guida, pause, rifornimenti.",
      checklist: ["Auto / noleggio", "Assicurazione", "Mappe senza connessione", "Perni di ricarica"],
    },
  ];

  function ensureStyles() {
    let style = document.getElementById(STYLE_ID);
    if (style && style.dataset.pvReady === STYLE_VER) return;
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = `
      :root{
        /* Match Gruppo contrast tokens */
        --pv-ink:#102f36; --pv-muted:#3a545b; --pv-line:rgba(20,52,58,.14); --pv-teal:#007d82;
        --pv-teal-deep:#00656a; --pv-surface:#ffffff; --pv-wash:#f4f7f8;
        --pv-ease:cubic-bezier(.22,.8,.22,1);
        --pv-ease-out:cubic-bezier(.16,1,.3,1);
        --pv-motion:.32s;
        --pv-shadow:0 10px 30px rgba(16,42,48,.08);
      }
      html{scroll-behavior:auto}
      @media (prefers-reduced-motion:reduce){
        html{scroll-behavior:auto}
        *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
      }
      /* Fluid shell: soft padding shifts, smoother taps */
      .app-shell{
        transition:padding-bottom var(--pv-motion) var(--pv-ease);
      }
      button,.button,[role="tab"],.pv-as-chip,.pv-es-bar button,.pv-menu-grid button{
        transition:transform .18s var(--pv-ease-out),background-color .2s ease,border-color .2s ease,box-shadow .2s ease,opacity .18s ease,color .18s ease;
      }
      button:active:not(:disabled),.button:active:not(:disabled),[role="tab"]:active{
        transform:scale(.97);
      }
      /* Capsule sotto dialog/select: non intercetta i tap (split spese, menu Radix) */
      body:has([role="dialog"][data-state="open"]) #pv-primary-nav,
      body:has([data-radix-select-content][data-state="open"]) #pv-primary-nav,
      body:has([role="listbox"]) #pv-primary-nav,
      body:has(.pv-ux-modal.pv-open) #pv-primary-nav,
      body.pv-magic-open #pv-primary-nav,
      body.pv-plat-open #pv-primary-nav{pointer-events:none}
      [data-slot="dialog-overlay"],[data-radix-dialog-overlay]{z-index:120180!important}
      [role="dialog"][data-slot="dialog-content"],[role="dialog"][data-state="open"],[data-radix-dialog-content]{z-index:120200!important}
      [data-radix-popper-content-wrapper],[data-radix-select-content],[role="listbox"],[data-slot="select-content"]{
        z-index:130050!important
      }
      /* Compact + fluid mobile tabs — only trip UI inside #root (never login gate).
         Skip .main-tabs: that grid is phase-filtered and must not horizontal-scroll. */
      @media (max-width:720px){
        #root [role="tablist"]:not(.main-tabs){
          scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;
          overscroll-behavior-x:contain;
        }
        #root [role="tablist"]:not(.main-tabs) [role="tab"]{
          font-size:12px!important;padding-inline:10px!important;scroll-snap-align:start;
        }
      }
      .pv-trip-phase{
        display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 10px;
        padding:4px;border-radius:14px;border:1px solid color-mix(in srgb,var(--diary-line,#c5d4da) 85%,transparent);
        background:color-mix(in srgb,var(--diary-wash,#eef4f6) 88%,transparent);
      }
      .pv-trip-phase button{
        min-height:42px;border:0;border-radius:11px;padding:.55rem .7rem;
        font:650 .9rem/1.2 system-ui,sans-serif;cursor:pointer;
        color:var(--diary-muted,#5a727c);background:transparent;
        transition:background .18s ease,color .18s ease,box-shadow .18s ease;
      }
      .pv-trip-phase button[aria-pressed="true"]{
        color:var(--diary-accent,#007d82);background:var(--diary-paper,#fff);
        box-shadow:0 1px 6px rgba(16,42,48,.1);font-weight:750;
      }
      .pv-trip-phase-hint{
        margin:0 0 10px;font-size:.82rem;line-height:1.35;font-weight:550;
        color:var(--diary-muted,#5a727c);
      }
      .pv-section-guide{
        margin:0 0 .9rem;padding:.15rem 0 .15rem .85rem;border:0;
        border-inline-start:3px solid var(--diary-accent,#007d82);
        background:transparent;border-radius:0;
        color:var(--diary-muted,#5a727c);font-size:.88rem;line-height:1.4;font-weight:550;
      }
      #root .section-heading{
        display:flex;align-items:flex-start;gap:.75rem;border-bottom:0;padding-bottom:.2rem;margin-bottom:.15rem;
      }
      #root .section-heading .pv-section-icon{
        display:grid;place-items:center;flex:0 0 auto;width:2.55rem;height:2.55rem;
        border-radius:.9rem;background:var(--diary-wash,#eef4f6);color:var(--diary-accent,#007d82);
        box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--diary-line,#c5d4da) 70%,transparent);
      }
      #root .section-heading .pv-section-icon svg{width:18px;height:18px}
      #root .section-heading > :not(.pv-section-icon):not(button):not(.button){min-width:0;flex:1 1 auto}
      #root .section-heading > :is(button,.button){margin-inline-start:auto;flex:0 0 auto}
      #root .primary-panel > [role="tabpanel"]:not([hidden]){
        display:flex;flex-direction:column;gap:.65rem;
      }
      #root .primary-panel > [role="tabpanel"] > .section-heading,
      #root .primary-panel > [role="tabpanel"] > .pv-section-guide{margin:0}
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > .section-heading{order:-40}
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > .pv-section-guide{order:-30;display:none}
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > .pv-section-stickers{order:-28;margin:0}
      /* Day strip is the only day navigator — hide the duplicate "Vai al giorno" select. */
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > .pv-planning-tools[data-pv-planning="days"]{
        order:-25;display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;
        margin:0;padding:0;background:transparent;border:0;box-shadow:none;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > .pv-planning-tools[data-pv-planning="days"] label{
        position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
        clip:rect(0,0,0,0);white-space:nowrap;border:0;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > .pv-event-section,
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] > [data-pv-planning]:not([data-pv-planning="days"]){order:-10}
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-strip{
        order:-20;display:flex!important;gap:.4rem;overflow-x:auto;-webkit-overflow-scrolling:touch;
        scroll-snap-type:x proximity;padding:.15rem 0 .3rem;scrollbar-width:thin;
        grid-template-columns:none!important;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-strip > button{
        flex:0 0 auto;scroll-snap-align:start;min-width:5.4rem;max-width:7.2rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather{
        order:-15;margin:.15rem 0 .35rem;padding:.55rem .75rem;gap:.45rem .85rem;
        border-radius:14px;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-block-title{
        width:auto;margin:0;font-size:.68rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-block-meta{
        margin:0;font-size:.78rem;flex:1 1 auto;min-width:0;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather #pv-weather-day{
        display:contents;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-weather-card{
        flex:0 0 auto;min-width:0;flex-direction:row;align-items:center;gap:.55rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-weather-sticker{
        width:2.4rem;height:2.4rem;font-size:1.35rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-weather-copy{
        display:flex;flex-direction:column;gap:1px;min-width:0;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-weather-card .temp{
        font-size:1rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .pv-day-weather .pv-weather-card .cond{
        font-size:.75rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stops-list{
        display:flex;flex-direction:column;gap:.75rem;
        border-inline-start:2px solid color-mix(in srgb, var(--diary-accent,#007d82) 35%, var(--diary-line,#d5e3e6));
        padding-inline-start:.85rem;margin-inline-start:.2rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card{
        display:grid;grid-template-columns:auto minmax(0,1fr);gap:.75rem .85rem;
        align-items:start;padding:.85rem .9rem;border-radius:1.15rem;position:relative;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card::before{
        content:"";position:absolute;inset-inline-start:calc(-.85rem - 5px);top:1.35rem;
        width:.7rem;height:.7rem;border-radius:50%;
        background:var(--diary-accent, #007d82);
        box-shadow:0 0 0 3px color-mix(in srgb, var(--diary-accent,#007d82) 22%, transparent);
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .pv-stop-media{
        width:92px;height:92px;flex-basis:92px;border-radius:16px;
        grid-row:1 / span 2;align-self:stretch;min-height:92px;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .stop-body{
        min-width:0;display:flex;flex-direction:column;gap:.35rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .eyebrow{
        font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;opacity:.78;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card h3{
        margin:0;font-size:1.12rem;line-height:1.2;letter-spacing:-.01em;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .inline-actions{
        gap:4px;margin-left:auto;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .inline-actions .icon-btn{
        min-width:40px;min-height:40px;border-radius:12px;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .stop-footer{
        display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;margin-top:.2rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .pv-stop-extras{
        margin-top:4px;gap:8px;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .pv-stop-extras select,
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .pv-stop-extras input[type="time"]{
        padding:7px 10px;font-size:12px;min-height:38px;max-width:min(200px,100%);
        border-radius:12px;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .time-pill{
        font-variant-numeric:tabular-nums;font-weight:750;font-size:.82rem;
        padding:.2rem .55rem;border-radius:999px;
        background:color-mix(in srgb, var(--diary-accent,#007d82) 14%, #fff);
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-heading{
        display:flex;align-items:baseline;justify-content:space-between;gap:.5rem;
        margin-block:.55rem .1rem;padding:.35rem .15rem;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-heading h3{
        font-size:1.12rem;letter-spacing:-.015em;
      }
      #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .add-dashed{
        margin-top:.25rem;padding:1rem;font-size:.92rem;border-radius:1rem;
      }
      #root .pv-pack-cats{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 .55rem}
      #root .pv-pack-cats button{
        appearance:none;border:1px solid var(--diary-line,#d5e3e6);background:var(--diary-paper,#fff);
        color:var(--diary-ink,#12343c);border-radius:999px;padding:6px 11px;font:650 .78rem/1.2 inherit;
        cursor:pointer;min-height:36px;
      }
      #root .pv-pack-cats button[aria-pressed="true"]{
        background:var(--diary-action,#16564b);border-color:var(--diary-action,#16564b);color:#fff;
      }
      #root .pv-pack-cat-label{
        margin:.75rem 0 .35rem;font:750 .72rem/1.2 inherit;letter-spacing:.06em;text-transform:uppercase;
        color:var(--diary-muted,#5a727c);
      }
      #root [data-pv-section="packing"] .check-row{margin:0}
      html[data-pv-trip-phase="prep"] #root .main-tabs [role="tab"][data-pv-phase="trip"],
      html[data-pv-trip-phase="trip"] #root .main-tabs [role="tab"][data-pv-phase="prep"]{
        display:none!important;
      }
      #root .main-tabs [role="tab"] svg{width:20px;height:20px;flex-shrink:0;opacity:.92}
      #root .main-tabs [role="tab"][aria-selected="true"] svg,
      #root .main-tabs [role="tab"][data-state="active"] svg{opacity:1}
      #root .trip-toolbar .travelers{cursor:pointer;border-radius:12px;padding:4px 6px 4px 2px}
      #root .trip-toolbar .travelers:focus-visible{outline:2px solid var(--diary-accent,#007d82);outline-offset:2px}
      @media (prefers-reduced-motion:reduce){
        .pv-trip-phase button{transition:none}
      }
      /* Day cards / horizontal strips */
      .day-strip,[class*="day-strip"],[class*="DayStrip"]{
        scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;
      }
      /*
        Right-side FAB stack:
        - Senza primary nav: Cusco in basso, Preventivo sopra
        - Con primary nav: Cusco nascosto (IA in capsule), Preventivo sopra la nav
      */
      #pv-magic-root .pv-magic-btn{
        bottom:calc(18px + env(safe-area-inset-bottom,0px))!important;
        right:calc(14px + env(safe-area-inset-right,0px))!important;
        z-index:120050!important;
      }
      .pv-prev-launch{
        bottom:calc(90px + env(safe-area-inset-bottom,0px))!important;
        right:calc(14px + env(safe-area-inset-right,0px))!important;
        z-index:120060!important;
      }
      body.pv-primary-nav-ready .pv-prev-launch{
        bottom:calc(82px + env(safe-area-inset-bottom,0px))!important;
      }
      body.pv-primary-nav-ready #pv-magic-root .pv-magic-btn{
        display:none!important;
      }
      #pv-ux-toast{
        position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));
        transform:translateX(-50%) translateY(8px);z-index:130000;max-width:min(440px,92vw);
        background:rgba(18,52,60,.94);color:#fff;padding:12px 16px;border-radius:16px;
        font:600 13px/1.35 inherit;box-shadow:0 14px 36px rgba(12,40,48,.28);
        opacity:0;pointer-events:none;
        transition:opacity .24s ease,transform .28s var(--pv-ease-out);
        backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)
      }
      body.pv-primary-nav-ready #pv-ux-toast{
        bottom:calc(88px + env(safe-area-inset-bottom,0px));
      }
      #pv-ux-toast.show{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0)}
      #pv-ux-toast.ok{background:rgba(15,90,64,.95)}
      #pv-ux-toast.warn{background:rgba(122,75,0,.95)}
      #pv-ux-toast.err{background:rgba(122,31,31,.95)}
      .pv-empty-state{
        margin:12px 0 18px;padding:20px 16px;border:1px dashed var(--pv-line);
        border-radius:18px;background:#f7fbfb;text-align:center;color:var(--pv-ink,#12343c)
      }
      .pv-empty-state .pv-empty-emo{display:block;font-size:2rem;line-height:1;margin:0 0 8px}
      .pv-empty-state h3{margin:0 0 6px;font-size:1.08rem;font-weight:800;color:var(--pv-ink,#12343c)}
      .pv-empty-state p{margin:0 0 12px;color:#3a545b;font-size:.9rem;font-weight:500}
      .pv-import-hint{margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#eef7f7;border:1px solid rgba(0,125,130,.14);color:#16353b;font-size:.86rem;line-height:1.45}
      .pv-import-hint strong{display:block;margin-bottom:4px}
      .pv-import-trip-list{display:grid;gap:8px;margin:0 0 12px;max-height:240px;overflow:auto}
      .pv-import-trip-list label{
        display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;
        border:1px solid var(--pv-line);background:#fff;cursor:pointer;color:var(--pv-ink)
      }
      .pv-import-trip-list label.on{border-color:rgba(0,125,130,.45);background:#f3fbfb;box-shadow:0 0 0 2px rgba(0,125,130,.12)}
      .pv-import-trip-list strong{display:block;font-size:.95rem}
      .pv-import-trip-list span{display:block;font-size:.8rem;color:#3f5860;margin-top:2px}
      .pv-import-paste{
        width:100%;min-height:140px;box-sizing:border-box;border:1px solid #cfe0e4;
        border-radius:14px;padding:12px;font:500 13px/1.45 inherit;color:#12343c;background:#fff;resize:vertical
      }
      .pv-import-paste::placeholder{color:#5b7076;opacity:1}
      .pv-import-file{
        display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 8px;padding:12px;
        border:1px dashed rgba(0,125,130,.35);border-radius:14px;background:#f7fbfb;color:#12343c
      }
      .pv-import-file input[type=file]{
        font-size:.85rem;max-width:100%;color:#12343c;background:#fff;
        border:1px solid #cfe0e4;border-radius:10px;padding:8px 10px
      }
      .pv-import-file input[type=file]::file-selector-button,
      .pv-import-file input[type=file]::-webkit-file-upload-button{
        appearance:none;margin-right:10px;padding:8px 12px;border:0;border-radius:999px;
        background:#e8f4f4;color:#0f5a5e;font:700 12px/1.2 inherit;cursor:pointer
      }
      .pv-import-file-list{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
      .pv-import-file-chip{
        display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;
        background:#fff;border:1px solid var(--pv-line);font:650 12px/1 inherit;color:var(--pv-ink)
      }
      .pv-import-file-chip button{
        appearance:none;border:0;background:transparent;cursor:pointer;color:#7a2e28;font:800 12px/1 inherit;padding:0
      }
      .pv-import-map{
        display:grid;gap:6px;margin:0 0 12px;padding:10px 12px;border-radius:14px;
        background:#f7fbfb;border:1px solid rgba(0,125,130,.12);font-size:.82rem;color:#3f5860
      }
      .pv-import-map strong{color:#0f5a5e}
      .pv-import-group{margin:0 0 12px}
      .pv-import-group h4{
        margin:0 0 8px;font:800 .72rem/1.2 inherit;letter-spacing:.05em;text-transform:uppercase;color:#3f5860
      }
      .pv-import-items{display:grid;gap:8px;margin:0;max-height:min(42vh,380px);overflow:auto}
      .pv-event-rail{
        margin:12px 14px 8px;padding:14px 16px;border-radius:18px;
        background:linear-gradient(160deg,#eef7f7,#e8f3f4);border:1px solid rgba(0,125,130,.16);
        box-shadow:0 8px 22px rgba(16,42,48,.05);color:#12343c
      }
      .pv-event-rail h3{margin:0 0 4px;font:800 1rem/1.25 inherit}
      .pv-event-rail p{margin:0 0 10px;font-size:.86rem;color:#3f5860;line-height:1.4}
      .pv-event-rail .pv-ux-actions{margin:0}
      @media (min-width:768px){
        .pv-event-rail{max-width:920px;margin-inline:auto}
        .pv-import-items{max-height:min(50vh,460px)}
      }
      .pv-import-item{
        display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:start;
        padding:11px 12px;border-radius:14px;border:1px solid var(--pv-line);background:#fff
      }
      .pv-import-item .kind{
        display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;
        font:750 .68rem/1.2 inherit;letter-spacing:.03em;text-transform:uppercase;
        background:#e8f4f4;color:#0f5a5e;margin-bottom:4px
      }
      .pv-import-item .kind.stop{background:#eef3ff;color:#2a3f7a}
      .pv-import-item .kind.booking{background:#fff4e5;color:#7a4b00}
      .pv-import-item .kind.checklist{background:#e7f6ee;color:#0f5a40}
      .pv-import-item .kind.doc{background:#f3eef8;color:#5a3d7a}
      .pv-import-item .kind.note{background:#f4f6f7;color:#3f5860}
      .pv-import-item .title{font-weight:750;color:var(--pv-ink);font-size:.92rem}
      .pv-import-item .detail{margin-top:3px;font-size:.8rem;color:#3f5860;line-height:1.35;white-space:pre-wrap}
      .pv-import-item .pv-imp-guess{
        margin:6px 0 0;display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;
        background:#e8f4f4;color:#0f5a5e;font:700 .72rem/1.25 inherit
      }
      .pv-import-item .pv-imp-edit{
        margin:8px 0 0;padding:8px 10px;border-radius:12px;border:1px solid #d7e4e6;background:#f7fbfb
      }
      .pv-import-item .pv-imp-edit summary{
        cursor:pointer;font:700 .8rem/1.3 inherit;color:#0f5a5e;list-style:none
      }
      .pv-import-item .pv-imp-edit summary::-webkit-details-marker{display:none}
      .pv-import-item .pv-imp-edit-grid{
        display:grid;gap:8px;margin-top:10px
      }
      .pv-import-item .pv-imp-edit-grid label{
        display:grid;gap:4px;font:650 .74rem/1.25 inherit;color:#3f5860
      }
      .pv-import-item .pv-imp-edit-grid input,
      .pv-import-item .pv-imp-edit-grid select,
      .pv-import-item .pv-imp-edit-grid textarea{
        width:100%;box-sizing:border-box;border:1px solid #cfe0e4;border-radius:10px;
        padding:8px 10px;font:550 .86rem/1.35 inherit;background:#fff;color:#12343c
      }
      .pv-import-item .pv-imp-edit-grid textarea{min-height:64px;resize:vertical}
      .pv-import-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
      .pv-import-count{margin:0 0 8px;font:650 12px/1.3 inherit;color:#3f5860}
      .pv-empty-state button{
        appearance:none;border:0;border-radius:999px;padding:10px 14px;font:700 13px inherit;
        background:var(--pv-teal);color:#fff;cursor:pointer
      }
      .members-list .pv-role-badge{
        display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;
        font-size:.68rem;font-weight:700;background:#e8f4f4;color:#0f5a5e
      }
      .members-list .pv-role-badge.guest{background:#fff3cd;color:#7a5b00}
      /* Offline chip: top bar under account chrome (Gruppo no longer occupies bottom-left). */
      #pv-offline-chip{
        position:fixed;
        top:calc(54px + env(safe-area-inset-top,0px));
        left:50%;transform:translateX(-50%);
        z-index:99980;padding:6px 12px;border-radius:999px;display:none;
        font:700 11px/1.2 inherit;background:#7a1f1f;color:#fff;
        box-shadow:0 6px 16px rgba(0,0,0,.12)
      }
      #pv-offline-chip.show{display:inline-flex}
      body.pv-plat-open #pv-offline-chip{opacity:.85}
      .pv-menu-section{margin:0 0 16px}
      .pv-menu-section h3{
        margin:0 0 10px;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:#3f5860;font-weight:800
      }
      .pv-menu-context{
        display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;padding:12px 14px;
        border-radius:16px;background:linear-gradient(160deg,#eef7f7,#e6f2f2);
        border:1px solid rgba(0,125,130,.12);color:#16353b
      }
      .pv-menu-context strong{font-size:.82rem}
      .pv-menu-context em{
        font-style:normal;font-size:.7rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;
        color:var(--pv-teal-deep);background:#fff;border:1px solid rgba(0,125,130,.16);
        border-radius:999px;padding:5px 11px;box-shadow:0 1px 0 rgba(0,125,130,.06)
      }
      .pv-menu-context p{margin:0;flex:1 1 100%;font-size:.78rem;color:#5b7380;line-height:1.4}
      .pv-menu-grid{display:grid;gap:9px}
      .pv-menu-grid button{
        appearance:none;border:1px solid rgba(18,52,60,.08);border-radius:16px;padding:13px 14px;
        background:var(--pv-surface);color:var(--pv-ink);font:650 14px/1.35 inherit;cursor:pointer;text-align:left;
        box-shadow:0 4px 14px rgba(16,42,48,.04)
      }
      .pv-menu-grid button:hover{border-color:rgba(0,125,130,.22);box-shadow:0 8px 20px rgba(16,42,48,.07)}
      .pv-menu-grid button strong{display:block;font-weight:800;margin-bottom:3px;letter-spacing:-.01em}
      .pv-menu-grid button span{display:block;color:#3f5860;font-size:.82rem;font-weight:500;line-height:1.35}
      .pv-menu-grid button .pv-menu-emo{margin-right:6px}
      .pv-menu-grid button.pv-menu-tools{
        border-color:rgba(0,125,130,.35);background:linear-gradient(165deg,#f5fcfc,#e8f5f5);
        box-shadow:0 6px 16px rgba(0,125,130,.08)
      }
      .pv-menu-grid button.pv-menu-tools strong{color:var(--pv-teal-deep)}
      .pv-menu-grid button.danger{border-color:#efcdc8;background:#fdf4f2;color:#7a2e28;box-shadow:none}
      .pv-account-card{
        display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;
        margin:0 0 10px;padding:14px 16px;border-radius:16px;
        background:linear-gradient(160deg,#eef7f7,#e6f2f2);
        border:1px solid rgba(0,125,130,.14);color:#12343c
      }
      .pv-account-card .av{
        width:48px;height:48px;border-radius:14px;display:grid;place-items:center;
        background:#fff;border:1px solid rgba(0,125,130,.16);font:800 1.15rem/1 inherit;color:var(--pv-teal-deep)
      }
      .pv-account-card .name{font:800 1.05rem/1.25 inherit;letter-spacing:-.01em;margin:0}
      .pv-account-card .user{margin:2px 0 0;font:650 .88rem/1.3 inherit;color:#0f5a5e}
      .pv-account-card .meta{margin:6px 0 0;font:500 .78rem/1.35 inherit;color:#3f5860}
      .pv-account-card .pill{
        display:inline-flex;align-items:center;margin-top:8px;padding:4px 9px;border-radius:999px;
        font:750 .68rem/1 inherit;letter-spacing:.04em;text-transform:uppercase;
        background:#fff;border:1px solid rgba(0,125,130,.16);color:#0f5a5e
      }
      .pv-account-fields{display:grid;gap:8px;margin:0 0 10px}
      .pv-account-field{
        display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 12px;
        padding:10px 12px;border-radius:12px;background:#fff;border:1px solid var(--pv-line);
        color:#12343c
      }
      .pv-account-field dt{margin:0;font:650 .72rem/1.2 inherit;letter-spacing:.04em;text-transform:uppercase;color:#5b7380}
      .pv-account-field dd{margin:0;font:750 .92rem/1.3 inherit;color:#12343c;word-break:break-word}
      .pv-account-field button{
        appearance:none;border:0;background:transparent;color:var(--pv-teal-deep);
        font:750 .75rem/1 inherit;cursor:pointer;padding:0
      }
      html[data-pv-theme="dark"] .pv-account-card{
        background:linear-gradient(160deg,#1a2d32,#152428);
        border-color:rgba(231,242,243,.14);color:#eef6f7
      }
      html[data-pv-theme="dark"] .pv-account-card .av{
        background:#24383d;border-color:rgba(231,242,243,.16);color:#5eead4
      }
      html[data-pv-theme="dark"] .pv-account-card .user{color:#7dd3d8}
      html[data-pv-theme="dark"] .pv-account-card .meta{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-account-card .pill{
        background:#24383d;border-color:rgba(231,242,243,.16);color:#c5d6da
      }
      html[data-pv-theme="dark"] .pv-account-field{
        background:#1a2d32;border-color:rgba(231,242,243,.14);color:#eef6f7
      }
      html[data-pv-theme="dark"] .pv-account-field dt{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-account-field dd{color:#eef6f7}
      html[data-pv-theme="dark"] .pv-account-field button{color:#5eead4}
      html[data-pv-theme="dark"] .pv-menu-section h3{color:#c5d6da}
      .pv-pass-form{display:grid;gap:10px;margin:8px 0 0}
      .pv-pass-hint{margin:0;font:500 .82rem/1.4 inherit;color:var(--pv-muted,#5b7380)}
      .pv-pass-status-card{
        display:grid;gap:4px;padding:12px 14px;border-radius:14px;margin:8px 0 0;
        background:#eef6f6;border:1px solid rgba(18,64,72,.1)
      }
      .pv-pass-status-card strong{font:800 .92rem/1.2 inherit;color:#0f2c31}
      .pv-pass-status-card span{font:600 .8rem/1.35 inherit;color:#4a646b}
      .pv-pass-mask{
        font:800 1.15rem/1 inherit;letter-spacing:.22em;color:#0f5a5e;margin:2px 0 0
      }
      .pv-pass-change{
        margin-top:10px;border:1px solid rgba(18,64,72,.1);border-radius:14px;padding:0;background:#fff;overflow:hidden
      }
      .pv-pass-change > summary{
        list-style:none;cursor:pointer;padding:12px 14px;font:750 .9rem/1.2 inherit;color:#0f5a5e;
        display:flex;align-items:center;justify-content:space-between;gap:8px
      }
      .pv-pass-change > summary::-webkit-details-marker{display:none}
      .pv-pass-change > summary::after{content:"▾";font-size:.85rem;opacity:.7}
      .pv-pass-change[open] > summary::after{content:"▴"}
      .pv-pass-change-body{padding:0 14px 14px}
      .pv-pass-field{display:grid;gap:6px}
      .pv-pass-label{display:block;font:650 .78rem/1.2 inherit;color:#3f5860}
      .pv-pass-wrap{position:relative;display:block;isolation:isolate}
      .pv-pass-wrap input{
        width:100%;box-sizing:border-box;min-height:44px;padding:11px 5.2rem 11px 12px;
        border:1px solid var(--pv-line,#d0e0e0);border-radius:12px;font:600 .95rem inherit;
        color:var(--pv-ink,#12343c);background:#fff;position:relative;z-index:0
      }
      .pv-pass-wrap input.is-revealed{-webkit-text-security:none!important}
      .pv-pass-reveal{
        position:absolute;top:50%;right:8px;transform:translateY(-50%);z-index:2;
        appearance:none;border:0;background:rgba(255,255,255,.92);color:var(--pv-teal-deep,#007d82);
        font:750 .75rem/1 inherit;padding:8px 10px;border-radius:10px;cursor:pointer;
        pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent
      }
      .pv-pass-reveal[aria-pressed="true"],.pv-pass-reveal:hover{background:rgba(0,125,130,.12)}
      .pv-pass-submit{
        appearance:none;border:0;border-radius:12px;padding:12px 14px;min-height:44px;
        background:#007d82;color:#fff;font:750 .92rem/1 inherit;cursor:pointer
      }
      .pv-pass-submit:disabled{opacity:.65;cursor:wait}
      .pv-pass-status{min-height:1.2em;margin:0;font:600 .82rem/1.3 inherit;color:#5b7380}
      .pv-pass-status.is-ok{color:#0f5a30}
      .pv-pass-status.is-err{color:#8a1f1f}
      html[data-pv-theme="dark"] .pv-pass-hint{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-pass-label{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-pass-status-card{
        background:#1a2d32;border-color:rgba(231,242,243,.12)
      }
      html[data-pv-theme="dark"] .pv-pass-status-card strong{color:#eef6f7}
      html[data-pv-theme="dark"] .pv-pass-status-card span{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-pass-mask{color:#5eead4}
      html[data-pv-theme="dark"] .pv-pass-change{
        background:#152428;border-color:rgba(231,242,243,.12)
      }
      html[data-pv-theme="dark"] .pv-pass-change > summary{color:#5eead4}
      html[data-pv-theme="dark"] .pv-pass-wrap input{
        background:#1a2d32;border-color:rgba(231,242,243,.14);color:#eef6f7
      }
      html[data-pv-theme="dark"] .pv-pass-reveal{
        color:#5eead4;background:rgba(26,45,50,.92)
      }
      html[data-pv-theme="dark"] .pv-pass-reveal[aria-pressed="true"],
      html[data-pv-theme="dark"] .pv-pass-reveal:hover{background:rgba(94,234,212,.14)}
      html[data-pv-theme="dark"] .pv-pass-status{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-pass-status.is-ok{color:#86efac}
      html[data-pv-theme="dark"] .pv-pass-status.is-err{color:#fca5a5}
      .pv-trip-manage-list{display:grid;gap:10px;margin:4px 0 12px}
      .pv-trip-manage-row{
        display:flex;align-items:center;gap:10px;padding:12px;
        border:1px solid var(--pv-line);border-radius:14px;background:#f7fbfb
      }
      .pv-trip-manage-row .grow{flex:1;min-width:0}
      .pv-trip-manage-row strong{display:block;font-size:.95rem;color:var(--pv-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .pv-trip-manage-row span{display:block;font-size:.78rem;color:var(--pv-muted);margin-top:2px}
      .pv-trip-manage-row .pv-ux-ghost{flex:0 0 auto}
      .pv-trip-manage-row button.danger{
        appearance:none;flex:0 0 auto;width:36px;height:36px;padding:0;border-radius:10px;
        border:1px solid #f0c4c0;background:#fff5f4;color:#c62828;
        display:inline-flex;align-items:center;justify-content:center;cursor:pointer
      }
      .recent-trips .booking-card.pv-recent-trip-row,
      .recent-trips .pv-recent-trip-row{
        display:flex;align-items:center;gap:8px;padding:10px 12px
      }
      .recent-trips .pv-recent-trip-open{
        display:flex;align-items:center;gap:12px;flex:1;min-width:0;
        color:inherit;text-decoration:none
      }
      .recent-trips .pv-recent-trip-open .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
      .recent-trips .pv-recent-trash,
      .recent-trips .pv-delete-trip,
      .pv-trash-icon-btn{
        appearance:none;flex:0 0 auto;width:36px;height:36px;border-radius:10px;
        border:1px solid #f0c4c0;background:#fff5f4;color:#c62828;
        display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0
      }
      .recent-trips .pv-recent-trash:hover,
      .recent-trips .pv-delete-trip:hover,
      .pv-trash-icon-btn:hover{background:#ffe8e6;color:#b71c1c}
      .recent-trips a.booking-card{display:flex;align-items:center;gap:12px}
      .recent-trips a.booking-card .pv-delete-trip{margin-left:auto;order:5}
      .recent-trips .pv-recent-row{
        display:flex;align-items:center;gap:8px;margin:0 0 10px
      }
      .recent-trips .pv-recent-row > a.booking-card{margin:0;flex:1;min-width:0}
      .recent-trips .pv-recent-row > .pv-delete-trip{flex:0 0 auto}
      /* Home trip cards — mockup-inspired */
      .pv-home-resume {
        grid-column: 1 / -1; padding: 16px; border: 1px solid var(--line, #b7d8d8);
        border-radius: 16px; display: grid; gap: 6px; justify-items: start;
      }
      .pv-home-resume .pv-resume-top{
        display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;width:100%
      }
      .pv-home-resume .pv-resume-top small{opacity:.75;font-weight:600}
      .pv-home-resume :is(h3,p){margin:0;overflow-wrap:anywhere}
      .pv-home-resume a{margin-top:4px;min-height:44px;display:inline-flex;align-items:center}
      .pv-next-action .pv-next-kicker{font-size:.78rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--pv-teal-deep)}
      .pv-next-action h3{font-size:1.15rem;line-height:1.3}
      .pv-next-action p{font-size:.9rem;color:var(--pv-muted)}
      .pv-save-chip{font-size:.78rem;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(0,125,130,.1);color:var(--pv-teal-deep)}
      .pv-save-chip[data-save-state="local"]{background:rgba(219,166,47,.18);color:#7a5b00}
      .pv-save-chip[data-save-state="waiting"]{background:rgba(180,83,9,.14);color:#9a4a08}
      .pv-save-chip:empty{display:none}
      /* Inizio pulita: prossima cosa, elenco viaggi, Nuovo viaggio.
         L'esempio Creta resta raggiungibile solo come demo dichiarata. */
      .pv-home-resume .pv-home-actions-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
      .pv-home-resume .pv-home-demo-btn,.pv-home-resume .pv-home-new-btn{
        appearance:none;min-height:44px;padding:10px 14px;border-radius:999px;cursor:pointer;
        border:1px solid var(--pv-line);background:var(--pv-surface);color:var(--pv-ink);
        font:700 .9rem/1.2 inherit}
      html[data-pv-theme="dark"] .pv-home-resume .pv-home-demo-btn,
      html[data-pv-theme="dark"] .pv-home-resume .pv-home-new-btn{background:#1a2d32;color:#edf5f5;border-color:rgba(231,242,243,.2)}
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .demo-notice,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .trip-cover,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .workspace-tabs,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .main-tabs,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .trip-toolbar,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .travelers,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .error-banner,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .link-reminder,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .workspace-grid,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .primary-panel,
      main.app-shell.pv-home-real-only:not(.pv-demo-open) > .footer{
        display:none!important
      }
      .recent-trips.pv-home-cards{
        display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:10px;max-width:100%
      }
      .recent-trips .pv-recent-row{max-width:100%;min-width:0}
      .recent-trips .pv-recent-row > a.booking-card,
      .recent-trips .pv-trip-card{flex:1 1 auto;min-width:0;max-width:100%}
      .recent-trips .pv-trip-card strong,
      .recent-trips .pv-trip-card .pv-trip-meta{overflow-wrap:anywhere}
      .recent-trips .pv-recent-trash,
      .recent-trips .pv-delete-trip{width:44px;height:44px}
      @media (max-width:420px){
        .recent-trips .pv-trip-card .pv-trip-thumb{flex-basis:64px;min-height:88px}
        .recent-trips .pv-trip-card{gap:10px}
        .recent-trips .pv-trip-card .pv-trip-body{padding:12px 10px 12px 0}
      }
      .recent-trips .pv-home-seg{
        display:flex;flex-wrap:wrap;gap:4px;padding:5px;margin:0 0 12px;border-radius:999px;
        background:rgba(0,125,130,.08);max-width:100%
      }
      .recent-trips .pv-home-seg button{
        appearance:none;border:0;border-radius:999px;padding:9px 13px;min-height:40px;
        font:700 12px/1 inherit;cursor:pointer;background:transparent;color:#5b7380
      }
      .recent-trips .pv-home-seg button.on{
        background:#fff;color:var(--pv-teal-deep);box-shadow:0 2px 8px rgba(0,80,90,.1)
      }
      /* Stable home scrolling on iOS: avoid deferred card layout/scroll anchoring jumps. */
      .recent-trips .booking-card,
      .recent-trips .pv-trip-card,
      .recent-trips .pv-recent-row,
      .pv-home-resume{
        content-visibility:visible!important;
        contain-intrinsic-size:none!important;
        overflow-anchor:none;
      }
      .recent-trips .pv-trip-card{
        display:flex;gap:12px;align-items:stretch;padding:0;overflow:hidden;
        border:1px solid rgba(18,52,60,.08);border-radius:20px;background:var(--pv-surface);
        box-shadow:var(--pv-shadow);text-decoration:none;color:inherit;
        transition:transform .2s var(--pv-ease-out),box-shadow .22s ease
      }
      .recent-trips .pv-trip-card:active{transform:scale(.985)}
      .recent-trips .pv-trip-card .pv-trip-thumb{
        flex:0 0 96px;min-height:96px;
        background:
          linear-gradient(155deg,rgba(0,125,130,.5),rgba(10,50,55,.4)),
          radial-gradient(circle at 28% 28%,#8fd8db,#007d82 52%,#084a4e);
      }
      .recent-trips .pv-trip-card .pv-trip-body{
        flex:1;min-width:0;padding:14px 14px 14px 0;display:flex;flex-direction:column;justify-content:center;gap:5px
      }
      .recent-trips .pv-trip-card strong{font-size:1.02rem;line-height:1.25;letter-spacing:-.01em}
      .recent-trips .pv-trip-card .pv-trip-meta{font-size:.78rem;color:#5b7380}
      .recent-trips .pv-recent-row[hidden]{display:none!important}
      .recent-trips .pv-trip-sync{font-weight:700}
      .recent-trips .pv-recent-row.pv-card-wrap{margin:0;align-items:stretch}
      .recent-trips .pv-recent-row.pv-card-wrap > .pv-delete-trip{
        align-self:center;margin-right:8px
      }
      .recent-trips .pv-recent-row[hidden],
      .recent-trips .pv-trip-card[hidden]{display:none!important}
      .toolbar-actions .pv-delete-trip-btn,
      .pv-delete-trip-btn{
        appearance:none;border:1px solid #f0c4c0;background:#fff5f4;color:#c62828;
        border-radius:10px;width:36px;height:36px;padding:0;
        display:inline-flex;align-items:center;justify-content:center;cursor:pointer;min-height:36px
      }
      .toolbar-actions .pv-delete-trip-btn:hover{background:#ffe8e6;color:#b71c1c}
      /* Home import CTA removed — keep any leftover node hidden */
      #pv-home-import-btn,
      .pv-home-import-card{display:none!important}
      /* Topbar home: solo «I tuoi viaggi» (+ Sistema). Nuovo viaggio e cestino vivono nel foglio. */
      #root .topbar .top-actions.pv-home-actions{
        display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0
      }
      #root .topbar .top-actions.pv-home-actions > .text-button{
        flex:0 1 auto;min-height:40px;padding:8px 10px
      }
      #root .topbar .top-actions.pv-home-actions > .button.pv-home-nuovo,
      #root .topbar .top-actions.pv-home-actions > .pv-home-trash-wrap,
      #pv-home-trash-btn{
        display:none!important
      }
      #root .topbar .top-actions.pv-home-actions > #pv-theme-toggle{
        flex:0 0 auto;margin:0
      }
      .pv-home-trash-wrap{
        display:inline-flex;align-items:center;gap:8px;margin-left:0;vertical-align:middle
      }
      .pv-trips-sheet-actions{
        display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px
      }
      .pv-trips-sheet-actions .button{flex:1 1 auto;min-height:44px;justify-content:center}
      .pv-trips-sheet-actions .pv-trash-icon-btn{flex:0 0 auto}
      /* Link condiviso: niente fuga verso Home */
      body.pv-share-lock #pv-nav-home{display:none!important}
      body.pv-share-lock #root .topbar .brand{pointer-events:none;cursor:default}
      body.pv-share-lock #root .topbar .top-actions > .text-button,
      body.pv-share-lock #root .topbar .top-actions > .button.secondary,
      body.pv-share-lock #root .topbar .top-actions > .button.pv-home-nuovo{
        display:none!important
      }
      .pv-ux-modal{position:fixed;inset:0;z-index:125000;display:grid;place-items:end center;padding:0}
      .pv-ux-modal[hidden]{display:none!important}
      .pv-ux-modal .pv-ux-back{
        position:absolute;inset:0;background:rgba(10,28,34,.42);
        opacity:0;transition:opacity var(--pv-motion) ease;
        backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)
      }
      .pv-ux-modal.pv-open .pv-ux-back{opacity:1}
      .pv-ux-modal .pv-ux-sheet{
        position:relative;z-index:1;width:min(560px,100%);max-height:min(88vh,840px);overflow:auto;
        background:linear-gradient(180deg,#fbfdfd 0%,#f4f8f9 100%);
        border-radius:24px 24px 0 0;padding:18px 16px calc(28px + env(safe-area-inset-bottom,0px));
        box-shadow:0 -20px 56px rgba(12,40,48,.2);color:var(--pv-ink);
        transform:translateY(22px);opacity:0;
        transition:transform var(--pv-motion) var(--pv-ease-out),opacity .24s ease;
        overscroll-behavior:contain;-webkit-overflow-scrolling:touch;
        border-top:1px solid rgba(255,255,255,.7)
      }
      body.pv-primary-nav-ready .pv-ux-modal .pv-ux-sheet{
        padding-bottom:calc(108px + env(safe-area-inset-bottom,0px));
        max-height:min(78vh,840px);
      }
      .pv-ux-modal.pv-open .pv-ux-sheet{transform:translateY(0);opacity:1}
      /* Shared dock enter/leave (app + expense portals) */
      #pv-as-portal,#pv-es-portal{
        transform:translateY(16px);opacity:0;pointer-events:none;
        transition:transform var(--pv-motion) var(--pv-ease),opacity .2s ease,bottom .24s var(--pv-ease);
        will-change:transform,opacity;
      }
      #pv-as-portal.pv-dock-in,#pv-es-portal.pv-dock-in{
        transform:translateY(0);opacity:1;pointer-events:auto;
      }
      #pv-magic-root .pv-magic-btn,.pv-prev-launch{
        transition:bottom .28s var(--pv-ease),transform .16s var(--pv-ease),box-shadow .2s ease!important;
      }
      .pv-ux-modal .pv-ux-sheet h2{margin:0 0 10px;font-size:1.28rem;letter-spacing:-.02em}
      .pv-ux-modal .pv-ux-sheet:has(.pv-doc-preview){
        width:min(720px,100%);max-height:min(92vh,960px)
      }
      .pv-doc-preview-status{margin:8px 0;color:var(--pv-muted);font-weight:600;line-height:1.4}
      .pv-doc-preview-stage{margin:8px 0 12px}
      .pv-doc-preview-img{
        display:block;max-width:100%;height:auto;border-radius:12px;
        border:1px solid var(--pv-line);background:#fff
      }
      .pv-doc-preview-text{
        margin:0;padding:12px;max-height:min(55vh,520px);overflow:auto;
        white-space:pre-wrap;word-break:break-word;background:#fff;
        border:1px solid var(--pv-line);border-radius:12px;
        font:500 .85rem/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;color:#12343c
      }
      .pv-doc-pdf-pages{display:grid;gap:10px}
      .pv-doc-pdf-pages canvas{
        width:100%;height:auto;border-radius:10px;border:1px solid var(--pv-line);background:#fff
      }
      .pv-doc-preview-hint{margin:8px 0 0;font-size:.78rem;color:var(--pv-muted);line-height:1.35}
      #root .booking-card .pv-doc-preview-btn{color:var(--pv-teal,#007d82)}
      #root .booking-card .grow h3.pv-doc-preview-title{cursor:pointer;text-decoration:underline;text-decoration-color:rgba(0,125,130,.35);text-underline-offset:3px}
      .pv-ux-list{display:grid;gap:8px;margin:0;padding:0;list-style:none}
      .pv-ux-list li,.pv-ux-card{
        background:var(--pv-surface);border:1px solid rgba(18,52,60,.08);border-radius:16px;padding:13px;
        box-shadow:0 3px 12px rgba(16,42,48,.03)
      }
      .pv-ux-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .pv-ux-actions button,#pv-ux-search-go{
        appearance:none;border:0;border-radius:999px;padding:11px 15px;font:700 13px inherit;cursor:pointer
      }
      .pv-ux-primary,#pv-ux-search-go{
        background:linear-gradient(180deg,#069199,var(--pv-teal-deep));color:#fff;
        box-shadow:0 6px 16px rgba(0,125,130,.22)
      }
      /* Ghost/close sit on light chips — keep dark ink even when --pv-ink is light (dark theme). */
      .pv-ux-ghost{background:#eef5f5;color:#12343c}
      .pv-ux-close{
        position:absolute;top:12px;right:12px;border:0;width:36px;height:36px;border-radius:999px;
        background:#eef5f5;font-size:1.2rem;cursor:pointer;color:#12343c
      }
      .pv-compare-bar{height:10px;border-radius:999px;background:#e8f0f0;overflow:hidden;margin:8px 0}
      .pv-compare-bar > span{display:block;height:100%;background:linear-gradient(90deg,#007d82,#2aa3a8)}
      .pv-compare-bar.warn > span{background:linear-gradient(90deg,#b45309,#d97706)}
      .pv-offline-list{list-style:none;margin:10px 0;padding:0;display:grid;gap:8px}
      .pv-offline-list li{display:flex;gap:10px;align-items:flex-start;font-size:.92rem;line-height:1.35}
      .pv-offline-list .pv-off-ico{flex:0 0 auto;width:26px;height:26px;display:grid;place-items:center;border-radius:999px;background:rgba(0,125,130,.12);font-weight:800}
      .pv-offline-list li[data-state="missing"] .pv-off-ico{background:rgba(180,83,9,.16)}
      .pv-savings-bar{height:14px;border-radius:999px;background:#e8f0f0;overflow:hidden;margin:10px 0}
      .pv-savings-bar > span{display:block;height:100%;background:linear-gradient(90deg,#007d82,#dba62f);transition:width .3s ease}
      .pv-savings-form{display:grid;gap:12px}
      .pv-savings-form label{display:grid;gap:6px;font-weight:650;font-size:.92rem}
      .pv-savings-form input{min-height:48px;padding:10px 12px;border-radius:12px;border:1px solid #c5d4da;font-size:16px;background:#fff;color:#12343c}
      html[data-pv-theme="dark"] .pv-savings-form input{background:#17272c;color:#edf5f5;border-color:rgba(231,242,243,.25)}
      html[data-pv-theme="dark"] .pv-savings-bar,html[data-pv-theme="dark"] .pv-compare-bar{background:rgba(231,242,243,.14)}
      .pv-offline-note{color:var(--pv-muted);font-size:.88rem;line-height:1.4}
      .pv-onboard-steps{display:grid;gap:10px;margin:12px 0}
      .pv-onboard-steps > div{
        display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:14px;
        background:#fff;border:1px solid var(--pv-line);color:var(--pv-ink,#12343c)
      }
      .pv-onboard-steps .pv-onboard-emo{
        flex:0 0 auto;width:40px;height:40px;border-radius:14px;display:grid;place-items:center;
        font-size:1.25rem;background:#eef7f7;border:1px solid rgba(0,125,130,.12)
      }
      .pv-onboard-steps strong{display:block;margin-bottom:4px;font-weight:800;color:var(--pv-ink,#12343c)}
      #pv-ux-search-input{
        width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;
        border:1px solid var(--pv-line);font:inherit;margin:8px 0
      }
      .pv-ux-hit{outline:2px solid rgba(0,125,130,.45);outline-offset:2px;border-radius:8px}
      @media (min-width:720px){
        .pv-ux-modal{place-items:center;padding:24px 16px}
        .pv-ux-modal .pv-ux-sheet{
          border-radius:22px;
          width:min(600px,94vw);
          max-height:min(86vh,880px);
          padding-bottom:28px;
        }
        body.pv-primary-nav-ready .pv-ux-modal .pv-ux-sheet{
          padding-bottom:28px;
          max-height:min(86vh,880px);
        }
        .recent-trips.pv-home-cards{
          grid-template-columns:1fr 1fr;gap:16px
        }
      }
      @media (min-width:768px){
        .pv-onboard-steps{grid-template-columns:1fr 1fr;gap:12px}
        .pv-onboard-steps > div{padding:14px 16px;border-radius:16px;min-height:92px}
        .pv-onboard-steps .pv-onboard-emo{width:46px;height:46px;font-size:1.4rem;border-radius:16px}
        .pv-onboard-steps > div:last-child{grid-column:1 / -1}
        .pv-menu-grid{grid-template-columns:1fr 1fr;gap:12px}
        .pv-menu-grid button{
          padding:16px 16px;border-radius:18px;min-height:88px
        }
        .pv-menu-grid button strong{font-size:1rem;margin-bottom:5px}
        .pv-menu-grid button span{font-size:.86rem}
        .pv-menu-grid button .pv-menu-emo{font-size:1.15rem;margin-right:8px}
        .pv-menu-grid button.pv-menu-tools,
        .pv-menu-grid button.danger{grid-column:1 / -1;min-height:72px}
        .pv-menu-section h3{font-size:.78rem;margin-bottom:12px}
        .pv-empty-state{padding:24px 22px;border-radius:20px}
        .pv-empty-state .pv-empty-emo{font-size:2.4rem;margin-bottom:10px}
        .pv-empty-state h3{font-size:1.18rem}
        #pv-ux-toast{bottom:calc(28px + env(safe-area-inset-bottom,0px))}
        body.pv-primary-nav-ready #pv-ux-toast{bottom:calc(100px + env(safe-area-inset-bottom,0px))}
      }
      @media (min-width:1100px){
        .pv-ux-modal{padding:32px 24px}
        .pv-ux-modal .pv-ux-sheet{
          width:min(720px,92vw);border-radius:24px;padding:24px 24px 32px
        }
        .recent-trips.pv-home-cards{
          grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;max-width:1100px
        }
        .pv-empty-state{padding:28px 24px;max-width:760px;margin-inline:auto}
        .pv-menu-grid{gap:14px}
        .pv-menu-grid button{padding:18px 18px;min-height:96px}
      }
      @media (min-width:1400px){
        .pv-ux-modal .pv-ux-sheet{width:min(760px,90vw)}
        .pv-menu-grid{grid-template-columns:1fr 1fr 1fr;gap:14px}
        .pv-menu-grid button.pv-menu-tools,
        .pv-menu-grid button.danger{grid-column:1 / -1}
      }
      /* Spese / split: side-by-side on tablet+ */
      @media (min-width:900px){
        .expense-columns{
          display:grid!important;
          grid-template-columns:minmax(0,1.25fr) minmax(280px,.9fr);
          gap:22px;align-items:start
        }
        .expense-columns .split-panel{
          position:sticky;top:calc(64px + env(safe-area-inset-top,0px))
        }
      }
      @media (min-width:1100px){
        .app-shell{
          max-width:1390px;margin-inline:auto
        }
      }
      .pv-ux-modal button:focus-visible,#pv-account-chip #pv-account-menu:focus-visible{
        outline:3px solid rgba(0,125,130,.45);outline-offset:2px
      }
      @media print{
        #pv-account-chip,#pv-primary-nav,#pv-magic-root,#pv-ux-toast,#pv-offline-chip,.pv-prev-launch{display:none!important}
      }
      /* Prenotazioni: personale vs condivisa */
      .pv-book-scope{
        margin:10px 0 14px;padding:14px 14px 12px;border-radius:18px;
        border:1px solid rgba(0,125,130,.16);background:linear-gradient(165deg,#f7fbfb,#eef6f6);
        color:#12343c
      }
      .pv-book-scope.shared{
        background:linear-gradient(165deg,#fff,#f5f8f9);border-color:rgba(20,52,58,.12)
      }
      .pv-book-scope-head{
        display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 12px;margin:0 0 8px
      }
      .pv-book-scope-head strong{
        font:800 .78rem/1.2 inherit;letter-spacing:.05em;text-transform:uppercase;color:#0f5a5e
      }
      .pv-book-scope.shared .pv-book-scope-head strong{color:#3f5860}
      .pv-book-scope-head span{font:550 .82rem/1.35 inherit;color:#3f5860}
      .pv-book-flight-form{
        display:grid;gap:8px;margin:0 0 12px
      }
      .pv-book-flight-form .pv-book-row{
        display:grid;grid-template-columns:1fr 1fr;gap:8px
      }
      .pv-book-flight-form label{
        display:grid;gap:4px;font:700 .72rem/1.2 inherit;letter-spacing:.04em;text-transform:uppercase;color:#3f5860
      }
      .pv-book-flight-form input,.pv-book-flight-form select{
        width:100%;box-sizing:border-box;border:1px solid rgba(20,52,58,.16);border-radius:12px;
        padding:10px 12px;font:650 .92rem/1.3 inherit;color:#12343c;background:#fff
      }
      .pv-book-flight-form .pv-book-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .pv-book-flight-form .pv-book-actions button[disabled]{opacity:.55;cursor:wait}
      .pv-book-personal-list{display:grid;gap:12px;margin:0}
      .pv-flight-card{
        position:relative;overflow:hidden;border-radius:18px;border:1px solid rgba(20,52,58,.12);
        background:#fff;box-shadow:0 10px 28px rgba(16,42,48,.08);color:#12343c
      }
      .pv-flight-card-banner{
        display:flex;justify-content:space-between;gap:10px;align-items:center;
        padding:12px 14px;color:#fff;background:var(--pv-flight-color,#0b2c5e)
      }
      .pv-flight-card-banner strong{font:800 1rem/1.2 inherit}
      .pv-flight-card-banner small{display:block;opacity:.9;font:650 .75rem/1.3 inherit;margin-top:2px}
      .pv-flight-badge{
        display:inline-flex;align-items:center;padding:4px 9px;border-radius:999px;
        background:rgba(255,255,255,.18);font:750 .68rem/1 inherit;letter-spacing:.04em;text-transform:uppercase
      }
      .pv-flight-card-body{padding:14px}
      .pv-flight-route{
        display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin:0 0 12px
      }
      .pv-flight-route .code{font:800 1.35rem/1 inherit;letter-spacing:.02em}
      .pv-flight-route .meta{font:550 .78rem/1.3 inherit;color:#3f5860}
      .pv-flight-route .arrow{font:800 1.1rem/1 inherit;color:#007d82;text-align:center}
      .pv-flight-route .to{text-align:right}
      .pv-flight-pnr{
        display:flex;flex-wrap:wrap;gap:8px 14px;align-items:baseline;margin:0 0 10px;
        padding:10px 12px;border-radius:14px;background:#f4f8f8;border:1px dashed rgba(0,125,130,.22)
      }
      .pv-flight-pnr .label{font:750 .68rem/1 inherit;letter-spacing:.05em;text-transform:uppercase;color:#3f5860}
      .pv-flight-pnr .value{font:800 1.15rem/1 inherit;letter-spacing:.12em;color:#0f3a42}
      .pv-flight-facts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
      .pv-flight-facts span{
        display:inline-flex;padding:5px 9px;border-radius:999px;background:#eef5f5;
        font:650 .78rem/1.2 inherit;color:#16353b
      }
      .pv-flight-card-actions{display:flex;flex-wrap:wrap;gap:8px}
      .pv-book-shared-label{
        order:-1;margin:4px 0 8px;padding:8px 12px;border-radius:12px;background:#f4f7f8;
        border:1px solid rgba(20,52,58,.1);font:650 .82rem/1.35 inherit;color:#3f5860
      }
      .pv-book-shared-label strong{color:#12343c;font-weight:800}
      #root .booking-card{position:relative}
      #root .booking-card .pv-shared-pill{
        display:inline-flex;margin:0 0 6px;padding:3px 8px;border-radius:999px;
        background:#e8f0f1;color:#3f5860;font:750 .65rem/1 inherit;letter-spacing:.04em;text-transform:uppercase
      }
      html[data-pv-theme="dark"] .pv-book-scope{
        background:linear-gradient(165deg,#1a2c30,#152428);border-color:rgba(231,242,243,.12);color:#eef6f7
      }
      html[data-pv-theme="dark"] .pv-book-scope.shared{background:linear-gradient(165deg,#1c3034,#16262a)}
      html[data-pv-theme="dark"] .pv-book-scope-head span,
      html[data-pv-theme="dark"] .pv-book-flight-form label,
      html[data-pv-theme="dark"] .pv-book-shared-label{color:#c5d6da}
      html[data-pv-theme="dark"] .pv-book-scope-head strong{color:#5eead4}
      html[data-pv-theme="dark"] .pv-book-flight-form input,
      html[data-pv-theme="dark"] .pv-book-flight-form select,
      html[data-pv-theme="dark"] .pv-flight-card{
        background:#fff;color:#12343c;border-color:#dfe7eb
      }
      html[data-pv-theme="dark"] .pv-book-shared-label{background:rgba(231,242,243,.06);border-color:rgba(231,242,243,.12)}
      @media (max-width:560px){
        .pv-book-flight-form .pv-book-row{grid-template-columns:1fr}
      }
      /* === Correzione bug video iPhone 16/12/2026 === */
      /* 1. Ultimo contenuto sempre sopra la barra inferiore */
      body.pv-primary-nav-ready #root .app-shell,
      body.pv-primary-nav-ready #root main{
        padding-bottom:calc(128px + env(safe-area-inset-bottom,0px))!important;
        scroll-padding-bottom:calc(128px + env(safe-area-inset-bottom,0px));
      }
      #pv-primary-nav .pv-primary-nav-inner{background:#fbf7ee!important;border-radius:26px!important}
      html[data-pv-theme="dark"] #pv-primary-nav .pv-primary-nav-inner{background:#10201c!important}
      .leaflet-control-attribution{font-size:11px!important;background:rgba(255,255,255,.92)!important}
      /* 2. Riga sezioni: etichette intere, scorrimento evidente */
      @media (max-width:720px){
        #root [role="tablist"]:not(.main-tabs){
          display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;
          -webkit-mask-image:linear-gradient(90deg,#000 88%,transparent 100%);
          mask-image:linear-gradient(90deg,#000 88%,transparent 100%);
          padding-bottom:6px;scrollbar-width:none;
        }
        #root [role="tablist"]:not(.main-tabs) [role="tab"]{
          flex:0 0 auto!important;min-height:48px!important;min-width:max-content!important;
          white-space:nowrap!important;font-size:13px!important;padding-inline:14px!important;
        }
        #root [role="tablist"]:not(.main-tabs) [role="tab"] *{
          white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;
        }
      }
      /* 3/8. Pannelli: altezza e scroll interni, chiudi raggiungibile, niente tagli */
      .pv-ux-modal .pv-ux-sheet{
        max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px))!important;
        overflow-y:auto!important;overscroll-behavior:contain;
      }
      body.pv-primary-nav-ready .pv-ux-modal .pv-ux-sheet{
        max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px))!important;
        padding-bottom:calc(28px + env(safe-area-inset-bottom,0px))!important;
      }
      #pv-more-panel{
        bottom:calc(112px + env(safe-area-inset-bottom,0px))!important;
        max-height:calc(100dvh - 150px - env(safe-area-inset-bottom,0px))!important;
        overflow-y:auto!important;
      }
      #pv-magic-root .pv-magic-sheet,#pv-plat-root .pv-plat-sheet,
      [class*="pv-magic-panel"],[class*="pv-plat-panel"]{
        max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px))!important;
        overflow-y:auto!important;overscroll-behavior:contain;
      }
      /* Tabelle (voli): scorrono in orizzontale dentro il pannello, non tagliate */
      .pv-ux-sheet table,#pv-magic-root table,#pv-plat-root table{
        display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;
      }
      /* Testi sovrapposti (Luoghi): flusso normale, interlinea leggibile */
      #root .pv-section-guide,#root [data-pv-section="places"] p{
        position:static!important;line-height:1.45!important;height:auto!important;
      }
      /* 9. Niente file di emoji in ogni scheda; tema resta accento su copertina */
      .pv-section-stickers{display:none!important}
      /* Sfondo beige ridotto: superfici chiare leggibili */
      html:not([data-pv-theme="dark"]) body.pv-account-ready{background:#f6f8f8!important}
      html:not([data-pv-theme="dark"]) #root .primary-panel,
      html:not([data-pv-theme="dark"]) #root .section-card{background:#fff!important}
      /* Testi secondari leggibili */
      #root .meta,#root small,#root .pv-tp-muted,#root .section-heading p{font-size:max(13px,.82rem)!important;line-height:1.4!important}

      /* Audit 3: dock strumenti mai sopra moduli/dialoghi aperti */
      body:has([role="dialog"][data-state="open"]) #pv-as-portal,
      body:has(dialog[open]) #pv-as-portal,
      body:has(.pv-ux-modal.pv-open) #pv-as-portal{display:none!important}
      /* Audit 10: foglio Altro opaco */
      #pv-more-panel{background:#fff!important}
      html[data-pv-theme="dark"] #pv-more-panel{background:#16262a!important;color:#eef6f7!important}
      /* Audit 11: scuro leggibile */
      html[data-pv-theme="dark"] #pv-primary-nav .pv-nav-item.is-active{color:#0b2c2e!important;background:#a7f3ea!important}
      html[data-pv-theme="dark"] #pv-primary-nav .pv-nav-label{color:inherit!important}
      #pv-primary-nav .pv-nav-label{line-height:1.15!important;padding-bottom:2px}
      html[data-pv-theme="dark"] #pv-magic-root h2,html[data-pv-theme="dark"] #pv-magic-root h3{color:#eef6f7!important}
      /* Audit 8: guida, pulsante sempre visibile */
      .pv-ux-sheet .pv-ux-actions{position:sticky;bottom:0;background:inherit;padding:10px 0 calc(6px + env(safe-area-inset-bottom,0px))}
      /* Audit 13: grandezza testo senza sbordi */
      [data-text-size],.pv-text-size button{white-space:normal!important;overflow-wrap:anywhere;min-height:48px}
      /* Audit 14: copertina contrasto + barra superiore senza sovrapposizioni */
      #root .trip-cover h1,#root .trip-cover h2{text-shadow:0 2px 14px rgba(0,0,0,.65),0 1px 3px rgba(0,0,0,.8)!important;color:#fff!important}
      #pv-account-chip .pv-account-chip-main{flex-wrap:nowrap!important;overflow:hidden}
      #pv-account-chip .pv-account-chip-who{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
      /* Audit 15: placeholder Cusco intero */
      #pv-magic-root input::placeholder,#pv-magic-root textarea::placeholder{white-space:normal}
      #pv-magic-root input,#pv-magic-root textarea{min-height:52px}
      /* Audit 16: messaggio preventivo senza viaggio non rosso nella demo */
      .pv-tp-status{color:inherit}
      /* Valigia: duplicati nascosti in lettura, categorie vuote nascoste */
      .check-row[data-pv-dupe="1"]{display:none!important}
      .pv-pack-cat-label[hidden]{display:none!important}
      /* Fase 2: 5 sezioni viaggio, secondarie in Altri strumenti */
      #root .main-tabs [role="tab"].pv-tab-secondary{display:none!important}
      #root .main-tabs [role="tab"].pv-tab-phase-off{display:none!important}
      #root .main-tabs .pv-tab-tools{flex:0 0 auto!important;min-height:58px!important}
      #root .main-tabs .pv-tab-tools.is-active{background:#0f5a5e!important;color:#fff!important}
      .pv-overview{padding:16px;display:grid;gap:12px}
      .pv-overview h2{margin:0;font-size:1.35rem}
      .pv-overview .pv-ov-meta{color:inherit;opacity:.85;font-size:.95rem}
      .pv-overview .pv-ov-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .pv-overview .pv-ov-actions button{min-height:52px;border-radius:14px;font:700 15px inherit;cursor:pointer}
      .pv-pronty-ctx{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:10px 16px;border-radius:999px;border:0;background:#0f5a5e;color:#fff;font:700 15px inherit;cursor:pointer;margin:10px 0}
      html[data-pv-theme="dark"] .pv-pronty-ctx{background:#a7f3ea;color:#0b2c2e}
      .pv-tools-group h3{margin:16px 0 8px;font-size:1rem}
      .pv-tools-group:first-child h3{margin-top:0}
      /* Inizio essenziale: niente filtri/scorciatoie duplicate */
      body:not(.pv-trip-open) #root .pv-home-seg{display:none!important}
      /* --- Contrasti e lista viaggi (20261228l) ---Causa testi invisibili: in scuro --pv-ink diventa chiaro maschede/fogli restavano bianchi. Qui fondo e testo cambianoinsieme, in scuro e in chiaro, anche con testo grande. */.pv-onboard-brand{display:flex;align-items:center;gap:12px;margin:4px 0 12px}.pv-onboard-brand img{width:52px;height:52px;border-radius:14px;object-fit:cover;flex:none}.pv-onboard-brand p{margin:0;line-height:1.45}.pv-trip-manage-row{flex-wrap:wrap;background:#fff;color:#102f36}.pv-trip-manage-row .pv-trip-thumb-img{width:48px;height:48px;border-radius:12px;object-fit:cover;flex:none}.pv-trip-manage-row .grow{flex:1 1 150px}.pv-trip-manage-row strong{color:#102f36;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;line-height:1.3}.pv-trip-manage-row span{color:#3a545b;overflow-wrap:anywhere;line-height:1.4}.pv-trip-manage-row .pv-ux-ghost{flex:none;min-width:68px;min-height:48px;padding:12px 16px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;text-decoration:none;font-weight:800}.pv-trip-manage-row button.danger{width:48px;height:48px;border-radius:14px}.pv-trips-sheet-actions .button{min-height:52px}.pv-empty-state{background:#f7fbfb;color:#102f36}.pv-ux-sheet{color:#102f36}html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet{background:linear-gradient(180deg,#17333a 0%,#10262c 100%);color:#edf5f5;border-top-color:rgba(237,245,245,.2)}html[data-pv-theme="dark"] .pv-ux-sheet h2,html[data-pv-theme="dark"] .pv-ux-sheet h3,html[data-pv-theme="dark"] .pv-ux-sheet strong{color:#edf5f5}html[data-pv-theme="dark"] .pv-ux-sheet p{color:#d7e6e8}html[data-pv-theme="dark"] .pv-onboard-steps > div{background:#1a2d32;border-color:rgba(237,245,245,.18);color:#edf5f5}html[data-pv-theme="dark"] .pv-onboard-steps strong{color:#edf5f5}html[data-pv-theme="dark"] .pv-onboard-steps .pv-onboard-emo{background:#123a3e;border-color:rgba(237,245,245,.2)}html[data-pv-theme="dark"] #pv-ux-modal .pv-trip-manage-row{background:#1a2d32!important;border-color:rgba(237,245,245,.18);color:#edf5f5}html[data-pv-theme="dark"] .pv-trip-manage-row strong{color:#edf5f5}html[data-pv-theme="dark"] .pv-trip-manage-row span{color:#c5d6da}html[data-pv-theme="dark"] .pv-empty-state{background:#1a2d32;color:#edf5f5;border-color:rgba(237,245,245,.3)}html[data-pv-theme="dark"] .pv-empty-state h3{color:#edf5f5}html[data-pv-theme="dark"] .pv-empty-state p{color:#c5d6da}html[data-pv-theme="dark"] .pv-ux-list li,html[data-pv-theme="dark"] .pv-ux-card{background:#1a2d32;border-color:rgba(237,245,245,.16);color:#edf5f5}html[data-pv-theme="dark"] .pv-import-trip-list label,html[data-pv-theme="dark"] .pv-import-file,html[data-pv-theme="dark"] .pv-import-hint{background:#1a2d32;color:#edf5f5}html[data-pv-theme="dark"] .pv-import-trip-list span{color:#c5d6da}html[data-pv-theme="dark"] .pv-home-resume{background:#16282c;color:#edf5f5}html[data-pv-theme="dark"] .pv-home-resume h3{color:#edf5f5}html[data-pv-theme="dark"] .pv-next-action p{color:#c5d6da}html[data-pv-theme="dark"] .recent-trips .pv-trip-card{background:#16282c;color:#edf5f5;border-color:rgba(237,245,245,.16)}html[data-pv-theme="dark"] .recent-trips .pv-trip-card strong{color:#edf5f5}html[data-pv-theme="dark"] .recent-trips .pv-trip-card .pv-trip-meta{color:#c5d6da}html[data-pv-theme="dark"] .recent-trips .pv-home-seg{background:rgba(237,245,245,.12)}html[data-pv-theme="dark"] .recent-trips .pv-home-seg button{color:#d7e6e8}html[data-pv-theme="dark"] .recent-trips .pv-home-seg button.on{background:#edf5f5;color:#0b2c2e}html[data-pv-theme="dark"] .pv-menu-grid button{background:#1a2d32;color:#edf5f5;border-color:rgba(237,245,245,.18)}html[data-pv-theme="dark"] .pv-menu-grid button strong{color:#edf5f5}html[data-pv-theme="dark"] .pv-menu-grid button span{color:#c5d6da}
      /* Pacchetto C sistema visivo */
      .pv-trip-manage-row .pv-trip-cover-img{width:84px;height:84px;border-radius:16px;object-fit:cover}
      .recent-trips .pv-trip-card .pv-trip-thumb{background-image:url("./brand/pronti-via-icona.svg?v=20261229c");background-size:cover;background-position:center}
      /* Design immersivo 20261228l: viaggi cartolina, fogli vetro, pulsanti pillola */
      .pv-ux-modal .pv-ux-sheet{border-radius:30px 30px 0 0!important;background:#fbf7ee!important;color:#17302c!important;box-shadow:0 -18px 50px rgba(7,51,47,.28)}
      html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet{background:#0c1715!important;color:#eef3ec!important}
      .pv-trip-manage-list{gap:16px}
      .pv-trip-manage-row{position:relative;display:block!important;min-height:300px;padding:0!important;overflow:hidden;border-radius:28px!important;border:0!important;background:#07332f!important;color:#fff!important;box-shadow:0 18px 40px rgba(7,51,47,.2)!important}.pv-trip-manage-row:not(:first-child){min-height:230px}
      .pv-trip-manage-row .pv-trip-cover-img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-height:none!important;margin:0!important;border-radius:0!important;object-fit:cover!important}
      .pv-trip-manage-row .grow{position:absolute;z-index:1;left:20px;right:96px;bottom:18px;color:#fff}.pv-trip-manage-row::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,51,47,.28),rgba(7,51,47,0) 38%,rgba(7,51,47,.88));pointer-events:none}
      .pv-trip-manage-row strong{display:block;font-size:1.55rem!important;line-height:1.12;letter-spacing:-.02em;color:#fff!important;text-shadow:0 2px 14px rgba(0,0,0,.55)}.pv-trip-manage-row .pv-trip-meta{display:block;margin-top:5px;color:rgba(255,255,255,.94)!important;font-weight:600;text-shadow:0 2px 10px rgba(0,0,0,.55)}
      .pv-trip-manage-row .pv-ux-ghost{position:absolute;z-index:2;right:16px;bottom:16px;min-width:64px;min-height:48px!important;border-radius:999px!important;background:linear-gradient(135deg,#e9a13b,#d9822b)!important;color:#2c1a05!important;border:0!important;padding:11px 16px!important;font-weight:800}
      .pv-trip-manage-row button.danger{position:absolute;z-index:2;top:14px;right:14px;width:46px!important;height:46px!important;border-radius:16px!important;background:rgba(255,255,255,.18)!important;border:1px solid rgba(255,255,255,.45)!important;color:#fff!important;backdrop-filter:blur(10px)}
      .pv-trips-sheet-actions{position:absolute;top:18px;right:74px}.pv-trips-sheet-actions .button.pv-trips-new{width:52px;height:52px;min-height:52px;padding:0;border-radius:18px!important;background:linear-gradient(135deg,#e9a13b,#d9822b)!important;color:#2c1a05!important;font-size:0}.pv-trips-sheet-actions .button::before{content:"+";font-size:1.7rem;font-weight:800}
      .recent-trips .pv-trip-card{border-radius:28px!important;box-shadow:0 16px 40px rgba(8,50,56,.16)!important}
      .recent-trips .pv-trip-card .pv-trip-thumb{border-radius:22px}
      .pv-ux-sheet :is(.button,button.pv-ux-ghost){border-radius:18px!important;min-height:52px}
      .pv-menu-grid button,.pv-ux-card,.pv-empty-state{border-radius:24px!important;box-shadow:0 10px 30px rgba(8,50,56,.09)}
      .pv-ux-sheet :is(input,select,textarea){border-radius:16px!important;min-height:52px}

      .pv-ux-modal button,.pv-ux-modal a{min-height:44px}
      .pv-ux-modal :focus-visible{outline:3px solid #e07a3f;outline-offset:3px}
      .pv-trip-meta{color:#33545c!important}
      html[data-pv-theme="dark"] .pv-trip-meta{color:#c9dde1!important}

      /* Contrasto riquadri 20261228l: fogli e schede distinti dallo
         sfondo in Chiaro e Scuro, bordo netto ovunque. */
      .pv-ux-modal .pv-ux-sheet{background:#efdfc0!important;border-top:2px solid rgba(23,48,44,.45)}
      html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet{background:#07110e!important;border-top-color:rgba(238,243,236,.45)}
      .pv-menu-grid button,.pv-ux-card,.pv-empty-state,.pv-ux-list li,.pv-onboard-steps>div{background:#ffffff!important;color:#17302c!important;border:1.5px solid rgba(23,48,44,.45)!important;box-shadow:0 10px 26px rgba(7,51,47,.14)}
      html[data-pv-theme="dark"] :is(.pv-menu-grid button,.pv-ux-card,.pv-empty-state,.pv-ux-list li,.pv-onboard-steps>div){background:#21382e!important;color:#eef3ec!important;border-color:rgba(238,243,236,.45)!important}
      .pv-ux-sheet :is(input,select,textarea){background:#ffffff!important;border:1.5px solid rgba(23,48,44,.45)!important;color:#17302c!important}
      html[data-pv-theme="dark"] .pv-ux-sheet :is(input,select,textarea){background:#21382e!important;border-color:rgba(238,243,236,.45)!important;color:#eef3ec!important}
      .pv-trips-filters button{background:#ffffff;border:1.5px solid rgba(23,48,44,.45);color:#17302c}
      html[data-pv-theme="dark"] .pv-trips-filters button{background:#21382e;border-color:rgba(238,243,236,.45);color:#eef3ec}
      .pv-trips-filters button[aria-pressed="true"]{background:#0b4f4a!important;border-color:#0b4f4a!important;color:#fff!important}
      .recent-trips .pv-trip-card{background:#ffffff;color:#17302c;border:1.5px solid rgba(23,48,44,.45);box-shadow:0 12px 30px rgba(7,51,47,.16)}
      html[data-pv-theme="dark"] .recent-trips .pv-trip-card{background:#21382e;color:#eef3ec;border-color:rgba(238,243,236,.45)}
      .pv-home-resume{border:1.5px solid rgba(255,255,255,.35)}
      .pv-ux-close{border:1.5px solid rgba(23,48,44,.45)}
      html[data-pv-theme="dark"] .pv-ux-close{background:#21382e;color:#eef3ec;border-color:rgba(238,243,236,.45)}
      .pv-import-trip-list label,.pv-import-file,.pv-import-hint{background:#ffffff;color:#17302c;border:1.5px solid rgba(23,48,44,.45)}
      html[data-pv-theme="dark"] :is(.pv-import-trip-list label,.pv-import-file,.pv-import-hint){background:#21382e;color:#eef3ec;border-color:rgba(238,243,236,.45)}

      /* ===== Navigazione senza doppioni (20261228l) =====
         Hero Inizio bassa, titolo unico, azioni allineate, avvisi
         sopra il menu in basso senza coprire i pulsanti. */
      #root main.app-shell[data-pv-app]{display:grid;gap:14px;max-width:980px;margin-inline:auto;padding:6px 16px 28px;box-sizing:border-box}
      #root main.app-shell[data-pv-app]>.pv-home-resume{min-height:0!important;max-height:none!important;padding:18px!important;gap:8px!important;margin:0!important}
      #root .pv-home-resume::after{background:linear-gradient(180deg,rgba(6,35,40,.20),rgba(6,35,40,.66) 55%,rgba(6,35,40,.95))!important}
      .pv-home-dest{display:grid;gap:2px}
      .pv-home-place{font-size:.78rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.5)}
      .pv-home-trip-title{margin:0;font-size:clamp(1.45rem,6vw,2rem)!important;line-height:1.1;color:#fff!important;text-shadow:0 2px 16px rgba(0,0,0,.5);overflow-wrap:anywhere}
      .pv-home-dates{margin:0;color:#fff;font-weight:650;text-shadow:0 2px 12px rgba(0,0,0,.5)}
      .pv-home-place:empty,.pv-home-trip-title:empty,.pv-home-dates:empty{display:none}
      .pv-home-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
      .pv-home-chips span{padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.20);border:1px solid rgba(255,255,255,.5);color:#fff;font-size:.8rem;font-weight:800}
      .pv-home-sheet{display:grid;gap:8px}
      #root .pv-home-resume .pv-home-sheet h3{font-size:1.18rem!important;line-height:1.25!important;color:#17302c!important}
      #root .pv-home-resume .pv-home-sheet p{font-size:.95rem!important;line-height:1.45!important;color:#3d564d!important}
      .pv-home-sheet>a.button{width:100%;box-sizing:border-box;justify-content:center;text-align:center}
      .pv-home-actions-row{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;width:100%}
      .pv-home-actions-row :is(button,a){flex:1 1 150px;min-height:52px;display:inline-flex;align-items:center;justify-content:center;text-align:center}
      .pv-home-trips-title{margin:6px 2px 0;font-size:1.25rem;line-height:1.2}
      .pv-home-trips-title[hidden]{display:none!important}
      #pv-ux-toast{bottom:calc(88px + env(safe-area-inset-bottom,0px))!important;max-width:min(520px,calc(100vw - 24px))!important}
      .pv-new-trip-form{display:grid;gap:12px}
      .pv-new-trip-form label{display:grid;gap:6px;font-weight:750}
      .pv-new-trip-form input{width:100%;box-sizing:border-box}
      .pv-new-trip-dates{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      @media (max-width:380px){.pv-new-trip-dates{grid-template-columns:1fr}}
      .pv-new-trip-hint{margin:0;line-height:1.45}
      .pv-new-trip-error{margin:0;color:#b3261e;font-weight:750}
      html[data-pv-theme="dark"] .pv-new-trip-error{color:#f2b8b5}
      .pv-theme-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
      .pv-theme-opts button{appearance:none;min-height:48px;padding:8px 6px;border-radius:12px;border:1.5px solid rgba(23,48,44,.45);background:#ffffff;color:#17302c;font:750 .85rem/1.15 inherit;cursor:pointer}
      .pv-theme-opts button[aria-pressed="true"],.pv-theme-opts button.on{background:#0b4f4a;border-color:#0b4f4a;color:#fff}
      html[data-pv-theme="dark"] .pv-theme-opts button{background:#21382e;border-color:rgba(238,243,236,.45);color:#eef3ec}
      html[data-pv-theme="dark"] .pv-theme-opts button[aria-pressed="true"],html[data-pv-theme="dark"] .pv-theme-opts button.on{background:#a7f3ea;border-color:#a7f3ea;color:#0b2c2e}

/* ===== Contrasto superfici (20261229c) =====
   Regola: superficie e testo dichiarati insieme. Card/fogli chiari hanno
   testo scuro in Chiaro E Scuro (mai token bianchi ereditati); sopra foto
   velo scuro garantito, chip e credito su pillola scura. Misure WCAG:
   kicker #9a3d16 su crema 5,2:1, scuro #f0a35e su #152420 7,7:1;
   velo/chip rgba(7,51,47,.78) su foto bianca: bianco 6,9:1. */
#pv-account-chip .pv-account-chip-who{background:rgba(7,51,47,.86)!important;color:#fff!important;border-radius:16px;padding:7px 12px;text-shadow:none!important}
#pv-account-chip .pv-account-chip-who :is(small,strong){color:#fff!important;opacity:1!important}
#pv-account-chip #pv-theme-toggle{background:rgba(7,51,47,.9)!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.7)!important}
#root .pv-home-resume::after{background:linear-gradient(180deg,rgba(6,35,40,.62),rgba(6,35,40,.85) 55%,rgba(6,35,40,.97))!important}
#root .pv-home-resume .pv-home-dest :is(.pv-home-place,.pv-home-trip-title,.pv-home-dates){color:#fff!important}
#root .pv-home-resume .pv-home-place{color:#ffd9a0!important}
.pv-home-chips span{background:rgba(7,51,47,.78)!important;border:1px solid rgba(255,255,255,.65)!important;color:#fff!important;backdrop-filter:none!important}
#root .pv-home-resume .pv-home-sheet{background:#efdfc0!important;color:#17302c!important;border:1.5px solid rgba(23,48,44,.45)!important}
#root .pv-home-resume .pv-home-sheet h3{color:#17302c!important;text-shadow:none!important}
#root .pv-home-resume .pv-home-sheet p{color:#3d564d!important;text-shadow:none!important;opacity:1!important}
#root .pv-home-resume .pv-home-sheet .pv-next-kicker{color:#9a3d16!important;text-shadow:none!important}
#root .pv-home-resume .pv-home-sheet .pv-save-chip{background:transparent!important;color:#0b4f4a!important;opacity:1!important}
#root .pv-home-resume .pv-home-sheet .pv-home-demo-btn{background:transparent!important;color:#3d564d!important;border:1.5px dashed rgba(23,48,44,.55)!important}
html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet{background:#152420!important;color:#eef3ec!important;border-color:rgba(238,243,236,.45)!important}
html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet h3{color:#eef3ec!important}
html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet p{color:#c9dcd2!important}
html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet .pv-next-kicker{color:#f0a35e!important}
html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet .pv-save-chip{color:#7fd1c0!important}
html[data-pv-theme="dark"] #root .pv-home-resume .pv-home-sheet .pv-home-demo-btn{color:#c9dcd2!important;border-color:rgba(238,243,236,.55)!important}
.pv-ux-modal .pv-ux-sheet{background:#efdfc0!important;color:#17302c!important}
.pv-ux-modal .pv-ux-sheet :is(h2,h3,strong){color:#17302c!important}
.pv-ux-modal .pv-ux-sheet :is(p,span,small){color:#3d564d!important}
.pv-ux-modal .pv-ux-sheet .pv-trip-manage-row :is(strong,span){color:#fff!important}
.pv-ux-modal .pv-ux-close{background:#dde8d2!important;color:#17302c!important;border:1.5px solid rgba(23,48,44,.55)!important}
html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet{background:#07110e!important;color:#eef3ec!important}
html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet :is(h2,h3,strong){color:#eef3ec!important}
html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet :is(p,span,small){color:#c9dcd2!important}
html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-close{background:#21382e!important;color:#eef3ec!important;border-color:rgba(238,243,236,.55)!important}
#pv-as-portal,#pv-es-portal{background:#efdfc0!important;color:#17302c!important}
#pv-as-portal .pv-as-dock-title,#pv-es-portal .pv-es-dock-title{color:#0b4f4a!important}
#pv-as-portal .pv-as-dock-title button,#pv-es-portal .pv-es-dock-title button{background:#dde8d2!important;color:#17302c!important;border:1.5px solid rgba(23,48,44,.55)!important}
html[data-pv-theme="dark"] #pv-as-portal,html[data-pv-theme="dark"] #pv-es-portal{background:#152420!important;color:#eef3ec!important}
html[data-pv-theme="dark"] #pv-as-portal .pv-as-dock-title,html[data-pv-theme="dark"] #pv-es-portal .pv-es-dock-title{color:#7fd1c0!important}
html[data-pv-theme="dark"] #pv-as-portal .pv-as-dock-title button,html[data-pv-theme="dark"] #pv-es-portal .pv-es-dock-title button{background:#21382e!important;color:#eef3ec!important;border-color:rgba(238,243,236,.55)!important}
.pv-ux-modal .pv-ux-sheet .pv-trip-manage-row .pv-trip-share-badge{background:#dde8d2!important;color:#0b4f4a!important}
html[data-pv-theme="dark"] .pv-ux-modal .pv-ux-sheet .pv-trip-manage-row .pv-trip-share-badge{background:#1d3a34!important;color:#a7e8dd!important}
#pv-as-portal .pv-as-card,#pv-es-portal .pv-es-card{background:#fff!important;color:#17302c!important}
#pv-as-portal .pv-as-card :is(ul,li,strong,p,span,label,small),#pv-es-portal :is(ul,li,strong,p,span,label,small){color:inherit!important}
html[data-pv-theme="dark"] #pv-as-portal .pv-as-card,html[data-pv-theme="dark"] #pv-es-portal .pv-es-card{background:#21382e!important;color:#eef3ec!important}


    `;
    style.dataset.pvReady = STYLE_VER;
  }


  /* Import lib robusto da root E da assets/ (bug audit 2): la copia servita
     sta in assets/, quindi il percorso relativo cercava una cartella lib
     dentro assets, inesistente. Prova suite, pagina e radice app. */
  async function pvImportLib(name) {
    const candidates = window.__pvShared?.libImportCandidates
      ? window.__pvShared.libImportCandidates(name, document.baseURI, STYLE_VER)
      : [`../lib/${name}?v=${STYLE_VER}`, `./lib/${name}?v=${STYLE_VER}`, `/lib/${name}?v=${STYLE_VER}`];
    for (const url of [...new Set(candidates)]) {
      try { return await import(url); } catch { /* prova il prossimo */ }
    }
    throw new Error("Questa parte non si è aperta. Controlla la connessione e tocca Riprova.");
  }
  async function pvImportEventPdf() {
    const candidates = ["./event-pdf.mjs", "./assets/event-pdf.mjs",
      new URL("assets/event-pdf.mjs", document.baseURI).href, "/Pronti-VIA-Web/assets/event-pdf.mjs"];
    for (const url of [...new Set(candidates)]) {
      try { return await import(url); } catch { /* prova il prossimo */ }
    }
    throw new Error("Lettura PDF non disponibile ora. Riprova tra poco.");
  }

  function tripAuth() {
    try {
      const p = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
      const id = p.get("trip");
      const key = p.get("key");
      if (!id || !key) return null;
      return { id, key };
    } catch {
      return null;
    }
  }

  function toast(msg, kind = "") {
    let el = document.getElementById("pv-ux-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "pv-ux-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.className = "show" + (kind ? " " + kind : "");
    el.innerHTML = "";
    const text = document.createElement("span");
    text.textContent = msg;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "pv-toast-close";
    closeBtn.setAttribute("aria-label", "Chiudi avviso");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => el.classList.remove("show"));
    el.append(text, closeBtn);
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 4200);
  }
  window.__pvToast = toast;

  function readJson(key, fallback) {
    if (window.__pvShared?.readJson) return window.__pvShared.readJson(localStorage, key, fallback);
    try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v == null ? fallback : v; }
    catch { return fallback; }
  }
  function writeJson(key, value) {
    if (window.__pvShared?.writeJson) return window.__pvShared.writeJson(localStorage, key, value);
    localStorage.setItem(key, JSON.stringify(value));
  }

  const PRIVATE_BOOKINGS_KEY = "viavia-private-bookings-v1";
  const FLIGHT_AIRLINES = [
    ["AZ", "ITA Airways", "#0b2c5e", "https://www.ita-airways.com/it_it/manage-booking.html"],
    ["FR", "Ryanair", "#073590", "https://www.ryanair.com/it/it/trip/manage"],
    ["U2", "easyJet", "#ff6600", "https://www.easyjet.com/it/manage"],
    ["W6", "Wizz Air", "#c6007e", "https://www.wizzair.com/it-it/gestione-prenotazione"],
    ["VY", "Vueling", "#ffcc00", "https://tickets.vueling.com/Search.aspx"],
    ["LH", "Lufthansa", "#05164d", "https://www.lufthansa.com/it/it/my-bookings"],
    ["AF", "Air France", "#002157", "https://wwws.airfrance.it/trip"],
    ["KL", "KLM", "#00a1e4", "https://www.klm.it/trip"],
    ["BA", "British Airways", "#075aaa", "https://www.britishairways.com/travel/managebooking/public/it_it"],
    ["EK", "Emirates", "#d71a21", "https://www.emirates.com/it/italian/manage-booking/"],
    ["TK", "Turkish Airlines", "#c70a0c", "https://www.turkishairlines.com/it-int/any-questions/manage-booking/"],
    ["IB", "Iberia", "#d7192d", "https://www.iberia.com/it/gestisci-prenotazione/"],
    ["TP", "TAP Air Portugal", "#008c45", "https://www.flytap.com/it-it/gestisci-prenotazione"],
    ["LX", "SWISS", "#e60000", "https://www.swiss.com/it/it/manage-booking"],
    ["DY", "Norwegian", "#d81939", "https://www.norwegian.com/it/gestione-prenotazione/"],
    ["AA", "American Airlines", "#0078d2", "https://www.aa.com/reservation/view/find-your-reservation"],
    ["DL", "Delta Air Lines", "#003366", "https://www.delta.com/mytrips/findPnr.action"],
    ["UA", "United Airlines", "#002244", "https://www.united.com/en/us/manageres"],
  ];

  function privateBookingOwner() {
    try {
      const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      return String(session?.user?.username || "anon").trim().toLowerCase() || "anon";
    } catch {
      return "anon";
    }
  }

  function privateBookingSlot(tripId) {
    return `${privateBookingOwner()}::${tripId}`;
  }

  function readPrivateBookings(tripId) {
    const db = readJson(PRIVATE_BOOKINGS_KEY, {});
    const rows = db[privateBookingSlot(tripId)];
    return Array.isArray(rows) ? rows : [];
  }

  function writePrivateBookings(tripId, rows) {
    const db = readJson(PRIVATE_BOOKINGS_KEY, {});
    db[privateBookingSlot(tripId)] = (Array.isArray(rows) ? rows : []).slice(0, 40);
    writeJson(PRIVATE_BOOKINGS_KEY, db);
  }

  function accountIdentity() {
    try {
      const a = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      return {
        displayName: String(a?.user?.displayName || "").trim(),
        username: String(a?.user?.username || "").trim(),
        guest: Boolean(a?.guest),
      };
    } catch {
      return { displayName: "", username: "", guest: true };
    }
  }

  function isTripOwner(trip) {
    const members = Array.isArray(trip?.members) ? trip.members : [];
    const creator = members[0];
    const me = accountIdentity();
    if (me.guest) return false;
    const names = [me.displayName, me.username].map((n) => n.toLowerCase()).filter(Boolean);
    if (!names.length) return false;
    if (!creator) return true;
    const roles = trip?.meta?.roles && typeof trip.meta.roles === "object" ? trip.meta.roles : {};
    const mine = members.find((m) => {
      const name = String(m?.name || "").trim().toLowerCase();
      const uname = String(m?.username || "").trim().toLowerCase();
      return (name && names.includes(name)) || (uname && names.includes(uname));
    });
    if (mine?.id) {
      const role = String(roles[mine.id] || (mine.id === creator.id ? "owner" : "member"))
        .trim()
        .toLowerCase();
      if (role === "owner" || role === "creatore") return true;
    }
    return names.includes(String(creator.name || "").trim().toLowerCase());
  }

  function personalBookingFromImport(booking) {
    const base = booking && typeof booking === "object" ? booking : {};
    return {
      ...base,
      id: String(base.id || "").startsWith("pb-")
        ? base.id
        : `pb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      visibility: "personal",
      kind: base.kind || "import",
      title: String(base.title || "Prenotazione").trim().slice(0, 120),
      type: String(base.type || "Altro").trim().slice(0, 40),
      date: String(base.date || "").slice(0, 32),
      reference: String(base.reference || base.pnr || "").slice(0, 80),
      notes: String(base.notes || "").slice(0, 1500),
      url: String(base.url || "").slice(0, 500),
      updatedAt: new Date().toISOString(),
    };
  }

  function patchLocalTripCache(auth, trip, revision) {
    if (!auth?.id || !trip) return;
    try {
      const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}") || {};
      const prev = db[auth.id] && typeof db[auth.id] === "object" ? db[auth.id] : {};
      db[auth.id] = {
        ...prev,
        id: auth.id,
        key: auth.key || prev.key || "",
        trip: JSON.parse(JSON.stringify(trip)),
        revision: Number(revision) || Number(prev.revision) || 1,
        canEdit: prev.canEdit !== false,
        updated: new Date().toISOString(),
      };
      localStorage.setItem("viavia-local-trips-v1", JSON.stringify(db));
    } catch {
      /* quota / private mode */
    }
  }

  function refreshBookingsAfterScopeMove(panel, auth, canEdit, nextTrip, revision, cardToRemove) {
    patchLocalTripCache(auth, nextTrip, revision);
    try {
      window.dispatchEvent(new CustomEvent("pv-trip-loaded", { detail: { id: auth.id, trip: nextTrip } }));
    } catch {
      /* ignore */
    }
    try {
      cardToRemove?.remove?.();
    } catch {
      /* ignore */
    }
    if (panel) ensureBookingsScopeChrome(panel, auth, canEdit, true);
  }

  function stayOnTripSection(auth, section) {
    if (typeof window.__pvRemountTripSection === "function") {
      window.__pvRemountTripSection(auth, section);
      return;
    }
    if (!auth?.id || !auth?.key) return;
    try {
      // Only force phase for prep-only / trip-only tabs; "both" (itinerary, …) keeps current mode.
      const sectionPhase =
        section === "packing" || section === "documents" || section === "preventivo"
          ? "prep"
          : section === "expenses" || section === "notes"
            ? "trip"
            : "";
      if (sectionPhase) sessionStorage.setItem("pv-trip-phase-v1", sectionPhase);
      sessionStorage.setItem("pv-event-return-section", JSON.stringify({ id: auth.id, section }));
      // Preserve share context across reload so boot never drops to the login gate.
      sessionStorage.setItem(
        "pv-pending-share-v1",
        JSON.stringify({ trip: auth.id, key: auth.key, at: Date.now() })
      );
    } catch { /* ignore */ }
    const hash = `#trip=${encodeURIComponent(auth.id)}&key=${encodeURIComponent(auth.key)}`;
    const url = `${location.pathname}${location.search}${hash}`;
    try {
      // replaceState avoids a hashchange that can clear guest/shared sessions mid-reload.
      history.replaceState(null, "", url);
    } catch {
      location.hash = hash;
    }
    location.reload();
  }

  function localFlightFallback(input) {
    const airlineRaw = String(input.airline || "").trim();
    const pnr = String(input.pnr || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
    const lastName = String(input.lastName || "").trim().slice(0, 80);
    const flightRaw = String(input.flightNumber || "").toUpperCase().replace(/\s+/g, "");
    if (pnr.length < 5) throw new Error("Il numero prenotazione (PNR) deve avere tra 5 e 12 caratteri.");
    const q = airlineRaw.toLowerCase();
    const hit =
      FLIGHT_AIRLINES.find((a) => a[0] === airlineRaw.toUpperCase()) ||
      FLIGHT_AIRLINES.find((a) => a[1].toLowerCase() === q || a[1].toLowerCase().includes(q) || q.includes(a[1].toLowerCase()));
    if (!hit) throw new Error("Compagnia non riconosciuta. Prova il nome o il codice IATA (es. AZ, Ryanair).");
    const fm = flightRaw.match(/^([A-Z0-9]{2})?(\d{1,4}[A-Z]?)$/);
    const flightIata = fm ? `${fm[1] || hit[0]}${(fm[2] || "").replace(/^0+/, "") || fm[2]}` : "";
    let manage = hit[3];
    try {
      const u = new URL(hit[3]);
      u.searchParams.set("pnr", pnr);
      if (lastName) u.searchParams.set("lastName", lastName);
      manage = u.toString();
    } catch { /* keep */ }
    const title = flightIata ? `${hit[1]} ${flightIata}` : `${hit[1]} · ${pnr}`;
    return {
      ok: true,
      live: false,
      hint: flightIata
        ? "Salvata solo qui. Con la connessione aggiungo rotta e orari del volo."
        : "Salvata solo qui. Aggiungi il numero volo per dettagli più ricchi.",
      booking: {
        id: `pb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        kind: "flight",
        visibility: "personal",
        title,
        type: "Volo",
        airline: hit[1],
        airlineCode: hit[0],
        color: hit[2],
        pnr,
        reference: pnr,
        lastName,
        flightNumber: flightIata,
        date: "",
        departTime: "",
        arriveTime: "",
        from: "",
        to: "",
        status: "Da verificare sulla compagnia",
        notes: `Prenotazione personale · ${hit[1]} (${hit[0]})\nPNR / codice: ${pnr}\nVisibile solo a te — non condivisa con il gruppo.`,
        url: manage,
        source: "offline",
        enriched: false,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  async function lookupPersonalFlight(input) {
    try {
      const res = await fetch("/api/flight-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.booking) return data;
      if (res.status >= 400 && res.status < 500 && data?.error) throw new Error(data.error);
    } catch (err) {
      if (err?.message && /Compagnia|PNR|prenotazione/.test(err.message)) throw err;
    }
    return localFlightFallback(input);
  }

  function renderPersonalFlightCard(booking, { canMove = false } = {}) {
    const color = booking.color || "#0b2c5e";
    const isFlight = Boolean(booking.airline || booking.flightNumber || booking.pnr);
    const route = booking.from && booking.to
      ? `<div class="pv-flight-route">
          <div><div class="code">${escapeHtml(booking.from)}</div><div class="meta">${escapeHtml(booking.departTime || "Partenza")}</div></div>
          <div class="arrow" aria-hidden="true">→</div>
          <div class="to"><div class="code">${escapeHtml(booking.to)}</div><div class="meta">${escapeHtml(booking.arriveTime || "Arrivo")}</div></div>
        </div>`
      : isFlight
        ? `<p class="meta" style="margin:0 0 10px;color:#3f5860;font:550 .86rem/1.4 inherit">Rotta non ancora disponibile — apri Gestisci prenotazione sulla compagnia${booking.flightNumber ? ` o verifica il volo ${escapeHtml(booking.flightNumber)}` : ""}.</p>`
        : (booking.notes
          ? `<p class="meta" style="margin:0 0 10px;color:#3f5860;font:550 .86rem/1.4 inherit">${escapeHtml(String(booking.notes).slice(0, 220))}</p>`
          : "");
    const facts = [
      booking.type && booking.type !== "Volo" && booking.type,
      booking.flightNumber && `Volo ${booking.flightNumber}`,
      booking.date && booking.date,
      booking.status && booking.status,
      booking.airlineCode && booking.airlineCode,
      booking.reference && !booking.pnr && `Rif. ${booking.reference}`,
    ].filter(Boolean);
    return `<article class="pv-flight-card" data-pv-personal-booking="${escapeHtml(booking.id)}" style="--pv-flight-color:${escapeHtml(color)}">
      <div class="pv-flight-card-banner">
        <div>
          <strong>${escapeHtml(booking.airline || booking.type || booking.title || "Prenotazione")}</strong>
          <small>${escapeHtml(booking.title || "")}</small>
        </div>
        <span class="pv-flight-badge">Personale</span>
      </div>
      <div class="pv-flight-card-body">
        ${route}
        ${booking.pnr || booking.reference ? `<div class="pv-flight-pnr">
          <div><div class="label">Numero prenotazione</div><div class="value">${escapeHtml(booking.pnr || booking.reference || "")}</div></div>
          ${booking.lastName ? `<div><div class="label">Cognome</div><div class="value" style="letter-spacing:0;font-size:1rem">${escapeHtml(booking.lastName)}</div></div>` : ""}
        </div>` : ""}
        ${facts.length ? `<div class="pv-flight-facts">${facts.map((f) => `<span>${escapeHtml(f)}</span>`).join("")}</div>` : ""}
        <div class="pv-flight-card-actions">
          ${booking.url ? `<a class="button" href="${escapeHtml(booking.url)}" target="_blank" rel="noopener noreferrer">${isFlight ? `Gestisci su ${escapeHtml(booking.airline || "compagnia")}` : "Apri link"}</a>` : ""}
          ${canMove ? `<button type="button" class="button secondary" data-pv-share-personal="${escapeHtml(booking.id)}">Sposta in condivise</button>` : ""}
          <button type="button" class="button secondary" data-pv-delete-personal="${escapeHtml(booking.id)}">Rimuovi</button>
        </div>
      </div>
    </article>`;
  }

  function bindPersonalBookingActions(personal, panel, auth, canEdit, trip) {
    const owner = isTripOwner(trip);
    personal.querySelectorAll("[data-pv-delete-personal]").forEach((button) => {
      button.onclick = () => {
        const id = button.getAttribute("data-pv-delete-personal");
        writePrivateBookings(auth.id, readPrivateBookings(auth.id).filter((b) => b.id !== id));
        toast("Prenotazione personale rimossa", "ok");
        ensureBookingsScopeChrome(panel, auth, canEdit, true);
      };
    });
    personal.querySelectorAll("[data-pv-share-personal]").forEach((button) => {
      button.onclick = async () => {
        if (!canEdit || !owner) {
          toast("Solo il proprietario può spostare tra personale e condiviso", "warn");
          return;
        }
        const id = button.getAttribute("data-pv-share-personal");
        const booking = readPrivateBookings(auth.id).find((b) => b.id === id);
        if (!booking) return;
        button.disabled = true;
        try {
          const { data } = await loadTripByAuth(auth);
          if (data.canEdit === false) throw new Error("Viaggio in sola lettura");
          if (!isTripOwner(data.trip)) throw new Error("Solo il proprietario può spostare tra personale e condiviso");
          const shared = {
            id: `b-${Date.now().toString(36)}`,
            title: booking.title || `${booking.airline || "Prenotazione"} ${booking.pnr || ""}`.trim(),
            type: booking.type || (booking.airline ? "Volo" : "Altro"),
            date: booking.date || data.trip.start || "",
            reference: booking.pnr || booking.reference || "",
            notes: [
              "Spostata dal personale",
              booking.flightNumber && `Volo ${booking.flightNumber}`,
              booking.from && booking.to && `${booking.from}→${booking.to}`,
              booking.notes,
            ]
              .filter(Boolean)
              .join(" · ")
              .slice(0, 1500),
            url: booking.url || "",
          };
          const nextTrip = { ...data.trip, bookings: [...(data.trip.bookings || []), shared].slice(0, 200) };
          const saved = await saveTrip(auth, nextTrip, data.revision);
          writePrivateBookings(auth.id, readPrivateBookings(auth.id).filter((b) => b.id !== id));
          refreshBookingsAfterScopeMove(panel, auth, canEdit, saved.trip || nextTrip, saved.revision);
          toast("Spostata nelle prenotazioni condivise", "ok");
          // Soft remount so the shared React list shows the new card without losing the session.
          stayOnTripSection(auth, "bookings");
        } catch (err) {
          toast(err.message || "Spostamento non riuscito", "err");
        } finally {
          button.disabled = false;
        }
      };
    });
  }

  function ensureBookingsScopeChrome(panel, auth, canEdit, force = false) {
    let personal = panel.querySelector('[data-pv-planning="personal-bookings"]');
    if (!personal) {
      personal = document.createElement("div");
      personal.dataset.pvPlanning = "personal-bookings";
      personal.className = "pv-book-scope personal";
      const heading = panel.querySelector(".section-heading");
      if (heading?.parentElement === panel) heading.after(personal);
      else panel.prepend(personal);
    }
    const rows = readPrivateBookings(auth.id);
    const trip = (() => {
      try {
        return JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")?.[auth.id]?.trip || {};
      } catch {
        return {};
      }
    })();
    const owner = isTripOwner(trip);
    const signature = JSON.stringify([
      auth.id,
      canEdit,
      owner,
      rows.map((b) => [b.id, b.updatedAt, b.pnr, b.from, b.to, b.title]),
    ]);
    if (!force && personal.dataset.signature === signature) {
      let sharedLabel = panel.querySelector(".pv-book-shared-label");
      if (!sharedLabel) {
        sharedLabel = document.createElement("div");
        sharedLabel.className = "pv-book-shared-label";
        sharedLabel.innerHTML =
          `<strong>Condivise</strong> — visibili a chi ha il link del viaggio (hotel, treni, voli di gruppo…).`;
        const firstCard = panel.querySelector(":scope > .booking-card, :scope > .empty-state, :scope > .edit-form");
        if (firstCard) firstCard.before(sharedLabel);
        else personal.after(sharedLabel);
      }
      return;
    }
    personal.dataset.signature = signature;
    const airlineOptions = FLIGHT_AIRLINES.map(
      ([code, name]) => `<option value="${escapeHtml(name)}">${escapeHtml(name)} (${escapeHtml(code)})</option>`
    ).join("");
    const prevAirline = personal.querySelector('[name="airline"]')?.value || "";
    const prevPnr = personal.querySelector('[name="pnr"]')?.value || "";
    const prevLast = personal.querySelector('[name="lastName"]')?.value || "";
    const prevFlight = personal.querySelector('[name="flightNumber"]')?.value || "";
    personal.innerHTML = `
      <div class="pv-book-scope-head">
        <strong>Personali</strong>
        <span>Solo sul tuo dispositivo — non finiscono nel link di condivisione.</span>
      </div>
      <form class="pv-book-flight-form" data-pv-flight-form>
        <div class="pv-book-row">
          <label>Compagnia
            <input name="airline" list="pv-airline-list" placeholder="Es. ITA Airways / AZ" required maxlength="80" autocomplete="off">
            <datalist id="pv-airline-list">${airlineOptions}</datalist>
          </label>
          <label>N° prenotazione (PNR)
            <input name="pnr" placeholder="Es. ABC12D" required maxlength="12" autocomplete="off" spellcheck="false">
          </label>
        </div>
        <div class="pv-book-row">
          <label>Cognome passeggero (opz.)
            <input name="lastName" placeholder="Come sul biglietto" maxlength="80" autocomplete="family-name">
          </label>
          <label>N° volo (opz.)
            <input name="flightNumber" placeholder="Es. AZ123" maxlength="12" autocomplete="off" spellcheck="false">
          </label>
        </div>
        <div class="pv-book-actions">
          <button type="submit" class="button">Cerca e carica</button>
          <span class="meta" style="font:550 .8rem/1.3 inherit;color:#3f5860">Inserisci compagnia + codice: preparo la card e apro i dettagli disponibili.</span>
        </div>
      </form>
      <div class="pv-book-personal-list">${
        rows.length
          ? rows.map((row) => renderPersonalFlightCard(row, { canMove: owner && canEdit })).join("")
          : '<p style="margin:0;color:#3f5860;font:550 .86rem/1.4 inherit">Nessuna prenotazione personale ancora.</p>'
      }</div>`;
    const form = personal.querySelector("[data-pv-flight-form]");
    if (prevAirline) form.airline.value = prevAirline;
    if (prevPnr) form.pnr.value = prevPnr;
    if (prevLast) form.lastName.value = prevLast;
    if (prevFlight) form.flightNumber.value = prevFlight;
    form.onsubmit = async (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      const input = {
        airline: String(fd.get("airline") || "").trim(),
        pnr: String(fd.get("pnr") || "").trim(),
        lastName: String(fd.get("lastName") || "").trim(),
        flightNumber: String(fd.get("flightNumber") || "").trim(),
      };
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const result = await lookupPersonalFlight(input);
        const next = [
          result.booking,
          ...readPrivateBookings(auth.id).filter(
            (b) => b.pnr !== result.booking.pnr || b.airlineCode !== result.booking.airlineCode
          ),
        ];
        writePrivateBookings(auth.id, next);
        form.reset();
        toast(
          result.live ? "Prenotazione caricata con dettagli live" : result.hint || "Prenotazione personale salvata",
          result.live ? "ok" : "warn"
        );
        ensureBookingsScopeChrome(panel, auth, canEdit, true);
      } catch (err) {
        toast(err.message || "Ricerca non riuscita", "err");
      } finally {
        btn.disabled = false;
      }
    };
    bindPersonalBookingActions(personal, panel, auth, canEdit, trip);

    let sharedLabel = panel.querySelector(".pv-book-shared-label");
    if (!sharedLabel) {
      sharedLabel = document.createElement("div");
      sharedLabel.className = "pv-book-shared-label";
      const firstCard = panel.querySelector(":scope > .booking-card, :scope > .empty-state, :scope > .edit-form");
      if (firstCard) firstCard.before(sharedLabel);
      else personal.after(sharedLabel);
    }
    sharedLabel.innerHTML =
      `<strong>Condivise</strong> — visibili a chi ha il link del viaggio (hotel, treni, voli di gruppo…).` +
      (owner
        ? ` <span style="display:block;margin-top:4px;font:550 .8rem/1.35 inherit;color:#5b7380">Solo tu (proprietario) puoi spostare tra personali e condivise.</span>`
        : "");
  }

  function logActivity(tripId, text) {
    if (!tripId || !text) return;
    const db = readJson(ACTIVITY_KEY, {});
    const list = Array.isArray(db[tripId]) ? db[tripId] : [];
    list.unshift({ at: new Date().toISOString(), text: String(text).slice(0, 180) });
    db[tripId] = list.slice(0, 40);
    writeJson(ACTIVITY_KEY, db);
  }

  function pushRevision(tripId, revision, trip) {
    if (!tripId || !trip) return;
    const db = readJson(REVISIONS_KEY, {});
    const list = Array.isArray(db[tripId]) ? db[tripId] : [];
    const last = list[0];
    if (last && Number(last.revision) === Number(revision)) return;
    list.unshift({
      at: new Date().toISOString(),
      revision: Number(revision) || 0,
      trip: JSON.parse(JSON.stringify(trip)),
    });
    db[tripId] = list.slice(0, 8);
    writeJson(REVISIONS_KEY, db);
  }

  async function loadTrip() {
    const auth = tripAuth();
    if (!auth) throw new Error("Apri un viaggio");
    const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
      headers: { Authorization: `Bearer ${auth.key}` },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Viaggio non disponibile");
    return { auth, data };
  }

  async function saveTrip(auth, trip, revision) {
    const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.key}`,
      },
      body: JSON.stringify({ trip, revision }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 409) {
      throw new Error(
        (typeof window.__pvSaveMsg?.CONFLICT === "string" && window.__pvSaveMsg.CONFLICT) ||
          "Versione non aggiornata. Ricarica e riprova: le modifiche più recenti non sono state sovrascritte."
      );
    }
    if (!res.ok) throw new Error(data.error || "Salvataggio non riuscito");
    pushRevision(auth.id, data.revision, data.trip || trip);
    logActivity(auth.id, "Viaggio salvato");
    const msg =
      typeof window.__pvSaveToast === "function"
        ? window.__pvSaveToast(data)
        : data.local || data.source === "memory"
          ? "In attesa di connessione"
          : "Salvato online";
    toast(msg, data.local || data.source === "memory" ? "warn" : "ok");
    return data;
  }

  function readRecentLinks() {
    try {
      const raw = JSON.parse(localStorage.getItem("viavia-recent-links-v1") || "[]");
      return Array.isArray(raw)
        ? raw.filter((e) => e && typeof e.id === "string" && typeof e.key === "string")
        : [];
    } catch {
      return [];
    }
  }

  function writeRecentLinks(list) {
    try {
      localStorage.setItem("viavia-recent-links-v1", JSON.stringify((list || []).slice(0, 20)));
    } catch {
      /* quota */
    }
  }

  async function deleteTripById(id, key, { title = "questo viaggio", leavePage = false, skipConfirm = false } = {}) {
    const tripId = String(id || "").trim();
    const tripKey = String(key || "").trim();
    if (!tripId || !tripKey) throw new Error("Viaggio non valido");
    if (!skipConfirm) {
      const ok = confirm(
        `Eliminare definitivamente «${title}»?\n\nVerrà rimosso da questo dispositivo e, se possibile, anche online. L’azione non si può annullare.`
      );
      if (!ok) return false;
    }

    const res = await fetch(`/api/trips/${encodeURIComponent(tripId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tripKey}` },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Eliminazione non riuscita");

    if (typeof window.__pvPurgeLocalTrip === "function") {
      window.__pvPurgeLocalTrip(tripId);
    } else {
      writeRecentLinks(readRecentLinks().filter((e) => e.id !== tripId));
      try {
        const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}");
        if (db && db[tripId]) {
          delete db[tripId];
          localStorage.setItem("viavia-local-trips-v1", JSON.stringify(db));
        }
      } catch {
        /* ignore */
      }
    }

    // Drop local revision/activity leftovers for this trip.
    try {
      const revs = readJson(REVISIONS_KEY, {});
      if (revs[tripId]) {
        delete revs[tripId];
        writeJson(REVISIONS_KEY, revs);
      }
      const acts = readJson(ACTIVITY_KEY, {});
      if (acts[tripId]) {
        delete acts[tripId];
        writeJson(ACTIVITY_KEY, acts);
      }
    } catch {
      /* ignore */
    }

    toast("Viaggio eliminato", "ok");
    if (leavePage) {
      location.hash = "";
      setTimeout(() => location.reload(), 250);
    }
    return true;
  }

  window.__pvDeleteTrip = deleteTripById;

  window.__pvDeleteTripFromRecent = async function deleteTripFromRecent(entry) {
    const id = entry?.id;
    const key = entry?.key;
    const title = entry?.title || "viaggio";
    if (!id || !key) {
      toast("Viaggio non valido", "err");
      return;
    }
    try {
      const current = tripAuth();
      const done = await deleteTripById(id, key, {
        title,
        leavePage: Boolean(current && current.id === id),
      });
      if (done && !(current && current.id === id)) {
        // Remove the row immediately from the open sheet.
        const host = document.querySelector(".recent-trips");
        host?.querySelectorAll(".pv-recent-trip-row, .pv-recent-row, a.booking-card").forEach((el) => {
          const href = el.getAttribute?.("href") || el.querySelector?.("a")?.getAttribute("href") || "";
          if (href.includes(`trip=${encodeURIComponent(id)}`) || href.includes(`trip=${id}`)) {
            const wrap = el.classList?.contains("pv-recent-row") ? el : el.closest?.(".pv-recent-row");
            (wrap || el).remove();
          }
        });
        if (host && !host.querySelector(".pv-recent-trip-row, .pv-recent-row, a.booking-card") && !host.querySelector(".pv-empty-recent")) {
          const p = document.createElement("p");
          p.className = "small-note pv-empty-recent";
          p.textContent = "Non hai ancora aperto un viaggio salvato.";
          host.appendChild(p);
        }
      }
    } catch (err) {
      toast(err.message || "Eliminazione non riuscita", "err");
    }
  };

  function trashIconSvg(size = 16) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M10 11v6M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M6 7l1 14h10l1-14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </svg>`;
  }

  async function deleteCurrentTrip({ skipConfirm = false } = {}) {
    const auth = tripAuth();
    if (!auth) {
      toast("Apri un viaggio per eliminarlo", "warn");
      return;
    }
    let title = "questo viaggio";
    try {
      const { data } = await loadTrip();
      title = data?.trip?.title || title;
    } catch {
      /* use default title */
    }
    try {
      await deleteTripById(auth.id, auth.key, { title, leavePage: true, skipConfirm });
    } catch (err) {
      toast(err.message || "Eliminazione non riuscita", "err");
    }
  }

  /* Nuovo viaggio senza vecchia SPA: form qui, creazione via
     /api/trips (api-shim fa il ripiego locale senza connessione),
     poi recenti + copia locale + meta e apertura via hash. */
  function accountDisplayName() {
    try {
      const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      const raw = String(session?.user?.displayName || session?.user?.username || "").trim();
      if (!raw) return "Io";
      return raw.charAt(0).toLocaleUpperCase("it-IT") + raw.slice(1);
    } catch {
      return "Io";
    }
  }

  function rememberCreatedTrip(data, tripInput) {
    const id = String(data?.id || "");
    const key = String(data?.key || "");
    if (!id || !key) throw new Error("Creazione non riuscita. Riprova tra poco.");
    const trip = data.trip || tripInput || {};
    const title = String(trip.title || tripInput?.title || "Viaggio").slice(0, 120);
    const destination = String(trip.destination || tripInput?.destination || "");
    const start = String(trip.start || tripInput?.start || "");
    const end = String(trip.end || tripInput?.end || "");
    writeRecentLinks([
      { id, key, title, destination, start, end },
      ...readRecentLinks().filter((entry) => entry.id !== id),
    ]);
    const prevMeta = readJson(`viavia-trip-card-meta:${id}`, null) || {};
    writeJson(`viavia-trip-card-meta:${id}`, {
      ...prevMeta, title, destination, start, end,
      example: Boolean(trip.meta?.example || tripInput?.meta?.example || prevMeta.example),
    });
    const db = readJson("viavia-local-trips-v1", {}) || {};
    const existing = db[id];
    if (!existing || existing.key === key) {
      db[id] = {
        ...existing,
        id, key,
        viewToken: data.viewToken || existing?.viewToken || "",
        trip,
        revision: data.revision || existing?.revision || 1,
        canEdit: true,
        updated: new Date().toISOString(),
        local: Boolean(data.local || existing?.local),
      };
      writeJson("viavia-local-trips-v1", db);
    }
    return { id, key, title };
  }

  async function createTripViaApi(tripInput) {
    const res = await fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tripInput),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.id || !data?.key) {
      throw new Error(data?.error || "Creazione non riuscita. Controlla la connessione e riprova.");
    }
    rememberCreatedTrip(data, tripInput);
    return data;
  }

  function openCreatedTrip(data) {
    closeModal();
    location.hash = new URLSearchParams({ trip: data.id, key: data.key }).toString();
  }

  function openNewTripForm(prefill = {}) {
    const today = new Date().toLocaleDateString("sv-SE");
    const modal = openModal(
      "Nuovo viaggio",
      `<form class="pv-new-trip-form" id="pv-new-trip-form" novalidate>
         <p class="pv-new-trip-hint">Titolo e destinazione bastano per partire: date, tappe e compagni li aggiungi dentro il viaggio.</p>
         <label>Titolo
           <input name="title" type="text" required maxlength="120" autocomplete="off"
             placeholder="Es. Weekend a Roma" value="${escapeHtml(prefill.title || "")}">
         </label>
         <label>Destinazione
           <input name="destination" type="text" maxlength="120" autocomplete="off"
             placeholder="Es. Roma, Italia" value="${escapeHtml(prefill.destination || "")}">
         </label>
         <div class="pv-new-trip-dates">
           <label>Partenza
             <input name="start" type="date" value="${escapeHtml(prefill.start || "")}">
           </label>
           <label>Ritorno
             <input name="end" type="date" value="${escapeHtml(prefill.end || "")}">
           </label>
         </div>
         <p class="pv-new-trip-error" role="alert" hidden></p>
         <div class="pv-ux-actions">
           <button type="submit" class="pv-ux-primary">Crea viaggio</button>
           <button type="button" class="pv-ux-ghost" data-ux-close>Annulla</button>
         </div>
       </form>`,
      {
        onMount: (body) => {
          const form = body.querySelector("#pv-new-trip-form");
          const error = body.querySelector(".pv-new-trip-error");
          const startInput = form?.elements?.start;
          if (startInput && !startInput.value) startInput.min = today;
          form?.elements?.title?.focus?.();
          form?.addEventListener("submit", async (event) => {
            event.preventDefault();
            const title = String(form.elements.title.value || "").trim();
            const destination = String(form.elements.destination.value || "").trim();
            const start = String(form.elements.start.value || "");
            const end = String(form.elements.end.value || "");
            const fail = (msg) => {
              if (error) { error.textContent = msg; error.hidden = false; }
              toast(msg, "warn");
            };
            if (!title) { fail("Dai un titolo al viaggio."); form.elements.title.focus(); return; }
            if (start && end && end < start) {
              fail("La data di ritorno è prima della partenza.");
              form.elements.end.focus();
              return;
            }
            const submit = form.querySelector("[type=submit]");
            if (submit) { submit.disabled = true; submit.textContent = "Creo il viaggio…"; }
            try {
              const data = await createTripViaApi({
                title,
                destination,
                start,
                end: end || start,
                budget: 0,
                members: [{ id: crypto.randomUUID(), name: accountDisplayName() }],
                stops: [],
                bookings: [],
                expenses: [],
                transfers: [],
                checklist: [],
                notes: "",
                meta: { createdVia: "nuovo-viaggio" },
              });
              toast(data.local ? "Viaggio creato su questo telefono" : "Viaggio creato", "ok");
              openCreatedTrip(data);
            } catch (err) {
              if (submit) { submit.disabled = false; submit.textContent = "Crea viaggio"; }
              fail(err?.message || "Creazione non riuscita. Riprova.");
            }
          });
        },
      }
    );
    if (modal) modal.dataset.pvMenu = "new-trip";
    return modal;
  }
  window.__pvOpenNewTrip = openNewTripForm;

  /* Esempio onesto senza vecchia demo: un viaggio vero, salvato qui,
     con scritto che è un esempio. Si riapre lo stesso, si elimina
     come gli altri viaggi. */
  async function openExampleTrip() {
    const records = readJson("viavia-local-trips-v1", {}) || {};
    const existing = readRecentLinks().find((entry) => {
      const meta = readJson(`viavia-trip-card-meta:${entry.id}`, null) || {};
      return meta.example || records[entry.id]?.trip?.meta?.example;
    });
    if (existing) {
      location.hash = new URLSearchParams({ trip: existing.id, key: existing.key }).toString();
      return;
    }
    const day = (offset) => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return d.toLocaleDateString("sv-SE");
    };
    try {
      toast("Preparo il viaggio di esempio…", "ok");
      const data = await createTripViaApi({
        title: "Viaggio di esempio",
        destination: "Roma, Italia",
        start: day(30),
        end: day(33),
        budget: 0,
        members: [
          { id: crypto.randomUUID(), name: accountDisplayName() },
          { id: crypto.randomUUID(), name: "Compagno di esempio" },
        ],
        stops: [
          { id: crypto.randomUUID(), title: "Arrivo e sistemazione", day: day(30), time: "15:00", category: "Alloggio", address: "", notes: "Esempio: modifica o elimina questa tappa.", lat: null, lng: null },
          { id: crypto.randomUUID(), title: "Passeggiata in centro", day: day(31), time: "10:00", category: "Visita", address: "", notes: "", lat: null, lng: null },
          { id: crypto.randomUUID(), title: "Mercato e cena insieme", day: day(32), time: "18:00", category: "Cibo", address: "", notes: "", lat: null, lng: null },
        ],
        bookings: [],
        expenses: [],
        transfers: [],
        checklist: [
          { id: crypto.randomUUID(), title: "Documento d’identità", done: false },
          { id: crypto.randomUUID(), title: "Caricabatterie", done: false },
        ],
        notes: "Questo è un viaggio di esempio salvato su questo telefono: esplora le sezioni, poi eliminalo quando vuoi da Viaggi.",
        meta: { example: true, createdVia: "esempio-locale" },
      });
      openCreatedTrip(data);
    } catch (err) {
      toast(err?.message || "Esempio non riuscito. Riprova.", "err");
    }
  }
  window.__pvOpenExampleTrip = openExampleTrip;

  // Bozza approvata: foto destinazione reale anche senza cache salvata.
  function pvCoverFor(destination, title, localTrip, cardMeta) {
    const chosen = localTrip?.meta?.coverChoice || localTrip?.cover || localTrip?.coverImage ||
      localTrip?.meta?.coverAuto?.src || cardMeta?.cover || "";
    if (chosen && !/pronti-via-icona\.svg/.test(chosen)) return chosen;
    const dest = `${destination || ""} ${title || ""}`;
    if (/\b(accra|ghana)\b/i.test(dest)) return "./assets/ghana-collage.webp";
    if (/islanda|iceland|reykjav|akureyr/i.test(dest)) return "./iceland.svg";
    return "./coast.jpg";
  }

  function openManageTrips() {
    const links = readRecentLinks();
    const headerActions = `<div class="pv-trips-sheet-actions">
         <button type="button" class="button pv-trips-new" data-ux-new-trip aria-label="Nuovo viaggio" title="Nuovo viaggio">+ Nuovo viaggio</button>
       </div>`;
    const body =
      links.length === 0
        ? `${headerActions}
           <div class="pv-empty-state" style="margin:4px 0 8px">
             <span class="pv-empty-emo" aria-hidden="true">🧳</span>
             <h3>Nessun viaggio ancora</h3>
             <p>Crea il primo con «Nuovo viaggio», oppure apri un link condiviso.</p>
           </div>`
        : `${headerActions}
           <p class="pv-trips-sheet-note">Tocca una cartolina per entrare nel viaggio.</p>
           <div class="pv-trips-filters" role="group" aria-label="Filtra i viaggi">
             ${[["tutti","Tutti"],["arrivo","In arrivo"],["conclusi","Conclusi"]].map(([id,label])=>`<button type="button" data-ux-trip-filter="${id}" aria-pressed="${id==="tutti"}">${label}</button>`).join("")}
           </div>
           <p class="pv-trips-sheet-note" data-ux-trip-filter-note>«Condiviso» = ci sono compagni o inviti personali in questo viaggio.</p>
           <div class="pv-trip-manage-list">
             ${links
               .map((t, i) => {
                 const cardMeta = readJson(`viavia-trip-card-meta:${t.id}`, null) || {};
                 const overview = window.__pvTripOverview?.(t.id, t.key);
                 const record = (readJson("viavia-local-trips-v1", {}) || {})[t.id];
                 const localTrip = record?.key === t.key ? record.trip : null;
                 const dest = t.destination || t.meta?.destination || cardMeta.destination || localTrip?.destination || "";
                 const fmtDay = (d) => /^\d{4}-\d{2}-\d{2}/.test(String(d || ""))
                   ? String(d).slice(0, 10).split("-").reverse().join("/") : String(d || "");
                 const start = t.start || t.meta?.start || cardMeta.start || overview?.start || localTrip?.start || "";
                 const end = t.end || t.meta?.end || cardMeta.end || overview?.end || localTrip?.end || "";
                 const when = [fmtDay(start), fmtDay(end)].filter(Boolean).join(" – ");
                 const status = overview?.status || (record ? "Salvato solo qui" : "Salvato online");
                 const meta = [dest, when, status].filter(Boolean).join(" · ");
                const coverSrc = pvCoverFor(dest, t.title || localTrip?.title, localTrip, cardMeta);
                 const shared = (localTrip?.members?.length || localTrip?.meta?.members?.length || 0) > 1 ||
                   (localTrip?.meta?.invites?.length || cardMeta.invites || 0) > 0 || t.shared === true;
                 const endIso = String(end || "").slice(0, 10);
                 const concluded = /^\d{4}-\d{2}-\d{2}$/.test(endIso) && endIso < new Date().toISOString().slice(0, 10);
                 return `<div class="pv-trip-manage-row" data-idx="${i}" data-trip-state="${concluded ? "conclusi" : "arrivo"}">
                   <img class="pv-trip-thumb-img pv-trip-cover-img" src="${escapeHtml(coverSrc)}" alt="" aria-hidden="true" loading="lazy" onerror="this.onerror=null;this.src='./coast.jpg'">
                   <div class="grow">
                     <strong>${escapeHtml(t.title || localTrip?.title || "Viaggio")}</strong>
                     <span class="pv-trip-meta">${escapeHtml(meta)}</span>
                     <span class="pv-trip-share-badge">${shared ? "Condiviso" : "Solo tu"}</span>
                   </div>
                   <a class="pv-ux-ghost" href="#${new URLSearchParams({ trip: t.id, key: t.key })}">Apri</a>
                   <button type="button" class="danger pv-trash-icon-btn" data-del="${i}" aria-label="Rimuovi ${escapeHtml(t.title || "viaggio")}" title="Rimuovi viaggio">${trashIconSvg(18)}</button>
                 </div>`;
               })
               .join("")}
           </div>
           `;

    const tripsModal = openModal("I tuoi viaggi", body, {
      onMount: (root) => {
        root.querySelector("[data-ux-new-trip]")?.addEventListener("click", (ev) => {
          ev.preventDefault();
          openNewTripForm();
        });
        root.querySelectorAll("[data-ux-trip-filter]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const f = btn.getAttribute("data-ux-trip-filter");
            root.querySelectorAll("[data-ux-trip-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            let shown = 0;
            root.querySelectorAll(".pv-trip-manage-row").forEach((row) => {
              const show = f === "tutti" || row.getAttribute("data-trip-state") === f;
              row.hidden = !show; if (show) shown++;
            });
            const note = root.querySelector("[data-ux-trip-filter-note]");
            if (note) note.textContent = shown ? "«Condiviso» = ci sono compagni o inviti personali in questo viaggio."
              : f === "conclusi" ? "Nessun viaggio concluso." : "Nessun viaggio in arrivo.";
          });
        });
        root.querySelectorAll(".pv-trip-manage-row").forEach((row) => {
          row.addEventListener("click", (ev) => {
            if (ev.target.closest("button[data-del]")) return;
            const link = row.querySelector("a.pv-ux-ghost");
            if (!link) return;
            closeModal();
            if (!ev.target.closest("a.pv-ux-ghost")) link.click();
          });
        });
        root.querySelectorAll("button[data-del]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const idx = Number(btn.getAttribute("data-del"));
            const trip = readRecentLinks()[idx];
            if (!trip) return;
            btn.disabled = true;
            try {
              const current = tripAuth();
              const leave = Boolean(current && current.id === trip.id);
              const done = await deleteTripById(trip.id, trip.key, {
                title: trip.title || "viaggio",
                leavePage: leave,
              });
              if (done && !leave) openManageTrips();
            } catch (err) {
              btn.disabled = false;
              toast(err.message || "Eliminazione non riuscita", "err");
            }
          });
        });
      },
    });
    if (tripsModal) tripsModal.dataset.pvMenu = "trips";
    lockPrimaryNav("trips", 6000);
  }

  /* Elenco viaggi in Inizio, disegnato qui nella shell nuova dai
     recenti + copie locali (prima lo disegnava la vecchia SPA).
     Ricostruisce solo se l'elenco cambia davvero. */
  function renderHomeTrips() {
    const host = document.querySelector("#root main.app-shell[data-pv-app] .recent-trips");
    const title = document.querySelector("#root main.app-shell[data-pv-app] .pv-home-trips-title");
    if (!host || tripAuth()) return;
    const records = readJson("viavia-local-trips-v1", {}) || {};
    const links = readRecentLinks();
    for (const [id, record] of Object.entries(records)) {
      if (record?.trip && record?.key && !links.some((entry) => entry.id === id)) {
        links.push({ id, key: record.key, title: record.trip.title || "Viaggio" });
      }
    }
    const rows = links.map((entry) => {
      const record = records[entry.id];
      const localTrip = record?.key === entry.key ? record.trip : null;
      const meta = readJson(`viavia-trip-card-meta:${entry.id}`, null) || {};
      const fmtDay = (d) => /^\d{4}-\d{2}-\d{2}/.test(String(d || ""))
        ? String(d).slice(0, 10).split("-").reverse().join("/") : "";
      const start = entry.start || meta.start || localTrip?.start || "";
      const end = entry.end || meta.end || localTrip?.end || "";
      const when = [fmtDay(start), fmtDay(end)].filter(Boolean).join(" – ");
      return {
        id: entry.id, key: entry.key,
        title: entry.title || localTrip?.title || "Viaggio",
        meta: [entry.destination || meta.destination || localTrip?.destination || "", when]
          .filter(Boolean).join(" · "),
      };
    });
    if (title) title.hidden = rows.length === 0;
    const sig = JSON.stringify(rows.map((row) => [row.id, row.title, row.meta]));
    if (host.dataset.pvHomeSig === sig && host.querySelector("a.booking-card, .pv-empty-recent")) return;
    host.dataset.pvHomeSig = sig;
    host.innerHTML = rows.length
      ? rows.map((row) => `<a class="booking-card" href="#${new URLSearchParams({ trip: row.id, key: row.key })}"><strong>${escapeHtml(row.title)}</strong><span>${escapeHtml(row.meta || "Apri per continuare")}</span></a>`).join("")
      : `<p class="small-note pv-empty-recent">Non hai ancora un viaggio salvato: creane uno qui sopra oppure guarda l’esempio.</p>`;
  }

  function enhanceHomeTripCards() {
    const host = document.querySelector(".recent-trips");
    if (!host || tripAuth()) return;
    host.classList.add("pv-home-cards");

    if (!host.querySelector(".pv-home-seg")) {
      const seg = document.createElement("div");
      seg.className = "pv-home-seg";
      seg.setAttribute("aria-label", "Filtra viaggi");
      seg.innerHTML = `
        <button type="button" data-seg="all" aria-pressed="true" class="on">Tutti</button>
        <button type="button" data-seg="active" aria-pressed="false">In corso</button>
        <button type="button" data-seg="upcoming" aria-pressed="false">Futuri</button>
        <button type="button" data-seg="past" aria-pressed="false">Conclusi</button>`;
      host.prepend(seg);
      seg.addEventListener("click", event => {
        const selected = event.target.closest("button[data-seg]");
        if (!selected) return;
        seg.querySelectorAll("button").forEach(button => {
          button.classList.toggle("on", button === selected);
          button.setAttribute("aria-pressed", String(button === selected));
        });
        enhanceHomeTripCards();
      });
    }

    const links = [...host.querySelectorAll("a.booking-card, a.pv-recent-trip-open")];
    for (const card of links) {
      if (card.dataset.pvCarded === "1") continue;
      card.dataset.pvCarded = "1";
      card.classList.add("pv-trip-card");
      const title = (card.querySelector("strong")?.textContent || card.textContent || "Viaggio").trim();
      const metaText = (card.innerText || "").replace(title, "").replace(/\s+/g, " ").trim();
      if (!card.querySelector(".pv-trip-thumb")) {
        const thumb = document.createElement("div");
        thumb.className = "pv-trip-thumb";
        thumb.setAttribute("aria-hidden", "true");
        try {
          const params0 = new URLSearchParams(new URL(card.href, location.href).hash.slice(1));
          const rec0 = (readJson("viavia-local-trips-v1", {}) || {})[params0.get("trip")];
          const lt0 = rec0?.trip;
          const meta0 = readJson(`viavia-trip-card-meta:${params0.get("trip")}`, null) || {};
          const cover0 = pvCoverFor(lt0?.destination || meta0.destination, lt0?.title || title, lt0, meta0);
          thumb.style.backgroundImage = `url("${String(cover0).replace(/"/g, "")}")`; thumb.classList.add("pv-trip-thumb-photo");
        } catch { /* riserva icona */ }
        const body = document.createElement("div");
        body.className = "pv-trip-body";
        const strong = document.createElement("strong");
        strong.textContent = title || "Viaggio";
        const meta = document.createElement("span");
        meta.className = "pv-trip-meta";
        meta.textContent = metaText || "Apri per continuare";
        body.appendChild(strong);
        body.appendChild(meta);
        // Clear original dense content but keep href
        card.textContent = "";
        card.appendChild(thumb);
        card.appendChild(body);
      }
      let row = card.closest(".pv-recent-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "pv-recent-row pv-card-wrap";
        card.parentNode?.insertBefore(row, card);
        row.appendChild(card);
      } else {
        row.classList.add("pv-card-wrap");
      }
    }
    const mode = host.querySelector(".pv-home-seg .on")?.dataset.seg || "all";
    const today = new Date().toLocaleDateString("sv-SE");
    for (const card of links) {
      const params = new URLSearchParams(new URL(card.href, location.href).hash.slice(1));
      const id = params.get("trip");
      const key = params.get("key");
      if (!id || !key) continue;
      const meta = readJson(`viavia-trip-card-meta:${id}`, null);
      const overview = window.__pvTripOverview?.(id, key);
      const start = overview?.start || meta?.start;
      const end = overview?.end || meta?.end;
      const when = start > today ? "upcoming" : end && end < today ? "past" : start && end ? "active" : "";
      const row = card.closest(".pv-recent-row") || card;
      row.hidden = mode !== "all" && mode !== when;
      const infoBits = [
        meta?.destination || "",
        start && end ? `${start.split("-").reverse().join("/")} – ${end.split("-").reverse().join("/")}` : "",
        overview?.next ? `Prossima: ${overview.next.title}` : "",
      ].filter(Boolean);
      let info = card.querySelector(".pv-trip-info");
      if (!info && card.querySelector(".pv-trip-body")) {
        info = document.createElement("span");
        info.className = "pv-trip-meta pv-trip-info";
        card.querySelector(".pv-trip-body").append(info);
      }
      const infoText = infoBits.join(" · ");
      if (info && info.textContent !== infoText) info.textContent = infoText;
      const label = overview?.status || "In attesa di connessione";
      let badge = card.querySelector(".pv-trip-sync");
      if (!badge && card.querySelector(".pv-trip-body")) {
        badge = document.createElement("span");
        badge.className = "pv-trip-meta pv-trip-sync";
        card.querySelector(".pv-trip-body").append(badge);
      }
      const badgeText = label;
      if (badge && badge.textContent !== badgeText) badge.textContent = badgeText;
    }
  }

  let resumeTarget;

  function syncHomeDemoVisibility(host, _hasResume) {
    if (!host) return;
    // Inizio pulita sempre: niente demo della vecchia interfaccia.
    host.classList.remove("pv-demo-open");
    host.classList.add("pv-home-real-only");
  }
  function ensureHomeActions(resume, host, { showNew = true, showDemo = false } = {}) {
    let row = resume.querySelector(".pv-home-actions-row");
    if (!row) {
      row = document.createElement("div");
      row.className = "pv-home-actions-row";
      row.innerHTML = '<button type="button" class="pv-home-new-btn">+ Nuovo viaggio</button>' +
        '<button type="button" class="pv-home-demo-btn">Guarda un viaggio di esempio</button>';
      resume.appendChild(row);
      row.querySelector(".pv-home-new-btn").addEventListener("click", () => openNewTripForm());
      row.querySelector(".pv-home-demo-btn").addEventListener("click", () => { void openExampleTrip(); });
    }
    const newBtn = row.querySelector(".pv-home-new-btn");
    if (newBtn) newBtn.hidden = !showNew;
    const demoBtn = row.querySelector(".pv-home-demo-btn");
    if (demoBtn) {
      demoBtn.hidden = !showDemo;
      if (demoBtn.textContent !== "Guarda un viaggio di esempio")
        demoBtn.textContent = "Guarda un viaggio di esempio";
    }
  }

  function ensureHomeBozza(resume) {
    let dest = resume.querySelector(".pv-home-dest");
    if (!dest) {
      dest = document.createElement("div");
      dest.className = "pv-home-dest";
      dest.innerHTML = '<span class="pv-home-place"></span><h2 class="pv-home-trip-title"></h2><p class="pv-home-dates"></p><div class="pv-home-chips"></div>';
      resume.prepend(dest);
    }
    let sheet = resume.querySelector(".pv-home-sheet");
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.className = "pv-home-sheet";
      resume.appendChild(sheet);
    }
    for (const sel of [".pv-resume-top", "h3", ":scope > p", ":scope > a.button", ".pv-home-actions-row"]) {
      const node = resume.querySelector(sel);
      if (node && node.parentElement !== sheet) sheet.appendChild(node);
    }
    const pronty = resume.querySelector('[data-pv-pronty-ctx="home"]');
    const actions = sheet.querySelector(".pv-home-actions-row");
    if (pronty && actions && pronty.parentElement !== actions) actions.appendChild(pronty);
    return { dest, sheet };
  }
  function setHomeDest(resume, { place = "", title = "", dates = "", chips = [], cover = "" } = {}) {
    const { dest } = ensureHomeBozza(resume);
    dest.querySelector(".pv-home-place").textContent = place;
    dest.querySelector(".pv-home-trip-title").textContent = title;
    dest.querySelector(".pv-home-dates").textContent = dates;
    dest.querySelector(".pv-home-chips").innerHTML = chips.filter(Boolean)
      .map((c) => `<span>${escapeHtml(c)}</span>`).join("");
    if (cover) resume.style.setProperty("--pv-home-cover", `url("${String(cover).replace(/"/g, "")}")`);
  }
  function homeChips(trip) {
    const chips = [];
    const start = String(trip?.start || "").slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(start)) {
      const days = Math.ceil((new Date(start + "T12:00:00") - new Date(new Date().toLocaleDateString("sv-SE") + "T12:00:00")) / 86400000);
      chips.push(days > 1 ? `Mancano ${days} giorni` : days === 1 ? "Si parte domani" : days === 0 ? "Si parte oggi" : "Viaggio in corso");
    }
    const people = Array.isArray(trip?.members) ? trip.members.length : 0;
    if (people > 1) chips.push(`Gruppo di ${people}`);
    return chips;
  }

  function renderHomeResume() {
    const existing = document.querySelector("#root .pv-home-resume");
    const host = document.querySelector("#root main.app-shell");
    if (tripAuth() || !host) {
      existing?.remove();
      host?.classList.remove("pv-demo-open");
      if (resumeTarget && tripAuth()?.id === resumeTarget.id) {
        if (document.querySelector("#root .trip-cover")) {
          const target = resumeTarget;
          resumeTarget = null;
          // Porta dritto alla sezione giusta del viaggio giusto.
          if (target.kind === "offline-prep") {
            setTimeout(() => void showOfflinePrep(), 350);
          } else if (target.section && window.ProntiPlatform?.jumpToTripSection) {
            window.ProntiPlatform.jumpToTripSection(target.section, { phase: target.phase });
          } else if (window.ProntiPlatform?.openTravelDay) {
            window.ProntiPlatform.openTravelDay(target.preparing);
          }
        }
      }
      return;
    }

    const records = readJson("viavia-local-trips-v1", {}) || {};
    const today = new Date().toLocaleDateString("sv-SE");
    const recentLinks = readRecentLinks();
    for (const [id, record] of Object.entries(records)) {
      if (record?.trip && record?.key && !recentLinks.some((r) => r.id === id)) {
        recentLinks.push({ id, key: record.key, title: record.trip.title || "Viaggio" });
      }
    }
    const entries = recentLinks.map(recent => {
      const record = records[recent.id];
      const trip = record?.key === recent.key ? record.trip : null;
      const meta = readJson(`viavia-trip-card-meta:${recent.id}`, null);
      const overview = window.__pvTripOverview?.(recent.id, recent.key);
      const merged = trip ? {
        ...trip,
        // Prenotazioni personali: la home guidata deve contarle (bug video).
        __personalBookings: readPrivateBookings(recent.id),
        title: trip.title || recent.title || "Viaggio",
        destination: trip.destination || meta?.destination || recent.destination || "",
        start: trip.start || overview?.start || meta?.start || recent.start || "",
        end: trip.end || overview?.end || meta?.end || recent.end || "",
      } : null;
      return { ...recent, trip: merged, overview };
    });
    const picked = typeof window.__pvPickNextAction === "function"
      ? window.__pvPickNextAction(entries.filter(e => e.trip), today)
      : null;

    const resume = existing || document.createElement("section");
    if (!existing) {
      resume.className = "pv-home-resume pv-next-action";
      resume.innerHTML = '<div class="pv-resume-top"><span class="pv-next-kicker"></span><small class="pv-save-chip"></small></div><h3></h3><p></p><a class="button"></a>';
      host.prepend(resume);
    }
    const setText = (selector, value) => {
      const node = resume.querySelector(selector);
      if (node && node.textContent !== value) node.textContent = value;
    };
    const link = resume.querySelector("a");

    if (!picked && entries.length) {
      // Viaggi veri esistono ma nessuna azione calcolata (dati solo
      // online, viaggio concluso o record locale assente): mostra il
      // viaggio vero, mai «Crea il primo viaggio».
      syncHomeDemoVisibility(host, true);
      ensureHomeActions(resume, host, { showNew: true, showDemo: false });
      const entry = entries.find((e) => e.trip) || entries[0];
      const trip = entry.trip || {};
      resume.classList.toggle("pv-resume-accra", /\b(?:accra|ghana)\b/i.test(`${trip.destination || entry.destination || ""} ${trip.title || entry.title || ""}`));
      const dates = [trip.start || entry.start, trip.end || entry.end].filter(Boolean)
        .map((d) => String(d).slice(0, 10).split("-").reverse().join("/")).join(" – ");
      const chip = window.__pvShared?.saveStateChip
        ? window.__pvShared.saveStateChip(entry.overview?.status)
        : { text: entry.overview?.status || "Salvato solo qui", state: "waiting" };
      setText(".pv-next-kicker", "Il tuo viaggio");
      setText(".pv-save-chip", chip.text);
      resume.querySelector(".pv-save-chip")?.setAttribute("data-save-state", chip.state);
      ensureProntyButton(resume, "home");
      setHomeDest(resume, { place: trip.destination || entry.destination || "Il tuo viaggio",
        title: trip.title || entry.title || "Il tuo viaggio", dates,
        chips: homeChips(trip), cover: pvCoverFor(trip.destination || entry.destination, trip.title || entry.title, trip, null) });
      setText("h3", "Continua da dove eri");
      setText("p", "Tocca Apri il viaggio per riprendere itinerario, prenotazioni e spese.");
      if (link.textContent !== "Apri il viaggio") link.textContent = "Apri il viaggio";
      const href = "#" + new URLSearchParams({ trip: entry.id, key: entry.key });
      if (link.getAttribute("href") !== href) link.setAttribute("href", href);
      link.onclick = null;
      return;
    }
    if (!picked) {
      // Nessun viaggio: benvenuto semplice, una sola entrata per creare.
      syncHomeDemoVisibility(host, false);
      ensureHomeActions(resume, host, { showNew: false, showDemo: true });
      resume.classList.remove("pv-resume-accra");
      setText(".pv-next-kicker", "Prossima cosa da fare");
      setText(".pv-save-chip", "");
      setHomeDest(resume, { place: "Benvenuto in Pronti? VIA!", title: "Dove andiamo?", dates: "", chips: [] });
      setText("h3", "Il primo viaggio inizia qui");
      setText("p", "Itinerario, prenotazioni, dividi spese e budget: tutto in un posto, anche con i compagni.");
      ensureProntyButton(resume, "home");
      if (link.textContent !== "Crea il primo viaggio") link.textContent = "Crea il primo viaggio";
      link.removeAttribute("href");
      link.onclick = event => { event.preventDefault(); openNewTripForm(); };
      return;
    }

    syncHomeDemoVisibility(host, true);
    ensureHomeActions(resume, host, { showNew: true, showDemo: false });
    const { entry, action } = picked;
    const trip = entry.trip;
    resume.classList.toggle("pv-resume-accra", /\b(?:accra|ghana)\b/i.test(`${trip.destination || ""} ${trip.title || ""}`));
    const dates = [trip.start, trip.end].filter(Boolean).map(date => date.split("-").reverse().join("/")).join(" – ");
    const chip = window.__pvShared?.saveStateChip
      ? window.__pvShared.saveStateChip(entry.overview?.status)
      : { text: entry.overview?.status || "In attesa di connessione", state: "waiting" };
    setText(".pv-next-kicker", "Prossima cosa da fare");
    setText(".pv-save-chip", chip.text);
    resume.querySelector(".pv-save-chip")?.setAttribute("data-save-state", chip.state);
    ensureProntyButton(resume, "home");
    setHomeDest(resume, { place: trip.destination || "Il tuo viaggio",
      title: trip.title || "Il tuo viaggio", dates, chips: homeChips(trip),
      cover: pvCoverFor(trip.destination, trip.title, trip, null) });
    setText("h3", action.title);
    setText("p", [action.detail, dates].filter(Boolean).join(" · "));
    if (link.textContent !== action.cta) link.textContent = action.cta;
    const href = "#" + new URLSearchParams({ trip: entry.id, key: entry.key });
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
    link.onclick = event => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
        resumeTarget = { id: entry.id, section: action.section, phase: action.phase, preparing: action.phase === "prep", kind: action.kind };
    };
  }

  function polishLocalOnlyBanner() {
    const banner = document.getElementById("pv-local-only-banner");
    if (!banner) return;
    banner.classList.add("pv-banner-compact");
    // Drop magic-extras inline slab styles so account.css chip rules win.
    if (banner.dataset.pvStyleCleared !== "1") {
      banner.style.padding = "";
      banner.style.background = "";
      banner.style.borderBottom = "";
      banner.style.margin = "";
      banner.style.font = "";
      banner.style.gap = "";
      banner.style.alignItems = "";
      banner.style.justifyContent = "";
      banner.style.textAlign = "";
      banner.dataset.pvStyleCleared = "1";
    }
    if (banner.dataset.pvTextPolished === "1") return;
    const span = banner.querySelector("span");
    if (!span) return; // wait until magic-extras fills content
    if (/solo su questo dispositivo/i.test(span.textContent || "")) {
      span.innerHTML =
        "Salvato solo qui. <strong>Condividi viaggio</strong> per il gruppo.";
    }
    banner.dataset.pvTextPolished = "1";
    banner.dataset.pvCompact = "1";
  }

  function enhanceRecentTripsDelete() {
    const host = document.querySelector(".recent-trips");
    if (!host) return;

    polishSpaTripsSheet();
    enhanceHomeTripCards();
    polishLocalOnlyBanner();

    // Native React rows already include .pv-recent-trash — nothing else needed.
    if (host.querySelector(".pv-recent-trash")) return;

    // Inject a trash icon beside each trip card (sibling, not inside the <a>).
    const cards = [...host.querySelectorAll("a.booking-card, a.pv-trip-card")].filter(
      (a) => !a.classList.contains("pv-recent-trip-open") || a.classList.contains("pv-trip-card")
    );
    for (const card of cards) {
      if (card.closest(".pv-recent-row")?.querySelector(".pv-delete-trip, .pv-recent-trash")) continue;
      if (card.querySelector(".pv-delete-trip")) {
        card.querySelector(".pv-delete-trip")?.remove();
      }
      let id = "";
      let key = "";
      try {
        const href = card.getAttribute("href") || "";
        const q = new URLSearchParams(String(href).replace(/^#/, ""));
        id = q.get("trip") || "";
        key = q.get("key") || "";
      } catch {
        continue;
      }
      if (!id || !key) continue;
      const title = (card.querySelector("strong")?.textContent || "viaggio").trim();

      let row = card.closest(".pv-recent-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "pv-recent-row pv-card-wrap";
        card.parentNode?.insertBefore(row, card);
        row.appendChild(card);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pv-delete-trip";
      btn.innerHTML = trashIconSvg(15);
      btn.setAttribute("aria-label", `Rimuovi ${title}`);
      btn.title = "Rimuovi viaggio";
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        btn.disabled = true;
        try {
          await window.__pvDeleteTripFromRecent({ id, key, title });
        } catch (err) {
          btn.disabled = false;
          toast(err.message || "Eliminazione non riuscita", "err");
        }
      });
      row.appendChild(btn);
    }
  }

  function injectTripDeleteButton() {
    // Toolbar no longer shows a text "Elimina" control — use Menu (bottom) or the trash icon.
    document.getElementById("pv-delete-trip-toolbar")?.remove();
  }

  function injectHomeImportEntry() {
    // Home no longer shows «Crea viaggio da evento» — import lives in the trip.
    document.getElementById("pv-home-import-btn")?.remove();
    document.querySelectorAll(".pv-home-import-card").forEach((el) => el.remove());
  }

  function polishHomeActionsRow() {
    // Niente topbar vecchia: «Nuovo viaggio» sta solo nella hero,
    // il cestino sulle cartoline e nell'elenco Viaggi.
    document.getElementById("pv-home-trash-btn")?.closest?.(".pv-home-trash-wrap")?.remove();
    document.getElementById("pv-home-trash-btn")?.remove();
    document.getElementById("pv-home-delete-bar")?.remove();
  }

  function polishSpaTripsSheet() {
    // Niente barra «+ Nuovo viaggio» sopra l'elenco: duplicherebbe la hero.
    document.getElementById("pv-trips-sheet-bar")?.remove();
  }

  function injectHomeDeleteEntry() {
    polishHomeActionsRow();
    polishSpaTripsSheet();
  }

  function openModal(title, bodyHtml, { onMount } = {}) {
    let modal = document.getElementById("pv-ux-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "pv-ux-modal";
      modal.className = "pv-ux-modal";
      modal.hidden = true;
      modal.innerHTML = `
        <div class="pv-ux-back" data-ux-close></div>
        <div class="pv-ux-sheet" role="dialog" aria-modal="true" aria-labelledby="pv-ux-title">
          <button type="button" class="pv-ux-close" data-ux-close aria-label="Chiudi">×</button>
          <h2 id="pv-ux-title"></h2>
          <div id="pv-ux-body"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", (ev) => {
        if (ev.target?.closest?.("[data-ux-close]")) closeModal();
      });
      document.addEventListener("keydown", (ev) => {
        if (modal.hidden) return;
        if (ev.key === "Escape") closeModal();
        if (ev.key !== "Tab") return;
        const controls = [...modal.querySelectorAll("button, a[href], input, select, textarea")]
          .filter(element => !element.disabled && element.getClientRects().length);
        const first = controls[0], last = controls.at(-1);
        if (!first) return;
        if (ev.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
          ev.preventDefault(); last.focus();
        } else if (!ev.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
          ev.preventDefault(); first.focus();
        }
      });
    }
    clearTimeout(modal._closeT);
    if (!modal.contains(document.activeElement)) modal._opener = document.activeElement;
    modal.querySelector("#pv-ux-title").textContent = title;
    modal.querySelector("#pv-ux-body").innerHTML = bodyHtml;
    modal.hidden = false;
    modal.classList.remove("pv-open");
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => modal.classList.add("pv-open"));
    });
    const sheet = modal.querySelector(".pv-ux-sheet");
    sheet.querySelector("button, [href], input, select, textarea")?.focus?.();
    onMount?.(modal.querySelector("#pv-ux-body"), modal);
    return modal;
  }

  function clearMenuNavExpanded() {
    document.getElementById("pv-account-menu")?.setAttribute("aria-expanded", "false");
    document.getElementById("pv-nav-settings")?.setAttribute("aria-expanded", "false");
  }

  function closeModal() {
    const modal = document.getElementById("pv-ux-modal");
    if (!modal || modal.hidden) {
      document.documentElement.style.overflow = "";
      clearMenuNavExpanded();
      return;
    }
    if (typeof modal._pvDocCleanup === "function") {
      try {
        modal._pvDocCleanup();
      } catch {
        /* ignore */
      }
      delete modal._pvDocCleanup;
    }
    if (modal.dataset.pvOnboard === "1") {
      writeJson(ONBOARD_KEY, { done: true, at: new Date().toISOString(), ver: "20261217l" });
      delete modal.dataset.pvOnboard;
    }
    modal.classList.remove("pv-open");
    document.documentElement.style.overflow = "";
    clearMenuNavExpanded();
    delete modal.dataset.pvMenu;
    clearTimeout(modal._closeT);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    modal._closeT = setTimeout(
      () => {
        modal.hidden = true;
        if (modal._opener?.isConnected) modal._opener.focus();
      },
      reduce ? 0 : 220
    );
  }

  function cleanupLegacyChrome() {
    document.getElementById("pv-ux-toolbar")?.remove();
    document.getElementById("pv-ux-tools-fab")?.remove();
    document.getElementById("pv-link-role-chip")?.remove();
    document.body.classList.remove("pv-ux-toolbar-on");
    cleanupChipExtras();
  }

  function cleanupChipExtras() {
    document.getElementById("pv-ux-tools-btn")?.remove();
    document.getElementById("pv-ux-companions-btn")?.remove();
    // Legacy buttons if an older account.js chip is still in memory somehow.
    document.getElementById("pv-account-logout")?.remove();
    document.getElementById("pv-account-delete")?.remove();
  }

  function activeSectionMeta() {
    // Prefer SPA trip tabs inside #root (ignore Gruppo/account chrome).
    const raw = (
      document.querySelector(
        '#root [role=tab][data-state=active], #root [role=tab][aria-selected="true"], [role=tab][data-state=active], [role=tab][aria-selected="true"]'
      )?.textContent || ""
    )
      .replace(/\s+/g, " ")
      .trim();
    const label = raw || "Itinerario";
    const key = label.toLowerCase();
    const catalog = [
      {
        match: /itinerario/,
        title: "Strumenti di Itinerario",
        hint: "Pausa pranzo, check-in tappe, stima tempi — cambiano se passi a un’altra tab",
        toast: "Strumenti di Itinerario aperti in basso",
      },
      {
        match: /esplora|luoghi|posti/,
        title: "Strumenti di Esplora / Luoghi",
        hint: "Preferiti e scorciatoie per i posti — diversi da Itinerario o Spese",
        toast: "Strumenti luoghi aperti in basso",
      },
      {
        match: /prenotaz/,
        title: "Strumenti di Prenotazioni",
        hint: "Stato hotel/voli e note prenotazione per questa tab",
        toast: "Strumenti prenotazioni aperti in basso",
      },
      {
        match: /document/,
        title: "Strumenti di Documenti",
        hint: "Elenco documenti e meta rapide di questa sezione",
        toast: "Strumenti documenti aperti in basso",
      },
      {
        match: /valigia|checklist/,
        title: "Strumenti di Valigia",
        hint: "Assegnazioni e scorciatoie packing di questa tab",
        toast: "Strumenti valigia aperti in basso",
      },
      {
        match: /^note$/,
        title: "Strumenti di Note",
        hint: "Scorciatoie e cronologia note per la tab Note",
        toast: "Strumenti note aperti in basso",
      },
      {
        match: /spese/,
        title: "Strumenti di Spese",
        hint: "Scarica CSV, valute compagni, notifiche — solo in Spese di gruppo",
        toast: "Strumenti spese aperti in basso",
      },
      {
        match: /preventivo/,
        title: "Strumenti di Preventivo",
        hint: "Azioni extra del preventivo in questa tab",
        toast: "Strumenti preventivo aperti in basso",
      },
    ];
    const hit = catalog.find((c) => c.match.test(key));
    return {
      label,
      title: hit?.title || `Strumenti di ${label}`,
      hint:
        hit?.hint ||
        `Azioni extra per la tab «${label}». Cambia tab e riapri qui per strumenti diversi.`,
      toast: hit?.toast || `Strumenti di ${label} aperti in basso`,
    };
  }

  function readAccountSession() {
    try {
      const raw = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      if (!raw || typeof raw !== "object") return null;
      return raw;
    } catch {
      return null;
    }
  }

  function readAccountExtra() {
    try {
      const raw = JSON.parse(localStorage.getItem("viavia-account-extra-v1") || "null");
      return raw && typeof raw === "object" ? raw : { avatar: "", devices: [] };
    } catch {
      return { avatar: "", devices: [] };
    }
  }

  function accountKindLabel(session) {
    if (!session) return "Non collegato";
    if (session.guest) return "Ospite";
    const token = String(session.token || "");
    if (token.startsWith("local:")) return "Account locale";
    if (token.startsWith("pvacct:")) return "Account gestito";
    if (token) return "Account online";
    return "Account";
  }

  function formatAccountWhen(isoOrMs) {
    if (isoOrMs == null || isoOrMs === "") return "";
    try {
      const d = typeof isoOrMs === "number" ? new Date(isoOrMs) : new Date(String(isoOrMs));
      if (!Number.isFinite(d.getTime())) return "";
      return d.toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short" });
    } catch {
      return "";
    }
  }

  function renderAccountInfoBlock() {
    const session = readAccountSession();
    const extra = readAccountExtra();
    const username = String(session?.user?.username || "").trim();
    const displayName = String(session?.user?.displayName || username || "Account").trim();
    const kind = accountKindLabel(session);
    const initial = String(extra.avatar || displayName).trim().charAt(0).toUpperCase() || "?";
    const avatar = String(extra.avatar || "").trim() || initial;
    const savedAt = formatAccountWhen(session?.savedAt);
    const expiresAt = formatAccountWhen(session?.expiresAt);
    if (!session?.user) {
      return `<div class="pv-account-card">
        <div class="av" aria-hidden="true">?</div>
        <div>
          <p class="name">Nessun account attivo</p>
          <p class="meta">Accedi o crea un account per vedere nome utente e dettagli.</p>
        </div>
      </div>`;
    }
    return `<div class="pv-account-card">
        <div class="av" aria-hidden="true">${escapeHtml(avatar)}</div>
        <div>
          <p class="name">${escapeHtml(displayName)}</p>
          ${username ? `<p class="user">@${escapeHtml(username)}</p>` : ""}
          <span class="pill">${escapeHtml(kind)}</span>
        </div>
      </div>
      <dl class="pv-account-fields">
        <div class="pv-account-field">
          <dt>Nome visualizzato</dt>
          <dd>${escapeHtml(displayName)}</dd>
        </div>
        <div class="pv-account-field">
          <dt>Nome utente</dt>
          <dd>
            ${username ? escapeHtml(username) : "—"}
            ${username ? `<button type="button" data-ux-copy-user data-user="${escapeHtml(username)}">Copia</button>` : ""}
          </dd>
        </div>
        <div class="pv-account-field">
          <dt>Tipo account</dt>
          <dd>${escapeHtml(kind)}</dd>
        </div>
        ${
          savedAt
            ? `<div class="pv-account-field"><dt>Ultimo accesso salvato</dt><dd>${escapeHtml(savedAt)}</dd></div>`
            : ""
        }
        ${
          expiresAt
            ? `<div class="pv-account-field"><dt>Sessione valida fino al</dt><dd>${escapeHtml(expiresAt)}</dd></div>`
            : ""
        }
      </dl>`;
  }

  function textSizeControlsHtml() {
    const sizes = window.__pvTextSizes || {
      sm: { label: "Piccolo" },
      md: { label: "Normale" },
      lg: { label: "Grande" },
      xl: { label: "Extra" },
    };
    const current = typeof window.__pvGetTextSize === "function" ? window.__pvGetTextSize() : "md";
    const buttons = Object.entries(sizes)
      .map(
        ([key, meta]) =>
          `<button type="button" data-pv-text-size="${escapeHtml(key)}" aria-pressed="${
            key === current ? "true" : "false"
          }"${key === current ? ' class="on"' : ""}>${escapeHtml(meta.label || key)}</button>`
      )
      .join("");
    return `<div class="pv-menu-section pv-text-size" id="pv-text-size-section">
              <h3>Testo</h3>
              <p class="pv-text-size-hint">Grandezza del carattere sull’app (si salva su questo dispositivo).</p>
              <div class="pv-text-size-opts" role="group" aria-label="Grandezza del carattere">${buttons}</div>
            </div>`;
  }

  function wireTextSizeControls(body) {
    body.querySelectorAll("[data-pv-text-size]").forEach((btn) => {
      if (btn.dataset.pvTextBound === "1") return;
      btn.dataset.pvTextBound = "1";
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const size = btn.getAttribute("data-pv-text-size");
        if (typeof window.__pvApplyTextSize === "function") window.__pvApplyTextSize(size);
        else if (typeof window.ProntiPlatform?.setTextSize === "function") window.ProntiPlatform.setTextSize(size);
        body.querySelectorAll("[data-pv-text-size]").forEach((el) => {
          const on = el.getAttribute("data-pv-text-size") === size;
          el.setAttribute("aria-pressed", on ? "true" : "false");
          el.classList.toggle("on", on);
        });
        toast(`Testo: ${btn.textContent.trim()}`, "ok");
      });
    });
  }

  function themeControlsHtml() {
    const current = typeof window.__pvGetThemeMode === "function"
      ? window.__pvGetThemeMode()
      : (readJson("viavia-theme-v1", { mode: "system" }).mode || "system");
    const options = [["system", "Automatico"], ["light", "Chiaro"], ["dark", "Scuro"]];
    const buttons = options.map(([key, label]) =>
      `<button type="button" data-pv-theme-mode="${key}" aria-pressed="${key === current}"${key === current ? ' class="on"' : ""}>${label}</button>`
    ).join("");
    return `<div class="pv-menu-section pv-theme-size" id="pv-theme-section">
              <h3>Tema</h3>
              <p class="pv-text-size-hint">Automatico segue il telefono. La scelta si salva su questo dispositivo.</p>
              <div class="pv-theme-opts" role="group" aria-label="Tema">${buttons}</div>
            </div>`;
  }

  function wireThemeControls(body) {
    body.querySelectorAll("[data-pv-theme-mode]").forEach((btn) => {
      if (btn.dataset.pvThemeBound === "1") return;
      btn.dataset.pvThemeBound = "1";
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const mode = btn.getAttribute("data-pv-theme-mode");
        if (typeof window.__pvApplyThemeMode === "function") window.__pvApplyThemeMode(mode);
        else if (typeof window.ProntiPlatform?.setTheme === "function") window.ProntiPlatform.setTheme(mode);
        else writeJson("viavia-theme-v1", { mode });
        body.querySelectorAll("[data-pv-theme-mode]").forEach((el) => {
          const on = el.getAttribute("data-pv-theme-mode") === mode;
          el.setAttribute("aria-pressed", on ? "true" : "false");
          el.classList.toggle("on", on);
        });
        toast(`Tema: ${btn.textContent.trim()}`, "ok");
      });
    });
  }

  function settingsOrganizzaHtml(inTrip) {
    const textBlock = themeControlsHtml() + textSizeControlsHtml();
    if (inTrip) {
      const section = activeSectionMeta();
      const syncStatus =
        window.__pvTripOverview?.(tripAuth().id, tripAuth().key)?.status || "In attesa di connessione";
      return `${textBlock}<div class="pv-menu-section">
              <h3>⚙️ Impostazioni viaggio</h3>
              <div class="pv-menu-grid">
                <button type="button" data-ux="companions"><strong><span class="pv-menu-emo" aria-hidden="true">🧑‍🤝‍🧑</span>Compagni di viaggio</strong><span>Chi partecipa e gestione ospiti</span></button>
                <button type="button" data-ux="invite"><strong><span class="pv-menu-emo" aria-hidden="true">📨</span>Invita compagni</strong><span>Link personale con permesso e revoca, da Gruppo</span></button>
                <button type="button" data-ux="notifications"><strong>Notifiche del viaggio</strong><span>Aggiornamenti e promemoria spese</span></button>
                <button type="button" data-ux="sync-settings"><strong>Sincronizzazione e copia di sicurezza</strong><span>${escapeHtml(syncStatus)}</span></button>
              </div>
            </div>
            <div class="pv-menu-section">
              <h3>🧰 Strumenti</h3>
              <div class="pv-menu-grid">
                <button type="button" class="pv-menu-tools" data-ux="section-tools">
                  <strong>${escapeHtml(section.title)}</strong>
                  <span>${escapeHtml(section.hint)}</span>
                </button>
                <button type="button" data-ux="more"><strong><span class="pv-menu-emo" aria-hidden="true">🧰</span>Altri strumenti</strong><span>Esplora, documenti, soldi e strumenti, raggruppati</span></button>
              </div>
            </div>`;
    }
    return `${textBlock}<div class="pv-menu-section">
              <div class="pv-menu-context">
                <strong>Impostazioni</strong>
                <p>Usa «Nuovo viaggio» in Inizio, oppure apri un viaggio per compagni, inviti, sincronizzazione e lista.</p>
              </div>
              <h3>⚙️ Strumenti</h3>
              <div class="pv-menu-grid">
                <button type="button" data-ux="sync-settings"><strong>Sincronizzazione e copia di sicurezza</strong><span>Copia di sicurezza e dati su questo telefono</span></button>
              </div>
            </div>`;
  }

  function renderPasswordChangeBlock() {
    return `<div class="pv-menu-section" id="pv-password-section">
         <h3>Password</h3>
         <div class="pv-pass-status-card" role="status">
           <strong>Password impostata</strong>
           <div class="pv-pass-mask" aria-hidden="true">••••••••</div>
           <span>Non si può rileggere: è salvata in forma protetta. Per cambiarla, riscrivila qui sotto.</span>
         </div>
         <details class="pv-pass-change" id="pv-pass-change">
           <summary>Cambia password</summary>
           <div class="pv-pass-change-body">
             <p class="pv-pass-hint">Dopo aver digitato, <strong>Vedi</strong> mostra i caratteri di quel campo (non la password salvata).</p>
             <form id="pv-change-password-form" class="pv-pass-form" autocomplete="off">
               <div class="pv-pass-field">
                 <label class="pv-pass-label" for="pv-pass-current">Riscrivi la password attuale</label>
                 <span class="pv-pass-wrap">
                   <input id="pv-pass-current" name="current" type="password" autocomplete="current-password" required minlength="8" maxlength="72" placeholder="Quella che usi per accedere" />
                   <button type="button" class="pv-pass-reveal" data-pv-reveal data-pv-reveal-idle="Vedi" aria-controls="pv-pass-current" aria-pressed="false" aria-label="Mostra caratteri digitati">Vedi</button>
                 </span>
               </div>
               <div class="pv-pass-field">
                 <label class="pv-pass-label" for="pv-pass-new">Nuova password</label>
                 <span class="pv-pass-wrap">
                   <input id="pv-pass-new" name="next" type="password" autocomplete="new-password" required minlength="8" maxlength="72" placeholder="Min. 8 caratteri, lettera e numero" />
                   <button type="button" class="pv-pass-reveal" data-pv-reveal data-pv-reveal-idle="Vedi" aria-controls="pv-pass-new" aria-pressed="false" aria-label="Mostra caratteri digitati">Vedi</button>
                 </span>
               </div>
               <div class="pv-pass-field">
                 <label class="pv-pass-label" for="pv-pass-confirm">Conferma nuova password</label>
                 <span class="pv-pass-wrap">
                   <input id="pv-pass-confirm" name="confirm" type="password" autocomplete="new-password" required minlength="8" maxlength="72" />
                   <button type="button" class="pv-pass-reveal" data-pv-reveal data-pv-reveal-idle="Vedi" aria-controls="pv-pass-confirm" aria-pressed="false" aria-label="Mostra caratteri digitati">Vedi</button>
                 </span>
               </div>
               <p class="pv-pass-status" id="pv-pass-status" aria-live="polite"></p>
               <button type="submit" class="pv-pass-submit">Aggiorna password</button>
             </form>
           </div>
         </details>
       </div>`;
  }

  function wirePasswordChangeForm(body) {
    if (typeof window.__pvWirePasswordReveal === "function") {
      window.__pvWirePasswordReveal(body);
    } else {
      body.querySelectorAll("[data-pv-reveal]").forEach((btn) => {
        if (btn.dataset.pvRevealBound === "1") return;
        btn.dataset.pvRevealBound = "1";
        btn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const wrap = btn.closest(".pv-pass-wrap");
          const input = wrap?.querySelector("input");
          if (!input) return;
          const show = btn.getAttribute("aria-pressed") !== "true";
          input.type = show ? "text" : "password";
          input.setAttribute("type", show ? "text" : "password");
          input.style.webkitTextSecurity = show ? "none" : "";
          input.classList.toggle("is-revealed", show);
          btn.setAttribute("aria-pressed", String(show));
          btn.setAttribute("aria-label", show ? "Nascondi caratteri" : "Mostra caratteri digitati");
          btn.textContent = show ? "Nascondi" : btn.dataset.pvRevealIdle || "Vedi";
        });
      });
    }
    const form = body.querySelector("#pv-change-password-form");
    if (!form || form.dataset.pvBound === "1") return;
    form.dataset.pvBound = "1";
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const status = body.querySelector("#pv-pass-status");
      const submit = form.querySelector(".pv-pass-submit");
      const currentPassword = String(form.current?.value || "");
      const newPassword = String(form.next?.value || "");
      const confirmPassword = String(form.confirm?.value || "");
      if (status) {
        status.textContent = "";
        status.classList.remove("is-ok", "is-err");
      }
      if (newPassword !== confirmPassword) {
        if (status) {
          status.textContent = "La conferma non coincide con la nuova password.";
          status.classList.add("is-err");
        }
        toast("Conferma password diversa", "warn");
        return;
      }
      if (typeof window.__pvChangePassword !== "function") {
        if (status) {
          status.textContent = "Cambio password non disponibile in questa sessione.";
          status.classList.add("is-err");
        }
        return;
      }
      if (submit) submit.disabled = true;
      try {
        await window.__pvChangePassword({ currentPassword, newPassword });
        form.reset();
        body.querySelectorAll("#pv-change-password-form input").forEach((input) => {
          input.type = "password";
          input.classList.remove("is-revealed");
          input.style.webkitTextSecurity = "";
        });
        body.querySelectorAll("#pv-change-password-form [data-pv-reveal]").forEach((btn) => {
          btn.setAttribute("aria-pressed", "false");
          btn.setAttribute("aria-label", "Mostra caratteri digitati");
          btn.textContent = btn.dataset.pvRevealIdle || "Vedi";
        });
        if (status) {
          status.textContent = "Password aggiornata.";
          status.classList.add("is-ok");
        }
        toast("Password aggiornata", "ok");
      } catch (err) {
        const msg = err?.message || "Aggiornamento non riuscito.";
        if (status) {
          status.textContent = msg;
          status.classList.add("is-err");
        }
        toast(msg, "warn");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  function wireUxMenuActions(body, menuBtn) {
    body.querySelector("[data-ux-copy-user]")?.addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const user = body.querySelector("[data-ux-copy-user]")?.getAttribute("data-user") || "";
      if (!user) return;
      try {
        await navigator.clipboard.writeText(user);
        toast("Nome utente copiato", "ok");
      } catch {
        toast(user, "ok");
      }
    });
    wirePasswordChangeForm(body);
    body.querySelectorAll("button[data-ux]").forEach((b) => {
      b.addEventListener("click", () => {
        const act = b.getAttribute("data-ux");
        const sectionNow = activeSectionMeta();
        if (act === "delete-trip") {
          if (
            !window.confirm(
              "Eliminare definitivamente questo viaggio?\n\nVerrà rimosso da questo dispositivo e, se possibile, anche online. L’azione non si può annullare."
            )
          ) {
            return;
          }
        } else if (act === "manage-trips" && b.classList.contains("danger")) {
          if (
            !window.confirm(
              "Stai per scegliere un viaggio da eliminare.\n\nContinui? Potrai ancora annullare sul singolo viaggio."
            )
          ) {
            return;
          }
        } else if (act === "delete-account") {
          if (isGuestAccount()) {
            toast("Gli ospiti del link condiviso non possono gestire l’account qui", "warn");
            return;
          }
          if (
            !window.confirm(
              "Eliminare definitivamente il tuo account?\n\nQuesta azione cancella l’account online e su questo dispositivo. I viaggi già creati restano raggiungibili solo se hai i link."
            )
          ) {
            return;
          }
        }
        closeModal();
        menuBtn?.setAttribute("aria-expanded", "false");
        if (act === "companions") void openCompanionsManager();
        else if (act === "notifications") window.__pvOpenTripNotifications?.();
        else if (act === "sync-settings") window.ProntiPlatform?.openSettings?.();
        else if (act === "hub") {
          // Gruppo sta dentro il viaggio, non nel menu principale.
          if (tripAuth() && typeof window.__pvNuovaSchermata?.openSection === "function") {
            void window.__pvNuovaSchermata.openSection("gruppo");
          } else toast("Apri un viaggio per vedere il gruppo", "warn");
        } else if (act === "section-tools") {
          let opened = false;
          if (typeof window.__pvAppSuite?.reopenDock === "function") {
            opened = Boolean(window.__pvAppSuite.reopenDock());
          } else if (typeof window.__pvExpenseSuite?.reopenDock === "function") {
            opened = Boolean(window.__pvExpenseSuite.reopenDock());
          }
          if (opened) toast(`${sectionNow.toast} — chiudi con ×`, "ok");
          else toast(`Nessuno strumento per «${sectionNow.label}» in questa vista`, "warn");
        } else if (act === "search") openSearchSheet();
        else if (act === "more") openMoreTools();
        else if (act === "import-event") void openEventImportWizard();
        else if (act === "manage-trips") openManageTrips();
        else if (act === "delete-trip") void deleteCurrentTrip({ skipConfirm: true });
        else if (act === "home-hint") {
          if (typeof window.__pvNavHome === "function") window.__pvNavHome();
          else toast("Usa «Nuovo viaggio» in Inizio", "ok");
        } else if (act === "upgrade-account") {
          try {
            window.__pvCapturePendingShare?.();
          } catch {
            /* ignore */
          }
          try {
            window.__pvSetPreferAccountGate?.(true);
          } catch {
            /* ignore */
          }
          try {
            // Soft leave guest → gate without wiping the pending shared trip.
            const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
            if (session?.guest) {
              localStorage.removeItem("viavia-account-v1");
            }
          } catch {
            /* ignore */
          }
          try {
            window.__pvRestorePendingShare?.();
          } catch {
            /* ignore */
          }
          location.reload();
        } else if (act === "recovery-email") {
          if (typeof window.__pvSetRecoveryEmail === "function") {
            window.__pvSetRecoveryEmail().catch(err => toast(err.message || "Verifica email non riuscita", "warn"));
          } else toast("Funzione email non disponibile: aggiorna l’app.", "warn");
        } else if (act === "logout") {
          try {
            window.__pvCapturePendingShare?.();
          } catch {
            /* ignore */
          }
          if (typeof window.__pvAccountLogout === "function") window.__pvAccountLogout();
        } else if (act === "delete-account") {
          if (typeof window.__pvAccountDelete === "function") {
            window.__pvAccountDelete({ skipConfirm: true });
          }
        } else runUxAction(act);
      });
    });
  }

  function openSettingsMenu() {
    const inTrip = Boolean(tripAuth());
    const menuBtn = document.getElementById("pv-nav-settings");
    clearMenuNavExpanded();
    menuBtn?.setAttribute("aria-expanded", "true");
    if (typeof window.__pvSetPrimaryNav === "function") window.__pvSetPrimaryNav("settings");
    const modal = openModal("Impostazioni", settingsOrganizzaHtml(inTrip), {
      onMount: (body) => {
        wireThemeControls(body);
        wireTextSizeControls(body);
        wireUxMenuActions(body, menuBtn);
      },
    });
    if (modal) modal.dataset.pvMenu = "settings";
  }
  window.__pvOpenSettingsMenu = openSettingsMenu;

  function openAccountMenu() {
    const inTrip = Boolean(tripAuth());
    const guest = isGuestAccount();
    const session = readAccountSession();
    const hasOwnAccount = Boolean(!guest && session?.user?.username);
    const menuBtn = document.getElementById("pv-account-menu");
    clearMenuNavExpanded();
    menuBtn?.setAttribute("aria-expanded", "true");
    if (typeof window.__pvSetPrimaryNav === "function") window.__pvSetPrimaryNav("profile");
    const tripDanger = guest
      ? ""
      : inTrip
        ? `<button type="button" class="danger" data-ux="delete-trip"><strong>Elimina viaggio</strong><span>Cancellalo da questo dispositivo e online</span></button>`
        : `<button type="button" class="danger" data-ux="manage-trips"><strong>Elimina un viaggio</strong><span>Scegli un viaggio salvato da rimuovere</span></button>`;
    const accountDanger = hasOwnAccount
      ? `<button type="button" class="danger" data-ux="delete-account"><strong>Elimina account</strong><span>Cancella il login su questo telefono e online</span></button>`
      : "";
    const dangerSection =
      tripDanger || accountDanger
        ? `<div class="pv-menu-section">
         <h3>Zona pericolosa</h3>
         <div class="pv-menu-grid">
           ${tripDanger}
           ${accountDanger}
         </div>
       </div>`
        : "";
    const accountActions = guest
      ? `<button type="button" data-ux="upgrade-account"><strong>Accedi o crea account</strong><span>Tieni aperto questo viaggio e passa al tuo account</span></button>
           <button type="button" data-ux="logout"><strong>Esci da ospite</strong><span>Chiudi la sessione ospite (il viaggio resta in memoria)</span></button>`
      : `<button type="button" data-ux="logout"><strong>Esci</strong><span>Torna alla schermata di accesso</span></button>`;
    const passwordSection = hasOwnAccount ? renderPasswordChangeBlock() : "";
    const modal = openModal(
      "Profilo e account",
      `<div class="pv-menu-section">
         <h3>Il tuo account</h3>
         ${renderAccountInfoBlock()}
         <div class="pv-menu-grid">
           ${accountActions}
           ${hasOwnAccount ? '<button type="button" data-ux="recovery-email"><strong>Email di recupero</strong><span>Associa e verifica un indirizzo per recuperare l’account</span></button>' : ""}
         </div>
       </div>
       ${passwordSection}
       ${dangerSection}`,
      {
        onMount: (body) => wireUxMenuActions(body, menuBtn),
      }
    );
    if (modal) modal.dataset.pvMenu = "profile";
  }
  window.__pvOpenAccountMenu = openAccountMenu;

  /** Keep an explicit nav choice sticky so auto-sync cannot snap Home → Viaggi. */
  let primaryNavLock = null; // { tab, until }
  function lockPrimaryNav(tab, ms = 4500) {
    primaryNavLock = { tab, until: Date.now() + Math.max(400, Number(ms) || 0) };
    window.__pvPrimaryNavLock = primaryNavLock;
    if (typeof window.__pvSetPrimaryNav === "function") window.__pvSetPrimaryNav(tab);
  }
  function clearPrimaryNavLock() {
    primaryNavLock = null;
    window.__pvPrimaryNavLock = null;
  }
  window.__pvClearPrimaryNavLock = clearPrimaryNavLock;
  function primaryNavLockActive(tab) {
    if (!primaryNavLock) return false;
    if (Date.now() > primaryNavLock.until) {
      clearPrimaryNavLock();
      return false;
    }
    return !tab || primaryNavLock.tab === tab;
  }

  function isGuestAccount() {
    try {
      const s = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      // Prova senza account NON e' ospite link condiviso (bug audit 4).
      if (s?.trial) return false;
      const trial = JSON.parse(localStorage.getItem("pv-trial-v1") || "null");
      if (trial?.active) return false;
      return Boolean(s?.guest);
    } catch {
      return false;
    }
  }

  /** Guest or view-token share: stay inside the trip (no Home escape). */
  function isShareLinkSession() {
    if (isGuestAccount()) return true;
    const auth = tripAuth();
    if (!auth) return false;
    try {
      const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}") || {};
      const rec = db[auth.id];
      if (!rec) return false;
      if (rec.softReadonly) return false;
      if (rec.viewToken && auth.key === rec.viewToken) return true;
      if (rec.canEdit === false && rec.key && auth.key !== rec.key) return true;
    } catch {
      /* ignore */
    }
    return false;
  }

  function syncShareLockChrome() {
    const lock = Boolean(tripAuth() && isShareLinkSession());
    document.body.classList.toggle("pv-share-lock", lock);
    const brand = document.querySelector("#root .topbar a.brand");
    if (brand) {
      if (lock) {
        if (!brand.dataset.pvShareHref) brand.dataset.pvShareHref = brand.getAttribute("href") || "./";
        brand.setAttribute("href", "#");
        brand.addEventListener("click", blockShareHomeNav, true);
      } else if (brand.dataset.pvShareHref) {
        brand.setAttribute("href", brand.dataset.pvShareHref);
        delete brand.dataset.pvShareHref;
        brand.removeEventListener("click", blockShareHomeNav, true);
      }
    }
  }

  function blockShareHomeNav(ev) {
    if (!isShareLinkSession()) return;
    ev.preventDefault();
    ev.stopPropagation();
    toast("Con il link condiviso resti nel viaggio — Inizio non è disponibile", "warn");
  }

  function leaveOpenTripSoft() {
    if (isShareLinkSession()) {
      toast("Con il link condiviso resti nel viaggio — Inizio non è disponibile", "warn");
      return;
    }
    document.body.classList.remove("pv-trip-open");
    document.body.classList.remove("pv-share-lock");
    try {
      window.__pvCapturePendingShare?.();
    } catch {
      /* ignore */
    }
    try {
      sessionStorage.setItem("pv-prefer-home-v1", "1");
    } catch {
      /* ignore */
    }
    const clean = location.pathname + location.search;
    try {
      history.replaceState(null, "", clean);
    } catch {
      location.hash = "";
    }
    try {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    } catch {
      window.dispatchEvent(new Event("hashchange"));
    }
  }

  function focusHomeLanding() {
    // One scroll operation only: competing smooth scrollTo + scrollIntoView caused
    // the page to keep moving after Home was selected, especially on iOS Safari.
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function navGoHome() {
    // Share recipients: Home would leave the trip (or kick guests to login). Stay put.
    if (isShareLinkSession()) {
      lockPrimaryNav("trips", 2500);
      toast(
        isGuestAccount()
          ? "Sei nel viaggio condiviso. Inizio richiede un account — resta qui o accedi."
          : "Con il link condiviso resti nel viaggio — Inizio non è disponibile.",
        "warn"
      );
      return;
    }
    lockPrimaryNav("home", 6000);
    document.querySelector("#pv-plat-panel [data-plat=close]")?.click();
    document.querySelectorAll(".pv-ux-modal .pv-ux-close, .pv-ux-modal [data-ux-close]").forEach((el) => el.click());
    document.body.dataset.pvView = "home";
    // Dentro un viaggio: chiudi la schermata viaggio verso Inizio.
    // closeTo("home") richiama navGoHome a schermata gia' chiusa:
    // li' sotto si esce in modo soft dall'hash, senza reload.
    if (document.body.classList.contains("pv-nv-open") &&
        typeof window.__pvNuovaSchermata?.closeTo === "function") {
      window.__pvNuovaSchermata.closeTo("home");
      return;
    }
    if (tripAuth() || /(?:^|[&#])trip=/.test(String(location.hash || ""))) {
      leaveOpenTripSoft();
      setTimeout(() => {
        lockPrimaryNav("home", 4000);
        renderHomeTrips();
        renderHomeResume();
        focusHomeLanding();
        toast("Inizio — qui crei un viaggio o ne apri uno da Viaggi.", "ok");
      }, 120);
      return;
    }
    renderHomeTrips();
    renderHomeResume();
    focusHomeLanding();
    toast("Sei già in Inizio — panoramica e nuovo viaggio", "ok");
  }

  function navGoTrips() {
    // Viaggi = elenco viaggi. Dentro un viaggio prima si esce verso
    // l'elenco (closeTo lo apre gia'), fuori si apre subito.
    lockPrimaryNav("trips", 6000);
    try {
      sessionStorage.removeItem("pv-prefer-home-v1");
    } catch {
      /* ignore */
    }
    document.body.dataset.pvView = "trips";
    document.querySelector("#pv-plat-panel [data-plat=close]")?.click();
    if (document.body.classList.contains("pv-nv-open") &&
        typeof window.__pvNuovaSchermata?.closeTo === "function") {
      window.__pvNuovaSchermata.closeTo("trips");
      return;
    }
    openManageTrips();
  }

  function navGoAi() {
    // Vecchio aggancio: Cusco ora è contestuale, niente scheda in barra.
    document.querySelector("#pv-plat-panel [data-plat=close]")?.click();
    if (window.__pvOpenTravelAssistant?.()) return;
    toast("Assistente in caricamento. Riprova tra un momento.", "warn");
  }

  window.__pvNavHome = navGoHome;
  window.__pvNavTrips = navGoTrips;
  window.__pvNavAi = navGoAi;
  window.__pvOpenManageTrips = openManageTrips;
  window.__pvIsShareLinkSession = isShareLinkSession;

  function openSearchSheet() {
    openModal(
      "Cerca nel viaggio",
      `<label for="pv-ux-search-input" style="font:700 12px inherit">Parola da cercare</label>
       <input id="pv-ux-search-input" type="search" placeholder="Es. hotel, volo, museo…" />
       <div class="pv-ux-actions">
         <button type="button" id="pv-ux-search-go">Cerca</button>
         <button type="button" class="pv-ux-ghost" id="pv-ux-search-clear">Azzera</button>
         <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
       </div>`,
      {
        onMount: (body) => {
          body.querySelector("#pv-ux-search-go")?.addEventListener("click", () => {
            const q = body.querySelector("#pv-ux-search-input")?.value || "";
            const n = highlightSearch(q);
            if (n) closeModal();
            toast(n ? `${n} risultati evidenziati` : "Nessun risultato in questa schermata. Prova un’altra parola.", n ? "ok" : "warn");
          });
          body.querySelector("#pv-ux-search-clear")?.addEventListener("click", () => {
            highlightSearch("");
            toast("Ricerca azzerata", "ok");
          });
          body.querySelector("#pv-ux-search-input")?.focus();
        },
      }
    );
  }

  // Fase 2: Altri strumenti raggruppati per compito, ogni voce una volta.
  const TOOL_GROUPS_4A = [
    ["Organizza", [
      ["section:explore", "Esplora", "Idee e posti da scoprire"],
      ["section:places", "Luoghi salvati", "I tuoi posti, a portata di mappa"],
      ["section:notes", "Note", "Appunti rapidi durante il viaggio"],
      ["ux:search", "Cerca nel viaggio", "Trova tappe, spese e note"],
      ["ux:import-event", "Aggiungi da file", "Importa testo e file nelle sezioni"],
      ["ux:templates", "Modello viaggio", "Parti da uno schema pronto"],
      ["ux:checklist", "Lista partenza", "Cose da fare prima di partire"],
      ["ux:activity", "Attività recente", "Cose fatte su questo dispositivo"],
    ]],
    ["Documenti e sicurezza", [
      ["section:documents", "Documenti", "Passaporti, voucher e PDF"],
      ["section:insurance", "Assicurazione", "Assistenza e massimali della polizza"],
      ["ux:offline-prep", "Prepara per offline", "Viaggio, documenti e mappa senza connessione"],
      ["ux:summary-pdf", "Riepilogo stampabile", "PDF con prenotazioni, tappe e documenti"],
    ]],
    ["Soldi", [
      ["section:preventivo", "Preventivo del viaggio", "Stima costi prima di prenotare"],
      ["ux:compare", "Preventivo e spese", "Confronta stima e spese reali"],
      ["ux:savings", "Risparmio", "Quanto hai messo da parte, scritto da te"],
    ]],
    ["Strumenti", [
      ["ux:revisions", "Versioni locali", "Ripristina una copia salvata qui"],
      ["ux:export", "Scarica testo", "Scarica un riepilogo .txt"],
    ]],
  ];

  function openTripSection(section) {
    hideOverview();
    const tab = [...document.querySelectorAll("#root .main-tabs [role=tab]")].find(
      (el) => tabSectionKey(el) === section
    );
    if (!tab) { toast("Apri il viaggio per usare questa sezione", "warn"); return false; }
    if (tab.getAttribute("aria-selected") !== "true") {
      tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
      tab.click();
    }
    tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    return true;
  }
  window.__pvOpenTripSection = openTripSection;

  function openMoreTools() {
    const groups = TOOL_GROUPS_4A.map(([title, items]) => `
      <div class="pv-tools-group"><h3>${title}</h3><div class="pv-menu-grid">
        ${items.map(([act, label, hint]) => `<button type="button" data-tool="${act}"><strong>${label}</strong><span>${hint}</span></button>`).join("")}
      </div></div>`).join("");
    openModal("Altri strumenti", groups, {
      onMount: (body) => {
        body.querySelectorAll("button[data-tool]").forEach((b) => {
          b.addEventListener("click", () => {
            const [kind, target] = b.getAttribute("data-tool").split(":");
            closeModal();
            if (kind === "section") openTripSection(target);
            else if (target === "search") openSearchSheet();
            else runUxAction(target);
          });
        });
      },
    });
  }
  window.__pvOpenMoreTools = openMoreTools;

  // Cusco contestuale: pulsante nella schermata, apre nel contesto giusto.
  const PRONTY_CTX = {
    home: ["chiedi", "Aiutami a organizzare il prossimo viaggio: da cosa parto?"],
    overview: ["chiedi", "Guarda questo viaggio: qual è la prossima cosa da fare?"],
    itinerary: ["idee", ""],
    bookings: ["chiedi", "Controlla le mie prenotazioni: manca qualcosa per partire tranquillo?"],
    packing: ["chiedi", "Aiutami con la lista: cosa manca da mettere in valigia?"],
    expenses: ["chiedi", "Aiutami a tenere le spese del gruppo in ordine."],
    hub: ["chiedi", "Proponi qualcosa da votare con il gruppo."],
  };
  function prontyButton(screen) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pv-pronty-ctx";
    btn.dataset.pvProntyCtx = screen;
    btn.textContent = "Chiedi a Cusco";
    btn.addEventListener("click", () => {
      const [tab, prompt] = PRONTY_CTX[screen] || PRONTY_CTX.home;
      if (typeof window.__pvOpenProntyContextual === "function") {
        window.__pvOpenProntyContextual(tab, prompt);
      } else if (typeof window.__pvOpenTravelAssistant === "function") {
        window.__pvOpenTravelAssistant();
      } else {
        toast("Cusco si sta aprendo. Riprova tra un momento.", "warn");
        setTimeout(() => window.__pvOpenProntyContextual?.(tab, prompt), 1200);
      }
    });
    return btn;
  }
  function ensureProntyButton(host, screen) {
    if (!host || host.querySelector(`[data-pv-pronty-ctx="${screen}"]`)) return;
    host.appendChild(prontyButton(screen));
  }

  async function openCompanionsManager() {
    try {
      const { data } = await loadTrip();
      const trip = data.trip || {};
      const members = Array.isArray(trip.members) ? trip.members : [];
      const roles = trip.meta?.roles && typeof trip.meta.roles === "object" ? trip.meta.roles : {};
      const me = (() => {
        try {
          const a = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
          return {
            displayName: String(a?.user?.displayName || "").trim(),
            username: String(a?.user?.username || "").trim(),
            guest: Boolean(a?.guest),
          };
        } catch {
          return { displayName: "", username: "", guest: true };
        }
      })();
      const creator = members[0];
      const isCreator =
        !me.guest &&
        creator &&
        [me.displayName, me.username].some(
          (n) => n && String(creator.name || "").trim().toLowerCase() === n.toLowerCase()
        );
      const canEdit = data.canEdit !== false;
      const canManage = isCreator && canEdit;
      openModal(
        "Gestione compagni",
        `<p style="margin:0 0 10px;color:#3d5a62;font-size:.9rem">
          Qui gestisci chi è <strong>nel viaggio</strong> e i relativi <strong>permessi</strong> (incluso Ospite dal link).<br>
          Il tuo account personale si gestisce in alto con <strong>Esci</strong> / <strong>Elimina account</strong>.
         </p>
         <ul class="pv-ux-list">${
           members
             .map((m, i) => {
               const name = escapeHtml(m.name || "—");
               const joinLabel =
                 i === 0 ? "Creatore" : /^ospite/i.test(m.name || "") ? "Dal link" : "Partecipante";
               const rawRole = String(roles[m.id] || (i === 0 ? "owner" : "member"))
                 .trim()
                 .toLowerCase();
               const isReadonly =
                 rawRole === "readonly" || rawRole === "visualizzatore" || rawRole === "viewer";
               const canDelete = canManage && i > 0;
               const mid = escapeHtml(m.id || "");
               const permControl =
                 i === 0
                   ? `<span style="color:#5b7380;font-size:.8rem">permessi completi</span>`
                   : canManage
                     ? `<label style="display:inline-flex;align-items:center;gap:6px;font-size:.82rem;color:#3d5a62">
                          <span>Permesso</span>
                          <select data-role-id="${mid}" data-role-prev="${isReadonly ? "readonly" : "member"}" style="font:inherit;padding:4px 8px;border-radius:8px;border:1px solid #c5d4da;background:#fff;color:#123">
                            <option value="member"${isReadonly ? "" : " selected"}>Può modificare</option>
                            <option value="readonly"${isReadonly ? " selected" : ""}>Solo lettura</option>
                          </select>
                        </label>`
                     : `<span style="color:#5b7380;font-size:.8rem">${
                         isReadonly ? "Solo lettura" : "Può modificare"
                       }</span>`;
               return `<li style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
                 <div><strong>${name}</strong> · ${joinLabel}</div>
                 <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
                   ${permControl}
                   ${
                     canDelete
                       ? `<button type="button" class="pv-ux-danger" data-rm-name="${escapeHtml(m.name || "")}">Elimina</button>`
                       : i === 0
                         ? `<span style="color:#5b7380;font-size:.8rem">non eliminabile</span>`
                         : ""
                   }
                 </div>
               </li>`;
             })
             .join("") || "<li>Nessun partecipante.</li>"
         }</ul>
         ${
           !isCreator
             ? `<p style="color:#7a4b00;font-size:.88rem">Solo il creatore del viaggio può cambiare i permessi o eliminare gli ospiti.</p>`
             : !canEdit
               ? `<p style="color:#7a4b00;font-size:.88rem">Serve il link di modifica (non solo lettura).</p>`
               : `<p style="color:#5b7380;font-size:.82rem">
                    «Solo lettura» si applica quando quella persona apre il viaggio con lo stesso nome.
                    Per un blocco totale usa il link di sola lettura o un invito personale in sola lettura.
                  </p>`
         }
         <div class="pv-ux-actions">
           <button type="button" class="pv-ux-ghost" id="pv-ux-open-native-members">Apri elenco nel viaggio</button>
           <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
         </div>`,
        {
          onMount: (body) => {
            body.querySelector("#pv-ux-open-native-members")?.addEventListener("click", () => {
              closeModal();
              const opened =
                typeof window.__pvOpenCompanionsSheet === "function" && window.__pvOpenCompanionsSheet();
              if (!opened) toast("Tocca il pulsante «N viaggiatori» sulla copertina", "warn");
              else toast("Usa Elimina accanto all’ospite", "ok");
            });
            body.querySelectorAll("select[data-role-id]").forEach((sel) => {
              sel.addEventListener("change", () => {
                const id = sel.getAttribute("data-role-id") || "";
                const role = sel.value === "readonly" ? "readonly" : "member";
                const prev = sel.getAttribute("data-role-prev") || "member";
                sel.disabled = true;
                const run =
                  typeof window.__pvSetMemberRole === "function"
                    ? window.__pvSetMemberRole(id, role)
                    : Promise.reject(new Error("Funzione permessi non disponibile"));
                void run
                  .then(() => {
                    sel.setAttribute("data-role-prev", role);
                    toast(
                      role === "readonly"
                        ? "Impostato in sola lettura (vale al prossimo caricamento)"
                        : "Può modificare di nuovo",
                      "ok"
                    );
                  })
                  .catch((err) => {
                    sel.value = prev;
                    toast(err?.message || "Cambio permesso non riuscito", "err");
                  })
                  .finally(() => {
                    sel.disabled = false;
                  });
              });
            });
            body.querySelectorAll("[data-rm-name]").forEach((btn) => {
              btn.addEventListener("click", () => {
                const name = btn.getAttribute("data-rm-name") || "";
                closeModal();
                if (typeof window.__pvRemoveSharedMemberByName === "function") {
                  void window.__pvRemoveSharedMemberByName(name);
                } else {
                  toast("Funzione rimozione non disponibile", "err");
                }
              });
            });
          },
        }
      );
    } catch (err) {
      toast(err.message || "Compagni non disponibili", "err");
    }
  }

  function highlightSearch(q) {
    document.querySelectorAll(".pv-ux-hit").forEach((el) => el.classList.remove("pv-ux-hit"));
    const query = String(q || "").trim().toLowerCase();
    if (!query) return 0;
    const root = document.getElementById("root") || document.body;
    const candidates = root.querySelectorAll(
      "[class*='stop'], [class*='expense'], [class*='booking'], [class*='checklist'], [class*='day'], .members-list > div"
    );
    let hits = 0;
    for (const el of candidates) {
      if ((el.textContent || "").toLowerCase().includes(query)) {
        el.classList.add("pv-ux-hit");
        hits += 1;
        if (hits === 1) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    return hits;
  }

  function runUxAction(act) {
    if (act === "activity") void showActivity();
    if (act === "checklist") void showChecklist();
    if (act === "compare") void showCompare();
    if (act === "templates") showTemplates();
    if (act === "invite") void showInvite();
    if (act === "revisions") void showRevisions();
    if (act === "export") void exportTripText();
    if (act === "offline-prep") void showOfflinePrep();
    if (act === "summary-pdf") void downloadSummaryPdf();
    if (act === "savings") void showSavings();
    if (act === "import-event") void openEventImportWizard();
  }

  function injectEmptyStates() {
    // Avoid injecting boxes into the itinerary heading flow — it broke the home layout.
    document.querySelectorAll(".pv-empty-state").forEach((el) => el.remove());
  }

  function ensureItineraryLayoutPolish() {
    let style = document.getElementById("pv-ux-itinerary-layout");
    if (style && style.dataset.pvReady === STYLE_VER) return;
    if (!style) {
      style = document.createElement("style");
      style.id = "pv-ux-itinerary-layout";
      document.head.appendChild(style);
    }
    style.textContent = `
      .section-heading{align-items:flex-start}
      .section-heading h2{line-height:1.2}
      .day-strip{max-width:100%}
      /* Keep account chip from covering the trip topbar brand on small screens */
      @media (max-width:720px){
        .topbar .brand{font-size:22px!important}
        .topbar .top-label{display:none}
      }
    `;
    style.dataset.pvReady = STYLE_VER;
  }

  function injectMemberRoles() {
    const list = document.querySelector(".members-list");
    if (!list) return;
    [...list.querySelectorAll(":scope > div")].forEach((row, idx) => {
      if (row.querySelector(".pv-role-badge")) return;
      const name = (row.querySelector("strong")?.textContent || "").trim();
      const badge = document.createElement("span");
      badge.className = "pv-role-badge" + (/^ospite/i.test(name) ? " guest" : "");
      badge.textContent = idx === 0 ? "Creatore" : /^ospite/i.test(name) ? "Dal link" : "Partecipante";
      row.querySelector("strong")?.after(badge);
    });
  }

  function injectOfflineChip() {
    let chip = document.getElementById("pv-offline-chip");
    const inTrip = Boolean(tripAuth());
    if (!chip) {
      chip = document.createElement("div");
      chip.id = "pv-offline-chip";
      chip.textContent = "In attesa di connessione";
      document.body.appendChild(chip);
      window.addEventListener("offline", () => {
        if (!tripAuth()) return;
        chip.classList.add("show");
        toast("Senza connessione: salvataggi in attesa di connessione", "warn");
      });
      window.addEventListener("online", () => {
        chip.classList.remove("show");
        if (tripAuth()) toast("Di nuovo online", "ok");
      });
    }
    chip.classList.toggle("show", inTrip && !navigator.onLine && !document.body.classList.contains("pv-nv-open"));
  }

  async function showActivity() {
    const auth = tripAuth();
    const list = (readJson(ACTIVITY_KEY, {})[auth?.id] || []).slice(0, 20);
    openModal(
      "Attività recente",
      list.length
        ? `<ul class="pv-ux-list">${list
            .map(
              (a) =>
                `<li><strong>${escapeHtml(formatWhen(a.at))}</strong><div>${escapeHtml(a.text)}</div></li>`
            )
            .join("")}</ul>`
        : `<p>Nessuna attività registrata su questo dispositivo.</p>`
    );
  }

  function daysUntil(iso) {
    if (!iso) return null;
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return null;
    return Math.ceil((t - Date.now()) / 86400000);
  }

  async function showChecklist() {
    try {
      const { data } = await loadTrip();
      const trip = data.trip || {};
      const days = daysUntil(trip.start);
      const dest = trip.destination || "destinazione";
      const packing = Array.isArray(trip.checklist) ? trip.checklist : [];
      const suggested = [
        { title: `Controlla meteo a ${dest}`, done: false },
        { title: "eSIM (SIM digitale) / roaming attivo", done: false },
        { title: "Documenti e assicurazione", done: false },
        { title: "Conferma alloggi e trasferimenti", done: false },
        { title: "Condividi link aggiornato al gruppo", done: false },
      ];
      const existing = new Set(packing.map((c) => String(c.title || "").toLowerCase()));
      const missing = suggested.filter((s) => !existing.has(s.title.toLowerCase()));
      openModal(
        "Lista pre-partenza",
        `<p>${
          days == null
            ? "Date da definire."
            : days >= 0
              ? `Partenza tra <strong>${days}</strong> giorni.`
              : `Partiti da ${Math.abs(days)} giorni.`
        }</p>
         <p style="color:#5b7380;font-size:.85rem;margin:0 0 8px">Le voci della valigia sono <strong>personali</strong> (solo su questo account).</p>
         <ul class="pv-ux-list">${
           packing
             .slice(0, 12)
             .map((c) => `<li>${c.done ? "✓" : "○"} ${escapeHtml(c.title || "")}</li>`)
             .join("") || "<li>Nessuna voce in checklist.</li>"
         }</ul>
         <div class="pv-ux-actions">
           <button type="button" class="pv-ux-primary" id="pv-ux-add-checklist">Aggiungi suggerimenti</button>
           <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
         </div>`,
        {
          onMount: (body) => {
            body.querySelector("#pv-ux-add-checklist")?.addEventListener("click", () =>
              void addChecklistItems(missing)
            );
          },
        }
      );
    } catch (err) {
      toast(err.message || "Lista non disponibile", "err");
    }
  }

  async function addChecklistItems(items) {
    if (!items?.length) {
      toast("Suggerimenti già presenti", "ok");
      return;
    }
    try {
      const { auth, data } = await loadTrip();
      const trip = { ...data.trip };
      const checklist = Array.isArray(trip.checklist) ? trip.checklist.slice() : [];
      for (const it of items) {
        checklist.push({ id: crypto.randomUUID(), title: it.title, done: false });
      }
      trip.checklist = checklist.slice(0, 300);
      await saveTrip(auth, trip, data.revision);
      logActivity(auth.id, `Aggiunte ${items.length} voci pre-partenza`);
      closeModal();
      toast("Lista aggiornata", "ok");
    } catch (err) {
      toast(err.message || "Salvataggio non riuscito", "err");
    }
  }

  async function showCompare() {
    try {
      const { data } = await loadTrip();
      const trip = data.trip || {};
      const pv = trip.meta?.preventivo || {};
      const estimate = Number(pv.totals?.groupCents) || 0;
      const spent = window.ProntiPlatform.expenseCents(trip.expenses);
      const pct = estimate > 0 ? Math.round((spent / estimate) * 100) : 0;
      const delta = spent - estimate;
      const fmt = (c) =>
        new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format((c || 0) / 100);
      openModal(
        "Preventivo vs spese",
        `<div class="pv-ux-card">
          <p><strong>Preventivo:</strong> ${fmt(estimate)}</p>
          <p><strong>Spese registrate:</strong> ${fmt(spent)}</p>
          <div class="pv-compare-bar ${pct > 100 ? "warn" : ""}"><span style="width:${Math.min(Math.max(pct, 0), 100)}%"></span></div>
          <p>${estimate ? `Usato circa <strong>${pct}%</strong> del preventivo.` : "Nessun preventivo salvato."}</p>
          <p>${delta === 0 ? "In pari." : delta > 0 ? `Oltre preventivo di ${fmt(delta)}.` : `Sotto preventivo di ${fmt(-delta)}.`}</p>
        </div>
        <div class="pv-ux-actions"><button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button></div>`
      );
    } catch (err) {
      toast(err.message || "Confronto non disponibile", "err");
    }
  }

  function showTemplates() {
    openModal(
      "Modello viaggio",
      `<p>Parti da uno schema pronto. Il modello si applica a questo viaggio: date e voci restano modificabili, niente viene cancellato.</p>
       <ul class="pv-ux-list">${TEMPLATES.map(
         (t) =>
           `<li><strong>${escapeHtml(t.title)}</strong><div>${escapeHtml(t.notes)}</div>
            <div class="pv-ux-actions"><button type="button" class="pv-ux-primary" data-tpl="${t.id}">Usa modello</button></div></li>`
       ).join("")}</ul>`,
      {
        onMount: (body) => {
          body.querySelectorAll("[data-tpl]").forEach((btn) => {
            btn.addEventListener("click", () => void applyTemplate(btn.getAttribute("data-tpl")));
          });
        },
      }
    );
  }

  async function applyTemplate(id) {
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    try {
      const { auth, data } = await loadTrip();
      if (id === "congresso-ghana") {
        const lib = await pvImportLib("offline-ghana.mjs");
        const trip = lib.applyGhanaTemplate(data.trip || {}, () => crypto.randomUUID());
        await saveTrip(auth, trip, data.revision);
        logActivity(auth.id, "Modello applicato: Congresso Ghana");
        closeModal();
        toast("Modello Congresso Ghana applicato", "ok");
        setTimeout(() => location.reload(), 500);
        return;
      }
      const trip = { ...data.trip };
      const start = trip.start || new Date().toISOString().slice(0, 10);
      const endDate = new Date(Date.parse(start) + (tpl.days - 1) * 86400000);
      trip.notes = [trip.notes, tpl.notes].filter(Boolean).join("\n");
      trip.end = trip.end || endDate.toISOString().slice(0, 10);
      const checklist = Array.isArray(trip.checklist) ? trip.checklist.slice() : [];
      for (const title of tpl.checklist) {
        if (!checklist.some((c) => String(c.title).toLowerCase() === title.toLowerCase())) {
          checklist.push({ id: crypto.randomUUID(), title, done: false });
        }
      }
      trip.checklist = checklist;
      await saveTrip(auth, trip, data.revision);
      logActivity(auth.id, `Modello applicato: ${tpl.title}`);
      closeModal();
      toast("Modello applicato", "ok");
    } catch (err) {
      toast(err.message || "Modello non applicato", "err");
    }
  }

  async function showInvite() {
    // Pacchetto A: codice a 6 caratteri rimosso (rotto tra telefoni,
    // dava la chiave totale). Inviti veri: link personali in Gruppo.
    if (typeof window.__pvNuovaSchermata?.openSection === "function") {
      closeModal();
      await window.__pvNuovaSchermata.openSection("gruppo");
      toast("Crea un link personale: permesso, scadenza e revoca", "ok");
      return;
    }
    openModal(
      "Invita compagni",
      `<div class="pv-ux-card">
        <p>Il codice a 6 caratteri non si usa più.</p>
        <p>Apri il viaggio, vai in <strong>Gruppo → Invita compagni</strong> e crea un link personale: scegli sola lettura o modifica, la scadenza, e puoi revocarlo quando vuoi.</p>
       </div>
       <div class="pv-ux-actions">
         <button type="button" class="pv-ux-primary" data-ux-close>Ho capito</button>
       </div>`
    );
  }

  async function redeemInviteFromHash() {
    try {
      const p = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
      const code = (p.get("invite") || "").toUpperCase();
      if (!code) return;
      // Vecchio codice: non apre piu' il viaggio con la chiave totale.
      toast("Questo codice invito non è più valido: chiedi un link personale da Gruppo", "err");
    } catch {
      toast("Invito non valido", "err");
    }
  }

  async function showRevisions() {
    const auth = tripAuth();
    const list = readJson(REVISIONS_KEY, {})[auth?.id] || [];
    openModal(
      "Versioni locali",
      list.length
        ? `<p>Ultime copie salvate su questo dispositivo.</p>
           <ul class="pv-ux-list">${list
             .map(
               (r, i) => `<li>
                 <strong>${escapeHtml(formatWhen(r.at))}</strong> · rev ${escapeHtml(String(r.revision))}
                 <div class="pv-ux-actions"><button type="button" class="pv-ux-primary" data-rev="${i}">Ripristina</button></div>
               </li>`
             )
             .join("")}</ul>`
        : `<p>Nessuna versione locale ancora. Salva il viaggio per crearne una.</p>`,
      {
        onMount: (body) => {
          body.querySelectorAll("[data-rev]").forEach((btn) => {
            btn.addEventListener("click", () => void restoreRevision(Number(btn.getAttribute("data-rev"))));
          });
        },
      }
    );
  }

  async function restoreRevision(index) {
    try {
      const { auth, data } = await loadTrip();
      const list = readJson(REVISIONS_KEY, {})[auth.id] || [];
      const snap = list[index];
      if (!snap?.trip) throw new Error("Versione non trovata");
      if (
        !window.confirm(
          "Ripristinare questa versione locale? Le modifiche più recenti online verranno sovrascritte."
        )
      ) {
        return;
      }
      await saveTrip(auth, snap.trip, data.revision);
      logActivity(auth.id, `Ripristinata versione ${snap.revision}`);
      closeModal();
      toast("Versione ripristinata", "ok");
      setTimeout(() => location.reload(), 400);
    } catch (err) {
      toast(err.message || "Ripristino non riuscito", "err");
    }
  }

  const OFFLINE_SUITE_FILES = [
    "index.html",
    "travel-diary.css?v=20261229c",
    "assets/magic-extras-20261120s.js?v=20261229c",
    "assets/expense-suite-20261111m.js?v=20261229c",
    "assets/expense-splitwise-20261111o.js?v=20261229c",
    "assets/app-suite-20261118h.js?v=20261229c",
    "assets/preventivo-islanda-20261117e.js?v=20261229c",
    "assets/ux-suite-20261216b.js?v=20261229c",
    "assets/assicurazione-20261120w.js?v=20261229c",
    "assets/pv-platform-20261118c.js?v=20261229c",
    "assets/destination-theme-20261119u.js?v=20261229c",
    "places-suggest.js?v=20261120v",
    "trip-notifications.js?v=20261229c",
    "lib/next-action.mjs?v=20261229c",
    "lib/sync-state.mjs?v=20261229c",
    "lib/offline-ghana.mjs?v=20261229c",
    "lib/shared-helpers.mjs?v=20261229c",
    "lib/structure-4aree.mjs?v=20261229c",
    "lib/bugfix-helpers.mjs",
    "vendor/leaflet/leaflet.css",
    "vendor/leaflet/leaflet.js",
  ];

  async function cacheUrls(urls, cacheName) {
    if (!("caches" in window)) return { ok: 0, failed: urls.length };
    const cache = await caches.open(cacheName);
    let ok = 0;
    let failed = 0;
    for (const url of urls) {
      try {
        const res = await fetch(url, { mode: url.startsWith("http") && !url.startsWith(location.origin) ? "no-cors" : "same-origin" });
        if (res && (res.ok || res.type === "opaque")) {
          await cache.put(url, res.clone());
          ok += 1;
        } else failed += 1;
      } catch {
        failed += 1;
      }
    }
    return { ok, failed };
  }

  function offlineDocUrls(trip) {
    const urls = new Set();
    for (const d of trip?.meta?.preparation?.docs || []) {
      if (/^https?:\/\//i.test(d?.url || "")) urls.add(d.url);
    }
    const linked = trip?.meta?.bookingDocuments || {};
    for (const list of Object.values(linked)) {
      for (const item of Array.isArray(list) ? list : []) {
        if (/^https?:\/\//i.test(item?.url || "")) urls.add(item.url);
      }
    }
    for (const b of trip?.bookings || []) {
      if (/^https?:\/\//i.test(b?.url || "")) urls.add(b.url);
    }
    return [...urls].slice(0, 40);
  }

  function offlinePoints(trip) {
    const points = [];
    for (const s of trip?.stops || []) points.push({ lat: s?.lat, lng: s?.lng });
    for (const b of trip?.bookings || []) points.push({ lat: b?.lat, lng: b?.lng });
    for (const p of trip?.places || trip?.meta?.places || []) points.push({ lat: p?.lat, lng: p?.lng });
    return points;
  }

  async function showOfflinePrep() {
    try {
      const { auth, data } = await loadTrip();
      const trip = data.trip || {};
      const saved = readJson(`pv-offline-prep:${auth.id}`, null) || trip.meta?.offlinePrep || null;
      const renderState = (state, busy) => {
        const rows = (state?.checks || []).map((c) =>
          `<li data-state="${c.ok ? "ok" : "missing"}"><span class="pv-off-ico" aria-hidden="true">${c.ok ? "✓" : "!"}</span><span>${escapeHtml(c.label)}${c.detail ? `<br><span class="pv-offline-note">${escapeHtml(c.detail)}</span>` : ""}</span></li>`
        ).join("");
        return `
          <p class="pv-offline-note">Un tocco scarica su questo telefono il viaggio, le sezioni, i documenti collegati e una piccola area di mappa attorno alle tappe (massimo 96 tessere, così non consuma troppi dati).</p>
          ${state?.at ? `<p><strong>${state.ready ? "Pronto: puoi partire senza connessione." : "Non è ancora tutto pronto."}</strong><br><span class="pv-offline-note">Ultima preparazione: ${escapeHtml(formatWhen(state.at))}</span></p>` : `<p><strong>Non ancora preparato su questo telefono.</strong></p>`}
          ${rows ? `<ul class="pv-offline-list">${rows}</ul>` : ""}
          ${state && !state.ready && state.missing?.length ? `<p>Manca: ${escapeHtml(state.missing.join(", "))}. Controlla la connessione e riprova.</p>` : ""}
          <div class="pv-ux-actions">
            <button type="button" class="pv-ux-primary" id="pv-offline-run" ${busy ? "disabled" : ""}>${busy ? "Preparazione in corso…" : state ? "Prepara di nuovo" : "Prepara per offline"}</button>
            <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
          </div>`;
      };
      openModal("Prepara per offline", `<div id="pv-offline-body">${renderState(saved, false)}</div>`, {
        onMount: (body) => {
          const wire = () => {
            body.querySelector("#pv-offline-run")?.addEventListener("click", async () => {
              const host = body.querySelector("#pv-offline-body");
              host.innerHTML = renderState(saved, true);
              try {
                const lib = await pvImportLib("offline-ghana.mjs");
                const fresh = await loadTrip();
                const current = fresh.data.trip || {};
                const checks = [];
                checks.push({ label: "Dati del viaggio aggiornati", ok: true, required: true });
                const suiteUrls = OFFLINE_SUITE_FILES.map((f) => new URL(f, location.href).href);
                const suites = await cacheUrls(suiteUrls, "pv-offline-trip-v1");
                checks.push({
                  label: "Sezioni del viaggio sul telefono",
                  ok: suites.failed === 0,
                  required: true,
                  detail: suites.failed ? `${suites.failed} parti non scaricate` : "Itinerario, documenti, spese e le altre sezioni si aprono senza connessione.",
                });
                const docUrls = offlineDocUrls(current);
                if (docUrls.length) {
                  const docs = await cacheUrls(docUrls, "pv-offline-docs-v1");
                  checks.push({
                    label: "Documenti collegati",
                    ok: docs.failed === 0,
                    required: true,
                    detail: docs.failed ? `${docs.failed} documenti non scaricati: alcuni siti non lo permettono.` : `${docs.ok} documenti pronti senza connessione.`,
                  });
                } else {
                  checks.push({ label: "Documenti collegati", ok: true, required: false, detail: "Nessun documento collegato da scaricare." });
                }
                const plan = lib.tilePlan(offlinePoints(current));
                if (plan.points) {
                  const tiles = await cacheUrls(plan.urls, "pv-offline-tiles-v1");
                  checks.push({
                    label: "Mappa attorno alle tappe",
                    ok: tiles.failed === 0,
                    required: true,
                    detail: `${tiles.ok} tessere di mappa salvate${plan.capped ? " (area limitata per non consumare troppi dati)" : ""}. Fuori da quest'area la mappa può restare vuota senza connessione.`,
                  });
                } else {
                  checks.push({
                    label: "Mappa attorno alle tappe",
                    ok: false,
                    required: false,
                    detail: "Nessuna tappa con posizione: apri la mappa una volta con la connessione per salvare le zone che guardi.",
                  });
                }
                const verdict = lib.offlineReadiness(checks);
                const state = { at: new Date().toISOString(), ready: verdict.ready, missing: verdict.missing, checks, tiles: plan.urls.length };
                writeJson(`pv-offline-prep:${auth.id}`, state);
                if (fresh.data.canEdit !== false) {
                  const next = { ...current, meta: { ...(current.meta || {}), offlinePrep: { at: state.at, ready: state.ready, missing: state.missing } } };
                  await saveTrip(fresh.auth, next, fresh.data.revision).catch(() => {});
                }
                host.innerHTML = renderState(state, false);
                wire();
                toast(state.ready ? "Pronto: puoi partire senza connessione" : "Preparazione incompleta: guarda cosa manca", state.ready ? "ok" : "warn");
              } catch (err) {
                host.innerHTML = renderState(saved, false) +
                  `<p>Preparazione non riuscita: ${escapeHtml(err.message || "controlla la connessione")}.</p>`;
                wire();
              }
            });
          };
          wire();
        },
      });
    } catch (err) {
      toast(err.message || "Preparazione non disponibile", "err");
    }
  }

  async function downloadSummaryPdf() {
    try {
      const { data } = await loadTrip();
      const trip = data.trip || {};
      const lib = await pvImportLib("offline-ghana.mjs");
      const bytes = lib.buildSimplePdf(lib.summaryLines(trip));
      const name = lib.summaryFileName(trip);
      const file = new File([bytes], name, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: name });
        toast("Riepilogo pronto da salvare o inviare", "ok");
        return;
      }
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Riepilogo scaricato: lo trovi in File, nei Download", "ok");
    } catch (err) {
      if (err?.name === "AbortError") return;
      toast(err.message || "Riepilogo non riuscito", "err");
    }
  }

  async function showSavings() {
    try {
      const { auth, data } = await loadTrip();
      const trip = data.trip || {};
      const lib = await pvImportLib("offline-ghana.mjs");
      const current = trip.meta?.savings || { savedEur: 0, goalEur: trip.meta?.template === "congresso-ghana" ? 2250 : 0, deadline: trip.start || "" };
      const today = new Date().toLocaleDateString("sv-SE");
      const render = (savings) => {
        const p = lib.savingsProgress(savings, today);
        const fmt = (v) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
        return `
          <p class="pv-offline-note">L'importo lo scrivi tu: nessun collegamento con la banca.</p>
          <div class="pv-savings-bar" role="progressbar" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Avanzamento risparmio"><span style="width:${p.pct}%"></span></div>
          <p><strong>${fmt(p.saved)} su ${fmt(p.goal)} (${p.pct}%)</strong><br>
          ${p.done ? "Obiettivo raggiunto. 🎉" : `Mancano ${fmt(p.remaining)}${p.weeksLeft ? ` · circa ${fmt(p.perWeek)} a settimana per ${p.weeksLeft} settimane` : ""}.`}</p>
          <form class="pv-savings-form" id="pv-savings-form">
            <label>Quanto hai messo da parte (€)
              <input name="saved" type="number" inputmode="decimal" min="0" step="1" value="${escapeHtml(String(savings.savedEur ?? 0))}" />
            </label>
            <label>Obiettivo (€)
              <input name="goal" type="number" inputmode="decimal" min="0" step="1" value="${escapeHtml(String(savings.goalEur ?? 0))}" />
            </label>
            <div class="pv-ux-actions">
              <button type="submit" class="pv-ux-primary">Salva</button>
              <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
            </div>
          </form>`;
      };
      openModal("Risparmio", `<div id="pv-savings-body">${render(current)}</div>`, {
        onMount: (body) => {
          const wire = () => {
            body.querySelector("#pv-savings-form")?.addEventListener("submit", async (ev) => {
              ev.preventDefault();
              const form = new FormData(ev.target);
              const savings = {
                savedEur: Math.max(0, Number(form.get("saved")) || 0),
                goalEur: Math.max(0, Number(form.get("goal")) || 0),
                deadline: current.deadline || trip.start || "",
              };
              try {
                const fresh = await loadTrip();
                const next = { ...fresh.data.trip, meta: { ...(fresh.data.trip.meta || {}), savings } };
                await saveTrip(fresh.auth, next, fresh.data.revision);
                body.querySelector("#pv-savings-body").innerHTML = render(savings);
                wire();
              } catch (err) {
                toast(err.message || "Salvataggio non riuscito", "err");
              }
            });
          };
          wire();
        },
      });
    } catch (err) {
      toast(err.message || "Risparmio non disponibile", "err");
    }
  }

  async function exportTripText() {
    try {
      const { data } = await loadTrip();
      const trip = data.trip || {};
      const lines = [
        `Pronti? VIA! — ${trip.title || "Viaggio"}`,
        `${trip.destination || ""}`,
        `${trip.start || ""} → ${trip.end || ""}`,
        "",
        "ITINERARIO",
        ...(trip.stops || []).map(
          (s, i) =>
            `${i + 1}. ${s.day || "da decidere"} — ${s.title || ""}${s.notes ? ` (${s.notes})` : ""}`
        ),
        "",
        "SPESE",
        ...(trip.expenses || []).map((e) => `- ${e.title}: ${(window.ProntiPlatform.expenseAmountCents(e) / 100).toFixed(2)} €`),
        "",
        "NOTE",
        trip.notes || "—",
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(trip.title || "viaggio").replace(/\s+/g, "-").slice(0, 40)}.txt`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("File scaricato", "ok");
    } catch (err) {
      toast(err.message || "Scaricamento non riuscito", "err");
    }
  }

  function maybeOnboarding() {
    const onboard = readJson(ONBOARD_KEY, null);
    if (onboard?.done && onboard?.ver === "20261217l") return;
    if (!document.body.classList.contains("pv-account-ready")) return;
    if (document.getElementById("pv-account-gate") && !document.getElementById("pv-account-gate").hidden) {
      return;
    }
    if (document.querySelector(".pv-ux-modal.pv-open")) return;
    const modal = openModal(
      "Come muoverti in Pronti? VIA!",
      `<div class="pv-onboard-brand">
        <img src="./brand/pronti-via-icona.svg?v=20261229c" alt="" aria-hidden="true">
        <p>Fuori da un viaggio il <strong>menu in basso</strong> ha tre voci: <strong>Inizio</strong>, <strong>Viaggi</strong> e <strong>Altro</strong>. Dentro un viaggio parti da <strong>Panoramica</strong>; le altre sezioni sono nel menu in basso del viaggio.</p>
      </div>
      <div class="pv-onboard-steps">
        <div><span class="pv-onboard-emo" aria-hidden="true">🧳</span><div><strong>I tuoi viaggi</strong>Da Inizio crei un viaggio nuovo o riapri quello in corso. Da Viaggi li vedi tutti.</div></div>
        <div><span class="pv-onboard-emo" aria-hidden="true">🗺</span><div><strong>Itinerario e Mappa</strong>Tappe giorno per giorno. Tocca Mappa per vedere i segnaposti subito.</div></div>
        <div><span class="pv-onboard-emo" aria-hidden="true">💶</span><div><strong>Dividi spese e Budget</strong>Chi ha pagato, chi deve a chi e quanto vuoi spendere: nel menu in basso del viaggio e in Altro → Budget.</div></div>
        <div><span class="pv-onboard-emo" aria-hidden="true">👥</span><div><strong>Gruppo, Lista e Altro</strong>Compagni e inviti, lista di preparazione e documenti nel viaggio; Preventivo, Impostazioni e Profilo in Altro.</div></div>
      </div>
      <div class="pv-ux-actions">
        <button type="button" class="pv-ux-primary" id="pv-ux-onboard-done">Inizia</button>
      </div>`,
      {
        onMount: (body) => {
          body.querySelector("#pv-ux-onboard-done")?.addEventListener("click", () => {
            writeJson(ONBOARD_KEY, { done: true, at: new Date().toISOString(), ver: "20261217l" });
            closeModal();
            if (!tripAuth()) {
              const createBtn = [...document.querySelectorAll("button, a")].find((el) =>
                /nuovo viaggio/i.test((el.textContent || "").trim())
              );
              createBtn?.scrollIntoView?.({ block: "center", behavior: "smooth" });
            }
          });
        },
      }
    );
    // Anche la X (e tocco fuori / Esc) chiude per sempre: closeModal salva done.
    if (modal) modal.dataset.pvOnboard = "1";
  }

  function hookSaveToastsAndRevisions() {
    if (window.__pvUxFetchHooked) return;
    window.__pvUxFetchHooked = true;
    const original = window.fetch.bind(window);
    window.fetch = async (input, init = {}) => {
      const res = await original(input, init);
      try {
        const url = typeof input === "string" ? input : input?.url || "";
        const method = String(init.method || "GET").toUpperCase();
        if (/\/api\/trips\//i.test(url) && (method === "PUT" || method === "PATCH") && res.ok) {
          const data = await res.clone().json().catch(() => null);
          const auth = tripAuth();
          if (auth && data?.trip) {
            pushRevision(auth.id, data.revision, data.trip);
            logActivity(auth.id, "Modifiche salvate");
          }
        }
      } catch {
        /* ignore */
      }
      return res;
    };
  }

  function newImportId(prefix = "imp") {
    try {
      if (crypto.randomUUID) return crypto.randomUUID();
    } catch {
      /* ignore */
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function stripHtmlToText(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = String(html || "");
    return (tmp.textContent || tmp.innerText || "").replace(/\u00a0/g, " ");
  }

  const BOOKING_TYPE_OPTIONS = ["Volo", "Treno", "Alloggio", "Trasporto", "Ristorante", "Traghetto", "Altro"];

  function detectBookingType(line) {
    const s = String(line || "").toLowerCase();
    if (/volo|flight|aereo|aeroporto|boarding|e-?ticket|airline|compagnia aerea|departure flight/.test(s)) return "Volo";
    if (/treno|train|ferrovia|stazione|trenitalia|italo|carrozza/.test(s)) return "Treno";
    if (/traghetto|ferry|nave\b|crociera|imbarco/.test(s)) return "Traghetto";
    if (/hotel|alloggio|albergo|bnb|appartament|airbnb|booking\.com|check-?in|check-?out|soggiorno/.test(s))
      return "Alloggio";
    if (/navetta|transfer|shuttle|taxi|bus|pullman|noleggio|rental|auto(mobile)?|car hire/.test(s)) return "Trasporto";
    if (/ristorante|cena|pranzo|colazione|restaurant|prenotazione tavolo/.test(s)) return "Ristorante";
    return "Altro";
  }

  function extractBookingReference(text) {
    const s = String(text || "");
    const labeled = s.match(
      /(?:\bPNR\b|booking\s*(?:ref(?:erence)?|code|number|id)|codice\s*(?:di\s*)?prenotazione|numero\s*(?:di\s*)?prenotazione|confirmation\s*(?:code|number|no\.?|id)|reservation\s*(?:code|number|id)|record\s*locator|locator)\s*[:#\-–]?\s*([A-Z0-9]{5,12})\b/i
    );
    if (labeled) return labeled[1].toUpperCase();
    const near = s.match(/\b([A-Z0-9]{6})\b(?=[^\n]{0,40}(?:prenotaz|booking|confirm|PNR))/i);
    if (near) return near[1].toUpperCase();
    return "";
  }

  function bookingGuessLabel(booking) {
    const type = String(booking?.type || "Altro");
    const bits = [type];
    if (booking?.reference) bits.push(`rif. ${booking.reference}`);
    if (booking?.date) bits.push(booking.date);
    return `Rilevato: ${bits.join(" · ")}`;
  }

  function bookingDetailFromFields(booking) {
    return [booking?.type, booking?.date, booking?.reference && `Rif. ${booking.reference}`, booking?.checkOut && `out ${booking.checkOut}`]
      .filter(Boolean)
      .join(" · ");
  }

  function makeBookingImportItem({ title, type, date, checkOut, reference, url, notes, guess }) {
    const id = newImportId("book");
    const booking = {
      id,
      title: String(title || "Prenotazione").trim().slice(0, 120),
      type: BOOKING_TYPE_OPTIONS.includes(type) ? type : detectBookingType(`${title} ${notes || ""}`),
      date: String(date || "").slice(0, 32),
      checkOut: String(checkOut || "").slice(0, 32),
      reference: String(reference || "").slice(0, 80),
      url: String(url || "").slice(0, 500),
      notes: String(notes || "").slice(0, 1500),
    };
    return {
      id,
      kind: "booking",
      title: booking.title,
      detail: bookingDetailFromFields(booking),
      guess: guess || bookingGuessLabel(booking),
      payload: { booking },
    };
  }

  function looksLikeBookingDocument(text) {
    const s = String(text || "");
    if (s.trim().length < 40) return false;
    return /(conferma\s*(di\s*)?prenotazione|booking\s*confirmation|reservation\s*confirm|e-?ticket|biglietto\s*(aereo|treno|elettronico)|boarding\s*pass|hotel\s*reservation|voucher|PNR\b|booking\s*reference|codice\s*prenotazione|check-?in\s*date|itinerary\s*receipt|manage\s*(your\s*)?booking)/i.test(
      s
    );
  }

  function prefersDocumentSummary(text) {
    if (!looksLikeBookingDocument(text)) return false;
    const timed = (String(text).match(/\b\d{1,2}[:.]\d{2}\b/g) || []).length;
    const programish = /(programma|sessione|assemblea|giorno\s+\d|itinerario\s*giorno|congresso|convention)/i.test(text);
    if (programish && timed >= 3) return false;
    return true;
  }

  function extractFirstUrl(text) {
    const m = String(text || "").match(/https?:\/\/[^\s)\]>"']+/i);
    return m ? m[0].replace(/[.,;]+$/, "") : "";
  }

  function extractIsoDate(text) {
    const s = String(text || "");
    let m = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = s.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2})\b/);
    if (m) {
      const d = String(m[1]).padStart(2, "0");
      const mo = String(m[2]).padStart(2, "0");
      return `${m[3]}-${mo}-${d}`;
    }
    const months = {
      gennaio: "01",
      febbraio: "02",
      marzo: "03",
      aprile: "04",
      maggio: "05",
      giugno: "06",
      luglio: "07",
      agosto: "08",
      settembre: "09",
      ottobre: "10",
      novembre: "11",
      dicembre: "12",
    };
    m = s.toLowerCase().match(/\b(\d{1,2})\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\s+(20\d{2})\b/);
    if (m) return `${m[3]}-${months[m[2]]}-${String(m[1]).padStart(2, "0")}`;
    return "";
  }

  function extractTime(text) {
    const m = String(text || "").match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
    return m ? `${String(m[1]).padStart(2, "0")}:${m[2]}` : "";
  }

  function parseIcsEvents(text) {
    const items = [];
    const blocks = String(text || "").split(/BEGIN:VEVENT/i).slice(1);
    for (const block of blocks) {
      const body = block.split(/END:VEVENT/i)[0] || "";
      const get = (key) => {
        const re = new RegExp(`^${key}[^:]*:(.*)$`, "im");
        const m = body.match(re);
        return m ? m[1].trim().replace(/\\n/g, " ").replace(/\\,/g, ",") : "";
      };
      const summary = get("SUMMARY") || "Evento";
      const loc = get("LOCATION");
      const desc = get("DESCRIPTION");
      const dtStart = get("DTSTART").replace(/[^0-9T]/g, "");
      let day = "";
      let time = "";
      if (/^\d{8}/.test(dtStart)) {
        day = `${dtStart.slice(0, 4)}-${dtStart.slice(4, 6)}-${dtStart.slice(6, 8)}`;
        if (dtStart.length >= 11) time = `${dtStart.slice(9, 11)}:${dtStart.slice(11, 13) || "00"}`;
      }
      items.push({
        id: newImportId("ics"),
        kind: "stop",
        title: summary.slice(0, 120),
        detail: [day, time, loc].filter(Boolean).join(" · "),
        payload: {
          stop: {
            id: newImportId("stop"),
            title: summary.slice(0, 120),
            day: day || undefined,
            time: time || undefined,
            category: "Visita",
            address: loc || "",
            notes: desc.slice(0, 500),
          },
        },
      });
    }
    return items;
  }

  function parseJsonEventPayload(raw) {
    const items = [];
    let data = raw;
    if (typeof raw === "string") {
      try {
        data = JSON.parse(raw);
      } catch {
        return items;
      }
    }
    if (!data || typeof data !== "object") return items;
    const trip = data.trip || data.trips?.[0]?.trip || data;
    for (const s of trip.stops || []) {
      items.push({
        id: newImportId("json-stop"),
        kind: "stop",
        title: String(s.title || s.name || "Tappa").slice(0, 120),
        detail: [s.day, s.time, s.address].filter(Boolean).join(" · "),
        payload: {
          stop: {
            id: newImportId("stop"),
            title: String(s.title || s.name || "Tappa").slice(0, 120),
            day: s.day || extractIsoDate(String(s.date || "")),
            time: s.time || "",
            category: normalizeStopCategory(s.category || "Visita"),
            address: s.address || "",
            notes: s.notes || "",
            lat: s.lat,
            lng: s.lng,
          },
        },
      });
    }
    for (const b of trip.bookings || []) {
      items.push({
        id: newImportId("json-book"),
        kind: "booking",
        title: String(b.title || b.name || "Prenotazione").slice(0, 120),
        detail: [b.type, b.date || b.checkIn, b.reference].filter(Boolean).join(" · "),
        payload: {
          booking: {
            id: newImportId("book"),
            title: String(b.title || b.name || "Prenotazione").slice(0, 120),
            type: b.type || detectBookingType(b.title || ""),
            date: b.date || b.checkIn || "",
            checkOut: b.checkOut || "",
            reference: b.reference || "",
            url: b.url || "",
            notes: b.notes || "",
          },
        },
      });
    }
    for (const c of trip.checklist || []) {
      const title = String(c.title || c.text || c.label || "").trim();
      if (!title) continue;
      items.push({
        id: newImportId("json-check"),
        kind: "checklist",
        title: title.slice(0, 160),
        detail: "",
        payload: { checklist: { id: newImportId("check"), title: title.slice(0, 160), done: false } },
      });
    }
    for (const d of trip.meta?.preparation?.docs || trip.docs || []) {
      items.push({
        id: newImportId("json-doc"),
        kind: "doc",
        title: String(d.title || d.name || "Documento").slice(0, 120),
        detail: d.url || "",
        payload: {
          doc: {
            id: newImportId("doc"),
            title: String(d.title || d.name || "Documento").slice(0, 120),
            url: d.url || "",
            category: d.category || "Evento",
            day: d.day || "",
            private: false,
          },
        },
      });
    }
    if (trip.notes && String(trip.notes).trim()) {
      items.push({
        id: newImportId("json-note"),
        kind: "note",
        title: "Note evento",
        detail: String(trip.notes).slice(0, 220),
        payload: { note: String(trip.notes).slice(0, 4000) },
      });
    }
    return items;
  }

  function classifyTextLine(line, sectionHint = "") {
    const raw = String(line || "").trim();
    if (!raw || raw.length < 2) return null;
    if (
      /^#{1,6}\s/.test(raw) ||
      /^[A-ZÀ-Ü0-9][A-ZÀ-Ü0-9\s/·\-]{3,}$/.test(raw) ||
      /^(programma|hotel|alloggio|trasporti?|voli?|treni?|checklist|documenti|link|note|itinerario|sessioni|prep(?:arazione)?)\b/i.test(raw)
    ) {
      return { kind: "section", title: raw.replace(/^#+\s*/, "").slice(0, 80) };
    }
    const url = extractFirstUrl(raw);
    const lower = raw.toLowerCase();
    const section = sectionHint.toLowerCase();
    if (url && (/documento|link|modulo|form|hub\.jw|jw\.org|http/.test(lower) || /document|link/.test(section))) {
      return {
        kind: "doc",
        title: raw.replace(url, "").trim().slice(0, 120) || "Link evento",
        detail: url,
        payload: {
          doc: { id: newImportId("doc"), title: (raw.replace(url, "").trim() || "Link evento").slice(0, 120), url, category: "Evento", day: "", private: false },
        },
      };
    }
    if (/^(\s*[-*•]\s*\[[ xX]?\]|\s*TODO[:\s]|da fare[:\s]|checklist)/i.test(raw) || /checklist|preparazione|da portare|da fare/.test(section)) {
      const title = raw.replace(/^(\s*[-*•]\s*\[[ xX]?\]\s*|\s*[-*•]\s*|TODO[:\s]*|da fare[:\s]*)/i, "").slice(0, 160);
      if (!title) return null;
      return {
        kind: "checklist",
        title,
        detail: sectionHint || "",
        payload: { checklist: { id: newImportId("check"), title, done: false } },
      };
    }
    if (
      /hotel|alloggio|volo|treno|transfer|navetta|prenotaz|bigliett|check-?in|check-?out|flight|train|traghetto|ferry|noleggio/i.test(
        raw
      ) ||
      /hotel|trasporto|volo|alloggio|prenot/.test(section)
    ) {
      const type = detectBookingType(`${section} ${raw}`);
      const reference = extractBookingReference(raw);
      const date = extractIsoDate(raw);
      const booking = {
        id: newImportId("book"),
        title: raw.slice(0, 120),
        type,
        date,
        reference,
        url: url || "",
        notes: [sectionHint, extractTime(raw) && `Ore ${extractTime(raw)}`].filter(Boolean).join(" · "),
      };
      return {
        kind: "booking",
        title: booking.title,
        detail: bookingDetailFromFields(booking),
        guess: bookingGuessLabel(booking),
        payload: { booking },
      };
    }
    if (
      /programma|sessione|assemblea|giorno|itinerario|orario|venue|luogo|congresso|convention|evento|attivit|activity|agenda|schedule|elenco|hub\.jw|jw\s*hub/.test(
        section
      ) ||
      extractTime(raw) ||
      extractIsoDate(raw)
    ) {
      return {
        kind: "stop",
        title: raw.slice(0, 120),
        detail: [extractIsoDate(raw), extractTime(raw), sectionHint].filter(Boolean).join(" · "),
        payload: {
          stop: {
            id: newImportId("stop"),
            title: raw.slice(0, 120),
            day: extractIsoDate(raw) || undefined,
            time: extractTime(raw) || undefined,
            category: /cibo|pranzo|cena|colazione/i.test(raw) ? "Cibo" : /trasporto|transfer|navetta/i.test(raw) ? "Trasporto" : "Visita",
            address: "",
            notes: sectionHint || "",
          },
        },
      };
    }
    if (url) {
      return {
        kind: "doc",
        title: (raw.replace(url, "").trim() || "Link").slice(0, 120),
        detail: url,
        payload: {
          doc: { id: newImportId("doc"), title: (raw.replace(url, "").trim() || "Link").slice(0, 120), url, category: "Evento", day: "", private: false },
        },
      };
    }
    if (raw.length >= 12) {
      return {
        kind: "note",
        title: raw.slice(0, 80),
        detail: sectionHint || "Nota",
        payload: { note: raw.slice(0, 800) },
      };
    }
    return null;
  }

  function looksLikeActivitySchedule(sourceName = "", sample = "") {
    return /attivit|activity|agenda|schedule|programma|itinerario|elenco|congresso|convention|hub\.jw|jw\s*hub|sessioni?|orari/i.test(
      `${sourceName} ${String(sample || "").slice(0, 280)}`
    );
  }

  function parseEventImportText(input, { sourceName = "" } = {}) {
    const text = String(input || "").replace(/^\uFEFF/, "");
    if (!text.trim()) return [];
    if (/BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(text)) return parseIcsEvents(text);
    const trimmed = text.trim();
    if (/^[\[{]/.test(trimmed)) {
      const jsonItems = parseJsonEventPayload(trimmed);
      if (jsonItems.length) return jsonItems;
    }
    let body = text;
    if (/<\/?[a-z][\s\S]*>/i.test(text) && text.length > 40) body = stripHtmlToText(text);
    const docSummary = prefersDocumentSummary(body) ? summarizeBookingDocument(body, "") : null;
    if (docSummary?.length) return docSummary;
    const lines = body
      .split(/\r?\n/)
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const activityLike = looksLikeActivitySchedule(sourceName, body);
    const items = [];
    let section = activityLike ? `Programma · ${sourceName || "Evento"}` : sourceName || "Evento";
    const seen = new Set();
    for (const line of lines) {
      const classified = classifyTextLine(line, section);
      if (!classified) continue;
      if (classified.kind === "section") {
        section = classified.title;
        continue;
      }
      const key = `${classified.kind}|${classified.title}|${classified.detail || ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        id: newImportId("line"),
        kind: classified.kind,
        title: classified.title,
        detail: classified.detail || "",
        payload: classified.payload,
        source: sourceName || undefined,
      });
    }
    // If almost nothing matched as structured, keep meaningful lines as stops/checklist/notes
    if (items.length < 2) {
      for (const line of lines.slice(0, 40)) {
        if (line.length < 8) continue;
        const preferStop = activityLike || extractTime(line) || extractIsoDate(line);
        const kind = preferStop ? "stop" : /^-|•|\*/.test(line) ? "checklist" : "note";
        const title = line.replace(/^[-•*]\s*/, "").slice(0, 160);
        const key = `${kind}|${title}`;
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({
          id: newImportId("fallback"),
          kind,
          title,
          detail: preferStop ? "Attività da programma" : "Importo libero",
          source: sourceName || undefined,
          payload:
            kind === "stop"
              ? {
                  stop: {
                    id: newImportId("stop"),
                    title,
                    day: extractIsoDate(line) || undefined,
                    time: extractTime(line) || undefined,
                    category: "Visita",
                    address: "",
                    notes: "",
                  },
                }
              : kind === "checklist"
                ? { checklist: { id: newImportId("check"), title, done: false } }
                : { note: line.slice(0, 800) },
        });
      }
    }
    // Activity/schedule PDFs: promote leftover notes to itinerary stops
    const noteCount = items.filter((it) => it.kind === "note").length;
    if (activityLike && noteCount && noteCount >= Math.max(2, Math.ceil(items.length * 0.5))) {
      return items
        .map((it) => {
          if (it.kind !== "note") return it;
          const title = String(it.title || "").slice(0, 120);
          return {
            ...it,
            kind: "stop",
            detail: it.detail || "Attività da programma",
            guess: "Rilevato: elenco attività → Itinerario",
            payload: {
              stop: {
                id: it.id,
                title,
                day: extractIsoDate(String(it.payload?.note || title)) || undefined,
                time: extractTime(String(it.payload?.note || title)) || undefined,
                category: "Visita",
                address: "",
                notes: String(it.payload?.note || "").slice(0, 800),
              },
            },
          };
        })
        .slice(0, 120);
    }
    return items.slice(0, 120);
  }

  function summarizeHotelVoucher(text, kind) {
    if (!/(hotel reservation|hotel name|nome (?:hotel|struttura)|conferma di prenotazione|booking\.com|airbnb|alloggio confermato)/i.test(text))
      return null;
    if (/(boarding\s*pass|e-?ticket|flight\s*(?:number|confirmation)|numero\s*volo)/i.test(text) && !/(hotel|alloggio|check-?out)/i.test(text))
      return null;
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const title =
      text.match(/(?:hotel name|nome (?:hotel|struttura)|struttura|property)\s*:[ \t]*([^\n:]+)/i)?.[1]?.trim() ||
      lines.find((line) => /^(?!.*(?:form|code|address|phone|name|mail|reservation|web))[^:]{3,90}\bhotel$/i.test(line)) ||
      text.match(/\b(?:Hotel|Albergo|Resort|Apart(?:ment|hotel)?)\s+([A-ZÀ-Ü][^,\n]{2,60})/)?.[0];
    if (!title) return null;
    const datePattern = /(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?:[ \t]+(\d{1,2}:\d{2}))?/g;
    const pair = text.match(/\b\d{2}[./]\d{2}[./](?:\d{4}|\d{2})\s+\d{2}:\d{2}\s+\d{2}[./]\d{2}[./](?:\d{4}|\d{2})\s+\d{2}:\d{2}/);
    const dates =
      pair && /check[ -]?in date\s+check[ -]?out date/i.test(text)
        ? [...pair[0].matchAll(datePattern)]
        : ["in", "out"].map((key) => {
            const line = lines.find((value) => new RegExp("check[ -]?" + key + "\\b", "i").test(value) && /\d/.test(value));
            return line && [...line.matchAll(datePattern)][0];
          });
    const [arrival, departure] = dates;
    const arrivalIso = arrival ? [arrival[3].padStart(4, "20"), arrival[2].padStart(2, "0"), arrival[1].padStart(2, "0")].join("-") : extractIsoDate(text);
    const departureIso = departure
      ? [departure[3].padStart(4, "20"), departure[2].padStart(2, "0"), departure[1].padStart(2, "0")].join("-")
      : "";
    if (!arrivalIso) return null;
    const room = text.match(/\b\d+\s+(SINGLE|DOUBLE|TWIN|TRIPLE)\s+(\d+)(?:\.0)?\s+NIGHTS?(?:\s*-\s*(\d+)\s+Breakfast)?/i);
    const address =
      text.match(/Hotel Address[ \t]*:[ \t]*([^\n:]+)/i)?.[1]?.trim() ||
      text.match(/\n([^\n]+\b(?:CD\.|CADDESI|STREET|ROAD|VIA|PIAZZA))\n([^\n]+)/i)?.slice(1).join(" ");
    const reference = extractBookingReference(text);
    const notes = [
      arrival && `Check-in ${arrival[0]}`,
      departure && `Check-out ${departure[0]}`,
      address,
      room &&
        ({ SINGLE: "Camera singola", DOUBLE: "Camera doppia", TWIN: "Camera doppia con letti singoli", TRIPLE: "Camera tripla" })[
          room[1].toUpperCase()
        ],
      room?.[3] && "Colazione inclusa",
    ]
      .filter(Boolean)
      .join(" · ");
    const item = makeBookingImportItem({
      title: String(title).slice(0, 120),
      type: "Alloggio",
      date: arrivalIso,
      checkOut: departureIso,
      reference,
      url: extractFirstUrl(text),
      notes,
      guess: "Rilevato: conferma alloggio / hotel",
    });
    if (kind === "note") {
      return [{ id: item.id, kind: "note", title: item.title, detail: notes, payload: { note: `${item.title}\n${notes}` } }];
    }
    if (kind === "stop") {
      return [
        {
          id: item.id,
          kind: "stop",
          title: item.title,
          detail: notes,
          payload: {
            stop: {
              id: item.id,
              title: item.title,
              day: arrivalIso,
              time: arrival?.[4] || extractTime(text) || undefined,
              address: address || "",
              notes,
              category: "Alloggio",
            },
          },
        },
      ];
    }
    return [item];
  }

  function summarizeFlightDocument(text, kind) {
    if (!/(volo|flight|boarding|e-?ticket|airline|aeroporto|departure|arrivo\s*volo|partenza\s*volo|numero\s*volo|compagnia aerea)/i.test(text))
      return null;
    if (/(hotel reservation|check-?out date|hotel name)/i.test(text) && !/(flight|volo|boarding|e-?ticket)/i.test(text)) return null;
    const flight =
      text.match(/\b(?:flight|volo|n(?:umero)?\.?\s*volo)\s*[:#]?\s*([A-Z]{2})\s?[-]?(\d{2,4})\b/i) ||
      text.match(/\b([A-Z]{2})\s?(\d{3,4})\b/);
    const route =
      text.match(/\b([A-Z]{3})\s*(?:[-–—>]|to|→|\/)\s*([A-Z]{3})\b/) ||
      text.match(/(?:da|from|partenza)\s*[:\s]+([A-Za-zÀ-ÿ .'-]{3,40})\s+(?:a|to|arrivo|→)\s*[:\s]+([A-Za-zÀ-ÿ .'-]{3,40})/i);
    const airline =
      text.match(/(?:airline|compagnia(?:\s*aerea)?)\s*[:#]?\s*([^\n,]{2,40})/i)?.[1]?.trim() ||
      text.match(/\b(Ryanair|easyJet|ITA Airways|Alitalia|Lufthansa|British Airways|Air France|KLM|Wizz\s*Air|Vueling|Emirates|Qatar|Turkish Airlines|Swiss|Austrian)\b/i)?.[1];
    const reference = extractBookingReference(text);
    const date = extractIsoDate(text);
    const time = extractTime(text);
    const title = [
      airline || (flight ? `Volo ${flight[1].toUpperCase()}${flight[2]}` : "Volo"),
      route ? `${route[1].trim()} → ${route[2].trim()}` : "",
    ]
      .filter(Boolean)
      .join(" ")
      .slice(0, 120);
    if (!reference && !flight && !route && !/(e-?ticket|boarding\s*pass|booking\s*confirmation)/i.test(text)) return null;
    const notes = [
      flight && `Volo ${flight[1].toUpperCase()}${flight[2]}`,
      time && `Partenza ${time}`,
      airline && !title.includes(airline) && airline,
    ]
      .filter(Boolean)
      .join(" · ");
    const item = makeBookingImportItem({
      title: title || "Volo",
      type: "Volo",
      date,
      reference: reference || (flight ? `${flight[1].toUpperCase()}${flight[2]}` : ""),
      url: extractFirstUrl(text),
      notes,
      guess: "Rilevato: biglietto / conferma volo",
    });
    if (kind && kind !== "booking") return null;
    return [item];
  }

  function summarizeTrainDocument(text, kind) {
    if (!/(treno|train\s*ticket|trenitalia|italo|biglietto\s*treno|carrozza|posto\s*\d|stazione\s*(di\s*)?(partenza|arrivo))/i.test(text))
      return null;
    const trainNo = text.match(/\b(?:treno|train)\s*[:#]?\s*([A-Z]{0,3}\d{2,5})\b/i)?.[1];
    const route =
      text.match(/(?:da|from|partenza)\s*[:\s]+([A-Za-zÀ-ÿ .'-]{3,40})\s+(?:a|to|arrivo|→)\s*[:\s]+([A-Za-zÀ-ÿ .'-]{3,40})/i) ||
      text.match(/\b([A-ZÀ-Ü][A-Za-zÀ-ÿ .'-]{2,30})\s*(?:[-–—>]|→)\s*([A-ZÀ-Ü][A-Za-zÀ-ÿ .'-]{2,30})\b/);
    const reference = extractBookingReference(text) || text.match(/\b(?:PNR|codice)\s*[:#]?\s*([A-Z0-9]{5,12})\b/i)?.[1]?.toUpperCase() || "";
    const date = extractIsoDate(text);
    const time = extractTime(text);
    const carrier = /italo/i.test(text) ? "Italo" : /trenitalia|frecciarossa|frecciargento|intercity/i.test(text) ? "Trenitalia" : "Treno";
    const title = [carrier, route ? `${route[1].trim()} → ${route[2].trim()}` : trainNo ? `Treno ${trainNo}` : ""].filter(Boolean).join(" ").slice(0, 120);
    const notes = [trainNo && `Treno ${trainNo}`, time && `Partenza ${time}`].filter(Boolean).join(" · ");
    const item = makeBookingImportItem({
      title: title || "Treno",
      type: "Treno",
      date,
      reference,
      url: extractFirstUrl(text),
      notes,
      guess: "Rilevato: biglietto treno",
    });
    if (kind && kind !== "booking") return null;
    return [item];
  }

  function summarizeTransportDocument(text, kind) {
    if (!/(transfer|navetta|shuttle|noleggio|rental\s*car|car\s*hire|taxi\s*prenot|pick-?up|consegna\s*auto)/i.test(text)) return null;
    if (/(hotel reservation|boarding\s*pass|e-?ticket\s*flight)/i.test(text)) return null;
    const reference = extractBookingReference(text);
    const date = extractIsoDate(text);
    const company =
      text.match(/(?:societ[aà]|company|fornitore|provider)\s*[:#]?\s*([^\n,]{2,40})/i)?.[1]?.trim() ||
      text.match(/\b(Hertz|Avis|Europcar|Sixt|Budget|Enterprise|Drivy|Enjoy)\b/i)?.[1] ||
      "Transfer / noleggio";
    const notes = [extractTime(text) && `Orario ${extractTime(text)}`, text.match(/(?:pick-?up|ritiro|consegna)[^\n]{0,60}/i)?.[0]].filter(Boolean).join(" · ");
    const item = makeBookingImportItem({
      title: company.slice(0, 120),
      type: "Trasporto",
      date,
      reference,
      url: extractFirstUrl(text),
      notes,
      guess: "Rilevato: transfer / noleggio",
    });
    if (kind && kind !== "booking") return null;
    return [item];
  }

  function summarizeGenericBooking(text, kind) {
    if (!looksLikeBookingDocument(text)) return null;
    const type = detectBookingType(text);
    const reference = extractBookingReference(text);
    const date = extractIsoDate(text);
    const lines = String(text)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 4 && l.length <= 90 && !/^(dear|gentile|ciao|hello|https?:)/i.test(l));
    const title =
      text.match(/(?:titolo|summary|evento|event|servizio|service|struttura|merchant)\s*[:#]\s*([^\n]{3,80})/i)?.[1]?.trim() ||
      lines.find((l) => !/(conferma|confirmation|prenotazione|booking|reservation|codice|reference|PNR|data|date)/i.test(l)) ||
      `${type} importato`;
    const item = makeBookingImportItem({
      title: String(title).slice(0, 120),
      type,
      date,
      reference,
      url: extractFirstUrl(text),
      notes: lines.slice(0, 4).join(" · ").slice(0, 500),
      guess: `Rilevato: documento di prenotazione (${type})`,
    });
    if (kind && kind !== "booking" && kind !== "") return null;
    return [item];
  }

  function summarizeBookingDocument(text, kind) {
    const raw = String(text || "");
    if (raw.trim().length < 40) return null;
    return (
      summarizeHotelVoucher(raw, kind) ||
      summarizeFlightDocument(raw, kind) ||
      summarizeTrainDocument(raw, kind) ||
      summarizeTransportDocument(raw, kind) ||
      (prefersDocumentSummary(raw) ? summarizeGenericBooking(raw, kind) : null)
    );
  }

  async function readImportFile(file, kind) {
    const name = String(file?.name || "file");
    const lower = name.toLowerCase();
    if (lower.endsWith(".pdf") || file.type === "application/pdf") {
      const { readEventPdf } = await pvImportEventPdf();
      const text = await readEventPdf(file);
      return summarizeBookingDocument(text, kind) || parseEventImportText(text, { sourceName: name });
    }
    const text = await file.text();
    if (lower.endsWith(".json")) {
      const items = parseJsonEventPayload(text);
      return items.length ? items : parseEventImportText(text, { sourceName: name });
    }
    if (lower.endsWith(".ics")) return parseIcsEvents(text);
    if (lower.endsWith(".html") || lower.endsWith(".htm")) {
      const plain = stripHtmlToText(text);
      return summarizeBookingDocument(plain, kind) || parseEventImportText(plain, { sourceName: name });
    }
    if (lower.endsWith(".csv")) {
      // Prefer "date,title,notes" rows; otherwise treat as plain text.
      const rows = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (rows.length > 1 && /,|;/.test(rows[0])) {
        const items = [];
        for (const row of rows.slice(1)) {
          const cols = row.split(/[,;]/).map((c) => c.replace(/^"|"$/g, "").trim());
          if (cols.length < 2) continue;
          const day = extractIsoDate(cols[0]) || cols[0];
          const title = cols[1] || "Voce";
          items.push({
            id: newImportId("csv"),
            kind: "stop",
            title: title.slice(0, 120),
            detail: [day, cols[2] || ""].filter(Boolean).join(" · "),
            payload: {
              stop: {
                id: newImportId("stop"),
                title: title.slice(0, 120),
                day: extractIsoDate(cols[0]) || undefined,
                time: extractTime(cols[0]) || extractTime(cols[2] || "") || undefined,
                category: "Visita",
                address: "",
                notes: cols.slice(2).join(" · ").slice(0, 400),
              },
            },
          });
        }
        if (items.length) return items;
      }
    }
    return summarizeBookingDocument(text, kind) || parseEventImportText(text, { sourceName: name });
  }

  async function loadTripByAuth(auth) {
    const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
      headers: { Authorization: `Bearer ${auth.key}` },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Viaggio non disponibile");
    return { auth, data };
  }

  function applyImportItemsToTrip(trip, selectedItems, { replaceMeta = false } = {}) {
    const next = JSON.parse(JSON.stringify(trip || {}));
    next.stops = Array.isArray(next.stops) ? next.stops : [];
    next.bookings = Array.isArray(next.bookings) ? next.bookings : [];
    next.checklist = Array.isArray(next.checklist) ? next.checklist : [];
    next.meta = next.meta && typeof next.meta === "object" ? next.meta : {};
    next.meta.preparation = next.meta.preparation && typeof next.meta.preparation === "object" ? next.meta.preparation : {};
    next.meta.preparation.docs = Array.isArray(next.meta.preparation.docs) ? next.meta.preparation.docs : [];
    next.meta.preparation.departureChecklist = Array.isArray(next.meta.preparation.departureChecklist)
      ? next.meta.preparation.departureChecklist
      : [];
    const notesExtra = [];
    const counts = { stop: 0, booking: 0, checklist: 0, doc: 0, note: 0, skipped: 0 };
    const stopKeys = new Set(next.stops.map((s) => String(s.title || "").trim().toLowerCase()));
    const bookKeys = new Set(next.bookings.map((b) => String(b.title || "").trim().toLowerCase()));
    const checkKeys = new Set(next.checklist.map((c) => String(c.title || c.text || c.label || "").trim().toLowerCase()));
    const docKeys = new Set(next.meta.preparation.docs.map((d) => `${d.title}|${d.url}`.toLowerCase()));

    for (const item of selectedItems) {
      if (item.kind === "stop" && item.payload?.stop) {
        const key = String(item.payload.stop.title || "").trim().toLowerCase();
        if (key && stopKeys.has(key)) {
          counts.skipped += 1;
          continue;
        }
        next.stops.push(item.payload.stop);
        if (key) stopKeys.add(key);
        counts.stop += 1;
      } else if (item.kind === "booking" && item.payload?.booking) {
        const key = String(item.payload.booking.title || "").trim().toLowerCase();
        if (key && bookKeys.has(key)) {
          counts.skipped += 1;
          continue;
        }
        next.bookings.push(item.payload.booking);
        if (key) bookKeys.add(key);
        counts.booking += 1;
      } else if (item.kind === "checklist" && item.payload?.checklist) {
        const title = item.payload.checklist.title;
        const key = String(title || "").trim().toLowerCase();
        if (key && checkKeys.has(key)) {
          counts.skipped += 1;
          continue;
        }
        next.checklist.push(item.payload.checklist);
        if (key) checkKeys.add(key);
        counts.checklist += 1;
        if (!next.meta.preparation.departureChecklist.some((c) => String(c.label || "").toLowerCase() === key)) {
          next.meta.preparation.departureChecklist.push({ id: newImportId("dep"), label: title, done: false });
        }
      } else if (item.kind === "doc" && item.payload?.doc) {
        const key = `${item.payload.doc.title}|${item.payload.doc.url}`.toLowerCase();
        if (docKeys.has(key)) {
          counts.skipped += 1;
          continue;
        }
        next.meta.preparation.docs.unshift(item.payload.doc);
        docKeys.add(key);
        counts.doc += 1;
      } else if (item.kind === "note" && item.payload?.note) {
        notesExtra.push(item.payload.note);
        counts.note += 1;
      }
    }
    if (notesExtra.length) {
      const block = ["", "— Import evento —", ...notesExtra].join("\n").trim();
      next.notes = next.notes ? `${String(next.notes).trim()}\n\n${block}` : block;
    }

    // Sort stops by day/time when possible so Itinerario is immediately usable
    next.stops.sort((a, b) => {
      const da = `${a.day || "9999-99-99"}T${a.time || "99:99"}`;
      const db = `${b.day || "9999-99-99"}T${b.time || "99:99"}`;
      return da.localeCompare(db);
    });

    const history = Array.isArray(next.meta.eventImportHistory) ? next.meta.eventImportHistory : [];
    history.unshift({ at: new Date().toISOString(), counts, added: selectedItems.length });
    next.meta.eventImportHistory = history.slice(0, 12);
    next.meta.eventImport = {
      at: new Date().toISOString(),
      counts,
      source: "paste-or-files",
      ...(replaceMeta ? { createdWithImport: true } : {}),
    };
    sanitizeTripCategories(next);
    next.stops = next.stops.slice(0, 400);
    next.bookings = next.bookings.slice(0, 200);
    next.checklist = next.checklist.slice(0, 300);
    next.meta.preparation.docs = next.meta.preparation.docs.slice(0, 100);
    return { trip: next, counts };
  }

  function inferTripSeedFromItems(items) {
    const dates = [];
    let destination = "";
    let title = "";
    for (const it of items) {
      const day = it.payload?.stop?.day || it.payload?.booking?.date || extractIsoDate(`${it.title} ${it.detail || ""}`);
      if (day) dates.push(day);
      if (!destination) {
        const blob = `${it.title} ${it.detail || ""} ${it.payload?.stop?.address || ""}`;
        const m = blob.match(/\b(?:a|in|presso)\s+([A-ZÀ-Ü][\wÀ-ü'’\- ]{2,40})/);
        if (m) destination = m[1].trim();
        else if (/roma|milano|parigi|madrid|lisbona|vienna|berlino|londra|tokyo|oslo|reykjav/i.test(blob)) {
          destination = blob.match(/roma|milano|parigi|madrid|lisbona|vienna|berlino|londra|tokyo|oslo|reykjavik?/i)?.[0] || "";
          if (destination) destination = destination[0].toUpperCase() + destination.slice(1).toLowerCase();
        }
      }
      if (!title && it.kind === "stop" && /congresso|convention|assemblea|evento/i.test(it.title)) {
        title = it.title.slice(0, 80);
      }
    }
    dates.sort();
    const start = dates[0] || "";
    const end = dates.length > 1 ? dates[dates.length - 1] : start;
    return {
      title: title || (destination ? `Congresso · ${destination}` : "Congresso / evento"),
      destination: destination || "Da definire",
      start: start || new Date().toISOString().slice(0, 10),
      end: end || start || new Date().toISOString().slice(0, 10),
      budget: 0,
      members: [],
      stops: [],
      bookings: [],
      expenses: [],
      transfers: [],
      checklist: [],
      notes: "Creato con import evento.",
    };
  }

  async function createTripForImport(seed) {
    const account = (() => {
      try {
        const a = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
        const name = String(a?.user?.displayName || a?.user?.username || "").trim();
        return name ? [{ id: newImportId("m"), name }] : [{ id: newImportId("m"), name: "Viaggiatore" }];
      } catch {
        return [{ id: newImportId("m"), name: "Viaggiatore" }];
      }
    })();
    const body = { ...seed, members: seed.members?.length ? seed.members : account };
    const res = await fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Creazione viaggio non riuscita");
    const auth = { id: data.id, key: data.key };
    if (!auth.id || !auth.key) throw new Error("Risposta creazione incompleta");
    // Keep recent links in sync for chooser / home cards
    const recent = readRecentLinks();
    recent.unshift({
      id: auth.id,
      key: auth.key,
      title: data.trip?.title || body.title,
      destination: data.trip?.destination || body.destination,
      start: data.trip?.start || body.start,
      end: data.trip?.end || body.end,
    });
    writeRecentLinks(recent);
    writeJson(`viavia-trip-card-meta:${auth.id}`, {
      title: data.trip?.title || body.title,
      destination: data.trip?.destination || body.destination,
      start: data.trip?.start || body.start,
      end: data.trip?.end || body.end,
      local: Boolean(data.local),
    });
    return { auth, data };
  }

  function kindLabel(kind) {
    if (kind === "stop") return "📍 Tappa → Itinerario";
    if (kind === "booking") return "🎫 Prenotazione → Prenotazioni";
    if (kind === "checklist") return "✅ Lista → Lista / Preparazione";
    if (kind === "doc") return "🔗 Documento → Preparazione in Gruppo";
    if (kind === "note") return "📝 Nota → Note viaggio";
    return kind;
  }

  function sectionForKind(kind) {
    if (kind === "stop") return { id: "stop", title: "Itinerario (tappe)", hint: "Visibili nella tab Itinerario" };
    if (kind === "booking") return { id: "booking", title: "Prenotazioni", hint: "Hotel, voli, transfer…" };
    if (kind === "checklist") return { id: "checklist", title: "Lista", hint: "Anche in Gruppo · Preparazione" };
    if (kind === "doc") return { id: "doc", title: "Documenti e link", hint: "Gruppo · Preparazione" };
    if (kind === "note") return { id: "note", title: "Note", hint: "Note del viaggio" };
    return { id: kind, title: kind, hint: "" };
  }

  function renderBookingEditFields(it, open) {
    const b = it.payload?.booking || {};
    const typeOpts = BOOKING_TYPE_OPTIONS.map(
      (t) => `<option value="${escapeHtml(t)}" ${b.type === t ? "selected" : ""}>${escapeHtml(t)}</option>`
    ).join("");
    return `<details class="pv-imp-edit" data-imp-edit="${escapeHtml(it.id)}" ${open ? "open" : ""}>
      <summary>Modifica prima di inserire</summary>
      <div class="pv-imp-edit-grid">
        <label>Titolo<input name="title" type="text" value="${escapeHtml(b.title || it.title || "")}" maxlength="120" /></label>
        <label>Tipo<select name="type">${typeOpts}</select></label>
        <label>Data<input name="date" type="text" value="${escapeHtml(b.date || "")}" placeholder="AAAA-MM-GG" /></label>
        <label>Check-out<input name="checkOut" type="text" value="${escapeHtml(b.checkOut || "")}" placeholder="opzionale" /></label>
        <label>Riferimento / PNR<input name="reference" type="text" value="${escapeHtml(b.reference || "")}" maxlength="80" /></label>
        <label>Link<input name="url" type="url" value="${escapeHtml(b.url || "")}" placeholder="https://…" /></label>
        <label>Note<textarea name="notes" maxlength="1500">${escapeHtml(b.notes || "")}</textarea></label>
      </div>
    </details>`;
  }

  function renderStopEditFields(it, open) {
    const s = it.payload?.stop || {};
    return `<details class="pv-imp-edit" data-imp-edit="${escapeHtml(it.id)}" ${open ? "open" : ""}>
      <summary>Modifica prima di inserire</summary>
      <div class="pv-imp-edit-grid">
        <label>Titolo<input name="title" type="text" value="${escapeHtml(s.title || it.title || "")}" maxlength="120" /></label>
        <label>Giorno<input name="day" type="text" value="${escapeHtml(s.day || "")}" placeholder="AAAA-MM-GG" /></label>
        <label>Ora<input name="time" type="text" value="${escapeHtml(s.time || "")}" placeholder="HH:MM" /></label>
        <label>Indirizzo<input name="address" type="text" value="${escapeHtml(s.address || "")}" /></label>
        <label>Note<textarea name="notes" maxlength="800">${escapeHtml(s.notes || "")}</textarea></label>
      </div>
    </details>`;
  }

  function renderImportItems(items, section) {
    if (!items.length) {
      return `<p class="pv-import-count">Nessuna voce riconosciuta. Aggiungi altro testo o altri file, poi analizza di nuovo.</p>`;
    }
    const order = ["stop", "booking", "checklist", "doc", "note"];
    const groups = order
      .map((kind) => ({ kind, items: items.filter((i) => i.kind === kind) }))
      .filter((g) => g.items.length);
    const preferOpen = !!(section && (section.kind === "booking" || section.kind === "stop"));
    return `<p class="pv-import-count">${items.length} voci trovate — controlla il tipo rilevato, modifica se serve, poi inserisci.</p>
      ${section ? "" : `<div class="pv-import-map">
        <div><strong>📍 Tappe</strong> → Itinerario</div>
        <div><strong>🎫 Prenotazioni</strong> → Prenotazioni</div>
        <div><strong>✅ Lista</strong> → Lista + Preparazione in Gruppo</div>
        <div><strong>🔗 Documenti</strong> → Gruppo · Preparazione</div>
        <div><strong>📝 Note</strong> → Note del viaggio</div>
      </div>`}
      <div class="pv-import-toolbar">
        <button type="button" class="pv-ux-ghost" data-imp-all>Seleziona tutte</button>
        <button type="button" class="pv-ux-ghost" data-imp-none>Deseleziona</button>
      </div>
      ${groups
        .map((g) => {
          const sec = sectionForKind(g.kind);
          return `<div class="pv-import-group" data-kind="${escapeHtml(g.kind)}">
            <h4>${escapeHtml(sec.title)} · ${g.items.length} <span style="font-weight:500;text-transform:none;letter-spacing:0">— ${escapeHtml(sec.hint)}</span></h4>
            <div class="pv-import-items">${g.items
              .map((it) => {
                const openEdit = preferOpen || it.kind === "booking";
                const edit =
                  it.kind === "booking"
                    ? renderBookingEditFields(it, openEdit)
                    : it.kind === "stop"
                      ? renderStopEditFields(it, preferOpen)
                      : "";
                return `<div class="pv-import-item">
                  <input type="checkbox" data-imp-id="${escapeHtml(it.id)}" checked />
                  <div>
                    <div class="kind ${escapeHtml(it.kind)}">${escapeHtml(kindLabel(it.kind))}</div>
                    <div class="title" data-imp-title="${escapeHtml(it.id)}">${escapeHtml(it.title)}</div>
                    ${it.guess ? `<div class="pv-imp-guess">${escapeHtml(it.guess)}</div>` : ""}
                    ${it.detail ? `<div class="detail">${escapeHtml(it.detail)}</div>` : ""}
                    ${it.source ? `<div class="detail">da ${escapeHtml(it.source)}</div>` : ""}
                    ${edit}
                  </div>
                </div>`;
              })
              .join("")}</div>
          </div>`;
        })
        .join("")}`;
  }

  function syncImportEditsFromDom(root, items) {
    if (!root || !Array.isArray(items)) return items;
    for (const it of items) {
      const box = root.querySelector(`[data-imp-edit="${CSS.escape(it.id)}"]`);
      if (!box) continue;
      const val = (name) => String(box.querySelector(`[name="${name}"]`)?.value || "").trim();
      if (it.kind === "booking" && it.payload?.booking) {
        const booking = {
          ...it.payload.booking,
          title: val("title").slice(0, 120) || it.payload.booking.title,
          type: BOOKING_TYPE_OPTIONS.includes(val("type")) ? val("type") : it.payload.booking.type || "Altro",
          date: val("date").slice(0, 32),
          checkOut: val("checkOut").slice(0, 32),
          reference: val("reference").slice(0, 80),
          url: val("url").slice(0, 500),
          notes: val("notes").slice(0, 1500),
        };
        it.payload.booking = booking;
        it.title = booking.title;
        it.detail = bookingDetailFromFields(booking);
        it.guess = bookingGuessLabel(booking);
        const titleEl = root.querySelector(`[data-imp-title="${CSS.escape(it.id)}"]`);
        if (titleEl) titleEl.textContent = booking.title;
      } else if (it.kind === "stop" && it.payload?.stop) {
        const stop = {
          ...it.payload.stop,
          title: val("title").slice(0, 120) || it.payload.stop.title,
          day: val("day").slice(0, 32) || undefined,
          time: val("time").slice(0, 16) || undefined,
          address: val("address").slice(0, 200),
          notes: val("notes").slice(0, 800),
        };
        it.payload.stop = stop;
        it.title = stop.title;
        it.detail = [stop.day, stop.time, stop.address].filter(Boolean).join(" · ");
        const titleEl = root.querySelector(`[data-imp-title="${CSS.escape(it.id)}"]`);
        if (titleEl) titleEl.textContent = stop.title;
      }
    }
    return items;
  }

  function mergeImportItems(list) {
    const merged = [];
    const seen = new Set();
    for (const it of list) {
      const key = `${it.kind}|${String(it.title || "").trim().toLowerCase()}|${it.detail || ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(it);
    }
    return merged.slice(0, 200);
  }

  function showImportDoneSummary(counts, auth) {
    const rows = [
      counts.stop && `📍 <strong>${counts.stop}</strong> tappe in Itinerario`,
      counts.booking && `🎫 <strong>${counts.booking}</strong> prenotazioni`,
      counts.checklist && `✅ <strong>${counts.checklist}</strong> voci della lista`,
      counts.doc && `🔗 <strong>${counts.doc}</strong> documenti in Preparazione in Gruppo`,
      counts.note && `📝 <strong>${counts.note}</strong> note`,
      counts.skipped && `↷ ${counts.skipped} già presenti (saltate)`,
    ].filter(Boolean);
    openModal(
      "Caricamento completato",
      `<div class="pv-import-hint"><strong>Pronto da consultare</strong>Apri le sezioni dell’app: i contenuti sono già al posto giusto.</div>
       <ul class="pv-ux-list">${rows.map((r) => `<li>${r}</li>`).join("") || "<li>Nessuna nuova voce.</li>"}</ul>
       <div class="pv-ux-actions">
         <button type="button" class="pv-ux-primary" data-imp-open-trip>Apri viaggio</button>
         <button type="button" class="pv-ux-ghost" data-imp-more>Aggiungi altro</button>
         <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
       </div>`,
      {
        onMount: (body) => {
          body.querySelector("[data-imp-open-trip]")?.addEventListener("click", () => {
            closeModal();
            location.hash = `#trip=${encodeURIComponent(auth.id)}&key=${encodeURIComponent(auth.key)}`;
            window.dispatchEvent(new CustomEvent("pv-trip-loaded", { detail: { id: auth.id } }));
          });
          body.querySelector("[data-imp-more]")?.addEventListener("click", () => {
            closeModal();
            void openEventImportWizard({ mode: "add", auth });
          });
        },
      }
    );
  }

  const EVENT_SECTIONS = {
    itinerary: { label: "Itinerario", kind: "stop" },
    explore: { label: "Esplora", kind: "stop" },
    places: { label: "Luoghi", kind: "stop" },
    bookings: { label: "Prenotazioni", kind: "booking" },
    documents: { label: "Documenti", kind: "doc" },
    packing: { label: "Valigia", kind: "checklist" },
    notes: { label: "Note", kind: "note" },
  };

  function applySectionEventImport(trip, items, section) {
    const spec = EVENT_SECTIONS[section];
    if (!spec) return applyImportItemsToTrip(trip, items);
    const selected = items.filter(item => item.kind === spec.kind && (spec.kind !== "stop" || item.payload?.stop));
    if (section === "explore" || section === "documents") {
      const key = section === "explore" ? "eventExplore" : "eventDocumentLinks";
      const existing = trip.meta?.[key] || [];
      const incoming = selected.map(item => section === "explore"
        ? { title: item.title, query: item.payload?.stop?.address || item.title }
        : { title: item.title, url: item.payload?.doc?.url });
      const combined = [...existing];
      for (const entry of incoming) {
        if (!(entry.query || /^https?:\/\//i.test(entry.url || ""))) continue;
        if (!combined.some(row => row.title === entry.title && row.query === entry.query && row.url === entry.url)) combined.push(entry);
      }
      return { trip: { ...trip, meta: { ...trip.meta, [key]: combined.slice(0, 100) } } };
    }
    const clean = section === "places" ? selected.map(item => ({
      ...item, payload: { stop: { ...item.payload.stop, day: undefined, time: undefined } },
    })) : selected;
    const imported = applyImportItemsToTrip(trip, clean).trip;
    const field = { stop: "stops", booking: "bookings", checklist: "checklist", note: "notes" }[spec.kind];
    return { trip: { ...trip, [field]: imported[field] } };
  }

  async function openEventImportWizard(opts = {}) {
    const current = tripAuth();
    const section = Object.hasOwn(EVENT_SECTIONS, opts.section) ? EVENT_SECTIONS[opts.section] : null;
    if (section && !current) return;
    const recent = readRecentLinks();
    const preferAdd = opts.mode === "add" || Boolean(opts.auth || current);
    const state = {
      auth: opts.auth || current,
      items: [],
      files: [], // { name, items[] }
      pastes: [],
    };
    let tripTitle = "Viaggio aperto";
    if (state.auth) {
      try {
        const meta = readJson(`viavia-trip-card-meta:${state.auth.id}`, null);
        const link = recent.find((r) => r.id === state.auth.id);
        tripTitle = link?.title || meta?.title || tripTitle;
      } catch {
        /* ignore */
      }
    }

    const tripChoices = [];
    if (state.auth) {
      tripChoices.push({ id: state.auth.id, key: state.auth.key, title: tripTitle, current: true });
    }
    for (const r of recent) {
      if (state.auth && r.id === state.auth.id) continue;
      tripChoices.push({ id: r.id, key: r.key, title: r.title || "Viaggio", current: false });
    }

    openModal(
      section ? `Aggiungi da file · ${section.label}` : preferAdd ? "📥 Aggiungi da file" : "📥 Importa da file",
      `<div class="pv-import-hint">
         <strong>${preferAdd ? "Aggiunte al viaggio" : "Crea o arricchisci un viaggio"}</strong>
         Incolla più volte e/o carica <em>più file</em> (PDF con testo, .txt, .md, .csv, .json, .ics, .html).
         ${section ? "" : "Poi scegli le voci da inserire nelle sezioni del viaggio."}
       </div>
       ${section ? `<p>Le voci selezionate saranno aggiunte solo a <strong>${section.label}</strong> in questo viaggio.</p>
       ${opts.section === "bookings" ? `<div class="pv-import-scope" style="margin:10px 0 4px;padding:10px 12px;border:1px solid #cfe0e4;border-radius:14px;background:#f7fbfb">
         <strong style="display:block;margin-bottom:6px">Visibilità</strong>
         <label style="display:flex;gap:8px;align-items:flex-start;margin:0 0 6px;font:550 .88rem/1.35 inherit">
           <input type="radio" name="pv-imp-scope" value="shared" checked />
           <span><strong>Condivisa</strong> — visibile a chi ha il link del viaggio</span>
         </label>
         <label style="display:flex;gap:8px;align-items:flex-start;margin:0;font:550 .88rem/1.35 inherit">
           <input type="radio" name="pv-imp-scope" value="personal" />
           <span><strong>Personale</strong> — solo sul tuo dispositivo</span>
         </label>
       </div>` : ""}` : `<h3 style="margin:0 0 8px;font-size:.95rem">1. Destinazione import</h3>
       <div class="pv-import-trip-list" id="pv-imp-trips">
         <label class="${preferAdd && state.auth ? "" : "on"}">
           <input type="radio" name="pv-imp-trip" value="__new__" data-key="" ${preferAdd && state.auth ? "" : "checked"} />
           <div><strong>Crea un nuovo viaggio</strong><span>Usa titolo/date/destinazione ricavati dall’import</span></div>
         </label>
         ${tripChoices
           .map(
             (t, i) => `<label class="${preferAdd && state.auth && i === 0 ? "on" : ""}">
               <input type="radio" name="pv-imp-trip" value="${escapeHtml(t.id)}" data-key="${escapeHtml(t.key)}" ${
               preferAdd && state.auth && i === 0 ? "checked" : ""
             } />
               <div><strong>${escapeHtml(t.title)}</strong><span>${t.current ? "Viaggio aperto — aggiunte" : "Viaggio esistente — aggiunte"}</span></div>
             </label>`
           )
           .join("")}
       </div>`}
       <h3 style="margin:14px 0 8px;font-size:.95rem">Incolla testo (anche più volte)</h3>
       <textarea id="pv-imp-paste" class="pv-import-paste" placeholder="Incolla programma, hotel, transfer, lista, link… poi «Aggiungi testo»"></textarea>
       <div class="pv-ux-actions" style="margin-top:8px">
         <button type="button" class="pv-ux-ghost" id="pv-imp-add-paste">➕ Aggiungi testo</button>
       </div>
       <h3 style="margin:14px 0 8px;font-size:.95rem">3. Carica uno o più file</h3>
       <div class="pv-import-file">
         <input id="pv-imp-file" type="file" multiple accept=".pdf,application/pdf,.txt,.md,.csv,.json,.ics,.html,.htm,text/plain,text/csv,application/json,text/calendar,text/html" />
         <span style="font-size:.8rem;color:#3f5860">Puoi selezionare più file insieme e aggiungerne altri dopo</span>
       </div>
       <div class="pv-import-file-list" id="pv-imp-file-list"></div>
       <div class="pv-ux-actions">
         <button type="button" class="pv-ux-primary" id="pv-imp-analyze">Analizza tutto</button>
         <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
       </div>
       <div id="pv-imp-results" style="margin-top:12px"></div>
       <div class="pv-ux-actions" id="pv-imp-apply-wrap" hidden>
         <button type="button" class="pv-ux-primary" id="pv-imp-apply">${section ? `Inserisci in ${section.label}` : "Inserisci voci selezionate"}</button>
       </div>`,
      {
        onMount: (body) => {
          const syncTripHighlight = () => {
            body.querySelectorAll("#pv-imp-trips label").forEach((lab) => {
              lab.classList.toggle("on", Boolean(lab.querySelector("input:checked")));
            });
          };
          body.querySelectorAll("#pv-imp-trips input").forEach((inp) => inp.addEventListener("change", syncTripHighlight));

          const renderFiles = () => {
            const host = body.querySelector("#pv-imp-file-list");
            if (!host) return;
            host.innerHTML = state.files
              .map(
                (f, idx) => `<span class="pv-import-file-chip">${escapeHtml(f.name)} · ${f.items.length}
                  <button type="button" data-rm-file="${idx}" aria-label="Rimuovi ${escapeHtml(f.name)}">×</button></span>`
              )
              .join("");
            host.querySelectorAll("[data-rm-file]").forEach((btn) => {
              btn.addEventListener("click", () => {
                state.files.splice(Number(btn.getAttribute("data-rm-file")), 1);
                renderFiles();
              });
            });
          };

          body.querySelector("#pv-imp-add-paste")?.addEventListener("click", () => {
            const ta = body.querySelector("#pv-imp-paste");
            const text = ta?.value || "";
            if (!String(text).trim()) {
              toast("Incolla del testo prima", "warn");
              return;
            }
            const items = parseEventImportText(text, { sourceName: `Incolla ${state.pastes.length + 1}` }).map((it) => ({
              ...it,
              source: `Incolla ${state.pastes.length + 1}`,
            }));
            state.pastes.push({ text, items });
            if (ta) ta.value = "";
            toast(`Testo aggiunto (${items.length} voci)`, items.length ? "ok" : "warn");
          });

          body.querySelector("#pv-imp-file")?.addEventListener("change", async (ev) => {
            const files = [...(ev.target.files || [])];
            const analyze = body.querySelector("#pv-imp-analyze");
            const apply = body.querySelector("#pv-imp-apply");
            const input = ev.target;
            input.disabled = analyze.disabled = apply.disabled = true;
            analyze.textContent = "Lettura file…";
            for (const f of files) {
              try {
                const parsed = (await readImportFile(f, section?.kind)).map((it) => ({ ...it, source: f.name }));
                state.files.push({ name: f.name, items: parsed });
                toast(`${f.name}: ${parsed.length} voci`, parsed.length ? "ok" : "warn");
              } catch (err) {
                toast(err.message || `Lettura fallita: ${f.name}`, "err");
              }
            }
            input.value = "";
            input.disabled = analyze.disabled = apply.disabled = false;
            analyze.textContent = "Analizza tutto";
            renderFiles();
          });

          const wireResults = (results) => {
            results?.querySelector("[data-imp-all]")?.addEventListener("click", () => {
              results.querySelectorAll("input[data-imp-id]").forEach((c) => {
                c.checked = true;
              });
            });
            results?.querySelector("[data-imp-none]")?.addEventListener("click", () => {
              results.querySelectorAll("input[data-imp-id]").forEach((c) => {
                c.checked = false;
              });
            });
          };

          const analyze = () => {
            // Include current textarea even if user forgot "Aggiungi testo"
            const livePaste = body.querySelector("#pv-imp-paste")?.value || "";
            const liveItems = livePaste.trim()
              ? parseEventImportText(livePaste, { sourceName: "Incolla corrente" }).map((it) => ({
                  ...it,
                  source: "Incolla corrente",
                }))
              : [];
            const all = [
              ...state.pastes.flatMap((p) => p.items),
              ...state.files.flatMap((f) => f.items),
              ...liveItems,
            ];
            const merged = mergeImportItems(section ? all.filter(item => item.kind === section.kind) : all);
            state.items = merged;
            const results = body.querySelector("#pv-imp-results");
            const applyWrap = body.querySelector("#pv-imp-apply-wrap");
            if (results) results.innerHTML = renderImportItems(merged, section);
            if (applyWrap) applyWrap.hidden = !merged.length;
            wireResults(results);
            if (!merged.length) toast("Nessuna voce riconosciuta", "warn");
            else toast(`${merged.length} voci da ${state.files.length} file + testi`, "ok");
          };
          body.querySelector("#pv-imp-analyze")?.addEventListener("click", analyze);

          body.querySelector("#pv-imp-apply")?.addEventListener("click", async () => {
            const picked = body.querySelector("#pv-imp-trips input:checked");
            const resultsHost = body.querySelector("#pv-imp-results");
            syncImportEditsFromDom(resultsHost, state.items);
            const selectedIds = new Set(
              [...body.querySelectorAll("input[data-imp-id]:checked")].map((c) => c.getAttribute("data-imp-id"))
            );
            const selected = state.items.filter((it) => selectedIds.has(it.id));
            if (!selected.length) {
              toast("Seleziona almeno una voce", "warn");
              return;
            }
            try {
              let auth;
              let data;
              let created = false;
              if (section) {
                auth = state.auth;
                const active = tripAuth();
                if (active?.id !== auth.id || active.key !== auth.key) throw new Error("Il viaggio aperto è cambiato");
                ({ data } = await loadTripByAuth(auth));
              } else if (!picked || picked.value === "__new__") {
                const seed = inferTripSeedFromItems(selected);
                const createdRes = await createTripForImport(seed);
                auth = createdRes.auth;
                data = createdRes.data;
                created = true;
              } else {
                auth = { id: picked.value, key: picked.getAttribute("data-key") };
                ({ data } = await loadTripByAuth(auth));
              }
              if (data.canEdit === false) throw new Error("Questo viaggio è in sola lettura");
              if (section) {
                const scope =
                  opts.section === "bookings"
                    ? body.querySelector('input[name="pv-imp-scope"]:checked')?.value || "shared"
                    : "shared";
                if (opts.section === "bookings" && scope === "personal") {
                  const incoming = selected
                    .filter((it) => it.kind === "booking" && it.payload?.booking)
                    .map((it) => personalBookingFromImport(it.payload.booking));
                  if (!incoming.length) throw new Error("Nessuna prenotazione selezionata");
                  const existing = readPrivateBookings(auth.id);
                  const keys = new Set(
                    existing.map((b) => String(b.title || "").trim().toLowerCase()).filter(Boolean)
                  );
                  const added = [];
                  for (const row of incoming) {
                    const key = String(row.title || "").trim().toLowerCase();
                    if (key && keys.has(key)) continue;
                    added.push(row);
                    if (key) keys.add(key);
                  }
                  writePrivateBookings(auth.id, [...added, ...existing].slice(0, 40));
                  closeModal();
                  toast(
                    added.length
                      ? `Aggiunte ${added.length} prenotazioni personali`
                      : "Già presenti tra le personali",
                    added.length ? "ok" : "warn"
                  );
                  stayOnTripSection(auth, "bookings");
                  return;
                }
                const { trip } = applySectionEventImport(data.trip, selected, opts.section);
                const saved = await saveTrip(auth, trip, data.revision);
                window.dispatchEvent(
                  new CustomEvent("pv-trip-loaded", { detail: { id: auth.id, trip: saved.trip || trip } })
                );
                closeModal();
                toast(`Aggiunto in ${section.label}`, "ok");
                // Keep #trip=&key= so reload does not drop to Home.
                stayOnTripSection(auth, opts.section);
                return;
              }
              const { trip, counts } = applyImportItemsToTrip(data.trip || {}, selected, { replaceMeta: created });
              // If created empty then imported, revision is 1
              const saved = await saveTrip(auth, trip, data.revision);
              logActivity(auth.id, created ? `Viaggio creato da import (${selected.length})` : `Aggiunte da import (${selected.length})`);
              closeModal();
              const summary = [
                counts.stop && `${counts.stop} tappe`,
                counts.booking && `${counts.booking} prenotazioni`,
                counts.checklist && `${counts.checklist} voci della lista`,
                counts.doc && `${counts.doc} documenti`,
                counts.note && `${counts.note} note`,
              ]
                .filter(Boolean)
                .join(", ");
              toast(created ? `Viaggio creato · ${summary}` : `Aggiunto · ${summary}`, "ok");
              location.hash = `#trip=${encodeURIComponent(auth.id)}&key=${encodeURIComponent(auth.key)}`;
              window.dispatchEvent(new CustomEvent("pv-trip-loaded", { detail: { id: auth.id, trip: saved.trip || trip } }));
              setTimeout(() => showImportDoneSummary(counts, auth), 350);
            } catch (err) {
              toast(err.message || "Caricamento non riuscito", "err");
            }
          });
        },
      }
    );
  }

  function injectTripPlanningTools(panel, section, auth, row, canEdit) {
    const trip = row.trip;
    const meta = trip.meta || {};
    const mount = (key, signature, render) => {
      let tools = panel.querySelector(`[data-pv-planning="${key}"]`);
      if (!tools) {
        tools = document.createElement("div");
        tools.dataset.pvPlanning = key;
        tools.className = "pv-planning-tools";
        const heading = panel.querySelector(".section-heading");
        if (heading?.parentElement === panel) heading.after(tools);
        else panel.prepend(tools);
      }
      if (tools.dataset.signature !== signature) {
        tools.dataset.signature = signature;
        render(tools);
      }
      return tools;
    };
    const saveMeta = async (button, field, update) => {
      button.disabled = true;
      try {
        const active = tripAuth();
        if (active?.id !== auth.id || active.key !== auth.key) throw new Error("Il viaggio aperto è cambiato");
        const { data } = await loadTripByAuth(auth);
        if (data.canEdit === false) throw new Error("Viaggio in sola lettura");
        const latest = data.trip.meta || {};
        await saveTrip(auth, { ...data.trip, meta: { ...latest, [field]: update(latest[field], data.trip) } }, data.revision);
        if (button.closest(".pv-ux-sheet")) closeModal();
        tick();
      } catch (error) {
        toast(error.message, "err");
      } finally {
        button.disabled = false;
      }
    };

    if (section === "itinerary") {
      const strip = panel.querySelector(".day-strip");
      const days = [...(strip?.querySelectorAll("button") || [])];
      if (!days.length) return;
      panel.classList.add("pv-itinerary-timeline");
      const active = days.findIndex(
        (day) =>
          day.classList.contains("selected") ||
          day.getAttribute("aria-pressed") === "true" ||
          day.dataset.state === "active"
      );
      // Keep a visually-hidden select for a11y / keyboard jump, but the day strip is the UI.
      const labels = days.map((day, index) => {
        const dateLabel = day.querySelector("strong")?.textContent?.trim() || "";
        return dateLabel || `Giorno ${index + 1}`;
      });
      const controls = mount("days", JSON.stringify(labels), (tools) => {
        tools.innerHTML = `<label>Vai al giorno <select aria-label="Vai al giorno">${labels
          .map(
            (label, index) =>
              `<option value="${index}">${escapeHtml(label)} · Giorno ${index + 1}</option>`
          )
          .join("")}</select></label>`;
      });
      const today = panel.querySelector(".pv-today-shortcut");
      if (today && today.parentElement !== controls) controls.prepend(today);
      const select = controls.querySelector("select");
      if (select) {
        select.onchange = (event) => {
          const btn = strip.querySelectorAll("button")[Number(event.currentTarget.value)];
          btn?.click();
          btn?.scrollIntoView?.({ inline: "center", block: "nearest", behavior: "smooth" });
        };
        if (active >= 0 && select.value !== String(active)) select.value = String(active);
      }
      // Keep the selected day chip in view (avoids looking "stuck" on day 1).
      if (active >= 0) {
        try {
          days[active]?.scrollIntoView?.({ inline: "center", block: "nearest", behavior: "smooth" });
        } catch {
          /* ignore */
        }
      }
    }

    if (section === "explore") {
      panel.classList.add("pv-explore-layout");
      const stops = trip.stops || [];
      for (const card of panel.querySelectorAll("article.booking-card")) {
        const title = card.querySelector("h3")?.textContent;
        const saved = stops.find(stop => stop.title?.trim().toLowerCase() === title?.trim().toLowerCase());
        const button = card.querySelector("button");
        let badge = card.querySelector(".pv-explore-saved");
        if (!saved) {
          badge?.remove();
          if (button?.hidden) button.hidden = false;
          if (button?.textContent.trim() === "Salva") button.setAttribute("aria-label", "Salva in Luoghi");
          continue;
        }
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "pv-explore-saved";
          badge.textContent = "Già salvato in Luoghi";
          card.querySelector(".grow")?.append(badge);
        }
        if (button) button.hidden = true;
      }
      mount("explore", "places-link", tools => {
        tools.innerHTML = '<button type="button" class="button secondary">Apri Luoghi salvati</button>';
        tools.querySelector("button").onclick = () => {
          const tab = [...document.querySelectorAll("#root .main-tabs [role=tab]")].find(element =>
            element.getAttribute("aria-controls")?.endsWith("-content-places"));
          tab?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
          tab?.click();
        };
      });
    }

    if (section === "places") {
      panel.classList.add("pv-places-layout");
      const rows = [...panel.querySelectorAll(".stops-list > div")];
      rows.forEach((element, index) => {
        const stop = trip.stops?.[index];
        if (!stop || element.querySelector("strong,h3,h4")?.textContent !== stop.title) return;
        const body = element.querySelector(".stop-body");
        if (body) {
          let badge = body.querySelector(".pv-place-status");
          if (!badge) {
            badge = document.createElement("span");
            badge.className = "pv-place-status";
            body.append(badge);
          }
          const date = /^\d{4}-\d{2}-\d{2}$/.test(stop.day || "") ? new Date(`${stop.day}T12:00:00`) : null;
          const status = date
            ? `In itinerario · ${date.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" })}`
            : "Salvato · da pianificare";
          if (badge.textContent !== status) badge.textContent = status;
        }
        if (!canEdit) return;
        let button = element.querySelector(".pv-plan-place");
        if (!button) {
          button = document.createElement("button");
          button.type = "button";
          button.className = "button secondary pv-plan-place";
          element.append(button);
        }
        const label = stop.day ? "Cambia giorno" : "Assegna a un giorno";
        if (button.textContent !== label) button.textContent = label;
        button.onclick = () => void window.__pvAssignSavedPlace?.(stop.id, button);
      });
    }

    if (section === "packing") {
      // Lista is personal (api-shim private store); local trip row often has [].
      const items = (() => {
        try {
          const db = JSON.parse(localStorage.getItem("viavia-private-packing-v1") || "{}") || {};
          const suffix = `::${auth.id}`;
          const keys = Object.keys(db).filter((k) => k === auth.id || k.endsWith(suffix));
          for (let i = keys.length - 1; i >= 0; i -= 1) {
            const rows = db[keys[i]];
            if (Array.isArray(rows) && rows.length) return rows;
          }
        } catch { /* private packing optional */ }
        return Array.isArray(trip.checklist) ? trip.checklist : [];
      })();
      const assigned = meta.packingAssignments || {};
      const members = trip.members || [];
      const rows = [...panel.querySelectorAll(".check-row")];
      const rowTitle = (element) => {
        const raw =
          element.querySelector(".check-title, [data-title], label, strong")?.textContent ||
          element.textContent ||
          "";
        return String(raw).replace(/\s+/g, " ").trim();
      };
      const inferPackSection = (title, sectionName) => {
        const given = String(sectionName || "").trim();
        if (given) return given;
        const t = String(title || "").toLowerCase();
        if (/passaport|document|bigliett|assicuraz|prenotaz|badge/.test(t)) return "Documenti";
        if (/costume|scarpe|giacca|pile|cappello|ciabatte|occhiali|abbigliamento|strati|scarpon|cambio|ombrello/.test(t)) {
          return "Abbigliamento";
        }
        if (/crema|igiene|spazzolino|dentifric|sapone|doccia/.test(t)) return "Igiene";
        if (/medicin|farmac|cerott|repellent|termometro|primo soccorso/.test(t)) return "Farmaci";
        if (/carica|power|cavo|adattator|elettron|cuffie/.test(t)) return "Elettronica";
        return "Altro";
      };
      const sectionOrder = ["Documenti", "Abbigliamento", "Igiene", "Farmaci", "Elettronica", "Altro"];
      rows.forEach((element, index) => {
        const title = rowTitle(element);
        const item =
          items[index] ||
          items.find((entry) => String(entry.title || "").trim().toLowerCase() === title.toLowerCase()) ||
          { title, section: "" };
        element.dataset.pvPackItemId = item.id || "";
        element.dataset.pvPackSection = inferPackSection(item.title || title, item.section);
      });
      const sections = [...new Set(rows.map((row) => row.dataset.pvPackSection).filter(Boolean))];
      sections.sort((a, b) => {
        const ia = sectionOrder.indexOf(a);
        const ib = sectionOrder.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, "it");
      });
      const applyFilter = () => {
        const onlyOpen = panel.querySelector('[data-pv-planning="packing"] input[type="checkbox"]')?.checked;
        const activeCat =
          panel.querySelector(".pv-pack-cats button[aria-pressed='true']")?.dataset?.cat || "all";
        for (const item of rows) {
          const doneHide = Boolean(onlyOpen && item.classList.contains("done"));
          const catHide = activeCat !== "all" && item.dataset.pvPackSection !== activeCat;
          item.hidden = doneHide || catHide;
        }
        panel.querySelectorAll(".pv-pack-cat-label").forEach((label) => {
          const cat = label.dataset.cat;
          const visible = rows.some(
            (row) => row.dataset.pvPackSection === cat && !row.hidden
          );
          label.hidden = !visible;
        });
      };
      const controls = mount(
        "packing",
        JSON.stringify(["filter", sections]),
        (tools) => {
          const chips = [
            `<button type="button" data-cat="all" aria-pressed="true">Tutte</button>`,
            ...sections.map(
              (cat) =>
                `<button type="button" data-cat="${escapeHtml(cat)}" aria-pressed="false">${escapeHtml(cat)}</button>`
            ),
          ].join("");
          tools.innerHTML = `${
            sections.length
              ? `<div class="pv-pack-cats" role="group" aria-label="Categorie valigia">${chips}</div>`
              : ""
          }<label><input type="checkbox"> Mostra solo da fare</label>`;
          tools.querySelector(".pv-pack-cats")?.addEventListener("click", (ev) => {
            const btn = ev.target?.closest?.("button[data-cat]");
            if (!btn) return;
            ev.preventDefault();
            ev.stopPropagation();
            tools.querySelectorAll(".pv-pack-cats button").forEach((el) => {
              el.setAttribute("aria-pressed", el === btn ? "true" : "false");
            });
            applyFilter();
          });
        }
      );
      controls.querySelector("input[type='checkbox']").onchange = applyFilter;
      // Visual category labels + stable order without breaking React row nodes.
      const listHost =
        panel.querySelector(".checks, .checklist, .packing-list, [data-packing-list]") ||
        rows[0]?.parentElement;
      if (listHost && rows.length) {
        listHost.querySelectorAll(".pv-pack-cat-label").forEach((el) => el.remove());
        let order = 1;
        for (const cat of sections) {
          const label = document.createElement("p");
          label.className = "pv-pack-cat-label";
          label.dataset.cat = cat;
          label.textContent = cat;
          label.style.order = String(order++);
          listHost.appendChild(label);
          for (const row of rows) {
            if (row.dataset.pvPackSection !== cat) continue;
            row.style.order = String(order++);
          }
        }
        if (listHost.dataset.pvPackFlex !== "1") {
          listHost.dataset.pvPackFlex = "1";
          listHost.style.display = "flex";
          listHost.style.flexDirection = "column";
        }
      }
      applyFilter();
      rows.forEach((element, index) => {
        const title = rowTitle(element);
        const item =
          items.find((entry) => entry.id && entry.id === element.dataset.pvPackItemId) ||
          items[index] ||
          items.find((entry) => String(entry.title || "").trim().toLowerCase() === title.toLowerCase());
        if (!item?.id) return;
        const current = assigned[item.id] || "";
        const signature = JSON.stringify([item.id, current, members, canEdit, element.dataset.pvPackSection]);
        if (element.dataset.pvAssignment === signature) return;
        element.dataset.pvAssignment = signature;
        element.querySelector(".pv-packing-owner")?.remove();
        const owner = document.createElement(canEdit ? "select" : "small");
        owner.className = "pv-packing-owner";
        if (canEdit) {
          owner.setAttribute("aria-label", `Assegna ${item.title || title}`);
          owner.innerHTML = '<option value="">Assegna a…</option>' + members.map(member =>
            `<option value="${escapeHtml(member.id)}">${escapeHtml(member.name)}</option>`).join("");
          owner.value = members.some(member => member.id === current) ? current : "";
          owner.onchange = () => {
            const selected = owner.value;
            void saveMeta(owner, "packingAssignments", (prior, latest) => {
              const pack = (() => {
                try {
                  const db = JSON.parse(localStorage.getItem("viavia-private-packing-v1") || "{}") || {};
                  const suffix = `::${auth.id}`;
                  const keys = Object.keys(db).filter((k) => k === auth.id || k.endsWith(suffix));
                  for (let i = keys.length - 1; i >= 0; i -= 1) {
                    if (Array.isArray(db[keys[i]])) return db[keys[i]];
                  }
                } catch { /* ignore */ }
                return latest.checklist || [];
              })();
              if (!pack.some(entry => entry.id === item.id)) throw new Error("Voce rimossa dalla valigia");
              if (selected && !latest.members?.some(member => member.id === selected)) throw new Error("Viaggiatore non disponibile");
              const next = { ...prior };
              if (selected) next[item.id] = selected;
              else delete next[item.id];
              return next;
            });
          };
        } else {
          owner.textContent = members.find(member => member.id === current)?.name || "";
        }
        element.append(owner);
      });
    }

    if (section === "notes") {
      const pin = String(meta.pinnedNote || "");
      if (!pin && !canEdit) return;
      mount("notes", JSON.stringify([pin, canEdit]), tools => {
        tools.innerHTML = `<strong>Nota in evidenza</strong>${pin ? `<p>${escapeHtml(pin)}</p>` : ""}
          ${canEdit ? '<button class="button secondary" type="button">Modifica nota in evidenza</button>' : ""}`;
        tools.querySelector("button")?.addEventListener("click", () => {
          openModal("Nota in evidenza", `<label>Testo <textarea maxlength="1500">${escapeHtml(pin)}</textarea></label>
            <p>Lascia vuoto per rimuoverla.</p><button class="pv-ux-primary" type="button">Salva</button>`, {
            onMount: body => {
              const button = body.querySelector("button");
              button.onclick = () => void saveMeta(button, "pinnedNote", () => body.querySelector("textarea").value.trim());
            },
          });
        });
      });
    }

    if (section === "bookings" || section === "documents") {
      const bookings = trip.bookings || [];
      const documents = meta.bookingDocuments || {};
      const cards = [...panel.querySelectorAll(":scope > .booking-card")];
      if (section === "bookings") {
        ensureBookingsScopeChrome(panel, auth, canEdit);
        const owner = isTripOwner(trip);
        const today = new Date().toLocaleDateString("sv-SE");
        const order = [...bookings].sort((a,b) => {
          const rank = date => !date ? 2 : date >= today ? 0 : 1;
          const diff = rank(a.date) - rank(b.date);
          return diff || (rank(a.date) === 1 ? String(b.date).localeCompare(a.date) : String(a.date || "").localeCompare(b.date || ""));
        });
        panel.classList.add("pv-bookings-ordered");
        cards.forEach((card, index) => {
          const booking = bookings[index];
          if (!booking || card.querySelector("h3")?.textContent !== booking.title) return;
          const next = booking === order[0] && booking.date >= today;
          card.classList.toggle("pv-booking-next", next);
          const position = String(order.indexOf(booking) + 1);
          if (card.style.order !== position) card.style.order = position;
          const group = card.querySelector(".grow");
          if (!group) return;
          if (!group.querySelector(".pv-shared-pill")) {
            const pill = document.createElement("span");
            pill.className = "pv-shared-pill";
            pill.textContent = "Condivisa";
            group.prepend(pill);
          }
          let moveBtn = group.querySelector("[data-pv-to-personal]");
          if (owner && canEdit) {
            if (!moveBtn) {
              moveBtn = document.createElement("button");
              moveBtn.type = "button";
              moveBtn.className = "button secondary";
              moveBtn.dataset.pvToPersonal = booking.id;
              moveBtn.textContent = "Sposta in personali";
              group.append(moveBtn);
            } else {
              moveBtn.dataset.pvToPersonal = booking.id;
            }
            moveBtn.onclick = async (ev) => {
              ev?.preventDefault?.();
              ev?.stopPropagation?.();
              moveBtn.disabled = true;
              try {
                const active = tripAuth();
                if (!active?.id || !active?.key) throw new Error("Riapri il viaggio e riprova");
                if (active.id !== auth.id) throw new Error("Il viaggio aperto è cambiato");
                const { data } = await loadTripByAuth(active);
                if (data.canEdit === false) throw new Error("Viaggio in sola lettura");
                if (!isTripOwner(data.trip)) {
                  throw new Error("Solo il proprietario può spostare tra personale e condiviso");
                }
                const latest = (data.trip.bookings || []).find((b) => b.id === booking.id) || booking;
                const nextTrip = {
                  ...data.trip,
                  bookings: (data.trip.bookings || []).filter((b) => b.id !== booking.id),
                };
                const saved = await saveTrip(active, nextTrip, data.revision);
                writePrivateBookings(active.id, [
                  personalBookingFromImport(latest),
                  ...readPrivateBookings(active.id).filter((b) => b.id !== latest.id),
                ].slice(0, 40));
                // Stay in-trip: no full reload (that was sending users to the login gate).
                refreshBookingsAfterScopeMove(
                  panel,
                  active,
                  canEdit,
                  saved.trip || nextTrip,
                  saved.revision,
                  card
                );
                toast("Spostata tra le prenotazioni personali", "ok");
              } catch (err) {
                toast(err.message || "Spostamento non riuscito", "err");
                moveBtn.disabled = false;
              }
            };
          } else {
            moveBtn?.remove();
          }
          const linked = Array.isArray(documents[booking.id]) ? documents[booking.id] : [];
          const signature = JSON.stringify([booking.id, linked, canEdit, next, owner]);
          if (group.dataset.pvBookingDocs === signature) return;
          group.dataset.pvBookingDocs = signature;
          group.querySelector(".pv-booking-docs")?.remove();
          const links = document.createElement("div");
          links.className = "pv-booking-docs";
          links.innerHTML = (next ? '<span class="pv-next-booking-label">Prossima prenotazione</span>' : "") + linked.filter(item => /^https?:\/\//i.test(item.url)).map(item =>
            `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>`).join("") +
            (canEdit ? '<button class="button secondary" type="button">Collega documento</button>' : "");
          group.append(links);
          links.querySelector("button")?.addEventListener("click", () => {
            openModal("Collega documento", `<label>Titolo <input name="title" maxlength="100" placeholder="Biglietto o voucher"></label>
              <label>Link <input name="url" type="url" maxlength="2000" placeholder="https://…"></label>
              <button class="pv-ux-primary" type="button">Collega</button>`, {
              onMount: body => {
                const button = body.querySelector("button");
                button.onclick = () => {
                  const url = body.querySelector('[name="url"]').value.trim();
                  const title = body.querySelector('[name="title"]').value.trim() || "Documento";
                  try {
                    if (!["http:", "https:"].includes(new URL(url).protocol)) throw new Error();
                  } catch { toast("Inserisci un link HTTP o HTTPS valido", "warn"); return; }
                  void saveMeta(button, "bookingDocuments", (prior, latest) => {
                    if (!latest.bookings?.some(item => item.id === booking.id)) throw new Error("Prenotazione rimossa");
                    const current = prior?.[booking.id] || [];
                    return { ...prior, [booking.id]: [...current.filter(item => item.url !== url), { title, url }].slice(-20) };
                  });
                };
              },
            });
          });
        });
      } else {
        const links = bookings.flatMap(booking => (Array.isArray(documents[booking.id]) ? documents[booking.id] : [])
          .filter(item => /^https?:\/\//i.test(item.url)).map(item => ({ ...item, booking: booking.title })));
        if (links.length || panel.querySelector('[data-pv-planning="linked"]')) {
          mount("linked", JSON.stringify(links), tools => {
            tools.hidden = !links.length;
            tools.innerHTML = '<strong>Documenti delle prenotazioni</strong><ul>' + links.map(item =>
              `<li><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a> · ${escapeHtml(item.booking)}</li>`).join("") + "</ul>";
          });
        }
      }
    }
  }

  function tabSectionKey(tab) {
    const fromData = tab?.dataset?.pvTab;
    if (fromData) return fromData;
    const controls = tab?.getAttribute?.("aria-controls") || "";
    const match = controls.match(/-content-([a-z]+)$/i);
    return match ? match[1] : "";
  }

  function resolveTripPhase(auth) {
    try {
      const saved = sessionStorage.getItem(TRIP_PHASE_KEY);
      if (saved === "prep" || saved === "trip") return saved;
    } catch { /* session may be unavailable */ }
    try {
      const row = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")[auth?.id];
      const raw = row?.trip?.startDate || row?.trip?.start || row?.trip?.from || "";
      if (raw) {
        const start = new Date(raw);
        if (!Number.isNaN(+start)) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          start.setHours(0, 0, 0, 0);
          if (start <= today) return "trip";
        }
      }
    } catch { /* trip row optional */ }
    return "prep";
  }

  function setTabLabel(tab, label) {
    let replaced = false;
    for (const node of [...tab.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = label;
        replaced = true;
      } else if (
        node.nodeType === Node.ELEMENT_NODE &&
        node.tagName !== "SVG" &&
        !node.querySelector?.("svg") &&
        (node.textContent || "").trim()
      ) {
        node.textContent = label;
        replaced = true;
      }
    }
    if (!replaced) {
      tab.appendChild(document.createTextNode(label));
    }
  }

  function applyTabIcon(tab, kind) {
    const svgHtml = ICON_SVG[kind];
    if (!svgHtml) return;
    const existing = tab.querySelector("svg");
    if (existing) {
      const wrap = document.createElement("span");
      wrap.innerHTML = svgHtml;
      const next = wrap.firstElementChild;
      if (next) existing.replaceWith(next);
    } else {
      tab.insertAdjacentHTML("afterbegin", svgHtml);
    }
    tab.dataset.pvTabFixed = "1";
  }

  function phaseRequiredByActiveTab(tabs) {
    const active = tabs.querySelector('[role="tab"][aria-selected="true"], [role="tab"][data-state="active"]');
    const key = tabSectionKey(active);
    if (["explore", "places", "preventivo", "insurance", "documents", "notes"].includes(key)) return "";
    const meta = TRIP_TAB_META[key];
    if (meta?.phase === "prep" || meta?.phase === "trip") return meta.phase;
    return "";
  }

  function ensureVisiblePhaseTab(tabs, phase) {
    const active = tabs.querySelector('[role="tab"][aria-selected="true"], [role="tab"][data-state="active"]');
    const activeKey = tabSectionKey(active);
    const meta = TRIP_TAB_META[activeKey];
    if (overviewOpen || activeKey === "overview") return;
    const SECONDARY = window.__pvStructure?.SECONDARY_SECTIONS || ["explore", "places", "preventivo", "insurance", "documents", "notes"];
    if (SECONDARY.includes(activeKey)) return; // aperta da Altri strumenti
    const phaseOff = (phase === "prep" && activeKey === "expenses") || (phase === "trip" && activeKey === "packing");
    if (meta && !phaseOff) return;
    const preferred = ["overview", "itinerary", "bookings", phase === "trip" ? "expenses" : "packing"];
    for (const key of preferred) {
      const tab = [...tabs.querySelectorAll('[role="tab"]')].find((el) => tabSectionKey(el) === key);
      if (!tab) continue;
      if (key === "overview") { tab.click(); return; }
      if (getComputedStyle(tab).display === "none") continue;
      if (tab.getAttribute("aria-selected") === "true" || tab.getAttribute("data-state") === "active") return;
      tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
      tab.click();
      return;
    }
  }

  function decorateSectionHeading(panel, key) {
    const meta = TRIP_TAB_META[key];
    if (!meta?.icon || !ICON_SVG[meta.icon]) return;
    const heading = panel.querySelector(":scope > .section-heading, :scope > .pv-bookings-ordered > .section-heading");
    if (!heading) return;
    let icon = heading.querySelector(":scope > .pv-section-icon");
    if (!icon) {
      icon = document.createElement("span");
      icon.className = "pv-section-icon";
      icon.setAttribute("aria-hidden", "true");
      heading.prepend(icon);
    }
    if (icon.dataset.key !== key) {
      icon.dataset.key = key;
      icon.innerHTML = ICON_SVG[meta.icon];
    }
  }

  function injectSectionGuide(tabs) {
    const active = tabs.querySelector('[role="tab"][aria-selected="true"], [role="tab"][data-state="active"]');
    const key = tabSectionKey(active);
    const guideText = SECTION_GUIDE[key];
    const panel = document.getElementById(active?.getAttribute("aria-controls") || "");
    if (!panel || panel.hidden || !guideText) return;
    panel.dataset.pvSection = key;
    decorateSectionHeading(panel, key);
    let guide = panel.querySelector(":scope > .pv-section-guide");
    if (!guide) {
      guide = document.createElement("p");
      guide.className = "pv-section-guide";
      const heading = panel.querySelector(":scope > .section-heading");
      if (heading?.parentElement === panel) heading.after(guide);
      else panel.prepend(guide);
    }
    if (guide.dataset.key !== key) {
      guide.dataset.key = key;
      guide.textContent = guideText;
    }
    if (["itinerary", "bookings", "packing", "expenses"].includes(key)) {
      ensureProntyButton(panel, key);
    }
    try {
      window.__pvRefreshSectionStickers?.();
    } catch {
      /* ignore */
    }
  }

  function polishTripToolbar() {
    const bar = document.querySelector("#root .trip-toolbar");
    if (!bar || bar.dataset.pvToolbarReady === "1") return;
    bar.dataset.pvToolbarReady = "1";
    const travelers = bar.querySelector(".travelers");
    const share = [...bar.querySelectorAll("button")].find((btn) =>
      /condividi/i.test(btn.textContent || "")
    );
    if (travelers && share && !travelers.dataset.pvClickShare) {
      travelers.dataset.pvClickShare = "1";
      travelers.setAttribute("role", "button");
      travelers.setAttribute("tabindex", "0");
      travelers.setAttribute("aria-label", "Compagni di viaggio — apri condivisione");
      const openShare = () => share.click();
      travelers.addEventListener("click", openShare);
      travelers.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openShare();
        }
      });
    }
    bar.querySelectorAll(".icon-btn").forEach((btn) => {
      if (!btn.getAttribute("aria-label")) {
        const title = btn.getAttribute("title");
        if (title) btn.setAttribute("aria-label", title);
      }
    });
  }


  // Fase 2: Panoramica sintetica + Altri strumenti nella riga sezioni.
  let overviewOpen = false;
  function hideOverview() {
    overviewOpen = false;
    document.getElementById("pv-overview-panel")?.remove();
    document.querySelectorAll('#root .main-tabs [data-pv-tab="overview"]').forEach((t) => {
      t.setAttribute("aria-selected", "false");
      t.classList.remove("is-active");
    });
    document.querySelectorAll("#root [role=tabpanel][data-pv-ov-hidden]").forEach((panel) => {
      panel.hidden = panel.dataset.pvOvHidden === "1";
      delete panel.dataset.pvOvHidden;
    });
  }
  function showOverview(tabs) {
    const auth = tripAuth();
    if (!auth || !tabs) return;
    overviewOpen = true;
    tabs.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t.dataset.pvTab === "overview";
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.classList.toggle("is-active", on);
    });
    document.querySelectorAll("#root [role=tabpanel]").forEach((panel) => {
      if (!("pvOvHidden" in panel.dataset)) panel.dataset.pvOvHidden = panel.hidden ? "1" : "0";
      panel.hidden = true;
    });
    let panel = document.getElementById("pv-overview-panel");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "pv-overview-panel";
      panel.className = "pv-overview";
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-label", "Panoramica");
      const host = tabs.closest(".workspace-tabs") || tabs.parentElement;
      host?.after(panel);
    }
    let trip = {};
    try {
      trip = (JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")[auth.id] || {}).trip || {};
    } catch { /* ignore */ }
    const ov = window.__pvTripOverview?.(auth.id, auth.key) || {};
    const title = trip.title || ov.title || "Il tuo viaggio";
    const dest = trip.destination || ov.destination || "";
    const start = trip.start || ov.start || "";
    const end = trip.end || ov.end || "";
    const save = ov.status || "In attesa di connessione";
    panel.innerHTML = `
      <h2>${escapeHtml(title)}</h2>
      <p class="pv-ov-meta">${escapeHtml([dest, start && end ? `${start} → ${end}` : start].filter(Boolean).join(" · "))}</p>
      <p class="pv-ov-meta"><strong>${escapeHtml(save)}</strong></p>
      <div class="pv-ov-actions">
        <button type="button" data-ov="itinerary">Itinerario</button>
        <button type="button" data-ov="bookings">Prenotazioni</button>
        <button type="button" data-ov="expenses">Spese</button>
        <button type="button" data-ov="packing">Lista</button>
        <button type="button" data-ov="tools">Altri strumenti</button>
        <button type="button" data-ov="hub">Gruppo</button>
      </div>`;
    panel.querySelectorAll("[data-ov]").forEach((b) => b.addEventListener("click", () => {
      const target = b.dataset.ov;
      if (target === "tools") openMoreTools();
      else if (target === "hub") void window.__pvNuovaSchermata?.openSection?.("gruppo");
      else openTripSection(target);
    }));
    ensureProntyButton(panel, "overview");
  }
  window.__pvShowOverview = () => showOverview(document.querySelector("#root .main-tabs"));

  function ensureStructureTabs(tabs, phase) {
    if (!tabs) return;
    // Panoramica all'inizio, Altri strumenti alla fine.
    if (!tabs.querySelector('[data-pv-tab="overview"]')) {
      const ov = document.createElement("button");
      ov.type = "button";
      ov.setAttribute("role", "tab");
      ov.dataset.pvTab = "overview";
      ov.setAttribute("aria-selected", "false");
      ov.setAttribute("aria-label", "Panoramica");
      ov.innerHTML = `${ICON_SVG.itinerary}<span>Panoramica</span>`;
      ov.addEventListener("click", () => showOverview(tabs));
      tabs.prepend(ov);
    }
    if (!tabs.querySelector(".pv-tab-tools")) {
      const tools = document.createElement("button");
      tools.type = "button";
      tools.className = "pv-tab-tools";
      tools.setAttribute("aria-label", "Altri strumenti");
      tools.innerHTML = `<span>Altri strumenti</span>`;
      tools.addEventListener("click", () => openMoreTools());
      tabs.appendChild(tools);
    }
    if (!tabs.dataset.pvStructureBound) {
      tabs.dataset.pvStructureBound = "1";
      tabs.addEventListener("click", (ev) => {
        const tab = ev.target?.closest?.('[role="tab"]');
        if (tab && tab.dataset.pvTab !== "overview" && overviewOpen) hideOverview();
      }, true);
    }
    const SECONDARY = window.__pvStructure?.SECONDARY_SECTIONS || ["explore", "places", "preventivo", "insurance", "documents", "notes"];
    let secondaryActive = false;
    tabs.querySelectorAll('[role="tab"]').forEach((tab) => {
      const key = tabSectionKey(tab);
      if (SECONDARY.includes(key)) {
        tab.classList.add("pv-tab-secondary");
        tab.hidden = true;
        if (tab.getAttribute("aria-selected") === "true") secondaryActive = true;
      }
      const phaseOff = (phase === "prep" && key === "expenses") || (phase === "trip" && key === "packing");
      tab.classList.toggle("pv-tab-phase-off", phaseOff);
      if (phaseOff) tab.hidden = true;
      else if (!SECONDARY.includes(key) && key !== "overview") tab.hidden = false;
    });
    tabs.querySelector(".pv-tab-tools")?.classList.toggle("is-active", secondaryActive);
  }

  function enhanceTripModeNav() {
    const auth = tripAuth();
    const tabs = document.querySelector("#root .main-tabs");
    if (!auth || !tabs) {
      document.documentElement.removeAttribute("data-pv-trip-phase");
      document.querySelector(".pv-trip-phase")?.remove();
      document.querySelector(".pv-trip-phase-hint")?.remove();
      return;
    }
    const host = tabs.closest(".workspace-tabs") || tabs.parentElement;
    if (!host) return;

    // Prefer the phase implied by the active tab (e.g. "Vedi spese" → expenses)
    // so we don't bounce trip-only sections back to Itinerario while in Prepara.
    let phase = resolveTripPhase(auth);
    const required = phaseRequiredByActiveTab(tabs);
    if (required && required !== phase) {
      phase = required;
      try {
        sessionStorage.setItem(TRIP_PHASE_KEY, phase);
      } catch {
        /* ignore */
      }
    }
    document.documentElement.dataset.pvTripPhase = phase;

    let mode = host.querySelector(":scope > .pv-trip-phase");
    if (!mode) {
      mode = document.createElement("div");
      mode.className = "pv-trip-phase";
      mode.setAttribute("role", "group");
      mode.setAttribute("aria-label", "Modalità viaggio");
      mode.innerHTML = `
        <button type="button" data-phase="prep">${TRIP_PHASE_COPY.prep.title}</button>
        <button type="button" data-phase="trip">${TRIP_PHASE_COPY.trip.title}</button>
      `;
      host.insertBefore(mode, tabs);
      mode.addEventListener("click", (ev) => {
        const btn = ev.target?.closest?.("button[data-phase]");
        if (!btn) return;
        const next = btn.dataset.phase;
        if (next !== "prep" && next !== "trip") return;
        try { sessionStorage.setItem(TRIP_PHASE_KEY, next); } catch { /* ignore */ }
        document.documentElement.dataset.pvTripPhase = next;
        mode.querySelectorAll("button[data-phase]").forEach((el) => {
          el.setAttribute("aria-pressed", el.dataset.phase === next ? "true" : "false");
        });
        const hint = host.querySelector(":scope > .pv-trip-phase-hint");
        if (hint) hint.textContent = TRIP_PHASE_COPY[next].hint;
        ensureStructureTabs(tabs, next);
        ensureVisiblePhaseTab(tabs, next);
        injectSectionGuide(tabs);
      });
    }
    mode.querySelectorAll("button[data-phase]").forEach((el) => {
      el.setAttribute("aria-pressed", el.dataset.phase === phase ? "true" : "false");
    });

    let hint = host.querySelector(":scope > .pv-trip-phase-hint");
    if (!hint) {
      hint = document.createElement("p");
      hint.className = "pv-trip-phase-hint";
      mode.after(hint);
    }
    hint.textContent = TRIP_PHASE_COPY[phase].hint;

    [...tabs.querySelectorAll('[role="tab"]')].forEach((tab) => {
      const key = tabSectionKey(tab);
      const meta = TRIP_TAB_META[key];
      if (!meta) return;
      tab.dataset.pvPhase = meta.phase;
      tab.dataset.pvTab = key;
      if (meta.label && !/^\s*$/.test(meta.label)) {
        const current = (tab.textContent || "").replace(/\s+/g, " ").trim();
        if (current !== meta.label) setTabLabel(tab, meta.label);
      }
      if (meta.icon && tab.dataset.pvIcon !== meta.icon) {
        applyTabIcon(tab, meta.icon);
        tab.dataset.pvIcon = meta.icon;
      }
      if (!tab.getAttribute("aria-label")) {
        tab.setAttribute("aria-label", meta.label);
      }
    });

    // Stable visual order: prep cluster then trip cluster within the 3-col grid.
    // Itinerario is "both" — first in Prepara so you can plan days before leaving.
    const order = ["overview", "itinerary", "bookings", "expenses", "packing",
      "explore", "places", "preventivo", "insurance", "documents", "notes"];
    [...tabs.querySelectorAll('[role="tab"]')].forEach((tab) => {
      const key = tabSectionKey(tab);
      const idx = order.indexOf(key);
      tab.style.order = idx >= 0 ? String(idx + 1) : "99";
    });

    ensureStructureTabs(tabs, phase);
    ensureVisiblePhaseTab(tabs, phase);
    injectSectionGuide(tabs);
    polishTripToolbar();
    bindVediSpesePhasePromotion();
  }

  function bindVediSpesePhasePromotion() {
    if (document.documentElement.dataset.pvVediSpeseBound === "1") return;
    document.documentElement.dataset.pvVediSpeseBound = "1";
    document.addEventListener(
      "click",
      (ev) => {
        const btn = ev.target?.closest?.("button, a, [role='button']");
        if (!btn) return;
        const label = (btn.textContent || "").replace(/\s+/g, " ").trim();
        if (!/^Vedi spese/i.test(label)) return;
        // Flip to "In viaggio" before the SPA selects expenses, so the phase
        // filter does not hide Spese and bounce back to Itinerario.
        try {
          sessionStorage.setItem(TRIP_PHASE_KEY, "trip");
        } catch {
          /* ignore */
        }
        document.documentElement.dataset.pvTripPhase = "trip";
        document.querySelectorAll(".pv-trip-phase button[data-phase]").forEach((el) => {
          el.setAttribute("aria-pressed", el.dataset.phase === "trip" ? "true" : "false");
        });
        const hint = document.querySelector(".pv-trip-phase-hint");
        if (hint) hint.textContent = TRIP_PHASE_COPY.trip.hint;
      },
      true
    );
  }

  function injectEventImportRail() {
    const auth = tripAuth();
    const tabs = document.querySelector("#root .main-tabs");
    if (!auth || !tabs) return;
    const active = tabs.querySelector('[role="tab"][aria-selected="true"]');
    const panel = document.getElementById(active?.getAttribute("aria-controls"));
    const section = Object.keys(EVENT_SECTIONS).find(key => panel?.id.endsWith(`-content-${key}`));
    try {
      const pending = JSON.parse(sessionStorage.getItem("pv-event-return-section") || "null");
      if (pending?.id === auth.id && EVENT_SECTIONS[pending.section]) {
        const target = [...tabs.querySelectorAll('[role="tab"]')].find(tab =>
          tab.getAttribute("aria-controls")?.endsWith(`-content-${pending.section}`));
        if (target) {
          sessionStorage.removeItem("pv-event-return-section");
          if (target !== active) {
            target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
            target.click();
            return;
          }
        }
      }
    } catch { /* restore only when session storage is available */ }
    if (!section || !panel || panel.hidden) return;
    let row;
    try { row = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")[auth.id]; }
    catch { /* trip may still be loading */ }
    if (!row?.trip) return;
    const items = (section === "explore" ? row.trip.meta?.eventExplore :
      section === "documents" ? row.trip.meta?.eventDocumentLinks : []) || [];
    const canEdit = row.canEdit !== false && (row.key === auth.key || !row.key);
    injectTripPlanningTools(panel, section, auth, row, canEdit);
    // React owns [data-pv-event-add] and uses the active trip's edit permission.
    // Only imported resource links need an enhanced rail.
    let rail = panel.querySelector(".pv-event-section");
    if (!items.length) {
      rail?.remove();
      return;
    }
    if (!rail) {
      rail = document.createElement("div");
      rail.className = "pv-event-section";
      panel.prepend(rail);
    }
    const listSig = JSON.stringify([
      items, canEdit, row.trip.destination,
      section === "explore" ? row.trip.stops?.map((stop) => stop.title) : null,
    ]);
    if (rail.dataset.listSig === listSig) return;
    rail.dataset.listSig = listSig;
    const links = items.map((item, index) => {
      const url = section === "explore"
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.query + " " + (row.trip.destination || ""))}`
        : item.url;
      const saved = section === "explore" && (row.trip.stops || []).some(stop =>
        stop.title?.trim().toLowerCase() === item.title?.trim().toLowerCase());
      return /^https?:\/\//i.test(url || "") ? `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
        ${saved ? '<span>Già salvato</span>' : section === "explore" && canEdit
          ? `<button type="button" class="button secondary" data-pv-save-explore="${index}">Salva in Luoghi</button>` : ""}</li>` : "";
    }).join("");
    let list = rail.querySelector("ul[aria-label='Materiali importati']");
    if (!links) {
      list?.remove();
      return;
    }
    if (!list) {
      list = document.createElement("ul");
      list.setAttribute("aria-label", "Materiali importati");
      rail.appendChild(list);
    }
    list.innerHTML = links;
    list.querySelectorAll("[data-pv-save-explore]").forEach((button) => {
      button.onclick = () => {
        const item = items[Number(button.dataset.pvSaveExplore)];
        if (item) void window.__pvSaveSuggestedPlace?.({ title: item.title, address: item.query }, button);
      };
    });
  }

  function rekindImportItem(item, kind, bookingType = "") {
    const title =
      String(item?.title || item?.payload?.stop?.title || item?.payload?.booking?.title || "Voce").trim() || "Voce";
    const notes = String(
      item?.payload?.stop?.notes || item?.payload?.booking?.notes || item?.payload?.note || item?.detail || ""
    ).slice(0, 1500);
    const day = item?.payload?.stop?.day || item?.payload?.booking?.date || "";
    const id = item?.id || newImportId("imp");
    if (kind === "booking") {
      const type = BOOKING_TYPE_OPTIONS.includes(bookingType)
        ? bookingType
        : detectBookingType(`${title} ${notes}`) || "Altro";
      const booking = {
        id: item?.payload?.booking?.id || newImportId("book"),
        title: title.slice(0, 120),
        type,
        date: String(day || item?.payload?.booking?.date || "").slice(0, 32),
        checkOut: String(item?.payload?.booking?.checkOut || "").slice(0, 32),
        reference: String(item?.payload?.booking?.reference || "").slice(0, 80),
        url: String(item?.payload?.booking?.url || "").slice(0, 500),
        notes,
      };
      return {
        id,
        kind: "booking",
        title: booking.title,
        detail: bookingDetailFromFields(booking),
        guess: bookingGuessLabel(booking),
        source: item?.source || "",
        payload: { booking },
      };
    }
    if (kind === "checklist") {
      return {
        id,
        kind: "checklist",
        title: title.slice(0, 120),
        detail: "→ Valigia / lista",
        source: item?.source || "",
        payload: { checklist: { id: newImportId("check"), title: title.slice(0, 120), done: false } },
      };
    }
    if (kind === "doc") {
      const url = String(item?.payload?.doc?.url || item?.payload?.booking?.url || "").slice(0, 500);
      return {
        id,
        kind: "doc",
        title: title.slice(0, 120),
        detail: url || "Documento / link",
        source: item?.source || "",
        payload: { doc: { id: newImportId("doc"), title: title.slice(0, 120), url } },
      };
    }
    if (kind === "note") {
      const note = notes || title;
      return {
        id,
        kind: "note",
        title: title.slice(0, 120),
        detail: note.slice(0, 160),
        source: item?.source || "",
        payload: { note },
      };
    }
    const stop = {
      id: item?.payload?.stop?.id || newImportId("stop"),
      title: title.slice(0, 120),
      day: day || undefined,
      time: item?.payload?.stop?.time || undefined,
      category: item?.payload?.stop?.category || "Visita",
      address: String(item?.payload?.stop?.address || "").slice(0, 200),
      notes: notes.slice(0, 800),
      lat: item?.payload?.stop?.lat ?? null,
      lng: item?.payload?.stop?.lng ?? null,
    };
    return {
      id,
      kind: "stop",
      title: stop.title,
      detail: [stop.day, stop.time, stop.address].filter(Boolean).join(" · "),
      source: item?.source || "",
      payload: { stop },
    };
  }

  window.__pvParseEventImport = parseEventImportText;
  window.__pvSummarizeBookingDocument = summarizeBookingDocument;
  window.__pvSyncImportEditsFromDom = syncImportEditsFromDom;
  window.__pvOpenEventImport = openEventImportWizard;
  window.__pvReadImportFile = readImportFile;
  window.__pvApplyImportItemsToTrip = applyImportItemsToTrip;
  window.__pvRenderImportItems = renderImportItems;
  window.__pvMergeImportItems = mergeImportItems;
  window.__pvKindLabel = kindLabel;
  window.__pvSectionForKind = sectionForKind;
  window.__pvRekindImportItem = rekindImportItem;

  function escapeHtml(value) {
    if (window.__pvShared?.escapeHtml) return window.__pvShared.escapeHtml(value);
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatWhen(iso) {
    try {
      return new Intl.DateTimeFormat("it-IT", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso || "";
    }
  }

  function syncPrimaryNavLabels() {
    const home = document.getElementById("pv-nav-home");
    const trips = document.getElementById("pv-nav-trips");
    const inTrip = Boolean(tripAuth()) || document.body.classList.contains("pv-nv-open");
    const shareLock = isShareLinkSession();
    syncShareLockChrome();
    if (home) {
      // Share-link recipients: hide Home — leaving the trip is not allowed.
      home.hidden = shareLock;
      home.toggleAttribute("disabled", shareLock);
      home.setAttribute("aria-hidden", shareLock ? "true" : "false");
      if (shareLock) {
        home.title = "Inizio non disponibile sul link condiviso";
      } else {
        home.title = inTrip
          ? "Inizio — esci dal viaggio e torna alla panoramica"
          : "Inizio — panoramica, crea o apri un viaggio";
      }
    }
    if (trips) {
      trips.title = inTrip
        ? "Viaggi — esci e scegli un altro viaggio"
        : "Viaggi — le cartoline dei tuoi viaggi";
    }
  }

  function syncPrimaryNavState() {
    // Always sync share-lock chrome (brand/Home escape), even before primary nav mounts.
    syncShareLockChrome();
    if (typeof window.__pvSetPrimaryNav !== "function") return;
    syncPrimaryNavLabels();
    // Share recipients live inside the trip — never claim Home as current.
    if (isShareLinkSession() && tripAuth()) {
      if (!document.body.classList.contains("pv-plat-open") &&
          !document.body.classList.contains("pv-magic-open") &&
          !document.getElementById("pv-preventivo-root")?.classList.contains("open") &&
          !document.querySelector(".pv-ux-modal.pv-open")) {
        window.__pvSetPrimaryNav("trips");
        return;
      }
    }
    // User just chose Home: keep Home selected even while hash is clearing.
    if (primaryNavLockActive("home") && !isShareLinkSession()) {
      window.__pvSetPrimaryNav("home");
      return;
    }
    if (primaryNavLockActive()) {
      window.__pvSetPrimaryNav(primaryNavLock.tab);
      return;
    }
    if (document.getElementById("pv-preventivo-root")?.classList.contains("open")) {
      window.__pvSetPrimaryNav("budget");
      return;
    }
    if (document.body.classList.contains("pv-plat-open")) {
      window.__pvSetPrimaryNav("more");
      return;
    }
    if (document.body.classList.contains("pv-magic-open")) {
      // Cusco contestuale: la barra resta sull'area da cui lo hai aperto.
      return;
    }
    const menuOpen = document.querySelector(".pv-ux-modal.pv-open");
    if (menuOpen && (menuOpen.dataset.pvMenu === "settings" || menuOpen.dataset.pvMenu === "profile")) {
      window.__pvSetPrimaryNav(menuOpen.dataset.pvMenu);
      return;
    }
    if (menuOpen && menuOpen.dataset.pvMenu === "trips") {
      window.__pvSetPrimaryNav("trips");
      return;
    }
    // Modali generiche (guida iniziale, strumenti): l'area resta quella vera.
    window.__pvSetPrimaryNav(tripAuth() || document.body.classList.contains("pv-nv-open") ? "trips" : "home");
  }

  /**
   * Legacy trips may carry stop.category values (e.g. «Cultura») that the current
   * Zod enum rejects — that blocked Splitpay expense saves with a cryptic toast.
   */
  const STOP_CAT_OK = new Set([
    "Visita",
    "Spiaggia",
    "Cibo",
    "Trasporto",
    "Alloggio",
    "Altro",
    "Cultura",
    "Natura",
    "Attività",
    "Shopping",
  ]);
  const STOP_CAT_MAP = {
    Cultura: "Visita",
    Natura: "Spiaggia",
    Nature: "Spiaggia",
    Museum: "Visita",
    Attraction: "Visita",
    Restaurant: "Cibo",
    Hotel: "Alloggio",
    Transport: "Trasporto",
  };

  function normalizeStopCategory(raw) {
    const c = String(raw || "").trim();
    if (STOP_CAT_OK.has(c)) return c;
    if (STOP_CAT_MAP[c]) return STOP_CAT_MAP[c];
    return "Altro";
  }

  function sanitizeTripCategories(trip) {
    if (!trip || !Array.isArray(trip.stops)) return trip;
    let changed = false;
    for (const stop of trip.stops) {
      const next = normalizeStopCategory(stop.category);
      if (stop.category !== next) {
        stop.category = next;
        changed = true;
      }
    }
    return changed ? trip : trip;
  }

  function sanitizeStoredTrips() {
    try {
      const raw = localStorage.getItem("viavia-local-trips-v1");
      if (!raw) return;
      const db = JSON.parse(raw);
      let dirty = false;
      for (const row of Object.values(db || {})) {
        if (!row?.trip?.stops) continue;
        const before = JSON.stringify(row.trip.stops.map((s) => s.category));
        sanitizeTripCategories(row.trip);
        const after = JSON.stringify(row.trip.stops.map((s) => s.category));
        if (before !== after) dirty = true;
      }
      if (dirty) localStorage.setItem("viavia-local-trips-v1", JSON.stringify(db));
    } catch {
      /* ignore */
    }
  }

  function hookTripSanitizeFetch() {
    if (window.__pvTripCatSanitize) return;
    window.__pvTripCatSanitize = true;
    const orig = window.fetch;
    if (typeof orig !== "function") return;
    window.fetch = async function pvFetchSanitize(input, init) {
      try {
        // Only rewrite plain string URL + string body (don't break Request objects / api-shim).
        if (typeof input === "string" && /\/api\/trips/i.test(input) && typeof init?.body === "string") {
          const payload = JSON.parse(init.body);
          if (payload?.trip) sanitizeTripCategories(payload.trip);
          else if (Array.isArray(payload?.stops)) sanitizeTripCategories(payload);
          return orig.call(this, input, { ...init, body: JSON.stringify(payload) });
        }
      } catch {
        /* pass through */
      }
      return orig.apply(this, arguments);
    };
  }

  window.addEventListener("pv-outbox-changed", enhanceHomeTripCards);
  window.addEventListener("pv-save-status", enhanceHomeTripCards);
  window.addEventListener("pv-save-status", renderHomeResume);

  const DOC_PREVIEW_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';

  function documentsSectionVisible() {
    return [...document.querySelectorAll("#root h2")].some(
      (h2) =>
        /Documenti del viaggio/i.test(h2.textContent || "") && h2.getClientRects().length > 0
    );
  }

  function guessDocumentPreviewKind(name, mime) {
    const lower = String(name || "").toLowerCase();
    const type = String(mime || "").toLowerCase();
    if (type.startsWith("image/") || /\.(jpe?g|png|gif|webp|heic)$/i.test(lower)) return "image";
    if (type === "application/pdf" || /\.pdf$/i.test(lower)) return "pdf";
    if (type.startsWith("text/") || /\.txt$/i.test(lower)) return "text";
    return "other";
  }

  async function renderPdfPreviewPages(host, blob) {
    const pdfjs = await import("/Pronti-VIA-Web/vendor/pdfjs/pdf.min.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "/Pronti-VIA-Web/vendor/pdfjs/pdf.worker.min.mjs";
    const data = await blob.arrayBuffer();
    const task = pdfjs.getDocument({ data, isEvalSupported: false });
    try {
      const doc = await task.promise;
      const maxPages = Math.min(doc.numPages, 30);
      for (let n = 1; n <= maxPages; n++) {
        const page = await doc.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const width = Math.min(host.clientWidth || 560, 720);
        const scale = Math.max(0.85, Math.min(1.6, width / base.width));
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { alpha: false });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.setAttribute("aria-label", `Pagina ${n} di ${doc.numPages}`);
        await page.render({ canvasContext: ctx, viewport }).promise;
        host.appendChild(canvas);
        page.cleanup();
      }
      if (doc.numPages > maxPages) {
        const note = document.createElement("p");
        note.className = "pv-doc-preview-hint";
        note.textContent = `Anteprima delle prime ${maxPages} pagine su ${doc.numPages}. Scarica per il PDF completo.`;
        host.appendChild(note);
      }
    } finally {
      await task.destroy();
    }
  }

  async function openTripDocumentPreview(fileName) {
    const auth = tripAuth();
    if (!auth) {
      toast("Apri un viaggio per vedere i documenti", "warn");
      return;
    }
    const name = String(fileName || "").trim();
    if (!name) return;
    const headers = { Authorization: `Bearer ${auth.key}` };
    const base = `/api/trips/${encodeURIComponent(auth.id)}/files`;

    openModal(`Anteprima · ${name}`, `
      <div class="pv-doc-preview" data-state="loading">
        <p class="pv-doc-preview-status">Caricamento anteprima…</p>
        <div class="pv-doc-preview-stage" hidden></div>
        <div class="pv-ux-actions">
          <button type="button" class="pv-ux-ghost" data-ux-close>Chiudi</button>
          <button type="button" class="pv-ux-primary" data-pv-doc-download disabled>Scarica</button>
        </div>
      </div>
    `, {
      onMount: (body, modal) => {
        const status = body.querySelector(".pv-doc-preview-status");
        const stage = body.querySelector(".pv-doc-preview-stage");
        const root = body.querySelector(".pv-doc-preview");
        const dlBtn = body.querySelector("[data-pv-doc-download]");
        let objectUrl = "";
        const cleanup = () => {
          if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
            objectUrl = "";
          }
        };
        modal._pvDocCleanup = cleanup;

        void (async () => {
          try {
            const listRes = await fetch(base, { headers });
            const listJson = await listRes.json().catch(() => ({}));
            if (!listRes.ok) throw new Error(listJson.error || "Elenco documenti non disponibile");
            const files = Array.isArray(listJson.files) ? listJson.files : [];
            const meta =
              files.find((f) => f && f.name === name) ||
              files.find((f) => String(f?.name || "").toLowerCase() === name.toLowerCase());
            if (!meta?.id) throw new Error("Documento non trovato");

            const fileRes = await fetch(`${base}/${encodeURIComponent(meta.id)}`, { headers });
            if (!fileRes.ok) throw new Error("Anteprima non riuscita");
            const blob = await fileRes.blob();
            const mime = blob.type || meta.type || "application/octet-stream";
            objectUrl = URL.createObjectURL(blob);
            const kind = guessDocumentPreviewKind(meta.name || name, mime);

            dlBtn.disabled = false;
            dlBtn.onclick = () => {
              const a = document.createElement("a");
              a.href = objectUrl;
              a.download = meta.name || name;
              a.click();
            };

            if (kind === "image") {
              stage.hidden = false;
              status.hidden = true;
              stage.innerHTML = `<img class="pv-doc-preview-img" alt="">`;
              const img = stage.querySelector("img");
              img.alt = meta.name || name;
              img.src = objectUrl;
            } else if (kind === "text") {
              stage.hidden = false;
              status.hidden = true;
              stage.innerHTML = `<pre class="pv-doc-preview-text"></pre>`;
              stage.querySelector("pre").textContent = (await blob.text()).slice(0, 200000);
            } else if (kind === "pdf") {
              stage.hidden = false;
              status.textContent = "Preparazione pagine PDF…";
              stage.innerHTML =
                `<div class="pv-doc-pdf-pages" role="document" aria-label="Anteprima PDF"></div>` +
                `<p class="pv-doc-preview-hint">Scorri per vedere le pagine. Usa Scarica per il file originale.</p>`;
              await renderPdfPreviewPages(stage.querySelector(".pv-doc-pdf-pages"), blob);
              status.hidden = true;
            } else {
              status.textContent =
                "Anteprima non disponibile per questo tipo di file. Puoi scaricarlo.";
              stage.hidden = true;
            }
            root.dataset.state = "ready";
          } catch (err) {
            cleanup();
            status.hidden = false;
            status.textContent = err instanceof Error ? err.message : "Anteprima non riuscita";
            stage.hidden = true;
            root.dataset.state = "error";
            dlBtn.disabled = true;
          }
        })();
      },
    });
  }

  function enhanceDocumentFilePreview() {
    if (!tripAuth() || !documentsSectionVisible()) return;
    for (const card of document.querySelectorAll("#root .booking-card")) {
      const downloadBtn = card.querySelector('button.icon-btn[aria-label^="Scarica "]');
      if (!downloadBtn) continue;
      if (card.querySelector(".pv-doc-preview-btn")) continue;
      const name = (downloadBtn.getAttribute("aria-label") || "").replace(/^Scarica\s+/i, "").trim();
      if (!name) continue;
      card.dataset.pvDocPreview = "1";

      const previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "icon-btn pv-doc-preview-btn";
      previewBtn.setAttribute("aria-label", `Anteprima ${name}`);
      previewBtn.title = "Anteprima senza scaricare";
      previewBtn.innerHTML = DOC_PREVIEW_ICON;
      downloadBtn.insertAdjacentElement("beforebegin", previewBtn);
      previewBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        void openTripDocumentPreview(name);
      });

      const title = card.querySelector(".grow h3");
      if (title && !title.dataset.pvDocPreviewTitle) {
        title.dataset.pvDocPreviewTitle = "1";
        title.classList.add("pv-doc-preview-title");
        title.title = "Apri anteprima";
        title.addEventListener("click", (ev) => {
          ev.preventDefault();
          void openTripDocumentPreview(name);
        });
      }
    }
  }

  /* === Correzione bug video iPhone: nomi semplici, valigia, preventivo === */
  // Rinomine semplici: copia canonica in lib/shared-helpers.mjs.
  const PV_SIMPLE_LABELS = window.__pvShared?.SIMPLE_LABELS || [];
  function fixVideoBugs() {
    // Nomi tecnici residui in italiano semplice (solo testo visibile).
    document.querySelectorAll("button, a, label, th, h2, h3, span").forEach((el) => {
      if (el.children.length) return;
      const raw = (el.textContent || "").trim();
      if (!raw || raw.length > 60) return;
      for (const [re, label] of PV_SIMPLE_LABELS) {
        if (re.test(raw)) { el.textContent = label; break; }
      }
    });
    // Valigia: duplicati esatti mostrati una volta (dati non cancellati),
    // categorie senza voci visibili nascoste.
    const rows = [...document.querySelectorAll(".check-row")];
    if (rows.length) {
      const seen = new Set();
      for (const row of rows) {
        const title = row.querySelector(".check-title, label, strong")?.textContent || row.textContent || "";
        const key = window.__pvShared?.dedupeRowKey
          ? window.__pvShared.dedupeRowKey(title, row.dataset.pvPackSection, row.classList.contains("done"))
          : title.replace(/\s+/g, " ").trim().toLowerCase();
        if (!key) continue;
        if (seen.has(key)) row.dataset.pvDupe = "1";
        else { seen.add(key); delete row.dataset.pvDupe; }
      }
      document.querySelectorAll(".pv-pack-cat-label").forEach((label) => {
        const cat = label.dataset.cat;
        const visible = rows.some((r) => r.dataset.pvPackSection === cat && !r.hidden && r.dataset.pvDupe !== "1");
        label.hidden = !visible;
      });
    }
    // Errori tecnici grezzi -> italiano semplice (bug audit 9).
    document.querySelectorAll("p, span, div, li").forEach((el) => {
      if (el.children.length) return;
      const t = (el.textContent || "").trim();
      if (/failed to fetch|networkerror|load failed/i.test(t) && t.length < 160) {
        el.textContent = "Connessione non riuscita. Controlla internet e tocca Riprova.";
      }
    });
    document.querySelectorAll('[aria-label="Close"]').forEach((el) => el.setAttribute("aria-label", "Chiudi"));
    document.querySelectorAll(".pv-recent-trash, .pv-delete-trip").forEach((el) => {
      if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Rimuovi viaggio");
      if (!el.textContent.trim()) el.title = "Rimuovi viaggio";
    });
    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      if (/Scrivi o allega un file/.test(el.placeholder)) el.placeholder = "Scrivi a Cusco…";
    });
    // Preventivo bloccato su «Caricamento…»: dopo 8s errore semplice + Riprova.
    document.querySelectorAll("p, div").forEach((el) => {
      if (el.children.length || (el.textContent || "").trim() !== "Caricamento preventivo…") return;
      if (el.dataset.pvPrevWatch) return;
      el.dataset.pvPrevWatch = "1";
      setTimeout(() => {
        if (!el.isConnected || (el.textContent || "").trim() !== "Caricamento preventivo…") return;
        el.innerHTML = "";
        const msg = document.createElement("span");
        msg.textContent = "Il preventivo ci mette troppo. Controlla la connessione e riprova. ";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "button secondary";
        btn.textContent = "Riprova";
        btn.onclick = () => location.reload();
        el.append(msg, btn);
      }, 8000);
    });
  }


  // Vecchi link: #ai/#pronty, #trips/#viaggi, #section=valigia ecc.
  let oldHashHandled = "";
  function handleOldHash() {
    const raw = String(location.hash || "");
    if (!raw || raw === oldHashHandled) return;
    const plain = raw.replace(/^#/, "").split(/[&=?]/)[0].toLowerCase();
    const params = new URLSearchParams(raw.replace(/^#/, ""));
    const sectionRaw = (params.get("section") || params.get("tab") || params.get("sezione") || "").toLowerCase();
    const resolved = window.__pvStructure?.resolveSection?.(sectionRaw);
    const section = resolved === "lista" ? "packing" : resolved === "overview" ? "overview" : (resolved || sectionRaw);
    if (section && tripAuth()) {
      oldHashHandled = raw;
      if (section === "overview") window.__pvShowOverview?.();
      else openTripSection(section);
      return;
    }
    if (plain === "ai" || plain === "pronty") {
      oldHashHandled = raw;
      window.__pvOpenProntyContextual?.("chiedi", "");
      return;
    }
    if (plain === "trips" || plain === "viaggi") { oldHashHandled = raw; navGoTrips(); return; }
    if (plain === "hub" || plain === "gruppo") {
      oldHashHandled = raw;
      if (tripAuth()) void window.__pvNuovaSchermata?.openSection?.("gruppo");
      else { toast("Apri un viaggio per vedere il gruppo", "warn"); navGoTrips(); }
      return;
    }
    if (plain === "more" || plain === "altro") { oldHashHandled = raw; document.getElementById("pv-nav-more")?.click(); }
  }

  function tick() {
    if (document.hidden) return;
    const run = (fn) => {
      try {
        fn();
      } catch {
        /* keep suite alive */
      }
    };
    const inTrip = Boolean(tripAuth()) || document.body.classList.contains("pv-nv-open");
    run(() => {
      const mark = document.querySelector("#pv-account-chip .pv-account-mark");
      const brand = document.querySelector("#root .topbar .brand");
      if (mark && brand && !brand.querySelector(".pv-account-mark")) brand.prepend(mark.cloneNode(true));
    });
    run(() => {
      if (typeof window.__pvPlaceThemeToggle === "function") window.__pvPlaceThemeToggle();
    });
    run(ensureStyles);
    run(fixVideoBugs);
    run(cleanupLegacyChrome);
    run(() => document.body.classList.toggle("pv-trip-open", inTrip));
    run(injectOfflineChip);
    run(syncPrimaryNavState);
    run(handleOldHash);
    run(renderHomeResume); // in viaggio rimuove la scheda Inizio; in Inizio la aggiorna subito
    if (inTrip) {
      run(ensureItineraryLayoutPolish);
      run(injectEmptyStates);
      run(injectMemberRoles);
      run(injectTripDeleteButton);
      run(enhanceTripModeNav);
      run(injectEventImportRail);
      run(polishLocalOnlyBanner);
      run(enhanceDocumentFilePreview);
    } else {
      run(renderHomeTrips);
      run(enhanceHomeTripCards);
      run(enhanceRecentTripsDelete);
      run(injectHomeImportEntry);
      run(injectHomeDeleteEntry);
      run(polishHomeActionsRow);
    }
  }

  window.addEventListener("pv-share-blocked", (ev) => {
    toast(ev?.detail?.message || "Link non pronto", "warn");
  });

  // Mappa struttura 4 aree in parallelo (non blocca l'avvio): quando arriva,
  // sezioni secondarie e vecchi hash usano la copia canonica in lib/.
  void pvImportLib("structure-4aree.mjs").then((m) => { window.__pvStructure = m; }).catch(() => {});
  hookSaveToastsAndRevisions();
  hookTripSanitizeFetch();
  sanitizeStoredTrips();
  const obs = new MutationObserver((records) => {
    if (document.hidden || tick._t) return;
    // Ignore pure stylesheet churn — rewriting <style> used to re-fire this loop.
    const meaningful = records.some((rec) => {
      const nodes = [...rec.addedNodes, ...rec.removedNodes];
      if (!nodes.length) return rec.type === "childList" && rec.target && rec.target.nodeName !== "STYLE" && rec.target.nodeName !== "HEAD";
      return nodes.some((n) => n.nodeName !== "STYLE" && n.nodeType === 1);
    });
    if (!meaningful) return;
    tick._t = setTimeout(() => {
      tick._t = 0;
      tick();
    }, 480);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("hashchange", () => {
    setTimeout(() => {
      void redeemInviteFromHash();
      tick();
    }, 200);
  });
  function updateAtMidnight() {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    setTimeout(() => { tick(); updateAtMidnight(); }, midnight.getTime() - Date.now() + 100);
  }
  updateAtMidnight();
  setTimeout(tick, 500);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
  setTimeout(() => {
    void redeemInviteFromHash();
    maybeOnboarding();
  }, 2200);
})();
