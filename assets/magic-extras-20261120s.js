/**
 * Free Wanderlog-parity extras for Pronti? VIA!
 * - Cusco animato: aiuto viaggio — Idee + chat + Lingua
 *   Funziona prima e durante il viaggio; FAB a tondino spostabile
 * - Packing list templates
 * - Budget privato + expense category breakdown
 * - Day-colored map pins, distances, meteo, FX in Spese, link utili
 */
(() => {
  const STYLE_ID = "pv-magic-extras-css";
  const ROOT_ID = "pv-magic-root";
  const AI_NAME = "Cusco";
  const AI_FAB_POS_KEY = "viavia-pronty-fab-pos-v3";
  const AI_PANEL_POS_KEY = "viavia-pronty-panel-pos";
  // Dock: both FABs stack on the right, clear of the home indicator.
  const FAB_SAFE = "max(48px, env(safe-area-inset-bottom, 0px) + 24px)";
  const FAB_GAP = 24;
  const FAB_SIZE = 62;
  const FAB_DOCK_RIGHT = 18;
  // Lower slot offset from safe bottom, then Cusco sits one slot above.
  const FAB_SLOT = FAB_SIZE + FAB_GAP;
  const PRONTY_FAB_BOTTOM = `calc(${FAB_SAFE} + ${FAB_SLOT}px)`;
  const DAY_COLORS = ["#007d82", "#4770b1", "#bb7735", "#8965a7", "#c05f67", "#528545", "#2a9d8f", "#e76f51"];
  const WMO = {
    0: "Sereno",
    1: "Prevalentemente sereno",
    2: "Parzialmente nuvoloso",
    3: "Coperto",
    45: "Nebbia",
    48: "Nebbia",
    51: "Pioggerella",
    61: "Pioggia",
    63: "Pioggia",
    65: "Pioggia forte",
    71: "Neve",
    80: "Rovesci",
    95: "Temporale",
  };

  const PACKING_TEMPLATES = {
    Mare: [
      { title: "Costume e asciugamano", section: "Abbigliamento" },
      { title: "Crema solare", section: "Igiene" },
      { title: "Occhiali da sole", section: "Abbigliamento" },
      { title: "Ciabatte", section: "Abbigliamento" },
      { title: "Cappello", section: "Abbigliamento" },
      { title: "Documenti e assicurazione", section: "Documenti" },
      { title: "Caricabatterie", section: "Elettronica" },
      { title: "Medicinali di base", section: "Farmaci" },
    ],
    Città: [
      { title: "Scarpe comode", section: "Abbigliamento" },
      { title: "Adattatore prese", section: "Elettronica" },
      { title: "Power bank", section: "Elettronica" },
      { title: "Documenti e biglietti", section: "Documenti" },
      { title: "Ombrello leggero", section: "Abbigliamento" },
      { title: "Borraccia", section: "Altro" },
      { title: "Medicinali di base", section: "Farmaci" },
      { title: "Caricabatterie", section: "Elettronica" },
    ],
    Montagna: [
      { title: "Scarponcini", section: "Abbigliamento" },
      { title: "Giacca antivento", section: "Abbigliamento" },
      { title: "Pile / strati", section: "Abbigliamento" },
      { title: "Borraccia", section: "Altro" },
      { title: "Crema solare", section: "Igiene" },
      { title: "Kit primo soccorso", section: "Farmaci" },
      { title: "Torcia / frontale", section: "Altro" },
      { title: "Documenti", section: "Documenti" },
    ],
    Famiglia: [
      { title: "Documenti di tutti", section: "Documenti" },
      { title: "Snack e borracce", section: "Altro" },
      { title: "Giochi / cuffie", section: "Altro" },
      { title: "Cambio extra", section: "Abbigliamento" },
      { title: "Medicinali e termometro", section: "Farmaci" },
      { title: "Crema solare", section: "Igiene" },
      { title: "Caricabatterie", section: "Elettronica" },
      { title: "Prenotazioni stampate / senza connessione", section: "Documenti" },
    ],
  };
  const PACKING_SECTION_ORDER = [
    "Documenti",
    "Abbigliamento",
    "Igiene",
    "Farmaci",
    "Elettronica",
    "Altro",
  ];

  function ensureStyles() {
    let style = document.getElementById(STYLE_ID);
    if (style && style.dataset.pvReady === "20261120s") return;
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      document.head.appendChild(style);
    }
    style.dataset.pvReady = "20261120s";
    style.textContent = `
      /* z-index must clear trip chrome and sit with other FABs (Gruppo is 120100 on the left). */
      #${ROOT_ID}{position:fixed;inset:0;z-index:120040;pointer-events:none;font-family:inherit}
      #${ROOT_ID}.pv-open{z-index:120200;pointer-events:auto}
      #${ROOT_ID} > *{pointer-events:auto}
      #${ROOT_ID} .pv-magic-scrim{display:none;position:fixed;inset:0;background:rgba(12,32,40,.48);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);z-index:0}
      #${ROOT_ID}.pv-open .pv-magic-scrim{display:block}
      /* While Cusco is open, hide competing FABs so they don't crowd the sheet */
      #${ROOT_ID}.pv-open .pv-magic-btn,
      body.pv-magic-open .pv-prev-launch,
      body.pv-magic-open #pv-plat-fab{opacity:0!important;pointer-events:none!important;visibility:hidden!important}
      #${ROOT_ID} .pv-magic-btn{
        appearance:none;border:0;position:fixed;right:${FAB_DOCK_RIGHT}px;bottom:${PRONTY_FAB_BOTTOM};z-index:2;
        width:${FAB_SIZE}px;height:${FAB_SIZE}px;border-radius:50%;padding:0;
        background:radial-gradient(circle at 30% 28%,#2bb7bc 0%,#007d82 55%,#0a5c60 100%);
        color:#fff;box-shadow:0 14px 32px rgba(0,70,80,.38),inset 0 1px 0 rgba(255,255,255,.25);
        cursor:grab;display:inline-flex;align-items:center;justify-content:center;
        touch-action:none;user-select:none;-webkit-user-select:none;
        transition:transform .15s ease,box-shadow .15s ease;
      }
        50%{transform:translateY(-5px)}
      }
      #${ROOT_ID} .pv-magic-btn:active{cursor:grabbing;animation:none;transform:scale(.96)}
      #${ROOT_ID} .pv-magic-btn.pv-dragging{cursor:grabbing;animation:none;transform:scale(1.04);box-shadow:0 18px 40px rgba(0,70,80,.45)}
      #${ROOT_ID} .pv-magic-btn[disabled]{opacity:.6;cursor:wait;animation:none}
      #${ROOT_ID} .pv-magic-btn{overflow:visible;border:0;background:transparent;box-shadow:none;width:70px;height:auto;flex-direction:column}
      #${ROOT_ID} .pv-magic-btn .pv-cusco-ring{position:relative;inset:auto;width:62px;height:62px;flex:none;display:block;border:3px solid #0b4f4a;border-radius:50%;overflow:hidden;background:var(--bozza-card,#fff);box-shadow:0 14px 32px rgba(7,51,47,.42)}
      #${ROOT_ID} .pv-cusco-char{width:100%;height:100%;display:block;background:transparent}
      #${ROOT_ID} .pv-cusco-body{transform-box:view-box;transform-origin:195px 300px;animation:pv-cusco-breathe 3.6s ease-in-out infinite}
      #${ROOT_ID} .pv-cusco-head{transform-box:view-box;transform-origin:210px 196px;animation:pv-cusco-head-idle 3.6s ease-in-out infinite}
      #${ROOT_ID} .pv-cusco-arm{transform-box:view-box;transform-origin:160px 190px;animation:pv-cusco-wave 1.15s ease-in-out infinite}
      #${ROOT_ID} .pv-cusco-ear{transform-box:view-box}
      #${ROOT_ID} .pv-cusco-ear.l{transform-origin:150px 96px;animation:pv-cusco-ear 5.2s ease-in-out infinite}
      #${ROOT_ID} .pv-cusco-ear.r{transform-origin:272px 92px;animation:pv-cusco-ear 5.2s ease-in-out 2.6s infinite}
      #${ROOT_ID} .pv-cusco-lid{fill:#eadfce;transform-box:fill-box;transform-origin:center;transform:scaleY(0);animation:pv-cusco-blink 4.6s ease-in-out infinite}
      #${ROOT_ID} .pv-magic-btn .pv-cusco-name{position:relative;z-index:2;margin-top:-10px;padding:2px 10px;border:1.5px solid #fff;border-radius:999px;background:#07332f;color:#fff;font-size:11px;font-weight:900;line-height:1.35;white-space:nowrap;box-shadow:0 6px 16px rgba(7,51,47,.35);pointer-events:none}
      @keyframes pv-cusco-breathe{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-2px) scaleY(1.012)}}
      @keyframes pv-cusco-head-idle{0%,100%{transform:rotate(0)}50%{transform:rotate(-1.6deg)}}
      @keyframes pv-cusco-wave{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(8deg)}}
      @keyframes pv-cusco-ear{0%,88%,100%{transform:rotate(0)}92%{transform:rotate(-5deg)}96%{transform:rotate(3deg)}}
      @keyframes pv-cusco-blink{0%,92%,100%{transform:scaleY(0)}95%,97%{transform:scaleY(1)}}
      @media (prefers-reduced-motion:reduce){#${ROOT_ID} .pv-cusco-body,#${ROOT_ID} .pv-cusco-head,#${ROOT_ID} .pv-cusco-arm,#${ROOT_ID} .pv-cusco-ear,#${ROOT_ID} .pv-cusco-lid{animation:none!important}}
      body.pv-keyboard-open #${ROOT_ID} .pv-magic-btn{display:none!important}
      #${ROOT_ID} .pv-magic-btn .pv-pronty-label{
        position:absolute;right:68px;bottom:14px;white-space:nowrap;
        background:#0f2c31;color:#fff;font:700 11px/1 inherit;letter-spacing:.02em;
        padding:6px 10px;border-radius:999px;box-shadow:0 6px 16px rgba(0,0,0,.18);
        opacity:0;transform:translateX(6px);pointer-events:none;transition:opacity .15s,transform .15s;
      }
      #${ROOT_ID} .pv-magic-btn:hover .pv-pronty-label,#${ROOT_ID} .pv-magic-btn:focus-visible .pv-pronty-label{opacity:1;transform:none}
      #${ROOT_ID} .pv-magic-panel{
        position:fixed;right:16px;bottom:calc(${FAB_SAFE} + ${FAB_SIZE * 2 + FAB_GAP * 2}px);z-index:1;
        width:min(400px,calc(100vw - 24px));max-height:min(78vh,680px);
        overflow:hidden;display:flex;flex-direction:column;background:#fff;
        border:1px solid #d0e0e0;border-radius:22px;
        box-shadow:0 22px 60px rgba(12,40,48,.28);padding:0;
        touch-action:auto;
      }
      #${ROOT_ID} .pv-magic-panel[hidden]{display:none !important}
      #${ROOT_ID} .pv-magic-panel .pv-drag-handle{cursor:grab;touch-action:none}
      #${ROOT_ID} .pv-magic-panel .pv-drag-handle:active{cursor:grabbing}
      #${ROOT_ID} .pv-panel-head{flex:0 0 auto;padding:12px 14px 10px;border-bottom:1px solid #e8f0f0;background:#f7fbfb}
      #${ROOT_ID} .pv-panel-body{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 14px 8px}
      #${ROOT_ID} .pv-panel-foot{flex:0 0 auto;padding:10px 14px 14px;border-top:1px solid #e8f0f0;background:#fff}
      #${ROOT_ID} .pv-magic-panel h3{margin:8px 0 4px;font-size:1.12rem;color:#0f2c31;font-weight:700}
      #${ROOT_ID} .pv-magic-panel .pv-lead{margin:0 0 10px;color:#2f4e55;font-size:.88rem;line-height:1.45}
      #${ROOT_ID} .pv-magic-panel p{margin:0 0 12px;color:#3d5960;font-size:.92rem}
      #${ROOT_ID} .pv-magic-panel label{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-top:1px solid #eef3f3;font-size:.92rem;color:#1d3338}
      #${ROOT_ID} .pv-magic-panel .pv-meta{display:block;color:#4d676e;font-size:.8rem;margin-top:2px}
      #${ROOT_ID} .pv-tabs{display:flex;gap:4px;margin:0;padding:3px;background:#e4efef;border-radius:12px}
      #${ROOT_ID} .pv-tabs button{flex:1;appearance:none;border:0;border-radius:10px;padding:10px 6px;font:600 13px inherit;color:#2f5056;background:transparent;cursor:pointer;min-height:40px}
      #${ROOT_ID} .pv-tabs button.active{background:#fff;color:#007d82;box-shadow:0 1px 4px rgba(0,80,90,.12)}
      #${ROOT_ID} .pv-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
      #${ROOT_ID} .pv-actions button,#${ROOT_ID} .pv-card-actions button{appearance:none;border:0;border-radius:12px;padding:11px 14px;font:600 13px inherit;cursor:pointer;min-height:42px}
      #${ROOT_ID} .pv-actions .primary,#${ROOT_ID} .pv-card-actions .primary{background:#007d82;color:#fff}
      #${ROOT_ID} .pv-actions .ghost,#${ROOT_ID} .pv-card-actions .ghost{background:#eef5f5;color:#1d3338}
      #${ROOT_ID} .pv-status{font-size:.82rem;color:#3d5960;min-height:1.2em;margin:8px 0 0}
      #${ROOT_ID} .pv-chips{display:flex;flex-wrap:nowrap;gap:8px;margin:0 0 12px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:2px;scrollbar-width:none}
      #${ROOT_ID} .pv-chips::-webkit-scrollbar{display:none}
      #${ROOT_ID} .pv-chips button{appearance:none;border:1px solid #b8d0d0;background:#fff;color:#124048;border-radius:999px;padding:9px 12px;font:600 12px inherit;cursor:pointer;white-space:nowrap;flex:0 0 auto;min-height:38px}
      #${ROOT_ID} .pv-chat{display:flex;flex-direction:column;gap:10px;min-height:120px;max-height:none;overflow:visible;padding:0 0 8px}
      #${ROOT_ID} .pv-bubble{max-width:100%;padding:12px 14px;border-radius:16px;font-size:.92rem;line-height:1.5;color:#122f34;white-space:pre-wrap;word-break:break-word}
      #${ROOT_ID} .pv-bubble.bot{align-self:stretch;background:#eaf5f5;border:1px solid #d5e8e8;border-bottom-left-radius:6px;color:#0f2c31}
      #${ROOT_ID} .pv-bubble.user{align-self:flex-end;max-width:90%;background:#007d82;color:#fff;border-bottom-right-radius:6px}
      #${ROOT_ID} .pv-chat-form{display:grid;grid-template-columns:auto 1fr auto;gap:8px;margin:0;align-items:center}
      #${ROOT_ID} .pv-chat-form input,#${ROOT_ID} .pv-lang-pair textarea,#${ROOT_ID} .pv-magic-panel select{width:100%;border:1px solid #b8d0d0;border-radius:12px;padding:12px 14px;font:inherit;color:#122f34;background:#fff;min-height:44px}
      #${ROOT_ID} .pv-chat-form > button[type="submit"]{appearance:none;border:0;border-radius:12px;padding:12px 16px;background:#007d82;color:#fff;font:600 14px inherit;cursor:pointer;min-height:44px}
      #${ROOT_ID} .pv-chat-attach{
        appearance:none;border:1px solid #b8d0d0;border-radius:12px;width:44px;height:44px;padding:0;
        background:#eef5f5;color:#12343c;font:700 18px/1 inherit;cursor:pointer;display:grid;place-items:center
      }
      #${ROOT_ID} .pv-chat-attach:disabled{opacity:.55;cursor:wait}
      #${ROOT_ID} .pv-chat-files{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
      #${ROOT_ID} .pv-chat-file-chip{
        display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;
        background:#fff;border:1px solid #cfe0e4;font:650 12px/1 inherit;color:#12343c;max-width:100%
      }
      #${ROOT_ID} .pv-chat-file-chip button{appearance:none;border:0;background:transparent;color:#7a2e28;font:800 12px inherit;cursor:pointer;padding:0}
      #${ROOT_ID} .pv-chat-import{
        margin:10px 0 0;padding:12px;border-radius:14px;border:1px solid #d7e4e6;background:#f7fbfb;color:#12343c
      }
      #${ROOT_ID} .pv-chat-import h4{margin:0 0 8px;font-size:.95rem;color:#0f2c31}
      /* Keep dark ink even when travel-diary maps .pv-lead to pale --diary-ink (dark theme). */
      #${ROOT_ID} .pv-chat-import :is(.pv-lead,.pv-import-count,.pv-import-group h4,.pv-import-hint,.pv-import-map,.title,.detail,.pv-imp-guess,p,strong){
        color:#12343c !important
      }
      #${ROOT_ID} .pv-chat-import .pv-lead strong{color:#0f2c31 !important}
      #${ROOT_ID} .pv-chat-import .pv-import-item,
      #${ROOT_ID} .pv-chat-import .pv-import-group,
      #${ROOT_ID} .pv-chat-import .pv-import-hint{color:#12343c}
      #${ROOT_ID} .pv-chat-import .pv-import-items{max-height:min(36vh,320px)}
      #${ROOT_ID} .pv-chat-import-actions{display:none}
      #${ROOT_ID} .pv-chat-kind-select{
        margin:6px 0 0;width:100%;box-sizing:border-box;border:1px solid #cfe0e4;border-radius:10px;
        padding:8px 10px;font:550 .82rem inherit;background:#fff;color:#12343c
      }
      #${ROOT_ID} .pv-chat-missing{
        margin:6px 0 0;padding:6px 8px;border-radius:10px;background:#fff6e8;border:1px solid #f0d2a0;
        color:#7a4b00;font:650 .75rem/1.35 inherit
      }
      #${ROOT_ID} .pv-chat-clarify{
        display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px
      }
      #${ROOT_ID} .pv-chat-clarify button{
        appearance:none;border:1px solid #b8d0d0;background:#fff;color:#124048;border-radius:999px;
        padding:8px 12px;font:650 12px inherit;cursor:pointer;min-height:36px
      }
      #${ROOT_ID} .pv-actions .primary{
        appearance:none;border:0;border-radius:999px;padding:10px 14px;font:700 13px inherit;cursor:pointer;
        min-height:40px;background:#007d82;color:#fff
      }
      #${ROOT_ID} .pv-actions [data-chat-imp-apply]{flex:1 1 100%}
      #${ROOT_ID} .pv-results-title{margin:14px 0 8px;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:#4d676e;font-weight:700}
      #${ROOT_ID} .pv-place-card{display:grid;grid-template-columns:64px 1fr;gap:12px;padding:12px;margin:0 0 10px;border:1px solid #e0ecec;border-radius:14px;background:#fbfefe}
      #${ROOT_ID} .pv-place-card img{width:64px;height:64px;object-fit:cover;border-radius:12px;background:#e8f0f0}
      #${ROOT_ID} .pv-place-card .pv-ph{width:64px;height:64px;border-radius:12px;background:linear-gradient(160deg,#cfe6e6,#eef7f7);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#1a4a50;font-size:.62rem;font-weight:700;text-align:center;padding:4px;line-height:1.15;letter-spacing:.02em;text-transform:uppercase}
      #${ROOT_ID} .pv-place-card .pv-ph .pv-ph-ico{font-size:.72rem;line-height:1.1;font-weight:800;letter-spacing:.04em;text-transform:uppercase;opacity:.85}
      #${ROOT_ID} .pv-place-card strong{display:block;font-size:.95rem;color:#0f2c31;margin-bottom:3px;line-height:1.25}
      #${ROOT_ID} .pv-place-card .pv-kind-tag{display:inline-block;margin:0 0 4px;padding:2px 7px;border-radius:999px;background:#e4f2f2;color:#0f5a60;font-size:.68rem;font-weight:700;letter-spacing:.03em;text-transform:uppercase}
      #${ROOT_ID} .pv-place-card .pv-extract{font-size:.84rem;color:#35555c;line-height:1.4;margin:0 0 10px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
      #${ROOT_ID} .pv-card-actions{display:flex;flex-wrap:wrap;gap:8px}
      #${ROOT_ID} .pv-card-actions .primary{flex:1 1 100%}
      #${ROOT_ID} .pv-card-actions a,#${ROOT_ID} .pv-card-actions button{font-size:12px;padding:10px 12px;text-decoration:none;text-align:center;display:inline-flex;align-items:center;justify-content:center;border-radius:11px;min-height:40px;box-sizing:border-box;flex:1 1 calc(50% - 4px)}
      #${ROOT_ID} .pv-card-actions a.ghost{border:1px solid #a9c4c4;background:#fff;color:#122f34;font-weight:600}
      #${ROOT_ID} .pv-lang-pair{display:grid;gap:10px}
      #${ROOT_ID} .pv-lang-pair label{display:grid;gap:4px;border:0;padding:0;font-size:.78rem;font-weight:700;color:#4d676e;letter-spacing:.04em;text-transform:uppercase}
      #${ROOT_ID} .pv-lang-pair textarea{min-height:72px;resize:vertical;font:400 .92rem inherit;text-transform:none;letter-spacing:normal;color:#122f34}
      #${ROOT_ID} .pv-lang-situations{display:flex;flex-wrap:nowrap;gap:8px;margin:0 0 12px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
      #${ROOT_ID} .pv-lang-situations::-webkit-scrollbar{display:none}
      #${ROOT_ID} .pv-lang-situations button{appearance:none;border:1px solid #b8d0d0;background:#fff;color:#124048;border-radius:999px;padding:9px 12px;font:600 12px inherit;cursor:pointer;white-space:nowrap;flex:0 0 auto;min-height:38px}
      #${ROOT_ID} .pv-lang-situations button.active{background:#007d82;color:#fff;border-color:#007d82}
      #${ROOT_ID} .pv-phrase{appearance:none;border:1px solid #d9e7e7;background:#f7fbfb;border-radius:14px;padding:12px;text-align:left;cursor:pointer;width:100%;margin:0 0 8px;display:grid;gap:6px}
      #${ROOT_ID} .pv-phrase strong{display:block;font-size:1.02rem;color:#0f2c31;line-height:1.35}
      #${ROOT_ID} .pv-phrase .pv-phrase-it{display:block;font-size:.84rem;color:#4d676e}
      #${ROOT_ID} .pv-phrase .pv-phrase-hint{display:block;font-size:.78rem;color:#007d82;font-weight:600}
      #${ROOT_ID} .pv-phrase-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}
      #${ROOT_ID} .pv-phrase-actions button{appearance:none;border:0;border-radius:10px;padding:8px 10px;font:600 12px inherit;cursor:pointer;min-height:36px;background:#e4f2f2;color:#0f5a60}
      #${ROOT_ID} .pv-lang-say{display:grid;grid-template-columns:1fr auto;gap:8px;margin:0 0 12px}
      #${ROOT_ID} .pv-lang-say input{width:100%;border:1px solid #b8d0d0;border-radius:12px;padding:12px 14px;font:inherit;color:#122f34;background:#fff;min-height:44px}
      #${ROOT_ID} .pv-lang-say button{appearance:none;border:0;border-radius:12px;padding:12px 14px;background:#007d82;color:#fff;font:600 13px inherit;cursor:pointer;min-height:44px;white-space:nowrap}
      #${ROOT_ID} .pv-lang-home{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#eef6f6;color:#1d3338;font-size:.88rem;line-height:1.45}
      @media (max-width:640px){
        #${ROOT_ID} .pv-magic-btn{
          right:16px;width:58px;height:58px;
          bottom:calc(max(52px, env(safe-area-inset-bottom, 0px) + 28px) + 82px);
        }
        #${ROOT_ID} .pv-magic-panel{
          left:0!important;right:0!important;bottom:var(--pv-chat-keyboard, 0px)!important;top:auto!important;
          width:100%;max-width:none;max-height:88vh;max-height:min(88dvh,var(--pv-chat-viewport, 88dvh));
          height:88vh;height:min(88dvh,var(--pv-chat-viewport, 88dvh));
          border-radius:18px 18px 0 0;border-left:0;border-right:0;border-bottom:0;
        }
        #${ROOT_ID} .pv-magic-btn .pv-pronty-label{display:none}
        #${ROOT_ID} .pv-place-card{grid-template-columns:56px 1fr;gap:10px;padding:12px}
        #${ROOT_ID} .pv-place-card img,#${ROOT_ID} .pv-place-card .pv-ph{width:56px;height:56px}
        #${ROOT_ID} .pv-card-actions{grid-template-columns:1fr 1fr}
        #${ROOT_ID} .pv-bubble{font-size:.94rem;line-height:1.55}
      }
      .pv-extras-bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px;align-items:center}
      .pv-extras-bar button,.pv-budget-box button,.pv-chart-box button{appearance:none;border:1px solid #c9dbdb;background:#fff;color:#184047;border-radius:999px;padding:7px 12px;font:600 12px inherit;cursor:pointer;min-height:40px}
      .pv-extras-bar button:hover,.pv-budget-box button:hover{background:#eef7f7}
      .pv-extras-bar button[aria-busy="true"]{opacity:.65;pointer-events:none}
      .pv-pack-cats{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
      .pv-pack-cats button{appearance:none;border:1px solid var(--diary-line,#d5e3e6);background:var(--diary-paper,#fff);color:var(--diary-ink,#12343c);border-radius:999px;padding:6px 11px;font:650 .78rem/1.2 inherit;cursor:pointer;min-height:36px}
      .pv-pack-cats button[aria-pressed="true"]{background:var(--diary-action,#16564b);border-color:var(--diary-action,#16564b);color:#fff}
      .pv-pack-cat-label{margin:.85rem 0 .4rem;padding:0 .1rem;font:750 .72rem/1.2 inherit;letter-spacing:.06em;text-transform:uppercase;color:var(--diary-muted,#5a727c)}
      .pv-pack-cat-label:first-child{margin-top:.2rem}
      /* Countdown copertina: stili unici in travel-diary.css (niente duplicato). */
      #root .trip-cover[data-pv-trip-cover]{position:relative;overflow:hidden}
      #root .trip-cover[data-pv-trip-cover] .cover-content h1{
        position:static!important;inset:auto!important;bottom:auto!important;
        padding:0 0 .15rem!important;max-height:none!important;overflow:visible!important;
        background:transparent!important;color:#f4fbf7!important;text-shadow:none!important;
        font-size:clamp(1.32rem,5.4vw,1.85rem)!important;line-height:1.2!important;letter-spacing:-.02em;
      }
      #${ROOT_ID} .pv-pack-cards,#${ROOT_ID} .pv-ai-actions{margin:10px 0;padding:12px;border:1px solid #d5e8e8;border-radius:14px;background:#f7fbfb}
      #${ROOT_ID} .pv-pack-lead{margin:0 0 8px;font-size:.86rem;color:#2f4e55}
      #${ROOT_ID} .pv-pack-list{list-style:none;margin:0;padding:0}
      #${ROOT_ID} .pv-pack-list li{margin:0;padding:6px 0;border-top:1px solid #e8f0f0}
      #${ROOT_ID} .pv-pack-list label{display:flex;gap:8px;align-items:flex-start;border:0;padding:0}
      #${ROOT_ID} .pv-ai-actions{display:flex;flex-direction:column;gap:8px;align-items:stretch}
      #${ROOT_ID} .pv-ai-actions .ghost{text-align:left}
      .pv-budget-box,.pv-chart-box{margin:12px 0;padding:12px 14px;border:1px solid #d9e7e7;border-radius:16px;background:linear-gradient(180deg,#f7fbfb,#fff);color:#12343c}
      .pv-budget-box strong,.pv-chart-box strong{display:block;margin-bottom:8px;color:#16353b}
      .pv-budget-box .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      .pv-budget-box input{flex:1;min-width:120px;border:1px solid #c9dbdb;border-radius:10px;padding:8px 10px;font:inherit;color:#12343c;background:#fff;caret-color:#007d82}
      html[data-pv-theme="dark"] .pv-budget-box,
      html[data-pv-theme="dark"] .pv-chart-box,
      html[data-pv-theme="dark"] .pv-day-weather,
      html[data-pv-theme="dark"] .pv-links-box,
      html[data-pv-theme="dark"] .pv-fx-calc{
        color:#12343c !important;background:#fff !important;border-color:#d9e7e7 !important;isolation:isolate
      }
      html[data-pv-theme="dark"] .pv-budget-box input,
      html[data-pv-theme="dark"] .pv-fx-calc input,
      html[data-pv-theme="dark"] .pv-fx-home-pick select,
      html[data-pv-theme="dark"] .pv-expense-fx :is(input,select){
        color:#12343c !important;background:#fff !important;border-color:#c9dbdb !important
      }
      html[data-pv-theme="dark"] .pv-budget-box strong,
      html[data-pv-theme="dark"] .pv-chart-box strong,
      html[data-pv-theme="dark"] .pv-fx-calc .pv-block-title,
      html[data-pv-theme="dark"] .pv-fx-home-pick label{
        color:#16353b !important
      }
      html[data-pv-theme="dark"] .pv-budget-box button{color:#184047 !important;background:#fff !important;border-color:#c9dbdb !important}
      .pv-chart-row{display:grid;grid-template-columns:88px 1fr 64px;gap:8px;align-items:center;margin:6px 0;font-size:.86rem;color:#355055}
      .pv-chart-row .bar{height:10px;border-radius:999px;background:#e6efef;overflow:hidden}
      .pv-chart-row .fill{height:100%;background:#007d82;border-radius:inherit}
      .pv-dist-note,.route-hop{display:block;margin:4px 0 10px;padding:6px 10px;border-radius:999px;background:#eef6f6;color:#3c5c62;font-size:.78rem;font-weight:600;width:fit-content}
      .pv-org-card .sub-heading h3{font-size:1rem}
      .pv-org-block{display:grid;gap:8px;padding:0 2px 4px}
      .pv-org-block + .pv-org-block{margin-top:10px;padding-top:10px;border-top:1px solid #e7eef1}
      .pv-org-label{margin:0;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:#5b7076;font-weight:700}
      .pv-org-list{display:grid;gap:6px;margin:0;padding:0;list-style:none}
      .pv-org-item,.saved-card .pv-org-item{
        appearance:none;display:flex;align-items:flex-start;gap:8px;width:100%;margin:0;padding:9px 11px;
        border:1px solid #d7e4e8;border-radius:12px;background:#f8fbfb;color:#1d3338;text-align:left;
        cursor:pointer;font:inherit;line-height:1.3
      }
      .pv-org-item:hover,.pv-org-item:focus-visible{border-color:#51a7a3;background:#eef8f7;outline:none}
      .pv-org-item strong{display:block;font-size:.86rem;font-weight:700;color:#16353b}
      .pv-org-item small{display:block;margin-top:2px;font-size:.75rem;color:#5b7076}
      .pv-org-empty{margin:0;color:#5b7076;font-size:.88rem;line-height:1.45}
      .pv-day-legend{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin:0;padding:12px 14px 14px;border-top:1px solid #e7eef1;background:#f7fbfb}
      .pv-day-legend .pv-day-legend-title{grid-column:1/-1;margin:0 0 2px;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:#5b7076;font-weight:700}
      .pv-day-legend button{appearance:none;display:flex;align-items:flex-start;gap:8px;width:100%;margin:0;padding:8px 9px;border:1px solid #d7e4e8;border-radius:12px;background:#fff;color:#1d3338;text-align:left;cursor:pointer;font:inherit;line-height:1.25}
      .pv-day-legend button:hover,.pv-day-legend button:focus-visible{border-color:#51a7a3;background:#eef8f7;outline:none}
      .pv-day-legend button.selected{border-color:#51a7a3;background:#e5f3f0}
      .pv-day-legend i{width:10px;height:10px;border-radius:50%;display:inline-block;margin-top:4px;flex:0 0 auto}
      .pv-day-legend .pv-day-legend-copy{display:grid;gap:2px;min-width:0}
      .pv-day-legend strong{font-size:.8rem;font-weight:700;color:#16353b}
      .pv-day-legend em{font-style:normal;font-size:.72rem;color:#5b7076}
      .day-strip button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:104px}
      .day-strip button > span:first-child{font-size:11px;font-weight:700;letter-spacing:.02em}
      .day-strip button strong{line-height:1.15}
      .day-strip .day-count{white-space:nowrap}
      .pv-day-picker{position:fixed;inset:0;z-index:10050;background:rgba(10,30,36,.45);display:flex;align-items:flex-end;justify-content:center;padding:12px}
      .pv-day-picker-sheet{width:min(440px,100%);max-height:min(82dvh,640px);overflow:auto;background:#fff;border-radius:18px 18px 14px 14px;padding:16px;box-shadow:0 18px 50px rgba(0,0,0,.28)}
      .pv-day-picker-sheet h3{margin:0 0 8px;font-size:1.05rem;color:#0f2c31}
      .pv-day-picker-msg{margin:0 0 12px;color:#3d5960;font-size:.9rem;line-height:1.45}
      .pv-day-pick-grid{display:grid;gap:8px;margin:0 0 14px}
      .pv-day-pick-btn{appearance:none;display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;width:100%;padding:10px 12px;border:1px solid #d5e3e6;border-radius:12px;background:#f8fbfb;text-align:left;cursor:pointer;font:inherit}
      .pv-day-pick-btn strong{font-size:.92rem;color:#122f34}
      .pv-day-pick-btn span{grid-column:1;font-size:.8rem;color:#5b7076}
      .pv-day-pick-btn em{grid-row:1/span 2;grid-column:2;font-style:normal;font-size:.75rem;font-weight:700;color:#007d82}
      .pv-day-pick-btn.selected{border-color:#007d82;background:#e7f4f4;box-shadow:inset 0 0 0 1px #007d82}
      .pv-day-picker-actions{display:flex;gap:8px;justify-content:flex-end}
      .pv-day-picker-actions button{appearance:none;border:0;border-radius:12px;padding:11px 14px;font:600 13px inherit;cursor:pointer;min-height:42px}
      .pv-day-picker-actions .primary{background:#007d82;color:#fff}
      .pv-day-picker-actions .ghost{background:#eef5f5;color:#1d3338}
      .stop-card{position:relative}
      .stop-card .pv-stop-media{flex:0 0 72px;width:72px;height:72px;border-radius:12px;overflow:hidden;background:#e8f0f0;align-self:flex-start;position:relative}
      .stop-card .pv-stop-media img{width:100%;height:100%;object-fit:cover;display:block}
      /* Mini-map on stop cards is disabled — map lives in .map-card only. */
      .stop-card .pv-stop-mini-map{display:none !important}
      #root .right-panel{
        min-width:0;max-width:100%;width:100%;
      }
      #root .map-card{
        display:flex !important;flex-direction:column;
        width:100% !important;max-width:100% !important;
        min-width:0 !important;
        margin-left:0 !important;margin-right:0 !important;
        overflow:hidden;padding:0 !important;box-sizing:border-box;
        position:relative;
      }
      #root .map-card > .sub-heading{
        margin:0;padding:14px 16px 12px;flex:0 0 auto;
      }
      /*
        Visible preview = OSM embed in .pv-overview-map (tiles always show).
        SPA Leaflet map.html often paints blank grey + a white right strip on mobile
        when the iframe was hidden / zero-sized — park it off-layout.
      */
      #root .map-card iframe.travel-map,
      #root .map-card iframe[src*="map.html"]{
        position:absolute !important;
        width:0 !important;height:0 !important;min-width:0 !important;
        opacity:0 !important;pointer-events:none !important;
        margin:0 !important;padding:0 !important;border:0 !important;
        overflow:hidden !important;
      }
      #root .map-card .pv-overview-map{
        display:block !important;
        position:relative;
        width:100% !important;
        max-width:100% !important;
        min-width:0 !important;
        height:220px;
        margin:0 !important;
        padding:0 !important;
        overflow:hidden;
        background:#d9e9e7;
        flex:0 0 auto;
        align-self:stretch;
      }
      #root .map-card .pv-overview-map iframe{
        position:absolute !important;
        left:0 !important;top:0 !important;right:0 !important;
        width:100% !important;
        min-width:100% !important;
        max-width:none !important;
        /* Crop OSM donation/attribution chrome at the bottom */
        height:calc(100% + 58px) !important;
        margin:0 !important;
        padding:0 !important;
        border:0 !important;
        display:block !important;
        box-sizing:border-box !important;
        background:#d9e9e7;
      }
      #root .map-card > .map-caption{
        display:flex;flex-direction:column;gap:4px;
        padding:12px 16px 10px;border-top:1px solid #e7eef1;flex:0 0 auto;
        width:100%;box-sizing:border-box;
      }
      #root .map-card > .map-caption strong{
        font-size:.95rem;font-weight:750;color:#16353b;line-height:1.25;
      }
      #root .map-card > .map-caption a{
        color:#007d82;font-size:.8rem;font-weight:650;text-decoration:none;
        width:fit-content;
      }
      #root .map-card > .pv-day-legend{
        padding:10px 14px 16px;flex:0 0 auto;width:100%;box-sizing:border-box;
      }
      #root .map-card > .map-empty{
        margin:0;border-radius:0;width:100%;box-sizing:border-box;
      }
      @media (max-width:1100px){
        #root .right-panel .map-card{
          grid-column:1 / -1 !important;
          width:100% !important;
          max-width:100% !important;
        }
      }
      @media (max-width:850px){
        #root .right-panel{
          grid-template-columns:1fr !important;
        }
        #root .right-panel .map-card{
          grid-column:1 / -1 !important;
          grid-row:auto !important;
          width:100% !important;
        }
        #root .map-card .pv-overview-map{height:200px}
        #root .map-card .pv-overview-map iframe{height:calc(100% + 52px) !important}
      }
      .stop-card .pv-stop-sticker{
        position:absolute;right:-6px;bottom:-6px;z-index:2;
        width:1.85rem;height:1.85rem;display:inline-flex;align-items:center;justify-content:center;
        font-size:1.05rem;line-height:1;border-radius:999px;
        background:#fff;border:1px solid rgba(16,42,48,.1);
        box-shadow:0 3px 10px rgba(16,42,48,.12);
      }
      .stop-card.pv-stop-enhanced .stop-symbol{display:none}
      .stop-card .pv-stop-extras{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}
      .stop-card .pv-stop-extras label{display:inline-flex;align-items:center;gap:6px;margin:0;font-size:.78rem;font-weight:700;color:#3d5960;position:relative}
      .stop-card .pv-stop-extras label > span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
      .stop-card .pv-stop-extras select,
      .stop-card .pv-stop-extras input[type="time"]{
        border:1px solid #c9dbdb;border-radius:12px;padding:7px 10px;font:600 12px inherit;background:#fff;color:#16353b;max-width:min(220px,100%);min-height:38px
      }
      .stop-card .pv-stop-extras input[type="time"]{min-width:7.5rem}
      .stop-card .pv-stop-move{position:relative;display:inline-flex;align-items:center}
      .stop-card .pv-stop-move > button{
        appearance:none;border:1px solid #c9dbdb;border-radius:12px;padding:7px 12px;min-height:38px;
        font:650 .78rem/1 inherit;background:#fff;color:#16353b;cursor:pointer
      }
      .stop-card .pv-stop-move > button:hover{border-color:#51a7a3;background:#eef8f7}
      .stop-card .pv-stop-move > select{
        position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;
        border:0;padding:0;margin:0;font:inherit;background:transparent
      }
      .stop-card .pv-stop-order{display:inline-flex;gap:4px;align-items:center;margin:0}
      .stop-card .pv-stop-order button{
        appearance:none;border:1px solid #c9dbdb;border-radius:999px;padding:7px 11px;min-height:38px;
        font:650 .78rem/1 inherit;background:#fff;color:#16353b;cursor:pointer
      }
      .stop-card .pv-stop-order button:disabled{opacity:.45;cursor:default}
      .stop-card .pv-stop-order button:not(:disabled):hover{border-color:#51a7a3;background:#eef8f7}
      .stop-card .pv-stop-links{display:flex;flex-wrap:wrap;gap:6px}
      .stop-card .pv-stop-links a{appearance:none;display:inline-flex;align-items:center;justify-content:center;padding:7px 10px;border:1px solid #b9d0d0;border-radius:999px;background:#fff;color:#124048;font:600 11px inherit;text-decoration:none}
      .pv-day-order-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:.15rem 0 .35rem}
      .pv-day-order-tools button{
        appearance:none;border:1px solid var(--diary-line,#d5e3e6);border-radius:999px;padding:7px 12px;min-height:36px;
        font:650 .78rem/1 inherit;background:var(--diary-paper,#fff);color:var(--diary-ink,#12343c);cursor:pointer
      }
      .pv-day-weather,.pv-links-box,.pv-fx-calc{margin:12px 0 14px;padding:14px 16px;border:1px solid #d9e7e7;border-radius:16px;background:#fff}
      .pv-day-weather .pv-block-title,.pv-links-box .pv-block-title,.pv-fx-calc .pv-block-title{margin:0 0 10px;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:#5b7076;font-weight:700}
      .pv-day-weather .pv-block-meta,.pv-fx-calc .pv-block-meta{margin:0 0 10px;font-size:.86rem;color:#5b7076}
      .pv-day-weather{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
      .pv-day-weather .pv-block-title{
        margin:0;width:auto;display:inline-flex;align-items:center;gap:8px;font-size:.78rem;
      }
      .pv-day-weather .pv-weather-card{flex:1;min-width:140px;padding:0;border:0;background:transparent;display:flex;flex-direction:row;align-items:center;gap:12px}
      .pv-day-weather .pv-weather-sticker{
        flex:0 0 auto;width:3rem;height:3rem;display:inline-flex;align-items:center;justify-content:center;
        font-size:1.7rem;line-height:1;border-radius:16px;
        background:color-mix(in srgb, var(--pv-dest-sand, #f3f8f8) 55%, #fff);
        border:1px solid color-mix(in srgb, var(--pv-dest-line, #d5e3e6) 80%, transparent);
        box-shadow:0 3px 10px rgba(16,42,48,.1);
      }
      .pv-day-weather .pv-block-title .pv-weather-sticker{
        width:2.35rem;height:2.35rem;font-size:1.35rem;border-radius:12px;
      }
      .pv-day-weather .pv-weather-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
      .pv-day-weather .pv-weather-card strong{font-size:.88rem;color:#16353b}
      .pv-day-weather .pv-weather-card .temp{font-size:1.05rem;font-weight:700;color:#007d82}
      .pv-day-weather .pv-weather-card .cond{font-size:.78rem;color:#5b7076;line-height:1.3}
      .pv-fx-calc .pv-fx-rows{display:grid;gap:10px;max-width:420px}
      .pv-fx-calc .pv-fx-row{display:grid;grid-template-columns:minmax(0,1fr) 56px;gap:8px;align-items:center}
      .pv-fx-calc .pv-fx-row input{width:100%;border:1px solid #c9dbdb;border-radius:10px;padding:10px 12px;font:600 1rem inherit;color:#16353b;background:#f7fbfb}
      .pv-fx-calc .pv-fx-row input:focus{outline:2px solid #007d82;outline-offset:1px;background:#fff}
      .pv-fx-calc .pv-fx-row .code{font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:#5b7076;font-weight:700}
      .pv-fx-calc .pv-fx-rate{margin:0;font-size:.82rem;color:#5b7076}
      .pv-expense-fx{margin:0;display:grid;gap:8px}
      .pv-expense-fx select{width:100%;border:1px solid #c9dbdb;border-radius:10px;padding:10px 12px;font:inherit;background:#fff;color:#16353b}
      .pv-expense-fx-hint{margin:0;font-size:.82rem;color:#5b7076;min-height:1.2em}
      .pv-expense-fx-rows{display:grid;gap:10px}
      .pv-expense-fx-row{display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:8px;align-items:center}
      .pv-expense-fx-row input{width:100%;border:1px solid #c9dbdb;border-radius:10px;padding:10px 12px;font:600 1rem inherit;color:#16353b;background:#f7fbfb}
      .pv-expense-fx-row input:focus{outline:2px solid #007d82;outline-offset:1px;background:#fff}
      .pv-expense-fx-row .code{font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:#5b7076;font-weight:700}
      .pv-expense-fx-meta{margin:0;font-size:.78rem;color:#5b7076}
      .pv-fx-home-pick{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
      .pv-fx-home-pick label{font-size:.78rem;color:#5b7076;font-weight:600}
      .pv-fx-home-pick select{border:1px solid #c9dbdb;border-radius:10px;padding:6px 10px;font:inherit;background:#fff;color:#16353b}
      label.field.pv-expense-amount-native-hidden{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
      .pv-links-box .pv-action-list{display:grid;gap:0}
      .pv-links-box .pv-action-list a,.pv-links-box .pv-action-list button{appearance:none;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 0;border:0;border-bottom:1px solid #eef3f3;background:transparent;color:#184047;font:600 0.92rem inherit;cursor:pointer;text-decoration:none;text-align:left}
      .pv-links-box .pv-action-list a:last-child,.pv-links-box .pv-action-list button:last-child{border-bottom:0;padding-bottom:0}
      .pv-links-box .pv-action-list a:first-child,.pv-links-box .pv-action-list button:first-child{padding-top:0}
      .pv-links-box .pv-action-list .hint{font-size:.78rem;font-weight:600;color:#7a9096}
      .pv-links-box .pv-status{min-height:1.1em;margin:10px 0 0;font-size:.82rem;color:#5b7076}
      @media (prefers-reduced-motion: reduce){
        #${ROOT_ID} .pv-magic-btn,.pv-prev-launch{animation:none !important}
      }
    `;
    style.dataset.pvReady = "20261107j";
  }

  function fabNodes() {
    return {
      pronty: document.querySelector("#pv-magic-open"),
      prev: document.querySelector(".pv-prev-launch"),
    };
  }

  function activeSheetEl() {
    const magic = document.querySelector("#pv-magic-panel");
    if (magic && !magic.hidden) return magic;
    const prev = document.querySelector("#pv-preventivo-root.open .pv-prev-shell");
    if (prev) return prev;
    return null;
  }

  function snapshotFabStyle(el) {
    if (!el || el.dataset.pvParkSnap) return;
    el.dataset.pvParkSnap = JSON.stringify({
      left: el.style.left || "",
      top: el.style.top || "",
      right: el.style.right || "",
      bottom: el.style.bottom || "",
      transition: el.style.transition || "",
      animation: el.style.animation || "",
    });
  }

  function restoreFabStyle(el) {
    if (!el) return;
    let snap = null;
    try {
      snap = JSON.parse(el.dataset.pvParkSnap || "null");
    } catch {
      snap = null;
    }
    delete el.dataset.pvParkSnap;
    delete el.dataset.pvParked;
    if (!snap) {
      el.style.left = "";
      el.style.top = "";
      el.style.right = "";
      el.style.bottom = "";
      el.style.transition = "";
      el.style.animation = "";
      return;
    }
    el.style.left = snap.left;
    el.style.top = snap.top;
    el.style.right = snap.right;
    el.style.bottom = snap.bottom;
    el.style.transition = snap.transition || "";
    el.style.animation = snap.animation || "";
  }

  /** Park both tondini stacked on the right, just above the open sheet (as in the reference). */
  function parkFabsAboveSheet() {
    const { pronty, prev } = fabNodes();
    if (!pronty && !prev) return;
    const sheet = activeSheetEl();
    // Prefer measured size, but never trust 0/NaN (can happen mid-layout).
    let size = 58;
    try {
      const raw =
        Number((pronty || prev)?.offsetWidth) ||
        parseFloat(getComputedStyle(pronty || prev).width) ||
        58;
      if (Number.isFinite(raw) && raw >= 40 && raw <= 96) size = Math.round(raw);
    } catch {
      size = 58;
    }
    const gap = 20;
    const marginRight = 16;
    const marginAbove = 18;
    let sheetTop;
    if (sheet) {
      sheetTop = sheet.getBoundingClientRect().top;
    } else if (window.matchMedia && window.matchMedia("(max-width:640px)").matches) {
      sheetTop = window.innerHeight * 0.28;
    } else {
      sheetTop = window.innerHeight - 120;
    }
    // If sheet measurement is still collapsing, assume ~72vh sheet (28% free above).
    if (!Number.isFinite(sheetTop) || sheetTop < 80 || sheetTop > window.innerHeight - 80) {
      sheetTop = Math.round(window.innerHeight * 0.28);
    }
    const left = Math.max(8, window.innerWidth - marginRight - size);
    let lowerTop = sheetTop - marginAbove - size;
    let upperTop = lowerTop - gap - size;
    if (upperTop < 8) {
      upperTop = 8;
      lowerTop = upperTop + size + gap;
    }
    const place = (el, top) => {
      if (!el) return;
      snapshotFabStyle(el);
      el.dataset.pvParked = "1";
      el.style.animation = "none";
      el.style.transition = "left .28s ease, top .28s ease";
      el.style.left = `${left}px`;
      el.style.top = `${Math.round(top)}px`;
      el.style.right = "auto";
      el.style.bottom = "auto";
      el.style.zIndex = "120";
    };
    // Cusco (smile) on top, Preventivo (doc) below — same order as the screenshot.
    place(pronty, upperTop);
    place(prev, lowerTop);
  }

  function restoreFabsFromPark() {
    const { pronty, prev } = fabNodes();
    restoreFabStyle(pronty);
    restoreFabStyle(prev);
  }

  function syncChatViewport() {
    const viewport = window.visualViewport;
    const panel = document.getElementById("pv-magic-panel");
    if (!panelOpen || !viewport || !panel || !window.matchMedia?.("(max-width:640px)").matches) return;
    panel.style.setProperty("--pv-chat-viewport", `${Math.floor(viewport.height)}px`);
    panel.style.setProperty("--pv-chat-keyboard", `${Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))}px`);
  }
  window.visualViewport?.addEventListener("resize", syncChatViewport, { passive: true });
  window.visualViewport?.addEventListener("scroll", syncChatViewport, { passive: true });

  function setMagicOpen(open) {
    panelOpen = open;
    const root = document.getElementById(ROOT_ID);
    const panel = root?.querySelector("#pv-magic-panel");
    const fab = root?.querySelector("#pv-magic-open");
    const chip = document.getElementById("pv-account-chip");
    if (root) root.classList.toggle("pv-open", open);
    document.body.classList.toggle("pv-magic-open", open);
    if (panel) panel.hidden = !open;
    if (fab) fab.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) window.__pvProntyReturnFocus?.();
    // Cover the fixed account Menu while Cusco is open (avoids double chrome).
    if (chip) chip.style.visibility = open ? "hidden" : "";
    if (window.matchMedia && window.matchMedia("(max-width:640px)").matches) {
      document.documentElement.style.overflow = open ? "hidden" : "";
    } else {
      document.documentElement.style.overflow = "";
    }
    if (open) {
      syncChatViewport();
      // FABs are CSS-hidden while open; no need to park them into the header.
      restoreFabsFromPark();
    } else if (!document.getElementById("pv-preventivo-root")?.classList.contains("open")) {
      restoreFabsFromPark();
    }
  }

  window.__pvParkFabsAboveSheet = parkFabsAboveSheet;
  window.__pvRestoreFabsFromPark = restoreFabsFromPark;

  /** Shared draggable helper for floating FABs / panels. Click still fires if movement is tiny. */
  function makeDraggable(el, { storageKey, handle, onTap, axis = "both" } = {}) {
    if (!el || el.dataset.pvDragBound === "1") return;
    el.dataset.pvDragBound = "1";
    const target = handle || el;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;
    let moved = false;
    let dragging = false;

    const clamp = () => {
      const rect = el.getBoundingClientRect();
      const maxL = Math.max(8, window.innerWidth - rect.width - 8);
      const maxT = Math.max(8, window.innerHeight - rect.height - 8);
      let left = parseFloat(el.style.left || String(rect.left));
      let top = parseFloat(el.style.top || String(rect.top));
      left = Math.min(maxL, Math.max(8, left));
      top = Math.min(maxT, Math.max(8, top));
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.right = "auto";
      el.style.bottom = "auto";
      return { left, top };
    };

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        el.style.left = `${saved.left}px`;
        el.style.top = `${saved.top}px`;
        el.style.right = "auto";
        el.style.bottom = "auto";
        requestAnimationFrame(clamp);
      }
    } catch {
      /* ignore */
    }

    const onPointerDown = (ev) => {
      if (ev.button != null && ev.button !== 0) return;
      // Skip nested controls, but allow drag when the FAB itself is the button.
      const hit = ev.target?.closest?.("button, a, input, select, textarea, label");
      if (hit && hit !== el) return;
      const rect = el.getBoundingClientRect();
      startX = ev.clientX;
      startY = ev.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      moved = false;
      dragging = true;
      el.classList.add("pv-dragging");
      target.setPointerCapture?.(ev.pointerId);
    };
    const onPointerMove = (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (axis !== "y") el.style.left = `${origLeft + dx}px`;
      if (axis !== "x") el.style.top = `${origTop + dy}px`;
      el.style.right = "auto";
      el.style.bottom = "auto";
      clamp();
    };
    const onPointerUp = (ev) => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("pv-dragging");
      try {
        target.releasePointerCapture?.(ev.pointerId);
      } catch {
        /* ignore */
      }
      const pos = clamp();
      // Don't overwrite idle dock coords while FABs are auto-parked above a sheet.
      if (storageKey && el.dataset.pvParked !== "1") {
        try {
          localStorage.setItem(storageKey, JSON.stringify(pos));
        } catch {
          /* ignore */
        }
      }
      if (moved) {
        el.dataset.pvDidDrag = "1";
        // Swallow the synthetic click that follows a drag.
        const swallow = (ce) => {
          ce.preventDefault();
          ce.stopPropagation();
          el.removeEventListener("click", swallow, true);
        };
        el.addEventListener("click", swallow, true);
        setTimeout(() => el.removeEventListener("click", swallow, true), 400);
      } else if (typeof onTap === "function") {
        el.dataset.pvTapLock = "1";
        setTimeout(() => {
          el.dataset.pvTapLock = "0";
        }, 350);
        onTap(ev);
      }
    };
    target.addEventListener("pointerdown", onPointerDown);
    target.addEventListener("pointermove", onPointerMove);
    target.addEventListener("pointerup", onPointerUp);
    target.addEventListener("pointercancel", onPointerUp);
    // Reliable open path for browsers / automation that prefer click over pointerup-tap.
    if (typeof onTap === "function") {
      el.addEventListener("click", (ev) => {
        if (el.dataset.pvDidDrag === "1") {
          el.dataset.pvDidDrag = "0";
          return;
        }
        // Avoid double-open when pointerup already called onTap.
        if (el.dataset.pvTapLock === "1") return;
        el.dataset.pvTapLock = "1";
        setTimeout(() => {
          el.dataset.pvTapLock = "0";
        }, 350);
        onTap(ev);
      });
    }
  }
  window.__pvMakeDraggable = makeDraggable;

  function tripAuth() {
    const params = new URLSearchParams(location.hash.replace(/^#/, ""));
    const id = params.get("trip");
    const key = params.get("key");
    if (!id || !key) return null;
    return { id, key };
  }

  let tripLoadInflight = null;
  let tripLoadCache = null; // { id, at, payload }
  const TRIP_LOAD_TTL_MS = 4000;

  async function loadTrip({ force = false, allowReadOnly = false } = {}) {
    const auth = tripAuth();
    if (!auth) throw new Error("Apri un viaggio salvato per usare questa funzione.");
    if (allowReadOnly) {
      const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
        headers: { Authorization: `Bearer ${auth.key}` },
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      const data = await res.json();
      if (!res.ok || !data.trip) throw new Error(data.error || "Viaggio non disponibile");
      return { auth, data };
    }
    const now = Date.now();
    if (
      !force &&
      tripLoadCache &&
      tripLoadCache.id === auth.id &&
      now - tripLoadCache.at < TRIP_LOAD_TTL_MS
    ) {
      return tripLoadCache.payload;
    }
    if (!force && tripLoadInflight && tripLoadInflight.id === auth.id) {
      return tripLoadInflight.promise;
    }
    const promise = (async () => {
      const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
        headers: { Authorization: `Bearer ${auth.key}` },
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Viaggio non disponibile");
      if (data.canEdit === false) throw new Error("Serve il link di modifica.");
      const payload = { auth, data };
      tripLoadCache = { id: auth.id, at: Date.now(), payload };
      return payload;
    })();
    tripLoadInflight = { id: auth.id, promise };
    try {
      return await promise;
    } finally {
      if (tripLoadInflight?.promise === promise) tripLoadInflight = null;
    }
  }

  async function saveTrip(auth, trip, revision, { memberId } = {}) {
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.key}`,
    };
    if (memberId) headers["X-Pronti-Member-Id"] = memberId;
    const res = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ trip, revision, actorMemberId: memberId || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Salvataggio non riuscito");
    // Keep local extras cache aligned so subsequent reads don't overwrite with stale GET.
    tripLoadCache = {
      id: auth.id,
      at: Date.now(),
      payload: { auth, data },
    };
    return data;
  }

  function uid() {
    return crypto.randomUUID();
  }

  function parseEuroToCents(raw) {
    const n = Number(String(raw || "0").replace(",", ".").replace(/[^\d.-]/g, ""));
    if (!Number.isFinite(n) || n < 0) throw new Error("Importo non valido");
    return Math.round(n * 100);
  }

  function formatEuro(cents) {
    return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format((cents || 0) / 100);
  }

  function haversineKm(a, b) {
    if (!a || !b || a.lat == null || b.lat == null || a.lng == null || b.lng == null) return null;
    const toRad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * toRad;
    const dLng = (b.lng - a.lng) * toRad;
    const x =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(Math.max(0, 1 - x)));
  }

  function tripDays(trip) {
    const days = [];
    if (!trip?.start || !trip?.end) return days;
    const from = Date.parse(trip.start);
    const to = Date.parse(trip.end);
    if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) return days;
    for (let t = from; t <= to; t += 864e5) {
      days.push(new Date(t).toISOString().slice(0, 10));
    }
    return days;
  }

  const STOP_CATEGORIES = ["Visita", "Spiaggia", "Cibo", "Trasporto", "Alloggio", "Altro"];
  const STOP_CATEGORY_STICKER = {
    Visita: "📍",
    Spiaggia: "🏖️",
    Cibo: "🍽️",
    Trasporto: "🚌",
    Alloggio: "🏨",
    Altro: "✨",
    Cultura: "🏛️",
    Natura: "🌿",
    Attività: "🎯",
    Shopping: "🛍️",
  };

  function stopCategorySticker(cat) {
    const key = normalizeStopCategory(cat);
    return STOP_CATEGORY_STICKER[key] || STOP_CATEGORY_STICKER.Altro;
  }

  function normalizeStopCategory(cat) {
    const c = String(cat || "").trim();
    if (STOP_CATEGORIES.includes(c)) return c;
    const q = c.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (/cibo|food|ristor|cafe|bar|pub|serata|nightlife|mangiar/.test(q)) return "Cibo";
    if (/spiaggia|beach|mare|surf/.test(q)) return "Spiaggia";
    if (/hotel|alloggio|sleep|lodging|bnb|ostello/.test(q)) return "Alloggio";
    if (/trasporto|transport|bus|taxi|flight|aereo|traghetto|treno/.test(q)) return "Trasporto";
    if (/shop|shopping|mercato|souvenir/.test(q)) return "Altro";
    if (/natur|park|viewpoint|famigli|visita|muse|attrac|luogo/.test(q)) return "Visita";
    return "Altro";
  }

  function formatDayShort(iso) {
    try {
      return new Intl.DateTimeFormat("it-IT", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(iso + "T12:00:00Z"));
    } catch {
      return iso;
    }
  }

  function formatDayLong(iso) {
    try {
      return new Intl.DateTimeFormat("it-IT", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(iso + "T12:00:00Z"));
    } catch {
      return iso;
    }
  }

  function tidyExtract(text) {
    return String(text || "")
      .replace(/Foto:\s*https?:\/\/\S+/gi, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/(?:TripAdvisor|Maps|Wiki|Foto)\s*:\s*/gi, "")
      .replace(/\n{2,}/g, "\n")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function isUsablePlacePhoto(titleOrUrl) {
    const s = String(titleOrUrl || "");
    if (!s) return false;
    // Reject SVG (incl. rasterized Commons thumbs like …/Foo.svg/960px-Foo.svg.png).
    if (/\.svg/i.test(s) || /\/svg\//i.test(s)) return false;
    if (
      /flag|coat[_\s-]?of[_\s-]?arms|logo|emblem|seal|banner|diagram|icon|crest|blason|armoiries|escudo|stemma/i.test(
        s
      ) ||
      /(?:^|[_\s/-])coa(?:[_\s./-]|$)/i.test(s)
    ) {
      return false;
    }
    if (/picsum\.photos/i.test(s)) return true;
    return /\.(jpe?g|png|webp)(\?|#|$)/i.test(s) || /thumb\.wikimedia|upload\.wikimedia/i.test(s);
  }

  function placeImageUrl(place) {
    if (place?.image && /^https?:\/\//i.test(place.image) && isUsablePlacePhoto(place.image)) {
      return place.image;
    }
    const seed = encodeURIComponent(String(place?.address || place?.title || "place").slice(0, 40));
    return `https://picsum.photos/seed/${seed}/320/240`;
  }

  function upsertFotoNote(notes, url) {
    const text = String(notes || "");
    const line = `Foto: ${url}`;
    if (/Foto:\s*https?:\/\//i.test(text)) {
      return text.replace(/Foto:\s*https?:\/\/\S+/i, line).slice(0, 3000);
    }
    return [tidyExtract(text), line].filter(Boolean).join("\n").slice(0, 3000);
  }

  function placePhotoTokens(query) {
    return String(query || "")
      .toLowerCase()
      .split(/[^a-z0-9àèéìòù]+/i)
      .filter((t) => t.length > 2 && !/^(the|and|for|del|della|delle|degli|di|da|in|at|of|und)$/i.test(t));
  }

  function scorePlaceText(titleOrUrl, query) {
    const s = String(titleOrUrl || "").toLowerCase();
    if (!s) return -1;
    let score = 0;
    for (const t of placePhotoTokens(query)) {
      if (s.includes(t)) score += 3;
    }
    if (/stadium|stadio|arena|sports|campo|venue|exterior|building|facade|stand|tribun/i.test(s)) {
      score += 4;
    }
    if (/library|biblioteca|logo|portrait|map of|campus map|person|people|coat|flag/i.test(s)) {
      score -= 4;
    }
    return score;
  }

  function scorePlacePhoto(titleOrUrl, query) {
    const s = String(titleOrUrl || "");
    if (!isUsablePlacePhoto(s)) return -1;
    return scorePlaceText(s, query);
  }

  async function fetchCommonsPlaceImage(searchQ, preferQuery) {
    try {
      const data = await fetch(
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
          searchQ
        )}&gsrlimit=12&gsrnamespace=6&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=640&format=json&origin=*`,
        { signal: AbortSignal.timeout(8000) }
      ).then((r) => r.json());
      const pages = Object.values(data?.query?.pages || {});
      let best = null;
      let bestScore = 0;
      for (const page of pages) {
        const info = page?.imageinfo?.[0];
        const url = info?.thumburl || info?.url || "";
        if (!url || !isUsablePlacePhoto(page?.title || "") || !isUsablePlacePhoto(url)) continue;
        if (info?.mime && !/^image\/(jpeg|png|webp)$/i.test(info.mime)) continue;
        const score =
          scorePlacePhoto(page?.title || "", preferQuery) +
          scorePlacePhoto(url, preferQuery) +
          Math.max(0, 6 - Number(page.index || 0));
        if (score > bestScore) {
          bestScore = score;
          best = url;
        }
      }
      if (best && bestScore >= 3) return best;
    } catch {
      /* ignore */
    }
    return "";
  }

  async function fetchStopPlaceImage(query, destination) {
    const q = String(query || "").trim();
    if (q.length < 2) return "";
    const hint = String(destination || "").trim();
    const baseQ = hint ? `${q} ${hint}` : q;
    const searchQueries = [
      q,
      baseQ,
      `${q} stadium`,
      `${q} sports stadium`,
      `${baseQ} exterior`,
      `${q} building`,
    ].filter((v, i, arr) => v && arr.indexOf(v) === i);

    // Prefer Commons file search first — pageimages often return coats of arms.
    for (const searchQ of searchQueries) {
      const commons = await fetchCommonsPlaceImage(searchQ, q);
      if (commons) return commons;
    }

    const wikiHosts = ["en.wikipedia.org", "it.wikipedia.org"];
    let bestUrl = "";
    let bestScore = 0;
    for (const searchQ of searchQueries.slice(0, 3)) {
      for (const host of wikiHosts) {
        try {
          const search = await fetch(
            `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
              searchQ
            )}&srlimit=8&format=json&origin=*`,
            { signal: AbortSignal.timeout(8000) }
          ).then((r) => r.json());
          const hits = [...(search?.query?.search || [])].sort(
            (a, b) => scorePlaceText(b?.title || "", q) - scorePlaceText(a?.title || "", q)
          );
          for (const hit of hits) {
            const title = hit?.title;
            if (!title || /coat of arms|flag of|logo/i.test(title)) continue;
            const data = await fetch(
              `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(
                title
              )}&prop=pageimages|images&pithumbsize=640&imlimit=20&format=json&origin=*`,
              { signal: AbortSignal.timeout(8000) }
            ).then((r) => r.json());
            const page = Object.values(data?.query?.pages || {})[0];
            const candidates = [];
            const thumb = page?.thumbnail?.source || "";
            if (thumb && isUsablePlacePhoto(thumb) && isUsablePlacePhoto(page?.pageimage || title)) {
              candidates.push({ url: thumb, label: page?.pageimage || title });
            }
            for (const fileTitle of (page?.images || [])
              .map((im) => String(im.title || ""))
              .filter((name) => isUsablePlacePhoto(name))
              .slice(0, 8)) {
              try {
                const imgData = await fetch(
                  `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(
                    fileTitle
                  )}&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json&origin=*`,
                  { signal: AbortSignal.timeout(8000) }
                ).then((r) => r.json());
                const imgPage = Object.values(imgData?.query?.pages || {})[0];
                const info = imgPage?.imageinfo?.[0];
                const url = info?.thumburl || info?.url || "";
                if (url && isUsablePlacePhoto(fileTitle) && isUsablePlacePhoto(url)) {
                  candidates.push({ url, label: fileTitle });
                }
              } catch {
                /* try next file */
              }
            }
            for (const cand of candidates) {
              const score =
                scorePlacePhoto(cand.label, q) +
                scorePlacePhoto(cand.url, q) +
                scorePlaceText(title, q);
              if (score > bestScore) {
                bestScore = score;
                bestUrl = cand.url;
              }
            }
            if (bestScore >= 10) return bestUrl;
          }
        } catch {
          /* try next host/query */
        }
      }
    }
    return bestUrl || "";
  }

  function scrubStopFotoNotes(card) {
    const nodes = [
      ...card.querySelectorAll(".stop-body > p, .stop-body p"),
    ];
    for (const notesEl of nodes) {
      const text = notesEl.textContent || "";
      if (!/https?:\/\/|Foto:|TripAdvisor:/i.test(text)) continue;
      const cleaned = tidyExtract(text);
      if (cleaned) notesEl.textContent = cleaned;
      else notesEl.remove();
    }
  }

  function osmEmbedSrc(lat, lng) {
    // Slightly wider horizontal pad so the marker sits centered without side gutters.
    const padX = 0.022;
    const padY = 0.014;
    const bbox = `${lng - padX},${lat - padY},${lng + padX},${lat + padY}`;
    return (
      `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}` +
      `&layer=mapnik&marker=${encodeURIComponent(`${lat},${lng}`)}`
    );
  }

  function stripStopMiniMaps(root = document) {
    root.querySelectorAll(".pv-stop-mini-map").forEach((el) => el.remove());
  }

  /** Map belongs only in «Uno sguardo alla mappa», never on the stop card. */
  function ensureStopMiniMap(card) {
    card?.querySelectorAll?.(".pv-stop-mini-map").forEach((el) => el.remove());
  }

  let overviewFocusStopId = "";

  function resolveOverviewFocusStop(stops, trip) {
    if (overviewFocusStopId) {
      const hit = stops.find((s) => s.id === overviewFocusStopId);
      if (hit) return hit;
    }
    const caption = document.querySelector(".map-card .map-caption strong")?.textContent?.trim() || "";
    if (caption) {
      const byTitle = stops.find((s) => String(s.title || "").trim() === caption);
      if (byTitle) return byTitle;
    }
    const selectedBtn = document.querySelector(".day-strip button.selected");
    if (selectedBtn) {
      const idx = [...document.querySelectorAll(".day-strip button")].indexOf(selectedBtn);
      const days = tripDays(trip);
      const day = days[idx];
      if (day) {
        const byDay = stops.find((s) => s.day === day);
        if (byDay) return byDay;
      }
    }
    return stops[0];
  }

  function bindOverviewMapLinks() {
    if (document.documentElement.dataset.pvOverviewMapLinks === "1") return;
    document.documentElement.dataset.pvOverviewMapLinks = "1";
    document.addEventListener(
      "click",
      (event) => {
        const btn = event.target?.closest?.("button, a");
        if (!btn || !/Vedi sulla mappa/i.test(btn.textContent || "")) return;
        const card = btn.closest("article.stop-card");
        const title = card?.querySelector("h3")?.textContent?.trim() || "";
        if (title) {
          // Resolve id on next ensureOverviewMap via title caption / trip lookup.
          overviewFocusStopId = card?.dataset?.pvStopId || "";
          window.__pvOverviewFocusTitle = title;
        }
        const host = document.querySelector(".map-card");
        if (host) {
          host.scrollIntoView({ behavior: "smooth", block: "center" });
          void ensureOverviewMap();
        }
      },
      true
    );
  }

  async function ensureOverviewMap() {
    const host = document.querySelector(".map-card");
    if (!host || !tripAuth()) return;
    stripStopMiniMaps();
    bindOverviewMapLinks();

    let data;
    try {
      ({ data } = await loadTrip());
    } catch {
      return;
    }
    const trip = data.trip || {};
    const stops = (trip.stops || []).filter(
      (s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng))
    );
    const empty = host.querySelector(".map-empty");
    let spaFrame = host.querySelector("iframe.travel-map, iframe[src*='map.html']");

    // Park SPA Leaflet: on mobile it often stays blank grey with a white right strip.
    if (spaFrame) {
      spaFrame.hidden = true;
      spaFrame.setAttribute("aria-hidden", "true");
      spaFrame.style.cssText =
        "position:absolute;width:0;height:0;opacity:0;pointer-events:none;border:0;margin:0;padding:0";
    }

    if (!stops.length) {
      host.querySelector(".pv-overview-map")?.remove();
      if (empty) empty.hidden = false;
      return;
    }

    // Focus: explicit pick > title from «Vedi sulla mappa» > caption/day > first.
    if (!overviewFocusStopId && window.__pvOverviewFocusTitle) {
      const named = stops.find(
        (s) => String(s.title || "").trim() === String(window.__pvOverviewFocusTitle).trim()
      );
      if (named) overviewFocusStopId = named.id;
    }
    const focus = resolveOverviewFocusStop(stops, trip);
    overviewFocusStopId = focus?.id || overviewFocusStopId;

    // Visible preview: OSM embed (tiles + marker always paint).
    const src = osmEmbedSrc(Number(focus.lat), Number(focus.lng));
    let overview = host.querySelector(":scope > .pv-overview-map");
    if (!overview) {
      overview = document.createElement("div");
      overview.className = "pv-overview-map";
      overview.innerHTML =
        `<iframe title="Uno sguardo alla mappa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
      if (spaFrame?.isConnected) spaFrame.insertAdjacentElement("afterend", overview);
      else if (empty) empty.replaceWith(overview);
      else host.querySelector(".sub-heading")?.insertAdjacentElement("afterend", overview);
    }
    empty?.remove();
    const iframe = overview.querySelector("iframe");
    if (iframe && iframe.dataset.pvSrc !== src) {
      iframe.dataset.pvSrc = src;
      iframe.src = src;
    }

    let captionHost = host.querySelector(".map-caption");
    if (!captionHost) {
      captionHost = document.createElement("div");
      captionHost.className = "map-caption";
      overview.insertAdjacentElement("afterend", captionHost);
    }
    if (captionHost.previousElementSibling !== overview) {
      overview.insertAdjacentElement("afterend", captionHost);
    }
    let strong = captionHost.querySelector("strong");
    if (!strong) {
      strong = document.createElement("strong");
      captionHost.prepend(strong);
    }
    const label =
      stops.length === 1
        ? focus.title || "Tappa"
        : `${focus.title || "Tappa"} · ${stops.length} tappe in mappa`;
    strong.textContent = label;
    let openLink = captionHost.querySelector("a[data-pv-open-map], a[href*='openstreetmap.org']");
    const openHref =
      `https://www.openstreetmap.org/?mlat=${Number(focus.lat)}&mlon=${Number(focus.lng)}` +
      `#map=15/${Number(focus.lat)}/${Number(focus.lng)}`;
    if (!openLink) {
      openLink = document.createElement("a");
      openLink.dataset.pvOpenMap = "1";
      openLink.target = "_blank";
      openLink.rel = "noreferrer";
      openLink.textContent = "Apri mappa";
      captionHost.appendChild(openLink);
    }
    openLink.href = openHref;

    void pushColoredMapPoints(overviewFocusStopId);
  }

  function findStopByTitle(trip, title) {
    const key = String(title || "")
      .trim()
      .toLowerCase();
    if (!key) return null;
    return (trip.stops || []).find((s) => String(s.title || "").trim().toLowerCase() === key) || null;
  }

  function chooseDayDialog({ title, days, trip, currentDay = "", message = "", confirmLabel = "Conferma" }) {
    return new Promise((resolve) => {
      const existing = document.getElementById("pv-day-picker");
      if (existing) existing.remove();
      const overlay = document.createElement("div");
      overlay.id = "pv-day-picker";
      overlay.className = "pv-day-picker";
      const stops = trip?.stops || [];
      const dayButtons = (days || [])
        .map((d, i) => {
          const count = stops.filter((s) => s.day === d).length;
          const selected = d === currentDay ? " selected" : "";
          const tappe = count === 1 ? "1 tappa" : `${count} tappe`;
          return `<button type="button" class="pv-day-pick-btn${selected}" data-day="${escapeHtml(d)}">
            <strong>Giorno ${i + 1}</strong>
            <span>${escapeHtml(formatDayLong(d))}</span>
            <em>${tappe}</em>
          </button>`;
        })
        .join("");
      overlay.innerHTML = `
        <div class="pv-day-picker-sheet" role="dialog" aria-modal="true" aria-label="Scegli il giorno">
          <h3>${escapeHtml(title || "Scegli il giorno")}</h3>
          ${message ? `<p class="pv-day-picker-msg">${escapeHtml(message)}</p>` : ""}
          <div class="pv-day-pick-grid">
            ${dayButtons}
            <button type="button" class="pv-day-pick-btn${currentDay === "" ? " selected" : ""}" data-day="">
              <strong>Da decidere</strong>
              <span>Senza giorno fisso</span>
              <em>poi lo sposti</em>
            </button>
          </div>
          <div class="pv-day-picker-actions">
            <button type="button" class="ghost" data-act="cancel">Annulla</button>
            <button type="button" class="primary" data-act="ok">${escapeHtml(confirmLabel)}</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      let chosen = currentDay || "";
      const syncSel = () => {
        overlay.querySelectorAll(".pv-day-pick-btn").forEach((btn) => {
          btn.classList.toggle("selected", (btn.dataset.day || "") === chosen);
        });
      };
      overlay.querySelectorAll(".pv-day-pick-btn").forEach((btn) => {
        btn.onclick = () => {
          chosen = btn.dataset.day || "";
          syncSel();
        };
      });
      const close = (value) => {
        overlay.remove();
        resolve(value);
      };
      overlay.querySelector('[data-act="cancel"]').onclick = () => close(null);
      overlay.querySelector('[data-act="ok"]').onclick = () => close(chosen);
      overlay.addEventListener("click", (ev) => {
        if (ev.target === overlay) close(null);
      });
    });
  }


  async function geocodePlace(q) {
    const query = String(q || "").trim();
    if (query.length < 2) return null;
    try {
      const res = await fetch(`/api/places?q=${encodeURIComponent(query)}`, {
        signal: AbortSignal.timeout(12000),
      });
      const data = await res.json().catch(() => ({}));
      const place = (data.places || []).find((p) => p.lat != null && p.lng != null);
      if (place && Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lng))) {
        return {
          lat: Number(place.lat),
          lng: Number(place.lng),
          title: String(place.title || place.name || query).trim(),
          address: String(place.address || "").trim(),
        };
      }
    } catch {
      /* fall through */
    }
    try {
      const place = await geocodeDestination(query);
      if (place && place.lat != null && place.lng != null) {
        return {
          lat: Number(place.lat),
          lng: Number(place.lng),
          title: String(place.title || query).trim(),
          address: String(place.address || "").trim(),
        };
      }
    } catch {
      /* ignore */
    }
    return null;
  }

  async function geocodeDestination(q) {
    // Prefer same-origin shim, but fall back to Photon/Nominatim so the wand
    // still works on GitHub Pages when trip proxies flap.
    try {
      const res = await fetch(`/api/places?scope=destination&q=${encodeURIComponent(q)}`);
      const data = await res.json().catch(() => ({}));
      const place = (data.places || []).find((p) => p.lat != null && p.lng != null) || (data.places || [])[0];
      if (place && place.lat != null) return place;
    } catch {
      /* try public geocoders */
    }

    try {
      const photon = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=default`,
        { signal: AbortSignal.timeout(12000) }
      ).then((r) => r.json());
      for (const feature of photon.features || []) {
        const coords = feature.geometry?.coordinates || [];
        const lng = Number(coords[0]);
        const lat = Number(coords[1]);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return { lat, lng, title: feature.properties?.name || q };
        }
      }
    } catch {
      /* nominatim next */
    }

    const nom = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&namedetails=1&accept-language=it&q=${encodeURIComponent(q)}`,
      {
        headers: { Accept: "application/json", "Accept-Language": "it" },
        signal: AbortSignal.timeout(12000),
      }
    ).then((r) => r.json());
    const hit = Array.isArray(nom) ? nom[0] : null;
    if (!hit || hit.lat == null) throw new Error("Non trovo coordinate per la destinazione.");
    const nd = hit.namedetails || {};
    const local = String(nd.name || hit.name || "").trim();
    const italian = String(nd["name:it"] || hit.name || "").trim();
    const title =
      local && italian && local.toLocaleLowerCase("it") !== italian.toLocaleLowerCase("it")
        ? `${italian} (${local})`
        : hit.display_name || italian || local || q;
    return { lat: Number(hit.lat), lng: Number(hit.lon), title };
  }

  async function fetchPois(lat, lng) {
    // Wikipedia geosearch is free and CORS-friendly from the browser.
    const wikiUrls = [
      `https://it.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=10000&gslimit=30&format=json&origin=*`,
      `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=10000&gslimit=30&format=json&origin=*`,
    ];
    let items = [];
    for (const url of wikiUrls) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
        const data = await res.json();
        const list = data?.query?.geosearch || [];
        if (list.length) {
          items = list;
          break;
        }
      } catch {
        /* try next */
      }
    }

    // Fallback: same-origin / Cloudflare proxy to Overpass.
    if (!items.length) {
      const res = await fetch(`/api/pois?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&radius=10000`, {
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Ricerca luoghi non disponibile.");
      const elements = Array.isArray(data.elements) ? data.elements : [];
      items = elements.map((el) => ({
        title: el.tags?.name || el.tags?.["name:it"] || el.tags?.["name:en"],
        lat: el.lat,
        lon: el.lon,
        kind: el.tags?.tourism || el.tags?.historic || el.tags?.leisure || "luogo",
      }));
    }

    const seen = new Set();
    const pois = [];
    for (const el of items) {
      const name = el.title || el.name;
      if (!name || seen.has(String(name).toLowerCase())) continue;
      seen.add(String(name).toLowerCase());
      const kind = el.kind || "luogo";
      pois.push({
        title: String(name).slice(0, 120),
        category: "Visita",
        lat: el.lat,
        lng: el.lon ?? el.lng,
        address: "",
        notes: `Suggerito dalla bacchetta magica (${kind})`,
        kind,
      });
      if (pois.length >= 24) break;
    }
    if (!pois.length) throw new Error("Nessun luogo trovato qui intorno.");
    return pois;
  }

  function distributeAcrossDays(pois, days) {
    if (!days.length) return pois.map((p) => ({ ...p, day: "" }));
    return pois.map((p, i) => ({ ...p, day: days[i % days.length] }));
  }

  function wandIcon() {
    return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20 L14.5 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M13 4 l1.2 2.4 2.6.4-1.9 1.9.5 2.6L13 10.2 10.6 11.3l.5-2.6L9.2 6.8l2.6-.4L13 4z" fill="currentColor"/><path d="M16.5 14.5 l.7 1.4 1.5.2-1.1 1.1.3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1.1 1.5-.2.7-1.4z" fill="currentColor"/></svg>`;
  }

  /** Avatar animato di Cusco per il pulsante flottante */
  function prontyFace() {
    const img = "./brand/cusco-ghana.svg?v=20261229c";
    const ARM="94,124 100,110 111,114 118,107 128,113 137,116 146,122 149,132 147,144 155,156 163,171 171,188 175,204 156,215 140,207 132,190 122,174 111,160 99,152 90,142 90,131";const SLEEVE="152,164 170,160 184,170 186,196 180,212 162,218 146,208 138,194 144,178";
    const HEAD="118,92 140,48 190,34 245,40 288,72 300,122 278,172 232,198 178,200 138,178 120,135";
    const EARL="110,80 124,30 162,20 192,48 188,92 140,104";
    const EARR="232,52 262,24 300,36 314,78 292,108 248,96";
    const clip=(n,pts)=>`<clipPath id="pv-cusco-fab-${n}"><polygon points="${pts}"/></clipPath>`;
    const layer=(n)=>`<image href="${img}" width="384" height="384" clip-path="url(#pv-cusco-fab-${n})"/>`;
    return `<span class="pv-cusco-ring"><svg class="pv-cusco-char" viewBox="42 0 306 306" aria-hidden="true" focusable="false"><defs>${clip("arm",ARM)}${clip("head",HEAD)}${clip("earl",EARL)}${clip("earr",EARR)}${clip("pack","96,175 148,190 154,288 98,288")}${clip("shirt","134,150 275,150 278,305 136,305")}${clip("sleeve",SLEEVE)}<mask id="pv-cusco-fab-cut"><rect x="42" width="306" height="306" fill="#fff"/><polygon points="${ARM}" fill="#000"/><polygon points="${HEAD}" fill="#000"/><polygon points="${EARL}" fill="#000"/><polygon points="${EARR}" fill="#000"/></mask></defs><g class="pv-cusco-body"><image href="${img}" width="384" height="384" mask="url(#pv-cusco-fab-cut)"/>${layer("pack")}${layer("shirt")}<g class="pv-cusco-head"><g class="pv-cusco-ear l">${layer("earl")}</g><g class="pv-cusco-ear r">${layer("earr")}</g>${layer("head")}<ellipse class="pv-cusco-lid" cx="190" cy="133" rx="11" ry="12"/><ellipse class="pv-cusco-lid" cx="239" cy="135" rx="10" ry="11"/></g><g class="pv-cusco-arm">${layer("arm")}</g>${layer("sleeve")}</g></svg></span><span class="pv-cusco-name" aria-hidden="true">Cusco</span>`;
  }
  function ensureRoot() {
    ensureStyles();
    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      document.body.appendChild(root);
    }
    return root;
  }

  let panelOpen = false;
  let pendingPois = [];
  let magicTab = "chiedi";
  let chatPlaces = [];
  let magicTripCache = null;
  let chatHistory = []; // { role: 'user'|'assistant', content: string }
  let chatPendingFiles = []; // File[] waiting to analyze in Chiedi
  let chatImportDraft = null; // { items, sources } proposed inserts from files/text
  /** Last user topic in Chiedi: packing | places | budget | other — used for «altri» follow-ups. */
  let lastChatTopic = "";
  /** Titles already suggested in this chat for packing (so «altri» returns new items). */
  let suggestedPackTitles = new Set();

  function magicTabsHtml(active) {
    return `
      <div class="pv-tabs" role="tablist">
        <button type="button" data-tab="idee" class="${active === "idee" ? "active" : ""}">Idee</button>
        <button type="button" data-tab="chiedi" class="${active === "chiedi" ? "active" : ""}">Chiedi</button>
        <button type="button" data-tab="lingua" class="${active === "lingua" ? "active" : ""}">Lingua</button>
      </div>`;
  }

  function bindMagicTabs(panel) {
    panel.querySelectorAll(".pv-tabs [data-tab]").forEach((btn) => {
      btn.onclick = () => {
        magicTab = btn.dataset.tab;
        void showMagicPanel(panel, magicTab);
      };
    });
  }

  function renderFab(fromNav = false) {
    if (document.body.classList.contains("pv-nv-open")) {
      document.getElementById(ROOT_ID)?.remove();
      return;
    }
    if (!document.body.classList.contains("pv-account-ready")) return;
    // Hide Cusco on login/home — only while a trip is open (avoids covering the gate).
    try {
      const p = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
      if (!fromNav && !panelOpen && !(p.get("trip") && p.get("key"))) {
        document.getElementById(ROOT_ID)?.remove();
        return;
      }
    } catch {
      document.getElementById(ROOT_ID)?.remove();
      return;
    }
    // SPA uses class "loading" for BOTH the spinner ("Apriamo…") and the hard
    // error ("Non riusciamo ad aprire…"). Only block the FAB during the spinner
    // — Cusco must remain reachable once a trip hash is present (incl. error).
    if (!fromNav && document.querySelector("main.loading .spin")) return;

    const root = ensureRoot();
    // Keep an open suggestion panel intact (MutationObserver would otherwise wipe it).
    if (root.querySelector("#pv-magic-panel") && !root.querySelector("#pv-magic-panel").hidden) {
      return;
    }
    if (root.querySelector("#pv-magic-open")) return;

    root.innerHTML = `
      <div class="pv-magic-scrim" id="pv-magic-scrim"></div>
      <button type="button" class="pv-magic-btn" id="pv-magic-open" aria-label="${AI_NAME}, il tuo aiuto nel viaggio" title="${AI_NAME}">
        ${prontyFace()}
      </button>
      <div class="pv-magic-panel" id="pv-magic-panel" hidden></div>
    `;
    const openPanel = () => {
      setMagicOpen(true);
      void showMagicPanel(root.querySelector("#pv-magic-panel"), magicTab || "chiedi");
    };
    const fab = root.querySelector("#pv-magic-open");
    makeDraggable(fab, { storageKey: AI_FAB_POS_KEY, onTap: openPanel });
    root.querySelector("#pv-magic-scrim").onclick = () => setMagicOpen(false);
  }

  window.__pvOpenTravelAssistant = () => window.__pvOpenProntyContextual("chiedi", "");
  // Fase 2: Cusco contestuale — apre nella scheda giusta, con domanda
  // pronta se serve, e chiudendo torna il fuoco a dove eri.
  let prontyReturnFocus = null;
  window.__pvOpenProntyContextual = (tab = "chiedi", prompt = "") => {
    // Solo schermata nuova: con un viaggio aperto Cusco vive dentro
    // la schermata immersiva, mai nel pannello vecchio con barra vecchia.
    if (tripAuth() && typeof window.__pvNuovaSchermata?.openPronty === "function") {
      void window.__pvNuovaSchermata.openPronty(tab, prompt);
      return true;
    }
    prontyReturnFocus = document.activeElement;
    renderFab(true);
    const panel = document.querySelector("#pv-magic-panel");
    if (!panel) return false;
    const wanted = ["idee", "chiedi", "lingua"].includes(tab) ? tab : "chiedi";
    setMagicOpen(true);
    void Promise.resolve(showMagicPanel(panel, wanted)).then(() => {
      if (prompt) {
        const input = panel.querySelector("#pv-chat-input, textarea, input[type=text]");
        if (input) {
          input.value = prompt;
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    });
    return true;
  };
  window.__pvProntyReturnFocus = () => {
    try { prontyReturnFocus?.focus?.(); } catch { /* ignore */ }
    prontyReturnFocus = null;
  };

  function bindPanelChrome(panel) {
    const close = panel.querySelector(".pv-magic-close");
    if (close) close.onclick = () => setMagicOpen(false);
    const handle = panel.querySelector(".pv-drag-handle") || panel.querySelector(".pv-panel-head");
    if (handle && !(window.matchMedia && window.matchMedia("(max-width:640px)").matches)) {
      makeDraggable(panel, { storageKey: AI_PANEL_POS_KEY, handle });
    }
  }

  function readPreventivoDraft() {
    try {
      const raw = JSON.parse(localStorage.getItem("viavia-preventivo-v2") || "null");
      const draft = raw?.__draft__?.params || null;
      if (draft && (draft.destination || draft.title)) return draft;
    } catch {
      /* ignore */
    }
    return null;
  }

  async function showMagicPanel(panel, tab = "chiedi") {
    magicTab = tab;
    if (tab === "chiedi") return void renderChatTab(panel);
    const auth = tripAuth();
    if (auth) {
      try {
        if (!magicTripCache) {
          const { data } = await loadTrip();
          magicTripCache = data.trip;
        }
      } catch (err) {
        // Keep Cusco usable even if trip load fails (pre-trip / offline).
        magicTripCache = magicTripCache || null;
        console.warn("[pronty]", err);
      }
    } else {
      // Before a trip is open: seed context from preventivo draft if any.
      const draft = readPreventivoDraft();
      if (draft && !magicTripCache) {
        magicTripCache = {
          title: draft.title || "",
          destination: draft.destination || "",
          start: draft.start || "",
          end: draft.end || "",
          members: Array.from({ length: Number(draft.travelers) || 2 }, (_, i) => ({
            name: i === 0 ? "Tu" : `Viaggiatore ${i + 1}`,
          })),
          stops: [],
          _draftOnly: true,
        };
      }
    }

    if (tab === "idee") return void runMagicSuggest(panel);
    if (tab === "lingua") return void renderLanguageTab(panel);
    return void renderChatTab(panel);
  }

  async function runMagicSuggest(panel) {
    panel.innerHTML = `
      <div class="pv-panel-head pv-drag-handle">${magicTabsHtml("idee")}<h3>${AI_NAME} · Idee</h3><p class="pv-lead">Idee per il tuo itinerario</p></div>
      <div class="pv-panel-body"><p class="pv-status">Cerco luoghi intorno alla destinazione…</p></div>`;
    bindMagicTabs(panel);
    bindPanelChrome(panel);
    try {
      if (!tripAuth()) {
        panel.innerHTML = `
          <div class="pv-panel-head pv-drag-handle">${magicTabsHtml("idee")}<h3>${AI_NAME} · Idee</h3></div>
          <div class="pv-panel-body">
            <p class="pv-lead">Apri o crea un viaggio per ricevere idee geolocalizzate da aggiungere alle tappe. Prima del viaggio puoi comunque chattare con ${AI_NAME} o aprire il Preventivo intelligente.</p>
            <div class="pv-actions">
              <button type="button" class="primary" id="pv-pronty-open-prev">Apri Preventivo</button>
              <button type="button" class="ghost pv-magic-close">Chiudi</button>
            </div>
          </div>`;
        bindMagicTabs(panel);
        bindPanelChrome(panel);
        panel.querySelector("#pv-pronty-open-prev")?.addEventListener("click", () => {
          setMagicOpen(false);
          if (typeof window.__pvOpenPreventivo === "function") window.__pvOpenPreventivo();
        });
        return;
      }
      const { data } = await loadTrip();
      const trip = data.trip;
      magicTripCache = trip;
      const place = await geocodeDestination(trip.destination);
      const pois = distributeAcrossDays(await fetchPois(place.lat, place.lng), tripDays(trip));
      pendingPois = pois;
      const existing = new Set((trip.stops || []).map((s) => String(s.title || "").toLowerCase()));
      panel.innerHTML = `
        <div class="pv-panel-head pv-drag-handle">
          ${magicTabsHtml("idee")}
          <h3>${AI_NAME} · Idee per l’itinerario</h3>
          <p class="pv-lead">Proposte intorno a <strong>${escapeHtml(trip.destination)}</strong>. Scegli cosa aggiungere.</p>
        </div>
        <div class="pv-panel-body"><div id="pv-magic-list"></div></div>
        <div class="pv-panel-foot">
          <div class="pv-actions">
            <button type="button" class="primary" id="pv-magic-add">Aggiungi selezionati</button>
            <button type="button" class="ghost pv-magic-close">Chiudi</button>
          </div>
          <p class="pv-status" id="pv-magic-status"></p>
        </div>
      `;
      bindMagicTabs(panel);
      bindPanelChrome(panel);
      const list = panel.querySelector("#pv-magic-list");
      pois.forEach((poi, idx) => {
        const already = existing.has(poi.title.toLowerCase());
        const label = document.createElement("label");
        label.innerHTML = `
          <input type="checkbox" data-idx="${idx}" ${already ? "" : "checked"} ${already ? "disabled" : ""} />
          <span>
            <strong>${escapeHtml(poi.title)}</strong>
            <span class="pv-meta">${escapeHtml(placeKindMeta(poi.kind).label)} · Giorno ${escapeHtml(poi.day || "da decidere")}${already ? " · già in itinerario" : ""}</span>
          </span>
        `;
        list.appendChild(label);
      });
      panel.querySelector(".pv-magic-close").onclick = () => {
        setMagicOpen(false);
      };
      panel.querySelector("#pv-magic-add").onclick = () => void addSelectedPois(panel);
    } catch (err) {
      panel.innerHTML = `
        <div class="pv-panel-head">${magicTabsHtml("idee")}<h3>Idee per l’itinerario</h3></div>
        <div class="pv-panel-body">
          <p class="pv-status">${escapeHtml(err instanceof Error ? err.message : "Errore")}</p>
          <div class="pv-actions"><button type="button" class="ghost pv-magic-close">Chiudi</button></div>
        </div>
      `;
      bindMagicTabs(panel);
      panel.querySelector(".pv-magic-close").onclick = () => {
        setMagicOpen(false);
      };
    }
  }

  function parseChatIntent(text) {
    const q = String(text || "").toLowerCase();
    if (/mangiar|ristor|cibo|cena|pranzo|gourmet|tipic/.test(q)) {
      return {
        kind: "restaurant",
        category: "Cibo",
        labelSingular: "posto dove mangiare",
        labelPlural: "posti dove mangiare",
        query: "restaurant",
        osmTags: ["amenity:restaurant", "amenity:fast_food"],
      };
    }
    if (/caff|bar|aperitiv|birra|pub/.test(q)) {
      return {
        kind: "cafe",
        category: "Cibo",
        labelSingular: "caffè / bar",
        labelPlural: "caffè e bar",
        query: "cafe",
        osmTags: ["amenity:cafe", "amenity:bar", "amenity:pub"],
      };
    }
    if (/muse|galleri|cultur|storia|arte/.test(q)) {
      return {
        kind: "museum",
        category: "Visita",
        labelSingular: "museo",
        labelPlural: "musei e cultura",
        query: "museum",
        osmTags: ["tourism:museum", "tourism:gallery"],
      };
    }
    if (/spiaggia|beach|mare/.test(q)) {
      return {
        kind: "nature",
        category: "Spiaggia",
        labelSingular: "spiaggia",
        labelPlural: "spiagge e mare",
        query: "beach",
        osmTags: ["natural:beach", "leisure:beach_resort"],
      };
    }
    if (/natur|parco|escurs|trekking|cascata|viewpoint|panorama/.test(q)) {
      return {
        kind: "nature",
        category: "Visita",
        labelSingular: "luogo natura",
        labelPlural: "luoghi natura e panorami",
        query: "viewpoint",
        osmTags: ["tourism:viewpoint", "leisure:park", "natural:beach"],
      };
    }
    if (/shopping|negozi|mercato|souvenir/.test(q)) {
      return {
        kind: "shop",
        category: "Altro",
        labelSingular: "posto shopping",
        labelPlural: "posti shopping",
        query: "market",
        osmTags: ["amenity:marketplace", "shop:mall"],
      };
    }
    if (/notte|locali|musica|divert/.test(q)) {
      return {
        kind: "cafe",
        category: "Cibo",
        labelSingular: "locale serale",
        labelPlural: "locali serali",
        query: "nightlife",
        osmTags: ["amenity:bar", "amenity:pub", "amenity:nightclub"],
      };
    }
    if (/bambin|famigli|kids/.test(q)) {
      return {
        kind: "attraction",
        category: "Visita",
        labelSingular: "idea per famiglie",
        labelPlural: "idee per famiglie",
        query: "attraction",
        osmTags: ["tourism:attraction", "tourism:zoo", "leisure:playground"],
      };
    }
    const cleaned = q.replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim();
    return {
      kind: "attraction",
      category: "Visita",
      labelSingular: "suggerimento",
      labelPlural: "suggerimenti",
      query: cleaned.slice(0, 80) || "attraction",
      osmTags: ["tourism:attraction", "tourism:museum"],
    };
  }

  /** Map vague/EN destination labels to a usable city for place search. */
  function searchCityForDestination(destination, title = "") {
    const raw = String(destination || "").trim();
    const blob = `${raw} ${title}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (/islanda|\bisland\b|iceland|reykjav/.test(blob)) return "Reykjavik";
    if (/norvegia|norway/.test(blob) && !/oslo|bergen/.test(blob)) return "Oslo";
    if (/svezia|sweden/.test(blob) && !/stoccolma|stockholm/.test(blob)) return "Stockholm";
    if (/danimarca|denmark/.test(blob) && !/copenhagen|copenaghen/.test(blob)) return "Copenhagen";
    if (/france|francia/.test(blob) && !/parigi|paris/.test(blob)) return "Paris";
    if (/spain|spagna/.test(blob) && !/madrid|barcellona|barcelona/.test(blob)) return "Madrid";
    if (/germania|germany/.test(blob) && !/berlin|monaco|munich/.test(blob)) return "Berlin";
    // Drop country-only first tokens that are too vague for Photon amenity search
    const first = raw.split(",")[0].trim();
    if (/^(island|ísland|iceland|norway|sweden|denmark|france|spain|germany|italy|italia)$/i.test(first)) {
      return searchCityForDestination(`${first} capital`, title) || first;
    }
    return first || raw;
  }

  function formatDestGreeting(destination, title = "") {
    const blob = `${destination || ""} ${title || ""}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (/islanda|\bisland\b|iceland|reykjav/.test(blob)) return "in Islanda";
    if (/norvegia|norway/.test(blob)) return "in Norvegia";
    if (/svezia|sweden/.test(blob)) return "in Svezia";
    if (/danimarca|denmark/.test(blob)) return "in Danimarca";
    if (/france|francia/.test(blob)) return "in Francia";
    if (/spain|spagna/.test(blob)) return "in Spagna";
    if (/germania|germany/.test(blob)) return "in Germania";
    if (/giappone|japan/.test(blob)) return "in Giappone";
    if (/usa|stati uniti|new york/.test(blob)) return "negli Stati Uniti";
    if (/uk|inghilterra|london|londra/.test(blob)) return "nel Regno Unito";
    const d = String(destination || "").trim();
    if (!d) return "per la tua destinazione";
    // Cities usually take "a", countries often already handled above
    return `a ${d}`;
  }

  function intentResultLabel(intent, count) {
    if (count === 1) return intent.labelSingular || "risultato";
    return intent.labelPlural || intent.labelSingular || "risultati";
  }

  function isCountryLikePlace(props, name, destination) {
    const type = String(props.type || props.osm_value || "").toLowerCase();
    const osmKey = String(props.osm_key || "").toLowerCase();
    if (type === "country" || type === "continent" || type === "state" || type === "county") return true;
    if (osmKey === "place" && /country|state|continent/.test(String(props.osm_value || ""))) return true;
    const n = String(name || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "");
    const dest = String(destination || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "");
    const countryAliases = [
      "island",
      "islanda",
      "iceland",
      "norvegia",
      "norway",
      "svezia",
      "sweden",
      "danimarca",
      "denmark",
      "francia",
      "france",
      "spagna",
      "spain",
      "germania",
      "germany",
      "italia",
      "italy",
    ];
    if (countryAliases.includes(n)) return true;
    if (dest && (n === dest || n === dest.split(",")[0].trim())) {
      if (countryAliases.some((a) => dest.includes(a))) return true;
    }
    return false;
  }

  function matchesIntentKind(props, intent, { loose = false } = {}) {
    if (!intent?.kind || intent.kind === "attraction") return true;
    const val = String(props.osm_value || props.type || "").toLowerCase();
    const key = String(props.osm_key || "").toLowerCase();
    const kind = intent.kind;
    if (kind === "restaurant") {
      if (key === "amenity" && /restaurant|fast_food|food_court/.test(val)) return true;
      if (loose && /restaurant|bistro|kitchen|grill|pizzeria|sushi|seafood/i.test(props.name || "")) return true;
      return false;
    }
    if (kind === "cafe") {
      if (key === "amenity" && /cafe|bar|pub|biergarten|nightclub/.test(val)) return true;
      if (loose && /cafe|café|coffee|bar|pub/i.test(props.name || "")) return true;
      return false;
    }
    if (kind === "museum") {
      return (key === "tourism" && /museum|gallery/.test(val)) || val === "museum" || (loose && /museum|museo|gallery/i.test(props.name || ""));
    }
    if (kind === "nature") {
      return /viewpoint|park|beach|waterfall|peak|nature/.test(val) || key === "natural" || key === "leisure";
    }
    if (kind === "shop") {
      return key === "shop" || /marketplace|mall|supermarket/.test(val);
    }
    return true;
  }

  async function fetchWikivoyagePlaces(city, intent) {
    const sectionKeys = {
      restaurant: ["Eat", "Mangiare", "Drink", "Bere", "Buy", "Comprare"],
      cafe: ["Drink", "Bere", "Eat", "Mangiare"],
      museum: ["See", "Vedere", "Do", "Fare"],
      nature: ["See", "Vedere", "Do", "Fare", "Understand"],
      shop: ["Buy", "Comprare", "Eat"],
      attraction: ["See", "Vedere", "Do", "Fare", "Eat", "Mangiare"],
    };
    const wanted = new Set((sectionKeys[intent.kind] || sectionKeys.attraction).map((s) => s.toLowerCase()));
    const hosts = ["en.wikivoyage.org", "it.wikivoyage.org"];
    const places = [];
    const seen = new Set();

    for (const host of hosts) {
      if (places.length >= 8) break;
      try {
        const search = await fetch(
          `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(city)}&srlimit=3&format=json&origin=*`,
          { signal: AbortSignal.timeout(10000) }
        ).then((r) => r.json());
        const pageTitle = search?.query?.search?.[0]?.title;
        if (!pageTitle) continue;

        const parsed = await fetch(
          `https://${host}/w/api.php?action=parse&page=${encodeURIComponent(pageTitle)}&prop=wikitext&format=json&origin=*`,
          { signal: AbortSignal.timeout(12000) }
        ).then((r) => r.json());
        const wikitext = String(parsed?.parse?.wikitext?.["*"] || "");
        if (!wikitext) continue;

        // Split by == Section == headers
        const parts = wikitext.split(/\n==+\s*/);
        for (let i = 1; i < parts.length; i++) {
          const headerEnd = parts[i].search(/\s*==+/);
          const header = (headerEnd >= 0 ? parts[i].slice(0, headerEnd) : parts[i].slice(0, 40))
            .replace(/[\[\]']/g, "")
            .trim()
            .toLowerCase();
          if (![...wanted].some((w) => header.startsWith(w) || header.includes(w))) continue;
          const body = headerEnd >= 0 ? parts[i].slice(headerEnd) : parts[i];

          // {{eat|name=...}} / {{marker|name=...}} / '''[[Name]]''' / * [[Name]]
          const patterns = [
            /\{\{(?:eat|drink|see|do|buy|listing|marker)[^}]*\bname\s*=\s*([^}|]+)/gi,
            /\*\s*'{0,3}\[\[([^\]|#]+)(?:\|[^\]]+)?\]\]'{0,3}/g,
            /\*\s*\*\*([^*\n]{3,60})\*\*/g,
          ];
          for (const re of patterns) {
            let m;
            while ((m = re.exec(body)) && places.length < 10) {
              let name = String(m[1] || "")
                .replace(/<\/?[^>]+>/g, "")
                .replace(/[{}]/g, "")
                .trim();
              if (name.length < 3 || name.length > 80) continue;
              if (/^(see|do|eat|drink|buy|list|file|image|wikipedia|commons)$/i.test(name)) continue;
              if (isCountryLikePlace({ type: "poi" }, name, city)) continue;
              const key = name.toLowerCase();
              if (seen.has(key)) continue;
              seen.add(key);
              places.push({
                title: name.slice(0, 120),
                category: normalizeStopCategory(intent.category),
                kind: intent.kind === "restaurant" || intent.kind === "cafe" ? intent.kind : "wikivoyage",
                lat: null,
                lng: null,
                address: `${city} · Wikivoyage`,
                extract: `Consigliato su Wikivoyage (${pageTitle}), sezione “${header}”.`,
                notes: `Fonte: Wikivoyage — ${pageTitle}`,
                wikiUrl: `https://${host}/wiki/${encodeURIComponent(pageTitle)}`,
                source: "wikivoyage",
              });
            }
          }
        }
        if (places.length) break;
      } catch {
        /* try next host */
      }
    }
    return places;
  }

  function reliableWebSearches(city, intent, destination) {
    const qCity = city || destination || "";
    const topic =
      intent.kind === "restaurant"
        ? "restaurants"
        : intent.kind === "cafe"
          ? "cafes bars"
          : intent.kind === "museum"
            ? "museums"
            : intent.kind === "nature"
              ? "nature attractions"
              : intent.kind === "shop"
                ? "shopping"
                : "things to do";
    const topicIt =
      intent.kind === "restaurant"
        ? "ristoranti tipici"
        : intent.kind === "cafe"
          ? "caffè e bar"
          : intent.kind === "museum"
            ? "musei"
            : intent.kind === "nature"
              ? "natura e panorami"
              : "cose da fare";
    const enc = encodeURIComponent;
    return [
      {
        title: `${topicIt} su TripAdvisor`,
        category: normalizeStopCategory(intent.category),
        kind: "web",
        extract: `Risultati e recensioni su TripAdvisor per ${qCity}.`,
        address: "TripAdvisor",
        tripadvisorUrl: `https://www.tripadvisor.it/Search?q=${enc(`${topicIt} ${qCity}`)}`,
        mapsUrl: `https://www.google.com/maps/search/${enc(`${topic} ${qCity}`)}`,
        wikiUrl: "",
        webOnly: true,
        notes: `Cerca su TripAdvisor: ${topicIt} ${qCity}`,
      },
      {
        title: `${topicIt} su Google Maps`,
        category: normalizeStopCategory(intent.category),
        kind: "web",
        extract: `Mappa e indicazioni per ${topicIt} a ${qCity}.`,
        address: "Google Maps",
        tripadvisorUrl: `https://www.tripadvisor.it/Search?q=${enc(`${qCity}`)}`,
        mapsUrl: `https://www.google.com/maps/search/${enc(`${topic} near ${qCity}`)}`,
        wikiUrl: "",
        webOnly: true,
        notes: `Cerca su Google Maps: ${topic} ${qCity}`,
      },
      {
        title: `Guida Wikivoyage — ${qCity}`,
        category: normalizeStopCategory(intent.category),
        kind: "web",
        extract: "Guida di viaggio libera (Wikimedia): sezioni Eat / See / Do aggiornate dalla community.",
        address: "Wikivoyage",
        tripadvisorUrl: `https://www.tripadvisor.it/Search?q=${enc(qCity)}`,
        mapsUrl: `https://www.google.com/maps/search/${enc(qCity)}`,
        wikiUrl: `https://en.wikivoyage.org/w/index.php?search=${enc(qCity)}`,
        webOnly: true,
        notes: `Wikivoyage: ${qCity}`,
      },
      {
        title: `Lonely Planet — ${qCity}`,
        category: normalizeStopCategory(intent.category),
        kind: "web",
        extract: `Articoli e consigli Lonely Planet su ${qCity}.`,
        address: "Lonely Planet",
        tripadvisorUrl: `https://www.tripadvisor.it/Search?q=${enc(qCity)}`,
        mapsUrl: `https://www.google.com/maps/search/${enc(qCity)}`,
        wikiUrl: `https://www.lonelyplanet.com/search?q=${enc(qCity)}`,
        webOnly: true,
        notes: `Lonely Planet: ${qCity}`,
      },
    ];
  }

  async function searchPlacesForIntent(destination, intent, lat, lng, title = "") {
    const city = searchCityForDestination(destination, title);
    const seen = new Set();
    const places = [];

    const pushFeature = (feature, { loose = false } = {}) => {
      const props = { ...(feature.properties || {}), name: feature.properties?.name };
      const name = props.name;
      if (!name) return;
      if (isCountryLikePlace(props, name, destination)) return;
      if (!matchesIntentKind(props, intent, { loose })) return;
      const key = String(name).toLowerCase();
      if (seen.has(key)) return;
      const coords = feature.geometry?.coordinates || [];
      const plng = Number(coords[0]);
      const plat = Number(coords[1]);
      if (Number.isFinite(lat) && Number.isFinite(plat)) {
        const dist = haversineKm({ lat, lng }, { lat: plat, lng: plng });
        if (dist != null && dist > 45) return;
      }
      seen.add(key);
      places.push({
        title: String(name).slice(0, 120),
        category: normalizeStopCategory(intent.category),
        kind: props.osm_value || props.type || intent.kind,
        lat: Number.isFinite(plat) ? plat : null,
        lng: Number.isFinite(plng) ? plng : null,
        address: [props.street, props.housenumber, props.city || props.town, props.country]
          .filter(Boolean)
          .join(", "),
        notes: "",
        source: "openstreetmap",
      });
    };

    // 1) Photon with OSM amenity tags + lat/lon bias (best for restaurants/cafes)
    const tags = intent.osmTags || [];
    for (const tag of tags) {
      if (places.length >= 8) break;
      try {
        const params = new URLSearchParams({
          q: `${intent.query} ${city}`,
          limit: "15",
          lang: "en",
          osm_tag: tag,
        });
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          params.set("lat", String(lat));
          params.set("lon", String(lng));
        }
        const photon = await fetch(`https://photon.komoot.io/api/?${params}`, {
          signal: AbortSignal.timeout(12000),
        }).then((r) => r.json());
        for (const feature of photon.features || []) {
          pushFeature(feature);
          if (places.length >= 8) break;
        }
      } catch {
        /* try next tag */
      }
    }

    // 2) Free-text Photon queries (still filtered)
    if (places.length < 4) {
      const queries = [
        `${intent.query} ${city}`,
        `best ${intent.query} in ${city}`,
        `traditional food ${city}`,
        city,
      ];
      for (const q of queries) {
        if (places.length >= 8) break;
        try {
          const params = new URLSearchParams({ q, limit: "15", lang: "en" });
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            params.set("lat", String(lat));
            params.set("lon", String(lng));
          }
          const photon = await fetch(`https://photon.komoot.io/api/?${params}`, {
            signal: AbortSignal.timeout(12000),
          }).then((r) => r.json());
          for (const feature of photon.features || []) {
            pushFeature(feature, { loose: places.length < 2 });
            if (places.length >= 8) break;
          }
        } catch {
          /* next */
        }
      }
    }

    // 3) Overpass via proxy
    if (places.length < 3 && Number.isFinite(lat)) {
      try {
        const res = await fetch(
          `/api/pois?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&radius=8000&kind=${encodeURIComponent(intent.kind)}`,
          { signal: AbortSignal.timeout(20000) }
        );
        const data = await res.json().catch(() => ({}));
        for (const el of data.elements || []) {
          const name = el.tags?.name || el.tags?.["name:en"] || el.tags?.["name:it"];
          if (!name || seen.has(String(name).toLowerCase())) continue;
          if (
            isCountryLikePlace(
              { type: "node", osm_value: el.tags?.amenity || el.tags?.tourism },
              name,
              destination
            )
          ) {
            continue;
          }
          seen.add(String(name).toLowerCase());
          places.push({
            title: String(name).slice(0, 120),
            category: normalizeStopCategory(intent.category),
            kind: el.tags?.amenity || el.tags?.tourism || intent.kind,
            lat: el.lat ?? el.center?.lat ?? null,
            lng: el.lon ?? el.center?.lon ?? null,
            address: [el.tags?.["addr:street"], el.tags?.["addr:city"]].filter(Boolean).join(", "),
            notes: "",
            source: "openstreetmap",
          });
          if (places.length >= 8) break;
        }
      } catch {
        /* ignore */
      }
    }

    // 4) Wikivoyage (reliable Wikimedia travel guide — Eat/See/Do…)
    if (places.length < 6) {
      try {
        const wikiPlaces = await fetchWikivoyagePlaces(city, intent);
        for (const wp of wikiPlaces) {
          const key = wp.title.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          places.push(wp);
          if (places.length >= 10) break;
        }
      } catch {
        /* ignore */
      }
    }

    // 5) Always append trusted web search shortcuts (TripAdvisor, Maps, Wikivoyage, Lonely Planet)
    const webLinks = reliableWebSearches(city, intent, destination);
    return { places, webLinks, city };
  }

  async function enrichWithWikipedia(places) {
    const out = [];
    const destHint = searchCityForDestination(
      magicTripCache?.destination || "",
      magicTripCache?.title || ""
    );
    for (const place of places.slice(0, 10)) {
      if (place.webOnly) {
        out.push(place);
        continue;
      }
      const enriched = {
        ...place,
        image: place.image || "",
        extract: place.extract || "",
        wikiUrl: place.wikiUrl || "",
      };
      if (!enriched.tripadvisorUrl) {
        enriched.tripadvisorUrl = `https://www.tripadvisor.it/Search?q=${encodeURIComponent(
          `${place.title} ${destHint || magicTripCache?.destination || ""}`
        )}`;
      }
      if (!enriched.mapsUrl) {
        enriched.mapsUrl =
          place.lat != null && place.lng != null
            ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${place.title} ${destHint}`
              )}`;
      }
      if (place.source === "wikivoyage" && enriched.extract) {
        if (!enriched.notes) {
          enriched.notes = [
            enriched.extract.slice(0, 400),
            enriched.tripadvisorUrl ? `TripAdvisor: ${enriched.tripadvisorUrl}` : "",
          ]
            .filter(Boolean)
            .join("\n");
        }
        out.push(enriched);
        continue;
      }
      try {
        const wikiHosts = ["it.wikipedia.org", "en.wikipedia.org"];
        for (const host of wikiHosts) {
          let title = place.title;
          try {
            const searchQ =
              place.category === "Cibo" || /restaurant|cafe|bar|pub|fast_food/i.test(place.kind || "")
                ? `${place.title} ${destHint} restaurant`
                : `${place.title} ${destHint}`;
            const search = await fetch(
              `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
                searchQ
              )}&srlimit=3&format=json&origin=*`,
              { signal: AbortSignal.timeout(8000) }
            ).then((r) => r.json());
            const hits = search?.query?.search || [];
            const good = hits.find((h) => {
              const t = String(h.title || "")
                .toLowerCase()
                .normalize("NFD")
                .replace(/\p{M}/gu, "");
              if (/^(island|islanda|iceland|norway|sweden|france|spain|germany|italy)\b/.test(t)) {
                return false;
              }
              if (/disambigua|disambiguation/i.test(h.snippet || "")) return false;
              return true;
            });
            if (good?.title) title = good.title;
            else if (hits[0]?.title && !/^(island|islanda|iceland)\b/i.test(hits[0].title)) {
              title = hits[0].title;
            } else {
              continue;
            }
          } catch {
            /* keep original title */
          }
          if (isCountryLikePlace({ type: "country" }, title, magicTripCache?.destination)) {
            continue;
          }
          const data = await fetch(
            `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages|extracts|info&inprop=url&exintro=1&explaintext=1&pithumbsize=320&format=json&origin=*`,
            { signal: AbortSignal.timeout(10000) }
          ).then((r) => r.json());
          const page = Object.values(data?.query?.pages || {})[0];
          if (!page || page.missing != null) continue;
          const extract = String(page.extract || "");
          if (/è uno Stato|is a (Nordic )?country|Repubblica d'/i.test(extract.slice(0, 160))) {
            continue;
          }
          {
            const thumb = page.thumbnail?.source || "";
            if (thumb && isUsablePlacePhoto(thumb) && isUsablePlacePhoto(page.pageimage || page.title || "")) {
              enriched.image = thumb;
            }
          }
          enriched.extract = extract.slice(0, 280) || enriched.extract;
          enriched.wikiUrl =
            page.fullurl || enriched.wikiUrl || `https://${host}/wiki/${encodeURIComponent(title)}`;
          if (enriched.extract || enriched.image) break;
        }
      } catch {
        /* keep without wiki */
      }
      if (!enriched.notes) {
        enriched.notes = [
          enriched.extract
            ? enriched.extract.slice(0, 400)
            : `Suggerito dalla bacchetta (${enriched.kind})`,
          enriched.tripadvisorUrl ? `TripAdvisor: ${enriched.tripadvisorUrl}` : "",
        ]
          .filter(Boolean)
          .join("\n");
      }
      out.push(enriched);
    }
    return out;
  }

  function placeKindMeta(kindRaw) {
    const k = String(kindRaw || "").toLowerCase();
    if (k.includes("web") || k === "guide") return { label: "Guida", short: "Web" };
    if (/restaurant|ristor|food|fast_food/.test(k)) return { label: "Ristorante", short: "Food" };
    if (/cafe|caff|bar|pub|coffee/.test(k)) return { label: "Caffè", short: "Bar" };
    if (/museum|galleri|arte/.test(k)) return { label: "Museo", short: "Arte" };
    if (/nature|park|beach|viewpoint|natur/.test(k)) return { label: "Natura", short: "Out" };
    if (/shop|market|mall|shopping/.test(k)) return { label: "Shopping", short: "Shop" };
    if (/hotel|lodging|sleep/.test(k)) return { label: "Soggiorno", short: "Stay" };
    return { label: "Luogo", short: "POI" };
  }

  function renderPlaceCards(host, places, startIdx = 0, opts = {}) {
    host.innerHTML = "";
    const addable = places.filter((p) => !p.webOnly && !findStopByTitle(magicTripCache || {}, p.title));
    if (places.length) {
      const title = document.createElement("div");
      title.className = "pv-results-title";
      title.textContent = opts.itineraryMode ? "Itinerario suggerito · con foto" : "Posti consigliati · con foto";
      host.appendChild(title);
    }
    if (addable.length > 1 && tripAuth()) {
      const bar = document.createElement("div");
      bar.className = "pv-card-actions";
      bar.style.margin = "0 0 12px";
      bar.innerHTML = `
        <button type="button" class="primary" id="pv-add-all-places">Aggiungi tutti all’itinerario (${addable.length})</button>
        <button type="button" class="ghost" id="pv-spread-days">Distribuisci sui giorni</button>
      `;
      host.appendChild(bar);
      bar.querySelector("#pv-add-all-places").onclick = () => void confirmSuggestedPlaces(addable, false);
      bar.querySelector("#pv-spread-days").onclick = () => void confirmSuggestedPlaces(addable, true);
    }
    places.forEach((poi, i) => {
      const idx = startIdx + i;
      const card = document.createElement("div");
      card.className = "pv-place-card";
      const isWeb = Boolean(poi.webOnly);
      const savedStop = findStopByTitle(magicTripCache || {}, poi.title);
      const saved = Boolean(savedStop);
      const meta = placeKindMeta(isWeb ? "web" : poi.kind || poi.category);
      const extract = tidyExtract(poi.extract || poi.notes || poi.address || "");
      const dayLabel = poi.dayHint ? `Giorno ${poi.dayHint}` : poi.dayLabel || "";
      const thumb = placeImageUrl(poi);
      card.innerHTML = `
        <img src="${escapeHtml(thumb)}" alt="" loading="lazy" />
        <div>
          <span class="pv-kind-tag">${escapeHtml(meta.label)}</span>
          ${dayLabel ? `<span class="pv-kind-tag" style="background:#fff3cd;color:#7a5b00">${escapeHtml(dayLabel)}</span>` : ""}
          <strong>${escapeHtml(poi.title)}</strong>
          <p class="pv-extract">${escapeHtml(extract || "Scegli il giorno e aggiungilo all’itinerario.")}</p>
          <div class="pv-card-actions">
            ${
              isWeb || !tripAuth()
                ? ""
                : `${saved ? `<span class="pv-kind-tag">${savedStop.day ? "In itinerario · " + escapeHtml(savedStop.day) : "Salvato in Luoghi"}</span>` : `<button type="button" class="ghost" data-save-place="${idx}">Salva in Luoghi</button>`}
                  <button type="button" class="primary" data-add="${idx}">${saved ? "Cambia giorno" : "Scegli giorno"}</button>`
            }
            ${
              poi.tripadvisorUrl
                ? `<a class="ghost" href="${escapeHtml(poi.tripadvisorUrl)}" target="_blank" rel="noopener noreferrer">TripAdvisor</a>`
                : ""
            }
            ${
              poi.mapsUrl
                ? `<a class="ghost" href="${escapeHtml(poi.mapsUrl)}" target="_blank" rel="noopener noreferrer">Mappe</a>`
                : ""
            }
            ${
              poi.wikiUrl
                ? `<a class="ghost" href="${escapeHtml(poi.wikiUrl)}" target="_blank" rel="noopener noreferrer">${
                    /wikivoyage|lonelyplanet/i.test(poi.wikiUrl) ? "Apri guida" : "Wiki"
                  }</a>`
                : ""
            }
          </div>
        </div>
      `;
      host.appendChild(card);
    });
    host.querySelectorAll("[data-save-place]").forEach(button => {
      const place = places[Number(button.dataset.savePlace) - startIdx];
      button.onclick = () => void window.__pvSaveSuggestedPlace(place, button);
    });
    host.querySelectorAll("[data-add]").forEach((btn) => {
      btn.onclick = () => void addSinglePlace(Number(btn.dataset.add), btn);
    });
  }

  async function ensurePlaceImages(places, cityHint) {
    const out = [];
    for (const place of places) {
      if (place.webOnly) {
        out.push(place);
        continue;
      }
      if (place.image) {
        out.push(place);
        continue;
      }
      const next = { ...place };
      // Wikimedia search as a second chance for a real photo.
      try {
        const q = `${place.title} ${cityHint || ""}`.trim();
        const data = await fetch(
          `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
            q
          )}&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=320&format=json&origin=*`,
          { signal: AbortSignal.timeout(8000) }
        ).then((r) => r.json());
        const page = Object.values(data?.query?.pages || {})[0];
        const url = page?.imageinfo?.[0]?.thumburl || page?.imageinfo?.[0]?.url || "";
        if (url && /\.(jpe?g|png|webp)/i.test(url)) next.image = url;
      } catch {
        /* keep placeholder */
      }
      if (!next.image) {
        // Deterministic scenic placeholder (no API key) so cards never look empty.
        const seed = encodeURIComponent(String(place.title || "place").slice(0, 40));
        next.image = `https://picsum.photos/seed/${seed}/320/240`;
      }
      out.push(next);
    }
    return out;
  }

  function buildStopFromPoi(poi, day) {
    const notes = [tidyExtract(poi.notes || poi.extract || poi.why || ""), poi.image ? `Foto: ${poi.image}` : ""]
      .filter(Boolean)
      .join("\n")
      .slice(0, 3000);
    return {
      id: uid(),
      title: String(poi.title || "Luogo").slice(0, 120),
      day: day || "",
      time: "",
      category: normalizeStopCategory(poi.category || "Visita"),
      address: String(poi.address || "").slice(0, 300),
      notes,
      lat: poi.lat ?? null,
      lng: poi.lng ?? null,
    };
  }

  window.__pvSaveSuggestedPlace = async (place, button) => {
    if (!place || place.webOnly) return;
    button.disabled = true;
    try {
      const { auth, data } = await loadTrip({ force: true });
      const trip = { ...data.trip, stops: [...(data.trip.stops || [])] };
      if (!findStopByTitle(trip, place.title)) {
        trip.stops.push(buildStopFromPoi(place, ""));
        await saveTrip(auth, trip, data.revision);
      }
      magicTripCache = trip;
      button.textContent = "Salvato in Luoghi";
    } catch (error) {
      button.disabled = false;
      alert(error.message);
    }
  };

  window.__pvAssignSavedPlace = async (id, button) => {
    button.disabled = true;
    try {
      const { auth, data } = await loadTrip({ force: true });
      const stop = data.trip.stops?.find(item => item.id === id);
      if (!stop) throw new Error("Luogo non disponibile");
      const day = await chooseDayDialog({ title: stop.title, days: tripDays(data.trip),
        trip: data.trip, currentDay: stop.day || "", confirmLabel: "Salva giorno" });
      if (day === null || day === (stop.day || "")) return;
      const trip = { ...data.trip, stops: data.trip.stops.map(item => item.id === id ? { ...item, day } : item) };
      await saveTrip(auth, trip, data.revision);
      sessionStorage.setItem("pv-event-return-section", JSON.stringify({ id: auth.id, section: "places" }));
      location.reload();
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  };

  function confirmSuggestedPlaces(places, spreadDays) {
    const preview = document.createElement("dialog");
    preview.className = "pv-trip-push pv-itinerary-preview";
    preview.innerHTML = `<form method="dialog"><h2>Anteprima tappe</h2><p>${spreadDays ? "Le tappe saranno distribuite sui giorni del viaggio." : "Potrai cambiare il giorno delle tappe dopo averle aggiunte."}</p>
      <ul>${places.map(place => `<li>${escapeHtml(place.title)}${place.dayHint ? ` · Giorno ${escapeHtml(place.dayHint)}` : ""}</li>`).join("")}</ul>
      <div><button value="cancel">Annulla</button><button value="confirm" class="pv-trip-push-primary">Aggiungi tappe</button></div></form>`;
    document.body.append(preview);
    preview.addEventListener("close", () => {
      if (preview.returnValue === "confirm") void addManyPlaces(places, spreadDays);
      preview.remove();
    }, { once: true });
    preview.showModal();
  }

  async function addManyPlaces(pois, spreadDays) {
    const list = (pois || []).filter((p) => p && !p.webOnly);
    if (!list.length) return;
    try {
      const { auth, data } = await loadTrip();
      const trip = structuredClone(data.trip);
      if (!Array.isArray(trip.stops)) trip.stops = [];
      const days = tripDays(trip);
      let added = 0;
      let skipped = 0;
      let targetDay = null;
      if (!spreadDays && days.length) {
        targetDay = await chooseDayDialog({
          title: `Aggiungi ${list.length} posti`,
          message: "Scegli in quale giorno metterli (oppure distribuiscili uno per uno con «Distribuisci sui giorni»).",
          days,
          trip,
          currentDay: days[0] || "",
          confirmLabel: "Aggiungi qui",
        });
        if (targetDay === null) return;
      }
      list.forEach((poi, i) => {
        const exists = findStopByTitle(trip, poi.title);
        if (exists) {
          skipped += 1;
          return;
        }
        let day = "";
        if (poi.dayHint && days[poi.dayHint - 1]) day = days[poi.dayHint - 1];
        else if (spreadDays && days.length) day = days[i % days.length];
        else if (targetDay != null) day = targetDay;
        else if (days.length) day = days[Math.min(trip.stops.length, days.length - 1)];
        trip.stops.push(buildStopFromPoi(poi, day));
        added += 1;
      });
      if (!added) {
        alert(
          skipped
            ? `Questi posti sono già nell’itinerario (${skipped}). Usa «Cambia giorno» su uno solo per spostarlo di giorno.`
            : "Nessun posto da aggiungere."
        );
        return;
      }
      await saveTrip(auth, trip, data.revision);
      magicTripCache = trip;
      alert(
        spreadDays
          ? `Aggiunti ${added} posti distribuiti sui giorni.${skipped ? ` ${skipped} già presenti saltati.` : ""}`
          : `Aggiunti ${added} posti all’itinerario.${skipped ? ` ${skipped} già presenti saltati.` : ""}`
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Non riuscito");
    }
  }

  async function addSinglePlace(idx, btn) {
    const poi = chatPlaces[idx] || pendingPois[idx];
    if (!poi) return;
    if (poi.webOnly) {
      alert("Questo è un link di ricerca: aprilo con TripAdvisor / Mappe / guida.");
      return;
    }
    const prev = btn.textContent;
    btn.disabled = true;
    btn.textContent = "…";
    try {
      const { auth, data } = await loadTrip();
      const trip = structuredClone(data.trip);
      if (!Array.isArray(trip.stops)) trip.stops = [];
      const days = tripDays(trip);
      const existing = findStopByTitle(trip, poi.title);
      if (existing) {
        const dayIdx = existing.day ? days.indexOf(existing.day) : -1;
        const where =
          dayIdx >= 0 ? `Giorno ${dayIdx + 1} (${formatDayLong(existing.day)})` : "senza giorno fissato";
        const nextDay = await chooseDayDialog({
          title: "Luogo già in itinerario",
          message: `«${poi.title}» c’è già (${where}). Scegli in quale giorno lasciarlo, oppure Annulla per non modificarlo.`,
          days,
          trip,
          currentDay: existing.day || "",
          confirmLabel: "Sposta qui",
        });
        if (nextDay === null) {
          btn.disabled = false;
          btn.textContent = "Già dentro";
          return;
        }
        if (nextDay === (existing.day || "")) {
          btn.textContent = "Già lì ✓";
          return;
        }
        existing.day = nextDay;
        existing.category = normalizeStopCategory(existing.category);
        await saveTrip(auth, trip, data.revision);
        btn.textContent = nextDay ? "Spostato ✓" : "Senza giorno ✓";
        return;
      }
      const preferred =
        poi.dayHint && days[poi.dayHint - 1]
          ? days[poi.dayHint - 1]
          : days[Math.min(trip.stops.length, Math.max(days.length - 1, 0))] || "";
      const chosen = await chooseDayDialog({
        title: `Aggiungi «${poi.title}»`,
        message: "Scegli il giorno in cui vuoi visitarlo. Potrai spostarlo dopo dall’itinerario.",
        days,
        trip,
        currentDay: preferred,
        confirmLabel: "Aggiungi",
      });
      if (chosen === null) {
        btn.disabled = false;
        btn.textContent = prev;
        return;
      }
      trip.stops.push(buildStopFromPoi(poi, chosen));
      await saveTrip(auth, trip, data.revision);
      magicTripCache = trip;
      btn.textContent = "Aggiunto ✓";
    } catch (err) {
      btn.disabled = false;
      btn.textContent = prev;
      alert(err instanceof Error ? err.message : "Non riuscito");
    }
  }

  async function ensureTesseractLoaded() {
    if (window.Tesseract) return;
    await new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-pv-tesseract="1"]');
      if (existing) {
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () => reject(new Error("Lettura automatica non disponibile: inserisci i dati a mano.")));
        if (window.Tesseract) resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
      script.async = true;
      script.dataset.pvTesseract = "1";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Lettura automatica non disponibile: inserisci i dati a mano."));
      document.head.appendChild(script);
    });
    if (!window.Tesseract) throw new Error("Lettura automatica non disponibile: inserisci i dati a mano.");
  }

  async function ocrImageToText(file) {
    await ensureTesseractLoaded();
    const result = await window.Tesseract.recognize(file, "ita+eng", {
      logger: () => {},
    });
    return String(result?.data?.text || "").trim();
  }

  function isImageFile(file) {
    const name = String(file?.name || "").toLowerCase();
    return /^image\//.test(file?.type || "") || /\.(png|jpe?g|webp|gif|bmp|heic)$/i.test(name);
  }

  async function extractTextFromChatFile(file) {
    const name = String(file?.name || "file");
    const lower = name.toLowerCase();
    if (isImageFile(file)) {
      const text = await ocrImageToText(file);
      if (!text) {
        throw new Error(
          `Non riesco a leggere il testo in «${name}». Prova una foto più nitida o un PDF con testo selezionabile.`
        );
      }
      return text;
    }
    if (lower.endsWith(".pdf") || file.type === "application/pdf") {
      try {
        const { readEventPdf } = await import("./event-pdf.mjs").catch(() => import("./assets/event-pdf.mjs")).catch(() => import(new URL("assets/event-pdf.mjs", document.baseURI).href));
        const text = await readEventPdf(file);
        if (!String(text || "").trim()) {
          throw new Error(
            `Il PDF «${name}» non ha testo estraibile (probabilmente è una scansione). Allega anche una foto nitida o un .txt.`
          );
        }
        return text;
      } catch (err) {
        if (err instanceof Error && /scansione|nitida|estraibile|OCR|testo/i.test(err.message)) throw err;
        throw new Error(err instanceof Error ? err.message : `PDF «${name}» non leggibile.`);
      }
    }
    if (lower.endsWith(".json") || lower.endsWith(".ics") || lower.endsWith(".csv")) {
      return "";
    }
    if (lower.endsWith(".html") || lower.endsWith(".htm")) {
      const raw = await file.text();
      const tmp = document.createElement("div");
      tmp.innerHTML = raw;
      return (tmp.textContent || "").replace(/\u00a0/g, " ").trim();
    }
    return String(await file.text()).trim();
  }

  async function extractItemsFromChatFile(file) {
    const name = String(file?.name || "file");
    let rawText = "";
    try {
      rawText = await extractTextFromChatFile(file);
    } catch (err) {
      return { items: [], rawText: "", error: err instanceof Error ? err.message : "File non leggibile" };
    }
    if (rawText && isImageFile(file)) {
      const summarized =
        typeof window.__pvSummarizeBookingDocument === "function"
          ? window.__pvSummarizeBookingDocument(rawText)
          : null;
      const parsed = summarized
        ? Array.isArray(summarized)
          ? summarized
          : [summarized]
        : typeof window.__pvParseEventImport === "function"
          ? window.__pvParseEventImport(rawText, { sourceName: name }) || []
          : [];
      return {
        items: (Array.isArray(parsed) ? parsed : []).map((it) => ({ ...it, source: name })),
        rawText,
        error: "",
      };
    }
    if (typeof window.__pvReadImportFile !== "function") {
      return { items: [], rawText, error: "Caricamento non ancora pronto: ricarica la pagina." };
    }
    try {
      const parsed = await window.__pvReadImportFile(file);
      const list = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
      return {
        items: list.map((it) => ({ ...it, source: it.source || name })),
        rawText,
        error: "",
      };
    } catch (err) {
      if (rawText && typeof window.__pvParseEventImport === "function") {
        const parsed = window.__pvParseEventImport(rawText, { sourceName: name }) || [];
        return {
          items: (Array.isArray(parsed) ? parsed : []).map((it) => ({ ...it, source: name })),
          rawText,
          error: "",
        };
      }
      return {
        items: [],
        rawText,
        error: err instanceof Error ? err.message : "Analisi file non riuscita",
      };
    }
  }

  function importItemGaps(it) {
    const gaps = [];
    const title = String(it?.title || "").trim();
    if (!title || title.length < 3 || /^voce$|^nuova voce$/i.test(title)) gaps.push("titolo poco chiaro");
    if (it.kind === "stop") {
      if (!it.payload?.stop?.day) gaps.push("giorno mancante");
    } else if (it.kind === "booking") {
      const b = it.payload?.booking || {};
      if (!b.date) gaps.push("data mancante");
      if (!b.type || b.type === "Altro") gaps.push("tipo generico");
      if (!b.reference && !b.url) gaps.push("riferimento/link assente");
    } else if (it.kind === "doc") {
      if (!it.payload?.doc?.url) gaps.push("link mancante");
    }
    return gaps;
  }

  function noteItemFromRawText(text, source) {
    const body = String(text || "").replace(/\s+/g, " ").trim().slice(0, 1500);
    const title = (body.slice(0, 60) || source || "Nota da file").trim();
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `note-${Date.now()}`;
    return {
      id,
      kind: "note",
      title,
      detail: body.slice(0, 160),
      guess: "Salvabile come nota finché non mi dici di cosa si tratta",
      source: source || "",
      payload: { note: body || title },
    };
  }

  function parseAiImportBlock(text) {
    const m = String(text || "").match(/```pv-import\s*([\s\S]*?)```/i);
    if (!m) return [];
    try {
      const raw = JSON.parse(m[1].trim());
      if (!Array.isArray(raw)) return [];
      const rekind = window.__pvRekindImportItem;
      return raw
        .map((row, idx) => {
          const kind = String(row.kind || "note").toLowerCase();
          const title = String(row.title || "").trim().slice(0, 120);
          if (!title) return null;
          const base = {
            id:
              typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `ai-${Date.now()}-${idx}`,
            kind: "note",
            title,
            detail: String(row.detail || row.notes || "").slice(0, 200),
            source: "Cusco",
            payload: { note: String(row.notes || row.detail || title).slice(0, 1500) },
          };
          if (!rekind) return base;
          if (kind === "booking") {
            return rekind(
              {
                ...base,
                payload: {
                  booking: {
                    id: base.id,
                    title,
                    type: String(row.type || "Altro"),
                    date: String(row.date || "").slice(0, 32),
                    checkOut: String(row.checkOut || "").slice(0, 32),
                    reference: String(row.reference || "").slice(0, 80),
                    url: String(row.url || "").slice(0, 500),
                    notes: String(row.notes || "").slice(0, 1500),
                  },
                },
              },
              "booking",
              String(row.type || "Altro")
            );
          }
          if (kind === "stop") {
            return rekind(
              {
                ...base,
                payload: {
                  stop: {
                    id: base.id,
                    title,
                    day: String(row.day || "").slice(0, 32) || undefined,
                    time: String(row.time || "").slice(0, 16) || undefined,
                    category: "Visita",
                    address: String(row.address || "").slice(0, 200),
                    notes: String(row.notes || "").slice(0, 800),
                    lat: null,
                    lng: null,
                  },
                },
              },
              "stop"
            );
          }
          if (kind === "checklist" || kind === "doc" || kind === "note") {
            return rekind(base, kind);
          }
          return rekind(base, "note");
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  async function askAiToClassifyImport(rawText, sources) {
    const trip = magicTripCache || { title: "", destination: "", start: "", end: "", members: [], stops: [] };
    const excerpt = String(rawText || "").slice(0, 3500);
    if (excerpt.length < 20) return [];
    const history = [
      {
        role: "user",
        content: `Ho allegato: ${(sources || []).join(", ") || "un file"}.
Testo estratto:
"""
${excerpt}
"""
Classifica il contenuto in voci strutturate per il viaggio.
Regole: elenco attività / programma / agenda / JW Hub / congresso → kind "stop" (Itinerario), non note.
Volo/hotel/treno → "booking". Link → "doc". Cose da fare/portare → "checklist". Solo se è testo libero senza struttura → "note".
Rispondi in italiano con 1-2 frasi, poi OBBLIGATORIO un fence:

\`\`\`pv-import
[{"kind":"stop|booking|checklist|doc|note","title":"...","type":"Volo|Alloggio|Treno|Trasporto|Altro","day":"AAAA-MM-GG","date":"AAAA-MM-GG","time":"HH:MM","reference":"","url":"","address":"","notes":"..."}]
\`\`\`

Non inventare date/PNR assenti.`,
      },
    ];
    try {
      const aiText = await askTravelAI(trip, history);
      return parseAiImportBlock(aiText);
    } catch {
      return [];
    }
  }

  function summarizeImportKinds(items) {
    const counts = { stop: 0, booking: 0, checklist: 0, doc: 0, note: 0 };
    for (const it of items) {
      if (counts[it.kind] != null) counts[it.kind] += 1;
    }
    return [
      counts.stop && `${counts.stop} tappa/e → Itinerario`,
      counts.booking && `${counts.booking} prenotazione/i → Prenotazioni`,
      counts.checklist && `${counts.checklist} voci della lista → Valigia`,
      counts.doc && `${counts.doc} documento/i → Documenti`,
      counts.note && `${counts.note} nota/e → Note`,
    ]
      .filter(Boolean)
      .join(", ");
  }

  function renderChatFileChips(panel) {
    const host = panel.querySelector("#pv-chat-files");
    if (!host) return;
    if (!chatPendingFiles.length) {
      host.innerHTML = "";
      host.hidden = true;
      return;
    }
    host.hidden = false;
    host.innerHTML = chatPendingFiles
      .map(
        (file, idx) =>
          `<span class="pv-chat-file-chip"><span>${escapeHtml(file.name || "file")}</span><button type="button" data-rm-file="${idx}" aria-label="Rimuovi">×</button></span>`
      )
      .join("");
    host.querySelectorAll("[data-rm-file]").forEach((btn) => {
      btn.onclick = () => {
        chatPendingFiles.splice(Number(btn.dataset.rmFile), 1);
        renderChatFileChips(panel);
      };
    });
  }

  function bindChatImportKindSelectors(root) {
    if (!root || !chatImportDraft?.items) return;
    root.querySelectorAll("[data-imp-id]").forEach((box) => {
      const wrap = box.closest(".pv-import-item");
      if (!wrap || wrap.querySelector(".pv-chat-kind-select")) return;
      const id = box.dataset.impId;
      const item = chatImportDraft.items.find((it) => it.id === id);
      if (!item) return;
      const select = document.createElement("select");
      select.className = "pv-chat-kind-select";
      select.dataset.kindFor = id;
      select.innerHTML = [
        ["stop", "📍 Tappa → Itinerario"],
        ["booking:Volo", "✈️ Volo → Prenotazioni"],
        ["booking:Alloggio", "🏨 Alloggio → Prenotazioni"],
        ["booking:Treno", "🚆 Treno → Prenotazioni"],
        ["booking:Trasporto", "🚌 Trasporto → Prenotazioni"],
        ["booking:Altro", "🎫 Prenotazione → Prenotazioni"],
        ["checklist", "✅ Lista → Valigia"],
        ["doc", "🔗 Documento → Documenti"],
        ["note", "📝 Nota → Note"],
      ]
        .map(([value, label]) => {
          const current =
            item.kind === "booking"
              ? `booking:${item.payload?.booking?.type || "Altro"}`
              : item.kind;
          return `<option value="${value}" ${current === value ? "selected" : ""}>${label}</option>`;
        })
        .join("");
      const target = wrap.querySelector("div") || wrap;
      target.appendChild(select);
      select.onchange = () => {
        const [kind, type] = String(select.value).split(":");
        if (typeof window.__pvRekindImportItem !== "function") return;
        const next = window.__pvRekindImportItem(item, kind, type || "");
        const idx = chatImportDraft.items.findIndex((it) => it.id === id);
        if (idx >= 0) chatImportDraft.items[idx] = next;
        renderChatImportReview(root.closest(".pv-magic-panel") || document.getElementById(ROOT_ID));
      };
    });
  }

  function annotateImportGaps(root) {
    if (!root || !chatImportDraft?.items) return;
    root.querySelectorAll("[data-imp-id]").forEach((box) => {
      const wrap = box.closest(".pv-import-item");
      if (!wrap) return;
      wrap.querySelector(".pv-chat-missing")?.remove();
      const item = chatImportDraft.items.find((it) => it.id === box.dataset.impId);
      if (!item) return;
      const gaps = importItemGaps(item);
      if (!gaps.length) return;
      const note = document.createElement("div");
      note.className = "pv-chat-missing";
      note.textContent = `Da completare: ${gaps.join(" · ")}`;
      (wrap.querySelector("div") || wrap).appendChild(note);
    });
  }

  function bindChatClarifyChips(box, panel) {
    box.querySelectorAll("[data-clarify]").forEach((btn) => {
      btn.onclick = () => {
        const cmd = btn.dataset.clarify;
        if (!cmd) return;
        void handleChatAsk(panel, cmd);
      };
    });
  }

  function syncChatImportFooter(panel) {
    const actions = panel?.querySelector?.(".pv-actions");
    if (!actions) return;
    const hasDraft = Boolean(chatImportDraft?.items?.length);
    actions.innerHTML = hasDraft
      ? `<button type="button" class="primary" data-chat-imp-apply>Invia alle sezioni</button>
         <button type="button" class="ghost" data-chat-imp-clear>Scarta</button>
         <button type="button" class="ghost" id="pv-chat-reset">Nuova chat</button>
         <button type="button" class="ghost pv-magic-close">Chiudi</button>`
      : `<button type="button" class="ghost" id="pv-chat-analyze-files">Analizza file</button>
         <button type="button" class="ghost" id="pv-chat-reset">Nuova chat</button>
         <button type="button" class="ghost pv-magic-close">Chiudi</button>`;
    bindPanelChrome(panel);
    const fileInput = panel.querySelector("#pv-chat-file");
    actions.querySelector("#pv-chat-analyze-files")?.addEventListener("click", () => {
      if (!chatPendingFiles.length) {
        fileInput?.click();
        return;
      }
      void analyzeChatFiles(panel, chatPendingFiles);
    });
    actions.querySelector("#pv-chat-reset")?.addEventListener("click", () => {
      chatHistory = [];
      chatPlaces = [];
      chatPendingFiles = [];
      chatImportDraft = null;
      lastChatTopic = "";
      suggestedPackTitles = new Set();
      void renderChatTab(panel);
    });
    actions.querySelector("[data-chat-imp-apply]")?.addEventListener("click", () => {
      void applyChatImportDraft(panel);
    });
    actions.querySelector("[data-chat-imp-clear]")?.addEventListener("click", () => {
      chatImportDraft = null;
      panel.querySelector(".pv-chat-import")?.remove();
      syncChatImportFooter(panel);
      const status = panel.querySelector("#pv-chat-status");
      if (status) status.textContent = "Proposta scartata.";
    });
  }

  function renderChatImportReview(panel) {
    const results = panel?.querySelector?.("#pv-chat-results");
    if (!results) return;
    if (!chatImportDraft?.items?.length) {
      results.querySelector(".pv-chat-import")?.remove();
      syncChatImportFooter(panel);
      return;
    }
    let box = results.querySelector(".pv-chat-import");
    if (!box) {
      box = document.createElement("div");
      box.className = "pv-chat-import";
      results.prepend(box);
    }
    const html =
      typeof window.__pvRenderImportItems === "function"
        ? window.__pvRenderImportItems(chatImportDraft.items, null)
        : `<p>${chatImportDraft.items.length} voci trovate</p>`;
    const incomplete = chatImportDraft.items.filter((it) => importItemGaps(it).length).length;
    const uncertain = Boolean(chatImportDraft.uncertain);
    const lead = uncertain
      ? "Non sono sicuro al 100%: ho preparato comunque una bozza. Scegli il tipo con i pulsanti, poi «Invia alle sezioni» in basso."
      : `Ho analizzato ${escapeHtml(
          (chatImportDraft.sources || []).join(", ") || "il file"
        )}. Controlla tipo e dati, poi usa «Invia alle sezioni» in basso.`;
    box.innerHTML = `
      <h4>Proposta di inserimento</h4>
      <p class="pv-lead" style="margin:0 0 8px">${lead}${
        incomplete
          ? ` <strong>${incomplete} voc${incomplete === 1 ? "e ha" : "i hanno"} campi da completare.</strong>`
          : ""
      }</p>
      <div class="pv-chat-clarify" role="group" aria-label="Correzioni rapide">
        <button type="button" data-clarify="è un volo">È un volo</button>
        <button type="button" data-clarify="è un hotel">È un hotel</button>
        <button type="button" data-clarify="è una tappa">È una tappa</button>
        <button type="button" data-clarify="è una nota">Salva come nota</button>
      </div>
      ${html}
    `;
    bindChatImportKindSelectors(box);
    annotateImportGaps(box);
    bindChatClarifyChips(box, panel);
    box.querySelector("[data-imp-all]")?.addEventListener("click", () => {
      box.querySelectorAll("[data-imp-id]").forEach((el) => {
        el.checked = true;
      });
    });
    box.querySelector("[data-imp-none]")?.addEventListener("click", () => {
      box.querySelectorAll("[data-imp-id]").forEach((el) => {
        el.checked = false;
      });
    });
    syncChatImportFooter(panel);
    try {
      box.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch {
      /* ignore */
    }
  }

  async function analyzeChatFiles(panel, files) {
    const status = panel.querySelector("#pv-chat-status");
    const log = panel.querySelector("#pv-chat-log");
    const list = [...(files || [])].filter(Boolean);
    if (!list.length) return;
    if (status) status.textContent = `Analizzo ${list.length} file…`;
    const thinking = appendBubble(log, "bot", "Sto leggendo i file e classifico le voci…");
    try {
      const collected = [];
      const sources = [];
      const rawChunks = [];
      const errors = [];
      for (const file of list) {
        sources.push(file.name || "file");
        const result = await extractItemsFromChatFile(file);
        if (result.error) errors.push(result.error);
        if (result.rawText) rawChunks.push(result.rawText);
        collected.push(...(result.items || []));
      }
      let merged =
        typeof window.__pvMergeImportItems === "function"
          ? window.__pvMergeImportItems(collected)
          : collected;
      let uncertain = false;
      let usedAi = false;
      const rawBlob = rawChunks.join("\n\n").trim();
      if ((!merged.length || merged.every((it) => importItemGaps(it).length >= 2)) && rawBlob.length >= 40) {
        thinking.textContent = "Classificazione debole: chiedo una seconda lettura a Cusco…";
        if (status) status.textContent = "Seconda lettura di Cusco…";
        const aiItems = await askAiToClassifyImport(rawBlob, sources);
        if (aiItems.length) {
          merged =
            typeof window.__pvMergeImportItems === "function"
              ? window.__pvMergeImportItems([...merged, ...aiItems])
              : [...merged, ...aiItems];
          usedAi = true;
          uncertain = true;
        }
      }
      if (!merged.length && rawBlob) {
        merged = [noteItemFromRawText(rawBlob, sources[0] || "file")];
        uncertain = true;
      }
      chatImportDraft = {
        items: merged,
        sources,
        rawText: rawBlob,
        uncertain,
        usedAi,
        errors,
      };
      chatPendingFiles = [];
      renderChatFileChips(panel);
      const summary = summarizeImportKinds(merged) || "nessuna voce riconosciuta";
      const incomplete = merged.filter((it) => importItemGaps(it).length).length;
      let reply;
      if (!merged.length) {
        reply =
          errors[0] ||
          "Non ho riconosciuto voci utili. Invia un file più chiaro oppure dimmi di cosa si tratta (volo, hotel, tappa…).";
      } else if (uncertain && usedAi) {
        reply = `Seconda lettura di Cusco: ${merged.length} voci (${summary}). Alcuni dati possono mancare — correggimi o completa i campi evidenziati, poi «Invia alle sezioni».`;
      } else if (uncertain) {
        reply = `Non ho capito bene il tipo: ho preparato una bozza nota da «${sources[0] || "file"}». Dimmi se è un volo, hotel o tappa, oppure salva come nota.`;
      } else if (incomplete) {
        reply = `Ho trovato ${merged.length} voci: ${summary}. ${incomplete} da completare (campi evidenziati in arancio). Puoi correggere a voce o dal form.`;
      } else {
        reply = `Ho trovato ${merged.length} voci: ${summary}. Controlla la proposta sotto, poi usa «Invia alle sezioni».`;
      }
      if (errors.length && merged.length) {
        reply += ` Nota: ${errors[0]}`;
      }
      thinking.textContent = reply;
      chatHistory.push({ role: "assistant", content: reply });
      renderChatImportReview(panel);
      if (status) status.textContent = merged.length ? (uncertain ? "Bozza da confermare" : "Proposta pronta") : "Nessuna voce";
    } catch (err) {
      thinking.textContent = err instanceof Error ? err.message : "Analisi non riuscita";
      chatHistory.push({ role: "assistant", content: thinking.textContent });
      if (status) status.textContent = "Analisi non riuscita";
    }
  }

  function refineChatImportFromText(text) {
    if (!chatImportDraft?.items?.length) return null;
    const q = String(text || "").trim();
    if (!q) return null;
    const rekind = window.__pvRekindImportItem;
    if (!rekind) return null;
    let items = chatImportDraft.items.map((it) => ({ ...it, payload: { ...it.payload } }));
    let msg = "";

    if (/^(inserisci|invia|conferma|manda)(\s|$)/i.test(q) || /invia alle sezioni|metti nel viaggio/i.test(q)) {
      return { apply: true, msg: "" };
    }
    if (/scarta|annulla proposta|dimentica i file/i.test(q)) {
      return { clear: true, msg: "Ok, ho scartato la proposta." };
    }
    if (/è (un )?volo|sono voli|come volo/i.test(q)) {
      items = items.map((it) => rekind(it, "booking", "Volo"));
      msg = "Ho impostato le voci come voli (Prenotazioni).";
    } else if (/è (un )?(hotel|alloggio)|sono hotel|come alloggio/i.test(q)) {
      items = items.map((it) => rekind(it, "booking", "Alloggio"));
      msg = "Ho impostato le voci come alloggio (Prenotazioni).";
    } else if (/è (un )?treno|sono treni/i.test(q)) {
      items = items.map((it) => rekind(it, "booking", "Treno"));
      msg = "Ho impostato le voci come treni (Prenotazioni).";
    } else if (/è (una )?tappa|sono tappe|all['’]?itinerario|come tappa/i.test(q)) {
      items = items.map((it) => rekind(it, "stop"));
      msg = "Ho impostato le voci come tappe (Itinerario).";
    } else if (/è (una )?nota|nelle note/i.test(q)) {
      items = items.map((it) => rekind(it, "note"));
      msg = "Ho impostato le voci come note.";
    } else if (/checklist|valigia/i.test(q) && /è|sono|metti|come/i.test(q)) {
      items = items.map((it) => rekind(it, "checklist"));
      msg = "Ho impostato le voci come checklist / valigia.";
    } else {
      const dayIso = q.match(/\b(\d{4}-\d{2}-\d{2})\b/);
      const dayNum = q.match(/giorno\s*(\d+)/i);
      const titleMatch = q.match(/(?:titolo|rinomina)\s*[:\-–]\s*(.+)$/i);
      if (dayIso || dayNum || titleMatch) {
        const trip = magicTripCache;
        const days = trip && !trip._draftOnly ? tripDays(trip) : [];
        const day = dayIso
          ? dayIso[1]
          : dayNum
            ? days[Math.max(0, Number(dayNum[1]) - 1)] || ""
            : "";
        items = items.map((it, idx) => {
          if (titleMatch && idx === 0) {
            const title = titleMatch[1].trim().slice(0, 120);
            if (it.kind === "booking" && it.payload?.booking) {
              it = { ...it, title, payload: { booking: { ...it.payload.booking, title } } };
            } else if (it.kind === "stop" && it.payload?.stop) {
              it = { ...it, title, payload: { stop: { ...it.payload.stop, title } } };
            } else {
              it = { ...it, title };
            }
          }
          if (day && it.kind === "stop" && it.payload?.stop) {
            it = {
              ...it,
              detail: [day, it.payload.stop.time, it.payload.stop.address].filter(Boolean).join(" · "),
              payload: { stop: { ...it.payload.stop, day } },
            };
          }
          if (day && it.kind === "booking" && it.payload?.booking) {
            it = {
              ...it,
              payload: { booking: { ...it.payload.booking, date: day } },
            };
          }
          return it;
        });
        msg = [
          titleMatch && "Ho aggiornato il titolo della prima voce.",
          day && `Ho impostato la data/giorno a ${day}.`,
        ]
          .filter(Boolean)
          .join(" ");
      }
    }

    if (!msg) return null;
    chatImportDraft = { ...chatImportDraft, items };
    return { items, msg };
  }

  async function applyChatImportDraft(panel) {
    const auth = tripAuth();
    const status = panel.querySelector("#pv-chat-status");
    const log = panel.querySelector("#pv-chat-log");
    if (!auth) {
      const msg = "Apri un viaggio salvato per inserire le voci.";
      appendBubble(log, "bot", msg);
      chatHistory.push({ role: "assistant", content: msg });
      return;
    }
    if (!chatImportDraft?.items?.length) return;
    const box = panel.querySelector(".pv-chat-import");
    if (box && typeof window.__pvSyncImportEditsFromDom === "function") {
      window.__pvSyncImportEditsFromDom(box, chatImportDraft.items);
    }
    const selectedIds = new Set(
      [...(box?.querySelectorAll("[data-imp-id]:checked") || [])].map((el) => el.dataset.impId)
    );
    const selected = chatImportDraft.items.filter((it) => !selectedIds.size || selectedIds.has(it.id));
    if (!selected.length) {
      if (status) status.textContent = "Seleziona almeno una voce.";
      return;
    }
    if (typeof window.__pvApplyImportItemsToTrip !== "function") {
      throw new Error("Caricamento non disponibile");
    }
    const incomplete = selected.filter((it) => importItemGaps(it).length);
    try {
      if (status) {
        status.textContent = incomplete.length
          ? `Inserisco comunque (${incomplete.length} incomplete)…`
          : "Inserisco nel viaggio…";
      }
      const { data } = await loadTrip({ force: true });
      const { trip, counts } = window.__pvApplyImportItemsToTrip(data.trip || {}, selected);
      await saveTrip(auth, trip, data.revision);
      magicTripCache = trip;
      const summary = [
        counts.stop && `${counts.stop} tappe`,
        counts.booking && `${counts.booking} prenotazioni`,
        counts.checklist && `${counts.checklist} voci della lista`,
        counts.doc && `${counts.doc} documenti`,
        counts.note && `${counts.note} note`,
      ]
        .filter(Boolean)
        .join(", ") || summarizeImportKinds(selected);
      const reply = `Fatto: ${summary}${counts.skipped ? ` · ${counts.skipped} già presenti` : ""}${
        incomplete.length
          ? `. Puoi completare dopo i campi mancanti (${incomplete.length} voc${incomplete.length === 1 ? "e" : "i"}).`
          : "."
      }`;
      appendBubble(log, "bot", reply);
      chatHistory.push({ role: "assistant", content: reply });
      chatImportDraft = null;
      renderChatImportReview(panel);
      if (status) status.textContent = "Inserito nel viaggio";
      window.dispatchEvent(new CustomEvent("pv-trip-loaded", { detail: { id: auth.id, trip } }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Inserimento non riuscito";
      appendBubble(log, "bot", msg);
      chatHistory.push({ role: "assistant", content: msg });
      if (status) status.textContent = "Errore inserimento";
    }
  }

  async function renderChatTab(panel) {
    const dest = magicTripCache?.destination || "";
    const greetingWhere = dest
      ? formatDestGreeting(dest, magicTripCache?.title || "")
      : "per il tuo prossimo viaggio";
    const trip = magicTripCache;
    const days = trip && !trip._draftOnly ? tripDays(trip) : [];
    const duringTrip = Boolean(tripAuth());
    panel.innerHTML = `
      <div class="pv-panel-head pv-drag-handle">
        ${magicTabsHtml("chiedi")}
        <h3>${AI_NAME}</h3>
        <p class="pv-lead">Il tuo aiuto nel viaggio per il viaggio ${duringTrip ? "in corso" : "in preparazione"} — domande, file e gestione pratica.</p>
        <div class="pv-chips" id="pv-chat-chips">
          <button type="button" data-q="Posti da vedere e cose da fare con itinerario giorno per giorno">Itinerario</button>
          <button type="button" data-q="Dove mangiare di tipico e buono?">Dove mangiare</button>
          <button type="button" data-q="Cosa non perdere: musei, monumenti e posti iconici">Cosa vedere</button>
          <button type="button" data-q="Idee per una giornata con natura e panorami">Natura</button>
          <button type="button" data-q="Cosa mettere in valigia per questa destinazione?">Valigia</button>
          <button type="button" data-q="Consigli pratici per gestire il viaggio oggi (soldi, trasporti, orari)">Gestisci oggi</button>
          <button type="button" data-q="Come organizzare bagagli, budget e lista prima di partire?">Prima di partire</button>
        </div>
      </div>
      <div class="pv-panel-body">
        <div class="pv-chat" id="pv-chat-log"></div>
        <div id="pv-chat-results"></div>
      </div>
      <div class="pv-panel-foot">
        <div class="pv-chat-files" id="pv-chat-files" hidden></div>
        <form class="pv-chat-form" id="pv-chat-form">
          <button type="button" class="pv-chat-attach" id="pv-chat-attach" title="Allega file" aria-label="Allega file">📎</button>
          <input id="pv-chat-file" type="file" multiple hidden accept=".pdf,application/pdf,.txt,.md,.csv,.json,.ics,.html,.htm,text/plain,text/csv,application/json,text/calendar,text/html,image/*,.png,.jpg,.jpeg,.webp,.gif" />
          <input type="text" id="pv-chat-input" placeholder="Scrivi o allega un file… es. «è un volo»" autocomplete="off" />
          <button type="submit">Invia</button>
        </form>
        <div class="pv-actions">
          <button type="button" class="ghost" id="pv-chat-analyze-files">Analizza file</button>
          <button type="button" class="ghost" id="pv-chat-reset">Nuova chat</button>
          <button type="button" class="ghost pv-magic-close">Chiudi</button>
        </div>
        <p class="pv-status" id="pv-chat-status"></p>
      </div>
    `;
    bindMagicTabs(panel);
    bindPanelChrome(panel);
    const log = panel.querySelector("#pv-chat-log");
    if (!chatHistory.length) {
      const phase = duringTrip
        ? "Sono con te durante il viaggio"
        : "Ti aiuto a preparare il viaggio (e resto con te anche dopo)";
      const hello = `Ciao! Sono ${AI_NAME}, il tuo aiuto in Pronti? VIA!. ${phase} ${greetingWhere}${
        days.length ? ` (${days.length} giorni)` : ""
      }. Chiedimi posti e consigli, oppure allega un file (PDF, testo, foto): lo classifica e ti propone dove inserirlo (tappa, volo, hotel…).`;
      chatHistory = [{ role: "assistant", content: hello }];
    }
    for (const msg of chatHistory) {
      appendBubble(log, msg.role === "user" ? "user" : "bot", msg.content);
    }
    renderChatFileChips(panel);
    renderChatImportReview(panel);
    syncChatImportFooter(panel);
    const fileInput = panel.querySelector("#pv-chat-file");
    panel.querySelector("#pv-chat-attach").onclick = () => fileInput?.click();
    fileInput.onchange = () => {
      const picked = [...(fileInput.files || [])];
      fileInput.value = "";
      if (!picked.length) return;
      chatPendingFiles = [...chatPendingFiles, ...picked].slice(0, 12);
      renderChatFileChips(panel);
      void analyzeChatFiles(panel, chatPendingFiles);
    };
    panel.querySelectorAll("#pv-chat-chips button").forEach((btn) => {
      btn.onclick = () => {
        const input = panel.querySelector("#pv-chat-input");
        if (input) input.value = "";
        void handleChatAsk(panel, btn.dataset.q);
      };
    });
    panel.querySelector("#pv-chat-form").onsubmit = (ev) => {
      ev.preventDefault();
      const input = panel.querySelector("#pv-chat-input");
      const text = (input.value || "").trim();
      if (!text && chatPendingFiles.length) {
        void analyzeChatFiles(panel, chatPendingFiles);
        return;
      }
      if (!text) return;
      input.value = "";
      void handleChatAsk(panel, text);
    };
  }

  function formatChatDisplay(text) {
    return String(text || "")
      .replace(/```pv-places[\s\S]*?```/gi, "")
      .replace(/```pv-pack[\s\S]*?```/gi, "")
      .replace(/```pv-actions[\s\S]*?```/gi, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function isPackingQuestion(text) {
    const q = String(text || "").trim();
    if (!q) return false;
    if (
      /valigia|bagagl|packing|cosa mettere|da portare|cosa portar|checklist packing|da mettere in valigia|cosa metto/i.test(
        q
      )
    ) {
      return true;
    }
    // Follow-ups like «altri», «ancora», «ne voglio altri» after a packing turn.
    if (lastChatTopic === "packing") {
      if (
        /^(altri|altre|ancora|di più|più|ok altri|altri suggeriment|ne (?:vorrei|voglio|chied[oi])\s+altr)/i.test(
          q
        ) ||
        /\b(altri|altre|ancora|di più|più suggeriment|ne voglio altri|ne chied[oi] altri)\b/i.test(q)
      ) {
        return true;
      }
    }
    return false;
  }

  function packingSuggestionsForDestination(trip, { exclude = [], limit = 8 } = {}) {
    const dest = String(trip?.destination || trip?.title || "").toLowerCase();
    const owned = new Set(
      (Array.isArray(trip?.checklist) ? trip.checklist : [])
        .map((c) => String(c?.title || "").trim().toLowerCase())
        .filter(Boolean)
    );
    for (const t of exclude) owned.add(String(t || "").trim().toLowerCase());

    const pool = [
      { title: "Documento d’identità / passaporto", section: "Documenti" },
      { title: "Caricabatterie e cavi", section: "Elettronica" },
      { title: "Medicine di base", section: "Farmaci" },
      { title: "Assicurazione viaggio (senza connessione)", section: "Documenti" },
      { title: "Copia prenotazioni senza connessione", section: "Documenti" },
      { title: "Power bank", section: "Elettronica" },
      { title: "Adattatore prese", section: "Elettronica" },
      { title: "Borraccia", section: "Altro" },
      { title: "Snack da viaggio", section: "Altro" },
      { title: "Occhiali / lenti a contatto", section: "Igiene" },
      { title: "Kit igiene (spazzolino, dentifricio)", section: "Igiene" },
      { title: "Cerotti e antinfiammatorio", section: "Farmaci" },
    ];
    if (/island|norveg|svezia|finland|canada|alpi|montagna|patagon|scozia/.test(dest)) {
      pool.push(
        { title: "Giacca antivento / impermeabile", section: "Abbigliamento" },
        { title: "Strati termici", section: "Abbigliamento" },
        { title: "Scarponcini comodi", section: "Abbigliamento" },
        { title: "Berretto e guanti leggeri", section: "Abbigliamento" },
        { title: "Torcia / frontale", section: "Altro" }
      );
    }
    if (/mare|spiaggia|maldives|sardegna|sicilia|grecia|bali|canarie|caraib/.test(dest)) {
      pool.push(
        { title: "Costume e asciugamano", section: "Abbigliamento" },
        { title: "Crema solare", section: "Igiene" },
        { title: "Occhiali da sole", section: "Abbigliamento" },
        { title: "Ciabatte / infradito", section: "Abbigliamento" },
        { title: "Cappello / cappellino", section: "Abbigliamento" }
      );
    }
    if (/etiop|kenya|tanzania|thailand|india|vietnam|senegal|ghana|marocco/.test(dest)) {
      pool.push(
        { title: "Repellente zanzare", section: "Farmaci" },
        { title: "Cappello sole", section: "Abbigliamento" },
        { title: "Abbigliamento leggero e coprente", section: "Abbigliamento" },
        { title: "Sacchetti zip / organizer", section: "Altro" }
      );
    }
    if (/giappone|corea|cina|hong kong|singapore/.test(dest)) {
      pool.push(
        { title: "Suica / IC card o app trasporto", section: "Documenti" },
        { title: "Adattatore prese (tipo A/C)", section: "Elettronica" },
        { title: "Mascherina di ricambio", section: "Igiene" }
      );
    }
    if (/città|city|roma|parigi|londra|barcellona|berlino|madrid|amsterdam/.test(dest)) {
      pool.push(
        { title: "Scarpe comode da camminata", section: "Abbigliamento" },
        { title: "Ombrello leggero", section: "Abbigliamento" },
        { title: "Borsa a tracolla antifurto", section: "Altro" }
      );
    }

    const out = [];
    const seen = new Set();
    for (const it of pool) {
      const key = it.title.toLowerCase();
      if (owned.has(key) || seen.has(key)) continue;
      seen.add(key);
      out.push(it);
      if (out.length >= limit) break;
    }
    return out;
  }

  function parseAiPackBlock(text) {
    const m = String(text || "").match(/```pv-pack\s*([\s\S]*?)```/i);
    if (!m) return [];
    try {
      const raw = JSON.parse(m[1].trim());
      if (!Array.isArray(raw)) return [];
      return raw
        .map((p) => ({
          title: String(p.title || p.name || p.item || "")
            .trim()
            .slice(0, 120),
          section: String(p.section || p.bag || "")
            .trim()
            .slice(0, 40),
        }))
        .filter((p) => p.title)
        .slice(0, 12);
    } catch {
      return [];
    }
  }

  function parseAiActionBlock(text) {
    const m = String(text || "").match(/```pv-actions\s*([\s\S]*?)```/i);
    if (!m) return [];
    try {
      const raw = JSON.parse(m[1].trim());
      if (!Array.isArray(raw)) return [];
      return raw
        .map((a) => ({
          type: String(a.type || a.action || "")
            .trim()
            .toLowerCase(),
          title: String(a.title || a.name || a.text || "")
            .trim()
            .slice(0, 200),
          section: String(a.section || "").trim().slice(0, 40),
          day: Number(a.day) || null,
          amount: Number(a.amount) || null,
          note: String(a.note || a.why || "").trim().slice(0, 240),
        }))
        .filter((a) => a.type && a.title)
        .slice(0, 10);
    } catch {
      return [];
    }
  }

  async function addPackingItems(items, { reload = false } = {}) {
    const list = (Array.isArray(items) ? items : [])
      .map((it) =>
        typeof it === "string"
          ? { title: it, section: "" }
          : { title: String(it?.title || "").trim(), section: String(it?.section || "").trim() }
      )
      .filter((it) => it.title);
    if (!list.length) return { added: 0 };
    const { auth, data } = await loadTrip({ force: true });
    const trip = structuredClone(data.trip);
    if (!Array.isArray(trip.checklist)) trip.checklist = [];
    const existing = new Set(trip.checklist.map((c) => String(c.title || "").toLowerCase()));
    let added = 0;
    for (const it of list) {
      const key = it.title.toLowerCase();
      if (existing.has(key)) continue;
      trip.checklist.push({
        id: uid(),
        title: it.title,
        done: false,
        section: it.section || "",
      });
      existing.add(key);
      added += 1;
    }
    let savedTrip = trip;
    if (added) {
      const saved = await saveTrip(auth, trip, data.revision);
      savedTrip = saved?.trip || trip;
      softRefreshTrip(auth, savedTrip);
      if (reload) {
        remountTripSection(auth, "packing");
      }
    }
    return { added, total: savedTrip.checklist?.length || trip.checklist.length };
  }

  async function appendTripNote(text) {
    const note = String(text || "").trim();
    if (!note) return { ok: false };
    const { auth, data } = await loadTrip({ force: true });
    const trip = structuredClone(data.trip);
    const prev = String(trip.notes || "").trim();
    const stamp = new Date().toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" });
    trip.notes = prev ? `${prev}\n\n— ${stamp} (Cusco)\n${note}` : `— ${stamp} (Cusco)\n${note}`;
    await saveTrip(auth, trip, data.revision);
    return { ok: true };
  }

  function renderPackCards(host, items) {
    if (!host || !items?.length) return;
    const wrap = document.createElement("div");
    wrap.className = "pv-pack-cards";
    wrap.innerHTML = `
      <p class="pv-pack-lead">Suggerimenti valigia <strong>personale</strong> (solo tu):</p>
      <ul class="pv-pack-list">
        ${items
          .map(
            (it, i) => `<li>
              <label>
                <input type="checkbox" data-pack-idx="${i}" checked />
                <span><strong>${escapeHtml(it.title)}</strong>${
                  it.section ? ` · <em>${escapeHtml(it.section)}</em>` : ""
                }</span>
              </label>
            </li>`
          )
          .join("")}
      </ul>
      <div class="pv-actions" style="margin-top:8px">
        <button type="button" class="primary" data-pack-add>Aggiungi alla mia valigia</button>
      </div>
      <p class="pv-status" data-pack-status></p>
    `;
    host.appendChild(wrap);
    wrap.querySelector("[data-pack-add]")?.addEventListener("click", async () => {
      const status = wrap.querySelector("[data-pack-status]");
      const btn = wrap.querySelector("[data-pack-add]");
      const selected = [...wrap.querySelectorAll("input[data-pack-idx]:checked")].map((el) =>
        items[Number(el.dataset.packIdx)]
      );
      if (!selected.length) {
        if (status) status.textContent = "Seleziona almeno una voce.";
        return;
      }
      if (btn) btn.disabled = true;
      if (status) status.textContent = "Aggiungo alla valigia personale…";
      try {
        const { added } = await addPackingItems(selected, { reload: true });
        if (status) {
          status.textContent = added
            ? `Aggiunte ${added} voci alla tua valigia. Aggiorno…`
            : "Erano già in lista.";
        }
      } catch (err) {
        if (status) status.textContent = err?.message || "Aggiunta non riuscita";
        if (btn) btn.disabled = false;
      }
    });
  }

  async function tryDirectSectionCommands(text, results, statusEl) {
    const q = String(text || "").trim();
    if (!q) return null;

    const packMatch =
      q.match(/^(?:aggiungi|metti)\s+(.+?)\s+(?:alla|nella|in)\s+valigia\s*$/i) ||
      q.match(/^(?:aggiungi|metti)\s+(.+?)\s+(?:alla|nella)\s+checklist\s*$/i);
    if (packMatch) {
      const title = packMatch[1].replace(/^["«]|["»]$/g, "").trim();
      if (!title) return null;
      try {
        const { added } = await addPackingItems([{ title }], { reload: true });
        const reply = added
          ? `Ho aggiunto «${title}» alla tua valigia personale.`
          : `«${title}» era già nella tua valigia.`;
        if (statusEl) statusEl.textContent = "Valigia personale aggiornata";
        return reply;
      } catch (err) {
        return err?.message || "Non riesco ad aggiornare la valigia.";
      }
    }

    const noteMatch =
      q.match(/^(?:aggiungi|scrivi)\s+(?:una\s+)?nota\s*[:\-–]?\s*(.+)$/i) ||
      q.match(/^(?:annota|nota)\s*[:\-–]\s*(.+)$/i);
    if (noteMatch) {
      const note = noteMatch[1].trim();
      try {
        await appendTripNote(note);
        if (statusEl) statusEl.textContent = "Nota aggiunta";
        return `Ho aggiunto la nota al viaggio: «${note.slice(0, 120)}${note.length > 120 ? "…" : ""}».`;
      } catch (err) {
        return err?.message || "Non riesco ad aggiungere la nota.";
      }
    }

    const stopMatch = q.match(
      /^(?:aggiungi|metti)\s+(.+?)\s+(?:all['’]?itinerario|alle tappe|come tappa)\s*$/i
    );
    if (stopMatch) {
      const title = stopMatch[1].replace(/^["«]|["»]$/g, "").trim();
      if (!title || !tripAuth()) return null;
      try {
        const { auth, data } = await loadTrip({ force: true });
        const trip = structuredClone(data.trip);
        if (!Array.isArray(trip.stops)) trip.stops = [];
        if (trip.stops.some((s) => String(s.title || "").toLowerCase() === title.toLowerCase())) {
          return `«${title}» è già nell’itinerario.`;
        }
        const days = tripDays(trip);
        let day = days[0] || "";
        if (days.length) {
          const chosen = await chooseDayDialog({
            title: `Aggiungi «${title}»`,
            message: "Scegli il giorno per questa tappa.",
            days,
            trip,
            currentDay: day,
            confirmLabel: "Aggiungi",
          });
          if (chosen === null) return "Aggiunta annullata.";
          day = chosen;
        }
        trip.stops.push(
          buildStopFromPoi(
            {
              title,
              category: "Visita",
              kind: "attraction",
              lat: null,
              lng: null,
              address: "",
              extract: "Aggiunto da Cusco",
              notes: "Aggiunto da Cusco",
              source: "ai-command",
            },
            day
          )
        );
        await saveTrip(auth, trip, data.revision);
        if (statusEl) statusEl.textContent = "Itinerario aggiornato";
        setTimeout(() => location.reload(), 500);
        return `Ho aggiunto «${title}» all’itinerario${day ? ` (${day})` : ""}.`;
      } catch (err) {
        return err?.message || "Non riesco ad aggiungere la tappa.";
      }
    }

    return null;
  }

  function appendBubble(log, role, text) {
    const el = document.createElement("div");
    el.className = `pv-bubble ${role}`;
    el.textContent = formatChatDisplay(text);
    log.appendChild(el);
    const body = log.closest(".pv-panel-body");
    if (body) body.scrollTop = body.scrollHeight;
    else log.scrollTop = log.scrollHeight;
    return el;
  }

  function buildTravelSystemPrompt(trip) {
    const safeTrip = trip || { title: "", destination: "", start: "", end: "", members: [], stops: [] };
    const city = searchCityForDestination(safeTrip.destination, safeTrip.title);
    const where = safeTrip.destination
      ? formatDestGreeting(safeTrip.destination, safeTrip.title)
      : "un viaggio ancora da definire";
    const members = (safeTrip.members || []).map((m) => m.name).filter(Boolean).join(", ") || "viaggiatori";
    const stops = (safeTrip.stops || [])
      .slice(0, 12)
      .map((s) => s.title)
      .filter(Boolean)
      .join("; ");
    const phase = tripAuth()
      ? "Il viaggio è aperto: aiuta sia nella gestione pratica di oggi sia nei piani delle prossime giornate."
      : "Siamo in fase di preparazione: aiuta a pianificare, preventivare e organizzarsi prima della partenza.";
    const expenseSummary = summarizeTripExpenses(safeTrip);
    const packing = (safeTrip.checklist || [])
      .slice(0, 16)
      .map((c) => c.title)
      .filter(Boolean)
      .join("; ");
    return `Sei ${AI_NAME}, il tuo aiuto in Pronti? VIA! — companion AI per GESTIRE il viaggio (non solo chiacchiere).
Rispondi SEMPRE in italiano: tono cordiale, concreto, actionable. 2–6 frasi + elenco breve se serve. Niente markdown pesante.
${phase}
Contesto viaggio:
- Titolo: ${safeTrip.title || "—"}
- Destinazione: ${safeTrip.destination || city || "da scegliere"} (${where})
- Città di riferimento: ${city || "—"}
- Date: ${safeTrip.start || "?"} → ${safeTrip.end || "?"}
- Compagni: ${members}
- Tappe già in itinerario: ${stops || "nessuna ancora"}
- Valigia personale (solo utente): ${packing || "vuota"}
- Spese di gruppo (Splitpay): ${expenseSummary}

Compiti:
1) Aiuta a pianificare e gestire: posti, cibo, natura, itinerari, budget, valigia personale, trasporti, lingua, note, spese.
1b) Se chiedono delle spese già registrate, usa i totali/categorie del contesto; per modificare quote o rimborsi indica la tab Spese.
2) Quando proponi cose da fare/vedere/mangiare, dai nomi REALI e specifici della zona (${city || where}).
3) Se la domanda riguarda posti, itinerario, cosa vedere/fare/mangiare, natura o tappe, DEVI chiudere con:

\`\`\`pv-places
[{"title":"Nome posto reale","kind":"restaurant|cafe|museum|nature|attraction|shop","why":"perché","day":1}]
\`\`\`

4) Se la domanda riguarda valigia, bagagli, packing, cosa mettere o «altri» oggetti da portare, DEVI chiudere SOLO con:

\`\`\`pv-pack
[{"title":"Oggetto concreto","section":"Documenti|Abbigliamento|Elettronica|Igiene|Farmaci"}]
\`\`\`

In quel caso NON emettere pv-places e NON proporre tappe/itinerario.

5) Se proponi azioni concrete da eseguire subito (aggiungere in valigia o nota), puoi anche aggiungere:

\`\`\`pv-actions
[{"type":"packing|note","title":"...","section":"opzionale"}]
\`\`\`

Regole:
- pv-places: 3–5 posti reali della zona; ometti se la domanda non è su luoghi.
- pv-pack: 4–8 oggetti utili per QUESTA destinazione/clima; evita duplicati già in valigia; se chiedono «altri», proponi oggetti DIVERSI.
- Domanda valigia ⇒ zero itinerario/posti.
- Non inventare indirizzi; i JSON restano solo nei fence.`;
  }

  function parseAiPlaceBlock(text) {
    const m = String(text || "").match(/```pv-places\s*([\s\S]*?)```/i);
    if (!m) return { reply: String(text || "").trim(), places: [] };
    let places = [];
    try {
      const raw = JSON.parse(m[1].trim());
      if (Array.isArray(raw)) {
        places = raw
          .map((p) => ({
            title: String(p.title || p.name || "").trim().slice(0, 120),
            kind: String(p.kind || "attraction").toLowerCase(),
            why: String(p.why || p.reason || "").trim().slice(0, 200),
            dayHint: Number(p.day) > 0 ? Number(p.day) : null,
          }))
          .filter((p) => p.title && !isCountryLikePlace({ type: "poi" }, p.title, ""));
      }
    } catch {
      places = [];
    }
    const reply = String(text || "")
      .replace(/```pv-places[\s\S]*?```/gi, "")
      .trim();
    return { reply, places };
  }

  /** When the model forgets the JSON fence, salvage place titles from lists / bold names. */
  function extractPlacesFromFreeText(text, destination = "") {
    const raw = String(text || "");
    const found = [];
    const seen = new Set();
    const push = (title, kind, why, dayHint) => {
      const clean = String(title || "")
        .replace(/^[\s*•\-–—\d.)]+/, "")
        .replace(/\*\*/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120);
      if (!clean || clean.length < 3) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      if (isCountryLikePlace({ type: "poi" }, clean, destination)) return;
      if (/^(giorno|day|mattina|pomeriggio|sera|itinerario|ecco|perché)\b/i.test(clean)) return;
      seen.add(key);
      found.push({
        title: clean,
        kind: kind || guessKindFromTitle(clean),
        why: String(why || "").trim().slice(0, 200),
        dayHint: dayHint || null,
      });
    };

    // **Name** — why   OR  1. Name: why
    const patterns = [
      /(?:^|\n)\s*(?:\*\*|__)?\s*([A-ZÀ-ÖØ-Þ][^:\n*]{2,80}?)\s*(?:\*\*|__)?\s*[:—–-]\s*([^\n]{0,160})/g,
      /(?:^|\n)\s*(?:[-•*]|\d+[.)])\s+\*?\*?([A-ZÀ-ÖØ-Þ][^:\n*]{2,80}?)\*?\*?(?:\s*[:—–-]\s*([^\n]{0,160}))?/g,
      /(?:Giorno|Day)\s*(\d+)\s*[:\-–—]?\s*([A-ZÀ-ÖØ-Þ][^\n]{2,90})/gi,
    ];
    for (const re of patterns) {
      let m;
      const r = new RegExp(re.source, re.flags);
      while ((m = r.exec(raw)) && found.length < 8) {
        if (re.source.includes("Giorno")) {
          push(m[2], "attraction", `Suggerito per il giorno ${m[1]}`, Number(m[1]));
        } else {
          push(m[1], null, m[2] || "");
        }
      }
    }
    return found.slice(0, 6);
  }

  function guessKindFromTitle(title) {
    const t = String(title || "").toLowerCase();
    if (/beach|spiaggia|park|parco|garden|giardino|falls|cascata|lake|lago/.test(t)) return "nature";
    if (/museum|museo|mausole|gallery|galleria|castle|castello|cathedral|cattedrale|church|chiesa|center|centre|memorial/.test(t))
      return "museum";
    if (/market|mercato|mall|shop|bazaar/.test(t)) return "shop";
    if (/restaurant|ristor|cafe|caff|bar|kitchen|food|grill/.test(t)) return "restaurant";
    return "attraction";
  }

  function isAiProviderError(text) {
    const t = String(text || "");
    return /not enough credits|raise the key budget|top up|pollinations\.ai\/(?:top-up|quests|edit-key)|API key|queue full|rate limit|deprecation_notice|enter\.pollinations/i.test(
      t
    );
  }

  function destinationCostBand(destination, title = "") {
    const blob = `${destination} ${title}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (/island|iceland|reykjav|norveg|norway|svizz|swiss|giapp|japan/.test(blob)) {
      return {
        label: "destinazione cara",
        foodDay: [45, 80],
        localTransportDay: [15, 45],
        activitiesDay: [20, 55],
        note: "Qui cibo e attività costano di più che in media UE.",
      };
    }
    if (/uk|londra|london|francia|paris|parigi|danimarca|copenhagen/.test(blob)) {
      return {
        label: "destinazione medio-cara",
        foodDay: [35, 65],
        localTransportDay: [10, 30],
        activitiesDay: [15, 40],
        note: "Prezzi urbani medio-alti.",
      };
    }
    if (/spagna|spain|portogallo|grecia|greece|croazia|polonia|turchia/.test(blob)) {
      return {
        label: "destinazione più accessibile",
        foodDay: [25, 45],
        localTransportDay: [6, 20],
        activitiesDay: [10, 30],
        note: "In generale più conveniente.",
      };
    }
    if (
      /ghana|accra|kenya|tanzania|marocco|morocco|egitto|egypt|senegal|tunisia|sudafrica|south africa|nigeria|costa d.?avorio|ethiopia|etiopia/.test(
        blob
      )
    ) {
      return {
        label: "destinazione Africa",
        foodDay: [12, 35],
        localTransportDay: [4, 15],
        activitiesDay: [8, 28],
        note: "Street food e locali tipici restano contenuti; i ristoranti turistici alzano la media.",
      };
    }
    if (/thailand|thai|vietnam|bali|indonesia|india|sri lanka|cambodia|filippine|philippines|laos/.test(blob)) {
      return {
        label: "destinazione Asia più accessibile",
        foodDay: [10, 30],
        localTransportDay: [3, 12],
        activitiesDay: [8, 25],
        note: "Cibo locale economico; evita solo le zone hotel-only.",
      };
    }
    return {
      label: "destinazione media UE",
      foodDay: [30, 55],
      localTransportDay: [8, 25],
      activitiesDay: [12, 35],
      note: "Stima media europea.",
    };
  }

  function parseEuroMentions(text) {
    const out = [];
    const re = /(\d+(?:[.,]\d+)?)\s*(?:€|euro|eur)\b/gi;
    let m;
    while ((m = re.exec(String(text || "")))) {
      const n = Number(String(m[1]).replace(",", "."));
      if (Number.isFinite(n)) out.push(n);
    }
    return out;
  }

  function parseTripDaysFromText(text, trip) {
    const m = String(text || "").match(/(\d+)\s*giorn/i);
    if (m) return Math.max(1, Math.min(60, Number(m[1])));
    const days = tripDays(trip);
    if (days.length) return days.length;
    if (trip?.start && trip?.end) {
      const a = Date.parse(trip.start);
      const b = Date.parse(trip.end);
      if (Number.isFinite(a) && Number.isFinite(b) && b >= a) {
        return Math.max(1, Math.round((b - a) / 86400000) + 1);
      }
    }
    return 7;
  }

  function summarizeTripExpenses(trip) {
    const expenses = Array.isArray(trip?.expenses) ? trip.expenses : [];
    if (!expenses.length) return "nessuna spesa registrata ancora";
    const total = expenses.reduce((a, e) => a + (Number(e.amount) || 0), 0);
    const byCat = {};
    for (const e of expenses) {
      const cat = String(e.category || "Altro");
      byCat[cat] = (byCat[cat] || 0) + (Number(e.amount) || 0);
    }
    const fmt = (cents) =>
      (cents / 100).toLocaleString("it-IT", { style: "currency", currency: "EUR" });
    const top = Object.entries(byCat)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([k, v]) => `${k} ${fmt(v)}`)
      .join(", ");
    return `${expenses.length} voci · totale ${fmt(total)}${top ? ` · ${top}` : ""}`;
  }

  function localBudgetAdvice(trip, text) {
    const days = parseTripDaysFromText(text, trip);
    const euros = parseEuroMentions(text);
    const flight = /aereo|volo|andata e ritorno|bigliett/i.test(text) ? euros[0] || 0 : 0;
    const excludeHousing = /togliendo la casa|senza (casa|alloggio|hotel|Airbnb)|escludendo (casa|alloggio)/i.test(
      text
    );
    const band = destinationCostBand(trip.destination, trip.title);
    const foodLo = band.foodDay[0] * days;
    const foodHi = band.foodDay[1] * days;
    const trLo = band.localTransportDay[0] * days;
    const trHi = band.localTransportDay[1] * days;
    const actLo = band.activitiesDay[0] * days;
    const actHi = band.activitiesDay[1] * days;
    const onSiteLo = foodLo + trLo + actLo;
    const onSiteHi = foodHi + trHi + actHi;
    const totalLo = Math.round(onSiteLo + flight);
    const totalHi = Math.round(onSiteHi + flight);
    const where = formatDestGreeting(trip.destination, trip.title);
    const fmt = (n) =>
      n.toLocaleString("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
    let reply = `Per ${days} giorni ${where}, ${excludeHousing ? "senza alloggio" : "escluso solo ciò che hai indicato"}:\n\n`;
    reply += `• Cibo: circa ${fmt(foodLo)}–${fmt(foodHi)}\n`;
    reply += `• Spostamenti locali: circa ${fmt(trLo)}–${fmt(trHi)}\n`;
    reply += `• Attività / ingressi: circa ${fmt(actLo)}–${fmt(actHi)}\n`;
    if (flight) reply += `• Volo (come hai detto): ${fmt(flight)}\n`;
    reply += `\nTotale orientativo: ${fmt(totalLo)}–${fmt(totalHi)}`;
    if (excludeHousing) reply += ` (senza casa/hotel)`;
    reply += `.\n\n${band.note} È una stima: se noleggi auto o fai tour lunghi, punta verso il massimo.`;
    const recorded = summarizeTripExpenses(trip);
    if (recorded && !/nessuna spesa/i.test(recorded)) {
      reply += `\n\nNel viaggio avete già registrato: ${recorded}. Per cambiare le quote di qualcuno apri Spese → Modifica spesa → Importi personalizzati.`;
    } else {
      reply += `\n\nPer dividere i costi come Splitpay usa la tab Spese: parti uguali, percentuali o importi personalizzati per persona, poi «Come pareggiare i conti».`;
    }
    return reply;
  }

  function localTravelReply(trip, text) {
    const q = String(text || "").trim();
    if (!q) return "";
    const where = formatDestGreeting(trip.destination, trip.title);
    if (/split|divid|quota|rimbors|pareggi|saldo|chi deve|chi ha pagato/i.test(q)) {
      const recorded = summarizeTripExpenses(trip);
      return `Sulle spese condivise ${where}: in tab Spese puoi scegliere Come dividiamo? (parti uguali, %, quote o importi personalizzati) e modificare ogni persona con «Modifica spesa». I saldi e i rimborsi suggeriti sono in «Come pareggiare i conti».\n\nStato attuale: ${recorded}.`;
    }
    if (/spesa|budget|cost|quanto\b|euro|€|prezzi|econom/i.test(q)) {
      return localBudgetAdvice(trip, q);
    }
    if (/consigli pratic|clima|soldi|valut|trasport|sim|presa|adattator|assicura/i.test(q)) {
      const band = destinationCostBand(trip.destination, trip.title);
      return `Consigli pratici ${where}:\n\n• Controlla clima e strati: meglio vestiti a cipolla.\n• Pagamenti: carte ok nelle città; tieni un po’ di contanti per imprevisti.\n• Trasporti: valuta bus/navette vs noleggio in base alle distanze.\n• Budget quotidiano tipico (cibo+spostamenti+attività): circa ${band.foodDay[0] + band.localTransportDay[0] + band.activitiesDay[0]}–${band.foodDay[1] + band.localTransportDay[1] + band.activitiesDay[1]} € a persona.\n\nSe vuoi, dimmi quanti giorni siete e cosa avete già pagato: ti faccio una stima più stretta.`;
    }
    if (/fras|lingua|salutare|grazie|per favore|parl/i.test(q)) {
      return `Per la lingua sul posto ti consiglio l’inglese turistico nelle città, più 5–6 frasi locali (ciao, grazie, scusa, il conto). Apri il tab Lingua qui nella bacchetta per frasario e traduzione simultanea.`;
    }
    if (/itinerar|giornata|cosa fare|programma|2 giorni|3 giorni/i.test(q)) {
      return `Idea di giornata ${where}: mattina un’attrazione principale, pranzo tipico in centro, pomeriggio natura o museo, sera passeggiata e cena. Dimmi quanti giorni avete e se preferite cibo, natura o cultura: ti preparo una scaletta più precisa (e posti da aggiungere).`;
    }
    if (/mangiar|ristor|cibo|cena|pranzo|caff|bar|dove mangiare/i.test(q)) {
      return `Cerco posti dove mangiare ${where}. Sotto trovi proposte da mappe e guide: puoi aggiungerle all’itinerario o aprirle su Maps/TripAdvisor.`;
    }
    if (/natur|parco|escursion|trek|spiaggia|lago|montagna/i.test(q)) {
      return `Cerco natura e outdoor ${where}. Sotto le proposte utili da aggiungere o aprire sulle guide.`;
    }
    if (/vedere|visit|muse|attraz|cosa non perdere|cosa vedere|shopping|abiti|clothes|mercato/i.test(q)) {
      return `Cerco cose da vedere ${where}. Sotto i posti trovati: aggiungili all’itinerario o aprili sulle guide.`;
    }
    if (isPackingQuestion(q)) {
      const suggestions = packingSuggestionsForDestination(trip, {
        exclude: [...suggestedPackTitles],
        limit: 8,
      });
      if (!suggestions.length) {
        return `Per la valigia personale ${where} ho già proposto le voci principali. Aggiungi quelle utili, oppure dimmi una categoria (Documenti, Abbigliamento, Elettronica, Farmaci).`;
      }
      const lines = suggestions.map((s) => `• ${s.title}${s.section ? ` (${s.section})` : ""}`).join("\n");
      const more = suggestedPackTitles.size
        ? `Altre idee per la valigia personale ${where}:\n\n${lines}`
        : `Per la valigia personale ${where} ti consiglio:\n\n${lines}`;
      return `${more}\n\nSotto puoi selezionare e aggiungere le voci alla tua lista (solo tu la vedi). Puoi anche scrivermi «aggiungi X alla valigia».`;
    }
    return "";
  }

  async function askTravelAI(trip, history) {
    const messages = [
      { role: "system", content: buildTravelSystemPrompt(trip) },
      ...history.slice(-14).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 4000),
      })),
    ];
    const signal = AbortSignal.timeout(12000);
    for (const model of ["openai", "openai-fast"]) {
      try {
        const res = await fetch("https://text.pollinations.ai/openai", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ model, messages, temperature: 0.65 }),
          signal,
        });
        if (!res.ok) continue;
        const data = await res.json();
        const content = String(data?.choices?.[0]?.message?.content || "").trim();
        if (content && !isAiProviderError(content)) return content;
      } catch {
        if (signal.aborted) break;
      }
    }
    throw new Error("Cusco temporaneamente non disponibile.");
  }

  async function resolveAiPlaces(aiPlaces, destination, title, lat, lng) {
    const city = searchCityForDestination(destination, title);
    const out = [];
    const seen = new Set();
    for (const ap of aiPlaces.slice(0, 5)) {
      const key = ap.title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      let hit = {
        title: ap.title,
        category: normalizeStopCategory(
          ap.kind === "restaurant" || ap.kind === "cafe"
            ? "Cibo"
            : ap.kind === "nature"
              ? "Visita"
              : ap.kind === "shop"
                ? "Altro"
                : "Visita"
        ),
        kind: ap.kind || "attraction",
        lat: null,
        lng: null,
        address: "",
        extract: ap.why || "",
        notes: ap.why ? `Consigliato dall'AI: ${ap.why}` : "Consigliato dall'AI",
        source: "ai",
      };
      try {
        const params = new URLSearchParams({
          q: `${ap.title} ${city}`,
          limit: "5",
          lang: "en",
        });
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          params.set("lat", String(lat));
          params.set("lon", String(lng));
        }
        const photon = await fetch(`https://photon.komoot.io/api/?${params}`, {
          signal: AbortSignal.timeout(10000),
        }).then((r) => r.json());
        for (const feature of photon.features || []) {
          const props = feature.properties || {};
          const name = props.name;
          if (!name) continue;
          if (isCountryLikePlace(props, name, destination)) continue;
          const coords = feature.geometry?.coordinates || [];
          const plng = Number(coords[0]);
          const plat = Number(coords[1]);
          if (Number.isFinite(lat) && Number.isFinite(plat)) {
            const dist = haversineKm({ lat, lng }, { lat: plat, lng: plng });
            if (dist != null && dist > 60) continue;
          }
          hit = {
            ...hit,
            title: String(name).slice(0, 120),
            lat: Number.isFinite(plat) ? plat : null,
            lng: Number.isFinite(plng) ? plng : null,
            address: [props.street, props.housenumber, props.city || props.town, props.country]
              .filter(Boolean)
              .join(", "),
            kind: props.osm_value || hit.kind,
          };
          break;
        }
      } catch {
        /* keep AI title */
      }
      hit.tripadvisorUrl = `https://www.tripadvisor.it/Search?q=${encodeURIComponent(`${hit.title} ${city}`)}`;
      hit.mapsUrl =
        hit.lat != null && hit.lng != null
          ? `https://www.google.com/maps/search/?api=1&query=${hit.lat},${hit.lng}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hit.title} ${city}`)}`;
      out.push(hit);
    }
    return out;
  }

  let chatAskBusy = false;

  async function handleChatAsk(panel, text) {
    if (chatAskBusy) return;
    const log = panel.querySelector("#pv-chat-log");
    const results = panel.querySelector("#pv-chat-results");
    const status = panel.querySelector("#pv-chat-status");
    const input = panel.querySelector("#pv-chat-input");
    const form = panel.querySelector("#pv-chat-form");
    const submitBtn = form?.querySelector('button[type="submit"]');
    if (input) input.value = "";
    chatAskBusy = true;
    if (input) input.disabled = true;
    if (submitBtn) submitBtn.disabled = true;
    appendBubble(log, "user", text);
    chatHistory.push({ role: "user", content: text });
    function addRetry() {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "ghost";
      retry.textContent = "Riprova";
      retry.onclick = () => { retry.remove(); void handleChatAsk(panel, text); };
      results.append(retry);
    }
    const thinking = appendBubble(log, "bot", "Sto pensando…");
    status.textContent = "Assistente AI in corso…";
    results.innerHTML = "";
    try {
      const refinement = refineChatImportFromText(text);
      if (refinement?.apply) {
        thinking.remove();
        await applyChatImportDraft(panel);
        return;
      }
      if (refinement?.clear) {
        chatImportDraft = null;
        renderChatImportReview(panel);
        thinking.textContent = refinement.msg;
        chatHistory.push({ role: "assistant", content: refinement.msg });
        if (status) status.textContent = "Proposta scartata";
        return;
      }
      if (refinement?.msg) {
        thinking.textContent = refinement.msg;
        chatHistory.push({ role: "assistant", content: refinement.msg });
        renderChatImportReview(panel);
        if (status) status.textContent = "Proposta aggiornata";
        return;
      }

      const direct = await tryDirectSectionCommands(text, results, status);
      if (direct) {
        thinking.textContent = formatChatDisplay(direct);
        chatHistory.push({ role: "assistant", content: direct });
        return;
      }

      let trip = magicTripCache;
      if (!trip && tripAuth()) {
        try {
          trip = (await loadTrip({ allowReadOnly: true })).data.trip;
        } catch {
          trip = null;
        }
      }
      if (!trip) {
        const draft = readPreventivoDraft();
        trip = {
          title: draft?.title || "",
          destination: draft?.destination || "",
          start: draft?.start || "",
          end: draft?.end || "",
          members: [],
          stops: [],
          checklist: [],
          _draftOnly: true,
        };
      }
      magicTripCache = trip;
      const cityHint = searchCityForDestination(trip.destination, trip.title);
      let aiText = "";
      let usedLocal = false;
      let reply = "";
      let aiPlaces = [];
      let aiPack = [];
      let aiActions = [];
      const packingAsk = isPackingQuestion(text);
      const preferLocal =
        packingAsk ||
        /spesa|budget|cost|quanto\b|euro|€|prezzi|econom|consigli pratic/i.test(text);
      const localPrefetch = preferLocal ? localTravelReply(trip, text) : "";

      if (localPrefetch) {
        // Budget/practical/packing answers: respond immediately with local estimate.
        reply = localPrefetch;
        usedLocal = true;
        chatHistory.push({ role: "assistant", content: localPrefetch });
        if (packingAsk) {
          aiPack = packingSuggestionsForDestination(trip, {
            exclude: [...suggestedPackTitles],
            limit: 8,
          });
        }
      } else {
        try {
          aiText = await askTravelAI(trip, chatHistory);
        } catch {
          aiText = "";
        }
        if (aiText && isAiProviderError(aiText)) aiText = "";

        if (aiText) {
          ({ reply, places: aiPlaces } = parseAiPlaceBlock(aiText));
          aiPack = parseAiPackBlock(aiText);
          aiActions = parseAiActionBlock(aiText);
          if (!aiPlaces.length && !packingAsk) {
            aiPlaces = extractPlacesFromFreeText(aiText, trip.destination || cityHint);
          }
          chatHistory.push({ role: "assistant", content: aiText });
        } else {
          const local = localTravelReply(trip, text);
          if (local) {
            reply = local;
            usedLocal = true;
            chatHistory.push({ role: "assistant", content: local });
            if (packingAsk) {
              aiPack = packingSuggestionsForDestination(trip, {
                exclude: [...suggestedPackTitles],
                limit: 8,
              });
            }
          }
        }
      }

      // Packing answers must never mix itinerary/place cards (follow-ups included).
      if (packingAsk) {
        aiPlaces = [];
        aiActions = aiActions.filter(
          (a) => a.type === "packing" || a.type === "pack" || a.type === "checklist" || a.type === "note"
        );
        lastChatTopic = "packing";
      } else if (
        /mangiar|ristor|cibo|muse|natur|vedere|visit|itinerar|tappa|attraz|posto|dove/i.test(text)
      ) {
        lastChatTopic = "places";
      } else if (/spesa|budget|cost|euro|€|prezzi/i.test(text)) {
        lastChatTopic = "budget";
      } else if (lastChatTopic !== "packing") {
        lastChatTopic = "other";
      }

      if (reply) thinking.textContent = formatChatDisplay(reply);

      // Geocode / cards whenever the user asks for places OR the AI named some.
      let place = { lat: null, lng: null };
      const intent = parseChatIntent(text);
      const placeAsk =
        /mangiar|ristor|cibo|cena|pranzo|muse|natur|vedere|visit|caff|bar|dove|posto|itinerar|tappa|attraz|cosa non perdere|cosa vedere|shopping|abiti|clothes|mercato|cose da fare|da fare|programma|giorni/i.test(
          text
        ) && !packingAsk;
      const needPlaces = !packingAsk && (placeAsk || aiPlaces.length > 0);
      if (needPlaces) {
        try {
          place = await geocodeDestination(
            /^(island|ísland|iceland)$/i.test(String(trip.destination || "").trim())
              ? cityHint
              : trip.destination || cityHint
          );
        } catch {
          /* continue without coords */
        }
      }

      let cards = [];
      if (aiPlaces.length) {
        status.textContent = "Preparo carte con foto e link…";
        cards = await resolveAiPlaces(aiPlaces, trip.destination, trip.title, place.lat, place.lng);
        // Preserve day hints from the model / free-text parser.
        cards = cards.map((c, i) => ({
          ...c,
          dayHint: aiPlaces[i]?.dayHint || c.dayHint || null,
        }));
        cards = await enrichWithWikipedia(cards);
        cards = await ensurePlaceImages(cards, cityHint || trip.destination || "");
      } else if (needPlaces) {
        status.textContent = "Cerco posti con foto su mappe e guide…";
        const found = await searchPlacesForIntent(
          trip.destination,
          intent,
          place.lat,
          place.lng,
          trip.title
        );
        let places = Array.isArray(found) ? found : found.places || [];
        const webFallback = Array.isArray(found) ? [] : found.webLinks || [];
        places = distributeAcrossDays(places, tripDays(trip));
        places = await enrichWithWikipedia(places.filter((p) => !p.webOnly));
        places = await ensurePlaceImages(places, cityHint || trip.destination || "");
        cards = [...places, ...webFallback];
        if (!reply || usedLocal) {
          const intro = places.length
            ? `Ecco ${places.length} ${intentResultLabel(intent, places.length)} con foto e link. Puoi aggiungerli all’itinerario.`
            : `Non ho trovato posti chiari adesso. Prova un chip (Dove mangiare / Cosa vedere) o apri le guide qui sotto.`;
          reply = usedLocal && reply ? `${reply}\n\n${intro}` : reply || intro;
        }
      }

      if (!reply) {
        reply =
          "Il servizio Cusco è temporaneamente non disponibile. Riprova oppure scegli una domanda su itinerario, ristoranti o budget.";
        addRetry();
      }

      thinking.textContent = formatChatDisplay(reply);
      if (!aiText && !usedLocal) chatHistory.push({ role: "assistant", content: reply });

      // Merge packing suggestions from actions without duplicates.
      for (const act of aiActions) {
        if (act.type === "packing" || act.type === "pack" || act.type === "checklist") {
          if (!aiPack.some((p) => p.title.toLowerCase() === act.title.toLowerCase())) {
            aiPack.push({ title: act.title, section: act.section || "" });
          }
        }
      }
      if (packingAsk && !aiPack.length) {
        aiPack = packingSuggestionsForDestination(trip, {
          exclude: [...suggestedPackTitles],
          limit: 8,
        });
      }
      // Deduplicate pack suggestions against already proposed titles in this chat.
      if (aiPack.length) {
        aiPack = aiPack.filter((p) => !suggestedPackTitles.has(String(p.title || "").toLowerCase()));
        if (packingAsk && !aiPack.length) {
          aiPack = packingSuggestionsForDestination(trip, {
            exclude: [...suggestedPackTitles],
            limit: 8,
          });
        }
        for (const p of aiPack) {
          const key = String(p.title || "").toLowerCase();
          if (key) suggestedPackTitles.add(key);
        }
      }

      const showWeb = !packingAsk && (needPlaces || cards.some((c) => c.webOnly));
      const webLinks = showWeb ? reliableWebSearches(cityHint, intent, trip.destination) : [];
      const combined = packingAsk ? [] : [...cards.filter((c) => !c.webOnly), ...webLinks];
      chatPlaces = combined;
      if (combined.length) {
        renderPlaceCards(results, combined, 0, { itineraryMode: placeAsk || aiPlaces.length > 0 });
      }
      if (aiPack.length) {
        renderPackCards(results, aiPack);
      }
      // Notes / stops from AI actions: one-click apply buttons.
      const noteActs = aiActions.filter((a) => a.type === "note");
      // Never surface itinerary-stop actions on a packing turn.
      const stopActs = packingAsk
        ? []
        : aiActions.filter((a) => a.type === "stop" || a.type === "tappa");
      if (noteActs.length || stopActs.length) {
        const box = document.createElement("div");
        box.className = "pv-ai-actions";
        box.innerHTML = `<p class="pv-pack-lead">Azioni proposte da ${AI_NAME}:</p>`;
        for (const act of noteActs.slice(0, 3)) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ghost";
          btn.textContent = `Aggiungi nota: ${act.title.slice(0, 48)}`;
          btn.onclick = async () => {
            btn.disabled = true;
            try {
              await appendTripNote(act.title);
              btn.textContent = "Nota aggiunta ✓";
            } catch (err) {
              btn.disabled = false;
              btn.textContent = err?.message || "Errore";
            }
          };
          box.appendChild(btn);
        }
        for (const act of stopActs.slice(0, 3)) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ghost";
          btn.textContent = `Aggiungi tappa: ${act.title.slice(0, 48)}`;
          btn.onclick = async () => {
            btn.disabled = true;
            try {
              const done = await tryDirectSectionCommands(
                `aggiungi ${act.title} all'itinerario`,
                results,
                status
              );
              btn.textContent = done?.includes("aggiunto") || done?.includes("Aggiunto")
                ? "Tappa aggiunta ✓"
                : done || "Fatto";
            } catch (err) {
              btn.disabled = false;
              btn.textContent = err?.message || "Errore";
            }
          };
          box.appendChild(btn);
        }
        results.appendChild(box);
      }
      if (combined.length || aiPack.length || noteActs.length || stopActs.length) {
        results.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      status.textContent = aiPack.length
        ? `${aiPack.length} suggerimenti valigia per ${cityHint || trip.destination || "la destinazione"}`
        : combined.some((c) => !c.webOnly)
          ? `${combined.filter((c) => !c.webOnly).length} luoghi trovati su mappe e guide · verifica orari e disponibilità`
          : aiText
            ? "Suggerimento di Cusco · verifica orari e disponibilità"
            : usedLocal
              ? "Suggerimento generico · dati dal viaggio o stima locale"
              : "Prova un chip o riformula la domanda";
      if (needPlaces && !combined.some(c => !c.webOnly) && !aiPack.length) addRetry();
    } catch (err) {
      if (thinking.textContent === "Sto pensando…") {
        thinking.textContent = err instanceof Error ? err.message : "Qualcosa è andato storto.";
      }
      status.textContent = "";
      addRetry();
    } finally {
      chatAskBusy = false;
      if (input) {
        input.disabled = false;
        input.focus();
      }
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  async function addSelectedPois(panel) {
    const status = panel.querySelector("#pv-magic-status");
    const checked = [...panel.querySelectorAll('input[type="checkbox"]:checked:not(:disabled)')].map((el) =>
      Number(el.dataset.idx)
    );
    if (!checked.length) {
      status.textContent = "Seleziona almeno un luogo.";
      return;
    }
    status.textContent = "Aggiungo i luoghi al viaggio…";
    try {
      const { auth, data } = await loadTrip();
      const trip = structuredClone(data.trip);
      if (!Array.isArray(trip.stops)) trip.stops = [];
      const before = trip.stops.length;
      const existing = new Set(trip.stops.map((s) => String(s.title || "").toLowerCase()));
      const days = tripDays(trip);
      let chosenDay = null;
      if (days.length) {
        chosenDay = await chooseDayDialog({
          title: "Aggiungi i luoghi selezionati",
          message: "Scegli il giorno per i nuovi posti (i duplicati verranno saltati).",
          days,
          trip,
          currentDay: days[0] || "",
          confirmLabel: "Aggiungi",
        });
        if (chosenDay === null) {
          status.textContent = "Aggiunta annullata.";
          return;
        }
      }
      for (const idx of checked) {
        const poi = pendingPois[idx];
        if (!poi || existing.has(poi.title.toLowerCase())) continue;
        const day =
          poi.day && days.includes(poi.day) ? poi.day : chosenDay != null ? chosenDay : poi.day || "";
        trip.stops.push(buildStopFromPoi({ ...poi, day }, day));
        existing.add(poi.title.toLowerCase());
      }
      const added = trip.stops.length - before;
      if (!added) {
        status.textContent = "Nessun nuovo luogo da aggiungere.";
        return;
      }
      await saveTrip(auth, trip, data.revision);
      const verify = await fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
        headers: { Authorization: `Bearer ${auth.key}` },
        cache: "no-store",
      });
      const verified = await verify.json().catch(() => ({}));
      const count = Array.isArray(verified?.trip?.stops) ? verified.trip.stops.length : trip.stops.length;
      status.textContent = `Aggiunti ${added} luoghi (ora ${count} in itinerario). Aggiorno…`;
      setTimeout(() => location.reload(), 700);
    } catch (err) {
      status.textContent = err instanceof Error ? err.message : "Salvataggio non riuscito";
    }
  }

  /**
   * Curated local→Italian phrasebooks for speaking on the ground.
   * Entries: { local, it, hint?, situation }
   * situation: essential | food | directions | emergency
   */
  const PHRASEBOOK = {
    en: [
      { local: "Hello", it: "Ciao", situation: "essential" },
      { local: "Thank you", it: "Grazie", situation: "essential" },
      { local: "Please", it: "Per favore", situation: "essential" },
      { local: "Excuse me", it: "Scusa / Permesso", situation: "essential" },
      { local: "How much is it?", it: "Quanto costa?", situation: "food" },
      { local: "I would like…", it: "Vorrei…", situation: "food" },
      { local: "The bill, please", it: "Il conto, per favore", situation: "food" },
      { local: "Where is the bathroom?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "Where is…?", it: "Dove si trova…?", situation: "directions" },
      { local: "I don’t understand", it: "Non capisco", situation: "essential" },
      { local: "Do you speak English?", it: "Parli inglese?", situation: "essential" },
      { local: "Help!", it: "Aiuto!", situation: "emergency" },
      { local: "Call a doctor", it: "Chiamate un medico", situation: "emergency" },
    ],
    is: [
      { local: "Halló", it: "Ciao", hint: "ha-llo", situation: "essential" },
      { local: "Takk", it: "Grazie", situation: "essential" },
      { local: "Afsakið", it: "Scusa / Permesso", hint: "af-sa-kith", situation: "essential" },
      { local: "Hvað kostar þetta?", it: "Quanto costa?", hint: "kvath kostar thetta", situation: "food" },
      { local: "Ég ætla að fá…", it: "Vorrei…", hint: "ye eghtla ath fau", situation: "food" },
      { local: "Reikninginn, takk", it: "Il conto, per favore", situation: "food" },
      { local: "Hvar er salernið?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "Hvar er…?", it: "Dove si trova…?", situation: "directions" },
      { local: "Ég skil ekki", it: "Non capisco", situation: "essential" },
      { local: "Talarðu ensku?", it: "Parli inglese?", situation: "essential" },
      { local: "Hjálp!", it: "Aiuto!", situation: "emergency" },
      { local: "Hringdu í lækni", it: "Chiamate un medico", situation: "emergency" },
    ],
    fr: [
      { local: "Bonjour", it: "Ciao / Buongiorno", situation: "essential" },
      { local: "Merci", it: "Grazie", situation: "essential" },
      { local: "S’il vous plaît", it: "Per favore", situation: "essential" },
      { local: "Pardon / Excusez-moi", it: "Scusa / Permesso", situation: "essential" },
      { local: "Ça coûte combien ?", it: "Quanto costa?", situation: "food" },
      { local: "Je voudrais…", it: "Vorrei…", situation: "food" },
      { local: "L’addition, s’il vous plaît", it: "Il conto, per favore", situation: "food" },
      { local: "Où sont les toilettes ?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "Où est… ?", it: "Dove si trova…?", situation: "directions" },
      { local: "Je ne comprends pas", it: "Non capisco", situation: "essential" },
      { local: "Parlez-vous anglais ?", it: "Parli inglese?", situation: "essential" },
      { local: "Au secours !", it: "Aiuto!", situation: "emergency" },
      { local: "Appelez un médecin", it: "Chiamate un medico", situation: "emergency" },
    ],
    de: [
      { local: "Hallo", it: "Ciao", situation: "essential" },
      { local: "Danke", it: "Grazie", situation: "essential" },
      { local: "Bitte", it: "Per favore", situation: "essential" },
      { local: "Entschuldigung", it: "Scusa / Permesso", situation: "essential" },
      { local: "Was kostet das?", it: "Quanto costa?", situation: "food" },
      { local: "Ich hätte gern…", it: "Vorrei…", situation: "food" },
      { local: "Die Rechnung, bitte", it: "Il conto, per favore", situation: "food" },
      { local: "Wo ist die Toilette?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "Wo ist…?", it: "Dove si trova…?", situation: "directions" },
      { local: "Ich verstehe nicht", it: "Non capisco", situation: "essential" },
      { local: "Sprechen Sie Englisch?", it: "Parli inglese?", situation: "essential" },
      { local: "Hilfe!", it: "Aiuto!", situation: "emergency" },
      { local: "Rufen Sie einen Arzt", it: "Chiamate un medico", situation: "emergency" },
    ],
    es: [
      { local: "Hola", it: "Ciao", situation: "essential" },
      { local: "Gracias", it: "Grazie", situation: "essential" },
      { local: "Por favor", it: "Per favore", situation: "essential" },
      { local: "Perdón / Con permiso", it: "Scusa / Permesso", situation: "essential" },
      { local: "¿Cuánto cuesta?", it: "Quanto costa?", situation: "food" },
      { local: "Quisiera…", it: "Vorrei…", situation: "food" },
      { local: "La cuenta, por favor", it: "Il conto, per favore", situation: "food" },
      { local: "¿Dónde está el baño?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "¿Dónde está…?", it: "Dove si trova…?", situation: "directions" },
      { local: "No entiendo", it: "Non capisco", situation: "essential" },
      { local: "¿Habla inglés?", it: "Parli inglese?", situation: "essential" },
      { local: "¡Ayuda!", it: "Aiuto!", situation: "emergency" },
      { local: "Llame a un médico", it: "Chiamate un medico", situation: "emergency" },
    ],
    pt: [
      { local: "Olá", it: "Ciao", situation: "essential" },
      { local: "Obrigado / Obrigada", it: "Grazie", situation: "essential" },
      { local: "Por favor", it: "Per favore", situation: "essential" },
      { local: "Com licença / Desculpe", it: "Scusa / Permesso", situation: "essential" },
      { local: "Quanto custa?", it: "Quanto costa?", situation: "food" },
      { local: "Eu gostaria de…", it: "Vorrei…", situation: "food" },
      { local: "A conta, por favor", it: "Il conto, per favore", situation: "food" },
      { local: "Onde fica o banheiro?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "Onde fica…?", it: "Dove si trova…?", situation: "directions" },
      { local: "Não entendo", it: "Non capisco", situation: "essential" },
      { local: "Fala inglês?", it: "Parli inglese?", situation: "essential" },
      { local: "Socorro!", it: "Aiuto!", situation: "emergency" },
      { local: "Chame um médico", it: "Chiamate un medico", situation: "emergency" },
    ],
    ja: [
      { local: "こんにちは", it: "Ciao", hint: "Konnichiwa", situation: "essential" },
      { local: "ありがとう", it: "Grazie", hint: "Arigatō", situation: "essential" },
      { local: "お願いします", it: "Per favore", hint: "Onegaishimasu", situation: "essential" },
      { local: "すみません", it: "Scusa / Permesso", hint: "Sumimasen", situation: "essential" },
      { local: "いくらですか", it: "Quanto costa?", hint: "Ikura desu ka?", situation: "food" },
      { local: "…をお願いします", it: "Vorrei…", situation: "food" },
      { local: "お会計お願いします", it: "Il conto, per favore", hint: "Okaikei onegaishimasu", situation: "food" },
      { local: "トイレはどこですか", it: "Dov’è il bagno?", hint: "Toire wa doko desu ka?", situation: "directions" },
      { local: "…はどこですか", it: "Dove si trova…?", situation: "directions" },
      { local: "わかりません", it: "Non capisco", hint: "Wakarimasen", situation: "essential" },
      { local: "英語を話せますか", it: "Parli inglese?", hint: "Eigo o hanasemasu ka?", situation: "essential" },
      { local: "助けて！", it: "Aiuto!", hint: "Tasukete!", situation: "emergency" },
      { local: "医者を呼んでください", it: "Chiamate un medico", hint: "Isha o yonde kudasai", situation: "emergency" },
    ],
    it: [
      { local: "Buongiorno", it: "Buongiorno", situation: "essential" },
      { local: "Grazie", it: "Grazie", situation: "essential" },
      { local: "Per favore", it: "Per favore", situation: "essential" },
      { local: "Scusi / Permesso", it: "Scusi / Permesso", situation: "essential" },
      { local: "Quanto costa?", it: "Quanto costa?", situation: "food" },
      { local: "Vorrei…", it: "Vorrei…", situation: "food" },
      { local: "Il conto, per favore", it: "Il conto, per favore", situation: "food" },
      { local: "Dov’è il bagno?", it: "Dov’è il bagno?", situation: "directions" },
      { local: "Dove si trova…?", it: "Dove si trova…?", situation: "directions" },
      { local: "Non capisco", it: "Non capisco", situation: "essential" },
      { local: "Parla inglese?", it: "Parla inglese?", situation: "essential" },
      { local: "Aiuto!", it: "Aiuto!", situation: "emergency" },
      { local: "Chiamate un medico", it: "Chiamate un medico", situation: "emergency" },
    ],
  };

  /** Italian seed phrases used to build a local phrasebook via free MyMemory when curated data is missing. */
  const PHRASE_SEEDS = [
    { it: "Ciao", situation: "essential" },
    { it: "Grazie", situation: "essential" },
    { it: "Per favore", situation: "essential" },
    { it: "Scusa, permesso", situation: "essential" },
    { it: "Quanto costa?", situation: "food" },
    { it: "Vorrei questo", situation: "food" },
    { it: "Il conto, per favore", situation: "food" },
    { it: "Dov’è il bagno?", situation: "directions" },
    { it: "Dove si trova…?", situation: "directions" },
    { it: "Non capisco", situation: "essential" },
    { it: "Parli inglese?", situation: "essential" },
    { it: "Aiuto!", situation: "emergency" },
    { it: "Chiamate un medico", situation: "emergency" },
  ];

  const LANG_SITUATIONS = [
    { id: "essential", label: "Essenziali" },
    { id: "food", label: "Ristorante" },
    { id: "directions", label: "Direzioni" },
    { id: "emergency", label: "Emergenza" },
  ];

  function languageForDestination(destination) {
    const q = String(destination || "").toLowerCase();
    const rules = [
      { re: /islanda|\bisland\b|iceland|reykjav/, code: "is", name: "Islandese", pair: "it|is", speech: "is-IS" },
      { re: /regno unito|\buk\b|inghilterra|scozia|london|londra|ireland|irlanda|usa|stati uniti|canada|australia|nuova zelanda|new zealand/, code: "en", name: "Inglese", pair: "it|en", speech: "en-GB" },
      { re: /france|francia|parigi|paris|belgio|belgium|bruxelles/, code: "fr", name: "Francese", pair: "it|fr", speech: "fr-FR" },
      { re: /germania|germany|berlin|monaco di baviera|münchen|munich|österreich|austria|vienna|svizzera tedesca|zurigo|zürich/, code: "de", name: "Tedesco", pair: "it|de", speech: "de-DE" },
      { re: /spain|spagna|madrid|barcellona|barcelona|mexico|messico|argentina|cile|chile|colombia|peru|perù/, code: "es", name: "Spagnolo", pair: "it|es", speech: "es-ES" },
      { re: /portugal|portogallo|lisbona|lisboa|brasile|brazil|rio de janeiro|são paulo|sao paulo/, code: "pt", name: "Portoghese", pair: "it|pt", speech: "pt-PT" },
      { re: /giappone|japan|tokyo|osaka|kyoto/, code: "ja", name: "Giapponese", pair: "it|ja", speech: "ja-JP" },
      { re: /norvegia|norway|oslo/, code: "no", name: "Norvegese", pair: "it|no", speech: "nb-NO" },
      { re: /svezia|sweden|stockholm|stoccolma/, code: "sv", name: "Svedese", pair: "it|sv", speech: "sv-SE" },
      { re: /danimarca|denmark|copenhagen|copenaghen/, code: "da", name: "Danese", pair: "it|da", speech: "da-DK" },
      { re: /olanda|netherlands|amsterdam|olandese|paesi bassi/, code: "nl", name: "Olandese", pair: "it|nl", speech: "nl-NL" },
      { re: /grecia|greece|athen|atene/, code: "el", name: "Greco", pair: "it|el", speech: "el-GR" },
      { re: /turchia|turkey|istanbul|ankara/, code: "tr", name: "Turco", pair: "it|tr", speech: "tr-TR" },
      { re: /polonia|poland|varsavia|warsaw|krakow|cracovia/, code: "pl", name: "Polacco", pair: "it|pl", speech: "pl-PL" },
      { re: /cina|china|pechino|beijing|shanghai|hong kong/, code: "zh-CN", name: "Cinese", pair: "it|zh-CN", speech: "zh-CN" },
      { re: /corea|korea|seoul|seul/, code: "ko", name: "Coreano", pair: "it|ko", speech: "ko-KR" },
      { re: /thailandia|thailand|bangkok/, code: "th", name: "Thailandese", pair: "it|th", speech: "th-TH" },
      { re: /croazia|croatia|dubrovnik|zagabria|zagreb/, code: "hr", name: "Croato", pair: "it|hr", speech: "hr-HR" },
      { re: /marocco|morocco|marrakech|casablanca|tunisia|algeria|egitto|egypt|cairo|dubai|emirati|qatar|arabia/, code: "ar", name: "Arabo", pair: "it|ar", speech: "ar-SA" },
      { re: /italia|italy|rome|roma|milan|milano|firenze|napoli|venezia|torino|bologna|sicilia|sardegna/, code: "it", name: "Italiano", pair: "it|it", speech: "it-IT", home: true },
    ];
    for (const rule of rules) {
      if (rule.re.test(q)) return rule;
    }
    return { code: "en", name: "Inglese", pair: "it|en", speech: "en-GB" };
  }

  async function translateText(text, langpair) {
    const q = String(text || "").trim();
    if (!q) return "";
    const [a, b] = String(langpair || "").split("|");
    if (a && b && a === b) return q;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q.slice(0, 450))}&langpair=${encodeURIComponent(langpair)}`;
    const data = await fetch(url, { signal: AbortSignal.timeout(12000) }).then((r) => r.json());
    const out = data?.responseData?.translatedText;
    if (!out || /INVALID|QUERY LENGTH|MYMEMORY WARNING/i.test(out)) throw new Error("Traduzione non disponibile");
    return out;
  }

  function speakLocalText(text, speechLang) {
    const q = String(text || "").trim();
    if (!q) return false;
    if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(q);
      utter.lang = speechLang || "en-GB";
      utter.rate = 0.92;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const match =
        voices.find((v) => v.lang === utter.lang) ||
        voices.find((v) => String(v.lang || "").toLowerCase().startsWith(String(utter.lang).slice(0, 2).toLowerCase()));
      if (match) utter.voice = match;
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }

  async function buildLocalPhrasebook(lang) {
    if (Array.isArray(PHRASEBOOK[lang.code]) && PHRASEBOOK[lang.code].length) {
      return PHRASEBOOK[lang.code];
    }
    const [, dst] = String(lang.pair || "it|en").split("|");
    const out = [];
    for (const seed of PHRASE_SEEDS) {
      try {
        const local = await translateText(seed.it, `it|${dst}`);
        out.push({ local, it: seed.it, situation: seed.situation });
      } catch {
        /* skip seed if free translator fails */
      }
    }
    return out.length ? out : PHRASEBOOK.en;
  }

  async function renderLanguageTab(panel) {
    let trip = magicTripCache;
    if (!trip && tripAuth()) {
      try {
        trip = (await loadTrip()).data.trip;
      } catch {
        trip = null;
      }
    }
    if (!trip) {
      const draft = readPreventivoDraft();
      trip = {
        destination: draft?.destination || "la destinazione",
        title: draft?.title || "",
        _draftOnly: true,
      };
    }
    magicTripCache = { ...(magicTripCache || {}), ...trip };
    const lang = languageForDestination(trip.destination);
    const [src, dst] = lang.pair.split("|");
    const canSpeak = typeof window !== "undefined" && !!window.speechSynthesis;

    panel.innerHTML = `
      <div class="pv-panel-head pv-drag-handle">
        ${magicTabsHtml("lingua")}
        <h3>${AI_NAME} · Lingua</h3>
        <p class="pv-lead">Ti aiuto a <strong>parlare sul posto</strong> a <strong>${escapeHtml(trip.destination || "destinazione")}</strong> · lingua locale: <strong>${escapeHtml(lang.name)}</strong>.</p>
      </div>
      <div class="pv-panel-body">
        ${
          lang.home
            ? `<p class="pv-lang-home">Sei in Italia: la lingua del posto è l’italiano. Qui sotto trovi frasi utili e, se serve, la traduzione verso un’altra lingua.</p>`
            : `<p class="pv-lang-home">Frasi da dire in <strong>${escapeHtml(lang.name)}</strong>. Tocca <em>Ascolta</em> per sentirne la pronuncia, poi ripetile.</p>`
        }
        <p style="margin:0 0 8px;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#4d676e">Come si dice…</p>
        <form class="pv-lang-say" id="pv-lang-say">
          <input id="pv-lang-say-input" type="text" autocomplete="off" placeholder="Es. Dove posso comprare l’acqua?" aria-label="Frase in italiano da tradurre" />
          <button type="submit">Dimmi</button>
        </form>
        <p class="pv-status" id="pv-lang-say-status">Scrivi in italiano: ti do la frase nella lingua del posto${canSpeak ? " e la pronunciamo" : ""}.</p>
        <div class="pv-lang-situations" id="pv-lang-situations" role="tablist" aria-label="Situazioni"></div>
        <div id="pv-phrases"><p class="pv-status">Preparo il frasario locale…</p></div>
        <p style="margin:14px 0 8px;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#4d676e">Traduzione libera</p>
        <div class="pv-lang-pair">
          <label>Italiano
            <textarea id="pv-tr-it" placeholder="Scrivi quello che vuoi dire…"></textarea>
          </label>
          <label>${escapeHtml(lang.name)} (${escapeHtml(String(dst || "").toUpperCase())})
            <textarea id="pv-tr-local" placeholder="Frase da dire sul posto…"></textarea>
          </label>
        </div>
        <p class="pv-status" id="pv-tr-status">Digita in italiano → ottieni la lingua del posto (e viceversa).</p>
      </div>
      <div class="pv-panel-foot">
        <div class="pv-actions">
          <button type="button" class="primary" id="pv-tr-speak" ${canSpeak ? "" : "disabled"}>Ascolta traduzione</button>
          <button type="button" class="ghost pv-magic-close">Chiudi</button>
        </div>
      </div>
    `;
    bindMagicTabs(panel);
    bindPanelChrome(panel);

    const phraseHost = panel.querySelector("#pv-phrases");
    const sitHost = panel.querySelector("#pv-lang-situations");
    const itBox = panel.querySelector("#pv-tr-it");
    const localBox = panel.querySelector("#pv-tr-local");
    const status = panel.querySelector("#pv-tr-status");
    const sayStatus = panel.querySelector("#pv-lang-say-status");
    let activeSituation = "essential";
    let phrases = [];

    function fillBoxes(local, it, note) {
      localBox.value = local || "";
      itBox.value = it || "";
      if (note) status.textContent = note;
    }

    function renderPhrases() {
      phraseHost.innerHTML = "";
      const list = phrases.filter((p) => p.situation === activeSituation);
      if (!list.length) {
        phraseHost.innerHTML = `<p class="pv-status">Nessuna frase in questa situazione.</p>`;
        return;
      }
      for (const phrase of list) {
        const row = document.createElement("div");
        row.className = "pv-phrase";
        row.innerHTML = `
          <strong lang="${escapeHtml(lang.code)}">${escapeHtml(phrase.local)}</strong>
          <span class="pv-phrase-it">${escapeHtml(phrase.it)}</span>
          ${phrase.hint ? `<span class="pv-phrase-hint">Si dice: ${escapeHtml(phrase.hint)}</span>` : ""}
          <div class="pv-phrase-actions">
            <button type="button" data-act="speak" ${canSpeak ? "" : "disabled"}>Ascolta</button>
            <button type="button" data-act="use">Usa</button>
            <button type="button" data-act="copy">Copia</button>
          </div>
        `;
        row.querySelector('[data-act="speak"]').onclick = (ev) => {
          ev.stopPropagation();
          const ok = speakLocalText(phrase.local, lang.speech || dst);
          status.textContent = ok
            ? `Ascolta e ripeti · ${lang.name}`
            : "Sintesi vocale non disponibile su questo dispositivo";
        };
        row.querySelector('[data-act="use"]').onclick = (ev) => {
          ev.stopPropagation();
          fillBoxes(phrase.local, phrase.it, "Frase pronta · puoi modificarla e ritradurre.");
          speakLocalText(phrase.local, lang.speech || dst);
        };
        row.querySelector('[data-act="copy"]').onclick = async (ev) => {
          ev.stopPropagation();
          try {
            await navigator.clipboard.writeText(phrase.local);
            status.textContent = "Frase locale copiata";
          } catch {
            fillBoxes(phrase.local, phrase.it, "Copia non disponibile — frase caricata nei campi.");
          }
        };
        phraseHost.appendChild(row);
      }
    }

    for (const sit of LANG_SITUATIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = sit.label;
      btn.dataset.situation = sit.id;
      btn.classList.toggle("active", sit.id === activeSituation);
      btn.onclick = () => {
        activeSituation = sit.id;
        for (const el of sitHost.querySelectorAll("button")) {
          el.classList.toggle("active", el.dataset.situation === activeSituation);
        }
        renderPhrases();
      };
      sitHost.appendChild(btn);
    }

    async function loadPhrases() {
      phraseHost.textContent = "Caricamento frasi…";
      try {
        phrases = await buildLocalPhrasebook(lang);
        renderPhrases();
      } catch (err) {
        phraseHost.innerHTML = `<p class="pv-status">${escapeHtml(err instanceof Error ? err.message : "Frasario non disponibile")}</p>`;
        const retry = document.createElement("button");
        retry.type = "button";
        retry.textContent = "Riprova";
        retry.onclick = () => void loadPhrases();
        phraseHost.append(retry);
      }
    }
    void loadPhrases();

    panel.querySelector("#pv-lang-say").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const text = String(panel.querySelector("#pv-lang-say-input").value || "").trim();
      if (!text) return;
      sayStatus.textContent = "Traduco nella lingua del posto…";
      try {
        const local = await translateText(text, `${src}|${dst}`);
        fillBoxes(local, text, "Frase pronta da dire sul posto.");
        const ok = speakLocalText(local, lang.speech || dst);
        sayStatus.textContent = ok
          ? `In ${lang.name}: «${local}» — ascolta e ripeti.`
          : `In ${lang.name}: «${local}».`;
      } catch (err) {
        sayStatus.textContent = err instanceof Error ? err.message : "Traduzione non riuscita";
      }
    });

    panel.querySelector("#pv-tr-speak").onclick = () => {
      const text = localBox.value.trim() || itBox.value.trim();
      if (!text) {
        status.textContent = "Scrivi o scegli una frase da ascoltare.";
        return;
      }
      const spoken = localBox.value.trim() || text;
      const ok = speakLocalText(spoken, lang.speech || dst);
      status.textContent = ok ? "Ascolto in corso…" : "Sintesi vocale non disponibile";
    };

    let tIt = 0;
    let tLocal = 0;
    itBox.addEventListener("input", () => {
      clearTimeout(tIt);
      tIt = setTimeout(async () => {
        const text = itBox.value.trim();
        if (!text) return;
        status.textContent = "Traduco nella lingua del posto…";
        try {
          localBox.value = await translateText(text, `${src}|${dst}`);
          status.textContent = "Pronuncia la frase locale qui sotto (Ascolta traduzione).";
        } catch (err) {
          status.textContent = err instanceof Error ? err.message : "Errore traduzione";
        }
      }, 450);
    });

    localBox.addEventListener("input", () => {
      clearTimeout(tLocal);
      tLocal = setTimeout(async () => {
        const text = localBox.value.trim();
        if (!text) return;
        status.textContent = "Traduco in italiano…";
        try {
          itBox.value = await translateText(text, `${dst}|${src}`);
          status.textContent = "Aggiornato";
        } catch (err) {
          status.textContent = err instanceof Error ? err.message : "Errore traduzione";
        }
      }, 450);
    });
  }

  // Test hooks (no paid services).
  window.__pvLanguageForDestination = languageForDestination;
  window.__pvSpeakLocalText = speakLocalText;

  function escapeHtml(value) {
    if (window.__pvShared?.escapeHtml) return window.__pvShared.escapeHtml(value);
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function injectPackingTemplates() {
    const heading = [...document.querySelectorAll("h2")].find((el) =>
      /cose da portare|valigia/i.test(el.textContent || "")
    );
    if (!heading) return;
    const host = heading.closest(".section-heading")?.parentElement || heading.parentElement;
    if (!host) return;
    if (!host.querySelector(".pv-pack-privacy")) {
      const note = document.createElement("p");
      note.className = "pv-pack-privacy";
      note.style.cssText = "margin:0 0 8px;font-size:.84rem;color:#5b7076";
      note.textContent =
        "Valigia personale: la lista resta solo su questo account (come il budget privato). I compagni non la vedono.";
      const progress = host.querySelector(".packing-progress");
      if (progress) host.insertBefore(note, progress);
      else heading.after(note);
    }
    if (host.querySelector(".pv-extras-bar")) return;
    const bar = document.createElement("div");
    bar.className = "pv-extras-bar";
    bar.innerHTML = `<span style="width:100%;font-size:.8rem;color:#5b7076;margin-bottom:2px">Modello valigia personale</span>`;
    for (const name of Object.keys(PACKING_TEMPLATES)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = name;
      btn.setAttribute("aria-label", `Aggiungi modello valigia ${name}`);
      btn.onclick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        void applyPackingTemplate(name, btn);
      };
      bar.appendChild(btn);
    }
    const ask = document.createElement("button");
    ask.type = "button";
    ask.textContent = "Chiedi a Cusco";
    ask.onclick = () => {
      const fab = document.getElementById("pv-magic-open");
      if (fab) fab.click();
      setTimeout(() => {
        const chip = [...document.querySelectorAll("#pv-chat-chips button")].find((b) =>
          /valigia/i.test(b.textContent || "")
        );
        chip?.click();
      }, 350);
    };
    bar.appendChild(ask);
    const progress = host.querySelector(".packing-progress");
    const privacy = host.querySelector(".pv-pack-privacy");
    if (progress) host.insertBefore(bar, progress);
    else if (privacy) privacy.after(bar);
    else host.appendChild(bar);
  }

  function softRefreshTrip(auth, trip) {
    try {
      window.dispatchEvent(new CustomEvent("pv-trip-loaded", { detail: { id: auth?.id, trip } }));
    } catch { /* ignore */ }
  }

  function remountTripSection(auth, section = "packing") {
    if (!auth?.id || !auth?.key) return;
    try {
      sessionStorage.setItem(
        "pv-trip-phase-v1",
        section === "packing" || section === "documents" || section === "preventivo" ? "prep" : "trip"
      );
      sessionStorage.setItem("pv-event-return-section", JSON.stringify({ id: auth.id, section }));
      // Keep trip credentials across reload so account boot does not open the login gate.
      sessionStorage.setItem(
        "pv-pending-share-v1",
        JSON.stringify({ trip: auth.id, key: auth.key, at: Date.now() })
      );
    } catch { /* ignore */ }
    const hash = `#trip=${encodeURIComponent(auth.id)}&key=${encodeURIComponent(auth.key)}`;
    const url = `${location.pathname}${location.search}${hash}`;
    try {
      // Avoid hashchange side-effects (guest session wipe → login gate) before reload.
      history.replaceState(null, "", url);
    } catch {
      location.hash = hash;
    }
    // SPA checklist/bookings are React-owned: remount with hash preserved so we stay in-trip.
    location.reload();
  }
  window.__pvRemountTripSection = remountTripSection;

  async function applyPackingTemplate(name, button) {
    if (button) button.setAttribute("aria-busy", "true");
    try {
      const { auth, data } = await loadTrip({ force: true });
      const trip = structuredClone(data.trip);
      if (!Array.isArray(trip.checklist)) trip.checklist = [];
      const existing = new Set(trip.checklist.map((c) => String(c.title || "").toLowerCase()));
      let added = 0;
      for (const raw of PACKING_TEMPLATES[name] || []) {
        const item = typeof raw === "string" ? { title: raw, section: "" } : raw;
        const title = String(item.title || "").trim();
        if (!title || existing.has(title.toLowerCase())) continue;
        trip.checklist.push({
          id: uid(),
          title,
          done: false,
          section: String(item.section || "").trim(),
        });
        existing.add(title.toLowerCase());
        added += 1;
      }
      if (added) {
        const saved = await saveTrip(auth, trip, data.revision);
        softRefreshTrip(auth, saved?.trip || trip);
        if (typeof window.__pvToast === "function") {
          window.__pvToast(`Modello «${name}»: +${added} voci in Valigia`, "ok");
        }
        remountTripSection(auth, "packing");
        return;
      }
      if (typeof window.__pvToast === "function") {
        window.__pvToast(`«${name}» già in valigia`, "warn");
      }
    } catch (err) {
      if (typeof window.__pvToast === "function") {
        window.__pvToast(err instanceof Error ? err.message : "Modello non applicato", "err");
      } else {
        alert(err instanceof Error ? err.message : "Non riesco ad applicare il modello");
      }
    } finally {
      if (button) button.removeAttribute("aria-busy");
    }
  }

  function readPrivateBudgetCents(tripId) {
    if (!tripId) return null;
    try {
      const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
      const user = String(session?.user?.username || "anon")
        .trim()
        .toLowerCase() || "anon";
      const db = JSON.parse(localStorage.getItem("viavia-private-budget-v1") || "{}");
      const v = db[`${user}::${tripId}`];
      return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;
    } catch {
      return null;
    }
  }

  function writePrivateBudgetCents(tripId, cents) {
    const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
    const user = String(session?.user?.username || "anon")
      .trim()
      .toLowerCase() || "anon";
    const db = JSON.parse(localStorage.getItem("viavia-private-budget-v1") || "{}");
    db[`${user}::${tripId}`] = Math.round(cents);
    localStorage.setItem("viavia-private-budget-v1", JSON.stringify(db));
  }

  function injectBudgetAndCharts() {
    const money = document.querySelector(".money-stats");
    if (money) showPersonalPayments(money);
    const authForBudget = tripAuth();
    if (authForBudget) syncBudgetCardWithPersonal(authForBudget.id);
    if (money && !money.parentElement.querySelector(".pv-budget-box:not(.pv-personal-payments)")) {
      const auth = tripAuth();
      const priv = auth ? readPrivateBudgetCents(auth.id) : null;
      const preset =
        priv != null
          ? String(Math.round(priv) / 100).replace(".", ",")
          : "";
      const box = document.createElement("div");
      box.className = "pv-budget-box";
      box.innerHTML = `
        <strong>Budget privato</strong>
        <p style="margin:0 0 8px;font-size:.82rem;color:#5b7076">Visibile solo a te su questo account. Il resto del viaggio resta condiviso.</p>
        <div class="row">
          <input type="text" inputmode="decimal" placeholder="Es. 1500" aria-label="Budget privato in euro" value="${escapeHtml(preset)}" />
          <button type="button" data-pv-save-budget="1">Salva budget</button>
        </div>
      `;
      money.parentElement.insertBefore(box, money.nextSibling);
      const saveBtn = box.querySelector("[data-pv-save-budget]");
      if (saveBtn) {
        saveBtn.dataset.pvBound = "1";
        saveBtn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          void savePrivateBudgetFromUi(box).catch((err) => {
            alert(err instanceof Error ? err.message : "Budget non salvato");
          });
        });
      }
    }

    // Category breakdown near money-stats or expense list
    const expenseRoot =
      document.querySelector(".expense-columns") ||
      document.querySelector(".money-stats")?.parentElement;
    if (expenseRoot && !expenseRoot.querySelector(".pv-chart-box") && tripAuth()) {
      void renderExpenseChart(expenseRoot);
    }
  }

  async function savePrivateBudgetFromUi(box) {
    const input = box.querySelector("input");
    const cents = parseEuroToCents(input?.value);
    const auth = tripAuth();
    if (!auth) throw new Error("Apri un viaggio salvato.");
    // Persist privately first — never rely on the shared trip blob for budget.
    writePrivateBudgetCents(auth.id, cents);
    const btn = box.querySelector("[data-pv-save-budget]");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Salvato…";
    }
    // Strip shared budget in background; do not let network delays block private persist.
    const stripShared = (async () => {
      try {
        const { data } = await loadTrip();
        const trip = structuredClone(data.trip);
        trip.budget = 0;
        await saveTrip(auth, trip, data.revision);
      } catch {
        /* private save already done */
      }
      writePrivateBudgetCents(auth.id, cents);
    })();
    await Promise.race([stripShared, new Promise((r) => setTimeout(r, 2500))]);
    writePrivateBudgetCents(auth.id, cents);
    location.reload();
  }

  if (!window.__pvBudgetSaveBound) {
    window.__pvBudgetSaveBound = true;
    document.addEventListener(
      "click",
      (event) => {
        const btn = event.target?.closest?.("[data-pv-save-budget]");
        if (!btn) return;
        // Prefer the direct listener attached on inject; skip if already handled.
        if (btn.dataset.pvBound === "1") return;
        const box = btn.closest(".pv-budget-box");
        if (!box) return;
        event.preventDefault();
        void savePrivateBudgetFromUi(box).catch((err) => {
          alert(err instanceof Error ? err.message : "Budget non salvato");
        });
      },
      true
    );
  }

  async function renderExpenseChart(host) {
    try {
      const { data } = await loadTrip();
      const expenses = data.trip.expenses || [];
      if (host.querySelector(".pv-chart-box")) return;
      if (!expenses.length) {
        const tip = document.createElement("div");
        tip.className = "pv-chart-box";
        tip.innerHTML = `<strong>Spese per categoria</strong><p style="margin:0;color:#5b7076;font-size:.88rem">Aggiungi una spesa per vedere il riparto per categoria.</p>`;
        host.insertBefore(tip, host.firstChild);
        return;
      }
      const byCat = Object.create(null);
      let total = 0;
      for (const e of expenses) {
        const cat = e.category || "Altro";
        const cents = window.ProntiPlatform.expenseAmountCents(e);
        byCat[cat] = (byCat[cat] || 0) + cents;
        total += cents;
      }
      const box = document.createElement("div");
      box.className = "pv-chart-box";
      box.innerHTML = `<strong>Spese per categoria</strong>`;
      const max = Math.max(...Object.values(byCat), 1);
      for (const [cat, amount] of Object.entries(byCat).sort((a, b) => b[1] - a[1])) {
        const row = document.createElement("div");
        row.className = "pv-chart-row";
        row.innerHTML = `
          <span>${escapeHtml(cat)}</span>
          <div class="bar"><div class="fill" style="width:${Math.round((amount / max) * 100)}%"></div></div>
          <span>${formatEuro(amount)}</span>
        `;
        box.appendChild(row);
      }
      const foot = document.createElement("p");
      foot.style.cssText = "margin:8px 0 0;font-size:.8rem;color:#5b7076";
      foot.textContent = `Totale ${formatEuro(total)} · ${Math.round((total / Math.max(data.trip.budget || total, 1)) * 100)}% del budget`;
      box.appendChild(foot);
      host.insertBefore(box, host.firstChild);
    } catch {
      /* ignore when demo / no auth */
    }
  }

  function ensureMapIframe() {
    const MAP_VER = "20261120p";
    const iframes = [...document.querySelectorAll('iframe[src*="map.html"]')];
    for (const iframe of iframes) {
      try {
        const u = new URL(iframe.getAttribute("src") || "", location.href);
        if (u.searchParams.get("v") === MAP_VER) continue;
        u.searchParams.set("v", MAP_VER);
        iframe.src = u.pathname + u.search;
      } catch {
        /* ignore */
      }
    }
  }

  function injectDistancesAndLegend() {
    ensureMapIframe();
    void renderMapDayLegend();

    // Fallback distance notes when React route-hop is missing (e.g. unordered lists).
    // Mark attempted so trips with 0 geo-stops don't refetch forever (save races).
    if (document.querySelector(".route-hop") || !tripAuth()) return;
    if (document.documentElement.dataset.pvDistAttempted === "1") return;
    document.documentElement.dataset.pvDistAttempted = "1";
    void annotateStopDistances();
  }

  async function renderMapDayLegend() {
    const iframe = document.querySelector(".map-card iframe[src*='map.html'], iframe.travel-map, iframe[src*='map.html']");
    if (!iframe || !tripAuth()) return;
    const host = iframe.closest(".map-card") || iframe.parentElement;
    if (!host) return;
    try {
      const { data } = await loadTrip();
      const trip = data.trip;
      const days = tripDays(trip);
      if (!days.length) {
        host.querySelectorAll(".pv-day-legend").forEach((el) => el.remove());
        return;
      }
      const selectedBtn = document.querySelector(".day-strip button.selected");
      const selectedIdx = selectedBtn
        ? [...document.querySelectorAll(".day-strip button")].indexOf(selectedBtn)
        : -1;
      const signature = days
        .map((day, i) => {
          const count = (trip.stops || []).filter((s) => s.day === day).length;
          return `${day}:${count}:${i === selectedIdx ? 1 : 0}`;
        })
        .join("|");
      let legend = host.querySelector(":scope > .pv-day-legend");
      if (legend?.dataset.pvSig === signature) {
        // Keep selection highlight in sync without rebuilding.
        legend.querySelectorAll("button").forEach((btn, i) => {
          btn.classList.toggle("selected", i === selectedIdx);
        });
        return;
      }
      // Drop any stale/legacy legends (including wall-of-text ones).
      host.querySelectorAll(".pv-day-legend").forEach((el) => el.remove());
      legend = document.createElement("div");
      legend.className = "pv-day-legend";
      legend.dataset.pvSig = signature;
      legend.innerHTML = `<div class="pv-day-legend-title">Giorni sulla mappa</div>`;
      days.forEach((day, i) => {
        const count = (trip.stops || []).filter((s) => s.day === day).length;
        const tappe = count === 1 ? "1 tappa" : `${count} tappe`;
        const btn = document.createElement("button");
        btn.type = "button";
        if (i === selectedIdx) btn.classList.add("selected");
        btn.innerHTML = `
          <i style="background:${DAY_COLORS[i % DAY_COLORS.length]}"></i>
          <span class="pv-day-legend-copy">
            <strong>Giorno ${i + 1}</strong>
            <em>${escapeHtml(formatDayShort(day))} · ${tappe}</em>
          </span>
        `;
        btn.onclick = () => void focusTripDay(i);
        legend.appendChild(btn);
      });
      const caption = host.querySelector(".map-caption");
      if (caption) caption.insertAdjacentElement("afterend", legend);
      else host.appendChild(legend);
    } catch {
      /* ignore */
    }
  }

  async function focusTripDay(dayIndex) {
    const itineraryTab = [...document.querySelectorAll("button, [role='tab'], a")].find((el) =>
      /^itinerario$/i.test((el.textContent || "").trim())
    );
    itineraryTab?.click();
    await new Promise((r) => setTimeout(r, 120));
    const buttons = [...document.querySelectorAll(".day-strip button")];
    const btn = buttons[dayIndex];
    if (btn) {
      btn.click();
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    void syncDayWeather(true);
  }

  async function annotateStopDistances() {
    try {
      const { data } = await loadTrip();
      const stops = (data.trip.stops || []).filter((s) => s.lat != null && s.lng != null);
      if (stops.length < 2) return;
      const cards = [...document.querySelectorAll("article.stop-card")];
      if (!cards.length) return;
      for (let i = 0; i < cards.length - 1; i++) {
        const aTitle = cards[i].querySelector("h3")?.textContent?.trim();
        const bTitle = cards[i + 1].querySelector("h3")?.textContent?.trim();
        const a = stops.find((s) => s.title === aTitle);
        const b = stops.find((s) => s.title === bTitle);
        const km = haversineKm(a, b);
        if (km == null) continue;
        if (cards[i].parentElement?.querySelector(".pv-dist-note,.route-hop")) continue;
        const note = document.createElement("p");
        note.className = "pv-dist-note";
        const walkMin = Math.max(1, Math.round((km / 4.5) * 60));
        const driveMin = Math.max(1, Math.round((km / 30) * 60));
        note.textContent =
          km < 10
            ? `↓ ${km.toFixed(1)} km · ~${walkMin} min a piedi / ~${driveMin} min in auto`
            : `↓ ${Math.round(km)} km · ~${driveMin} min in auto`;
        cards[i].insertAdjacentElement("afterend", note);
      }
    } catch {
      /* ignore — already marked attempted */
    }
  }

  function weatherLabel(code) {
    return WMO[code] || WMO[Math.floor(Number(code) / 10) * 10] || "Meteo";
  }

  /** Climate / forecast sticker emoji for the meteo card. */
  function weatherStickerFromCode(code) {
    const n = Number(code);
    if (!Number.isFinite(n)) return "🌡️";
    if (n === 0 || n === 1) return "☀️";
    if (n === 2) return "⛅";
    if (n === 3) return "☁️";
    if (n === 45 || n === 48) return "🌫️";
    if (n >= 51 && n <= 57) return "🌦️";
    if (n >= 61 && n <= 67) return "🌧️";
    if (n >= 71 && n <= 77) return "❄️";
    if (n >= 80 && n <= 82) return "🌧️";
    if (n >= 85 && n <= 86) return "🌨️";
    if (n >= 95) return "⛈️";
    return "🌡️";
  }

  function weatherStickerFromClimate(tmean, precip) {
    const rain = Number(precip);
    const temp = Number(tmean);
    if (Number.isFinite(rain) && rain >= 8) return "🌧️";
    if (Number.isFinite(rain) && rain >= 2.5) return "🌦️";
    if (Number.isFinite(rain) && rain >= 0.8) return "⛅";
    if (Number.isFinite(temp) && temp >= 30) return "🔥";
    if (Number.isFinite(temp) && temp >= 24) return "☀️";
    if (Number.isFinite(temp) && temp >= 16) return "🌤️";
    if (Number.isFinite(temp) && temp <= 2) return "❄️";
    if (Number.isFinite(temp) && temp < 10) return "🧥";
    return "🌡️";
  }

  function formatDayIt(iso) {
    try {
      return new Intl.DateTimeFormat("it-IT", { weekday: "short", day: "numeric", month: "short" }).format(
        new Date(iso + "T12:00:00")
      );
    } catch {
      return iso;
    }
  }

  const HOME_CURRENCY_KEY = "viavia-home-currency-v1";
  const CURRENCY_BY_CC = {
    AD: { code: "EUR", name: "Euro" },
    AE: { code: "AED", name: "Dirham UAE" },
    AR: { code: "ARS", name: "Peso argentino" },
    AT: { code: "EUR", name: "Euro" },
    AU: { code: "AUD", name: "Dollaro australiano" },
    BE: { code: "EUR", name: "Euro" },
    BG: { code: "BGN", name: "Lev bulgaro" },
    BR: { code: "BRL", name: "Real" },
    CA: { code: "CAD", name: "Dollaro canadese" },
    CH: { code: "CHF", name: "Franco svizzero" },
    CL: { code: "CLP", name: "Peso cileno" },
    CN: { code: "CNY", name: "Yuan" },
    CO: { code: "COP", name: "Peso colombiano" },
    CY: { code: "EUR", name: "Euro" },
    CZ: { code: "CZK", name: "Corona ceca" },
    DE: { code: "EUR", name: "Euro" },
    DK: { code: "DKK", name: "Corona danese" },
    EE: { code: "EUR", name: "Euro" },
    EG: { code: "EGP", name: "Sterlina egiziana" },
    ES: { code: "EUR", name: "Euro" },
    ET: { code: "ETB", name: "Birr etiope" },
    FI: { code: "EUR", name: "Euro" },
    FR: { code: "EUR", name: "Euro" },
    GB: { code: "GBP", name: "Sterlina" },
    GR: { code: "EUR", name: "Euro" },
    HK: { code: "HKD", name: "Dollaro di Hong Kong" },
    HR: { code: "EUR", name: "Euro" },
    HU: { code: "HUF", name: "Fiorino" },
    ID: { code: "IDR", name: "Rupia indonesiana" },
    IE: { code: "EUR", name: "Euro" },
    IL: { code: "ILS", name: "Shekel" },
    IN: { code: "INR", name: "Rupia indiana" },
    IS: { code: "ISK", name: "Corona islandese" },
    IT: { code: "EUR", name: "Euro" },
    JP: { code: "JPY", name: "Yen" },
    KE: { code: "KES", name: "Scellino keniota" },
    KR: { code: "KRW", name: "Won sudcoreano" },
    LT: { code: "EUR", name: "Euro" },
    LU: { code: "EUR", name: "Euro" },
    LV: { code: "EUR", name: "Euro" },
    MA: { code: "MAD", name: "Dirham marocchino" },
    MT: { code: "EUR", name: "Euro" },
    MX: { code: "MXN", name: "Peso messicano" },
    MY: { code: "MYR", name: "Ringgit" },
    NL: { code: "EUR", name: "Euro" },
    NO: { code: "NOK", name: "Corona norvegese" },
    NZ: { code: "NZD", name: "Dollaro NZ" },
    PE: { code: "PEN", name: "Sol peruviano" },
    PH: { code: "PHP", name: "Peso filippino" },
    PL: { code: "PLN", name: "Złoty" },
    PT: { code: "EUR", name: "Euro" },
    RO: { code: "RON", name: "Leu" },
    RS: { code: "RSD", name: "Dinaro serbo" },
    RU: { code: "RUB", name: "Rublo" },
    SE: { code: "SEK", name: "Corona svedese" },
    SG: { code: "SGD", name: "Dollaro di Singapore" },
    SI: { code: "EUR", name: "Euro" },
    SK: { code: "EUR", name: "Euro" },
    TH: { code: "THB", name: "Baht" },
    TR: { code: "TRY", name: "Lira turca" },
    TZ: { code: "TZS", name: "Scellino tanzaniano" },
    UA: { code: "UAH", name: "Grivnia" },
    US: { code: "USD", name: "Dollaro USA" },
    VN: { code: "VND", name: "Dong" },
    ZA: { code: "ZAR", name: "Rand" },
  };

  function currencyForDestination(destination) {
    const q = String(destination || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    const rules = [
      { re: /etiop|ethiopia|addis\s*abeba|addis\s*ababa/, code: "ETB", name: "Birr etiope" },
      { re: /kenya|nairobi|mombasa/, code: "KES", name: "Scellino keniota" },
      { re: /tanzania|zanzibar|kilimanjaro/, code: "TZS", name: "Scellino tanzaniano" },
      { re: /egitto|egypt|cairo|sharm/, code: "EGP", name: "Sterlina egiziana" },
      { re: /marocco|morocco|marrakech|casablanca/, code: "MAD", name: "Dirham marocchino" },
      { re: /emirati|dubai|abu dhabi/, code: "AED", name: "Dirham UAE" },
      { re: /indonesia|bali|jakarta/, code: "IDR", name: "Rupia indonesiana" },
      { re: /vietnam|hanoi|saigon|ho chi minh/, code: "VND", name: "Dong" },
      { re: /corea|seoul|busan/, code: "KRW", name: "Won sudcoreano" },
      { re: /argentina|buenos aires/, code: "ARS", name: "Peso argentino" },
      { re: /islanda|\bisland\b|iceland|reykjav|akureyr/, code: "ISK", name: "Corona islandese" },
      { re: /norvegia|norway|oslo|bergen/, code: "NOK", name: "Corona norvegese" },
      { re: /svezia|sweden|stoccolma|stockholm/, code: "SEK", name: "Corona svedese" },
      { re: /danimarca|denmark|copenhagen|copenaghen/, code: "DKK", name: "Corona danese" },
      { re: /regno unito|uk|inghilterra|scozia|london|londra|edinburgh/, code: "GBP", name: "Sterlina" },
      { re: /svizzera|switzerland|zurigo|ginevra|zermatt/, code: "CHF", name: "Franco svizzero" },
      { re: /stati uniti|usa|new york|california|miami|hawaii/, code: "USD", name: "Dollaro USA" },
      { re: /giappone|japan|tokyo|osaka|kyoto/, code: "JPY", name: "Yen" },
      { re: /canada|toronto|vancouver|montreal/, code: "CAD", name: "Dollaro canadese" },
      { re: /australia|sydney|melbourne/, code: "AUD", name: "Dollaro australiano" },
      { re: /polonia|poland|varsavia|krakow|cracovia/, code: "PLN", name: "Złoty" },
      { re: /repubblica ceca|czech|praga|prague/, code: "CZK", name: "Corona ceca" },
      { re: /ungheria|hungary|budapest/, code: "HUF", name: "Fiorino" },
      { re: /romania|bucharest|bucarest/, code: "RON", name: "Leu" },
      { re: /turchia|turkey|istanbul|antalya/, code: "TRY", name: "Lira turca" },
      { re: /thailandia|thailand|bangkok|phuket/, code: "THB", name: "Baht" },
      { re: /singapore/, code: "SGD", name: "Dollaro di Singapore" },
      { re: /hong kong/, code: "HKD", name: "Dollaro di Hong Kong" },
      { re: /cina|china|pechino|shanghai|beijing/, code: "CNY", name: "Yuan" },
      { re: /india|delhi|mumbai|goa/, code: "INR", name: "Rupia indiana" },
      { re: /israele|israel|tel aviv|gerusalemme/, code: "ILS", name: "Shekel" },
      { re: /brasile|brazil|rio|sao paulo/, code: "BRL", name: "Real" },
      { re: /messico|mexico|cancun|tulum/, code: "MXN", name: "Peso messicano" },
      { re: /sudafrica|south africa|cape town|johannesburg/, code: "ZAR", name: "Rand" },
      { re: /nuova zelanda|new zealand|auckland|queenstown/, code: "NZD", name: "Dollaro NZ" },
      {
        re: /\b(italia|france|francia|spain|spagna|germania|germany|portugal|portogallo|greece|grecia|austria|belgio|belgium|olanda|netherlands|irlanda|ireland|finlandia|croatia|croazia)\b/,
        code: "EUR",
        name: "Euro",
      },
    ];
    for (const rule of rules) {
      if (rule.re.test(q)) return { code: rule.code, name: rule.name, source: "rules" };
    }
    return null;
  }

  function homeCurrency() {
    try {
      const raw = JSON.parse(localStorage.getItem(HOME_CURRENCY_KEY) || "null");
      if (raw?.code) return { code: String(raw.code).toUpperCase(), name: raw.name || raw.code };
    } catch {
      /* ignore */
    }
    return { code: "EUR", name: "Euro" };
  }

  function setHomeCurrency(code, name) {
    try {
      localStorage.setItem(
        HOME_CURRENCY_KEY,
        JSON.stringify({ code: String(code || "EUR").toUpperCase(), name: name || code || "Euro" })
      );
    } catch {
      /* ignore */
    }
  }

  const currencyDetectCache = new Map();

  async function detectCurrencyFromMaps(destination) {
    const key = String(destination || "").trim().toLowerCase();
    if (!key) return null;
    if (currencyDetectCache.has(key)) return currencyDetectCache.get(key);
    try {
      const params = new URLSearchParams({
        q: destination,
        format: "json",
        addressdetails: "1",
        limit: "1",
        "accept-language": "it",
      });
      const rows = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: { Accept: "application/json", "Accept-Language": "it" },
        signal: AbortSignal.timeout(10000),
      }).then((r) => {
        if (!r.ok) throw new Error(`nominatim-${r.status}`);
        return r.json();
      });
      const cc = String(rows?.[0]?.address?.country_code || "").toUpperCase();
      const hit = CURRENCY_BY_CC[cc] || null;
      const result = hit ? { ...hit, source: "maps", countryCode: cc } : null;
      currencyDetectCache.set(key, result);
      return result;
    } catch {
      currencyDetectCache.set(key, null);
      return null;
    }
  }

  /** Prefer destination rules, then maps country→currency, then trip title. */
  async function resolveTripLocalCurrency(trip) {
    if (!trip) return null;
    const fast =
      currencyForDestination(trip.destination) || currencyForDestination(trip.title) || null;
    if (fast) return fast;
    return (
      (await detectCurrencyFromMaps(trip.destination)) ||
      (await detectCurrencyFromMaps(trip.title)) ||
      null
    );
  }

  /** Prefer destination; fall back to trip title (e.g. "Vacanza in Islanda" with dest "Island"). */
  function currencyForTrip(trip) {
    if (!trip) return null;
    return (
      currencyForDestination(trip.destination) ||
      currencyForDestination(trip.title) ||
      null
    );
  }

  const fxRateCache = new Map();
  const FX_DISK_KEY = "viavia-fx-rate-disk-v1";

  function readFxDisk() {
    try {
      const raw = JSON.parse(localStorage.getItem(FX_DISK_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  }

  function writeFxDiskRate(from, to, hit) {
    try {
      const db = readFxDisk();
      const key = `${from}:${to}:latest`;
      db[key] = { ...hit, savedAt: Date.now() };
      localStorage.setItem(FX_DISK_KEY, JSON.stringify(db));
    } catch {
      /* quota */
    }
  }

  function readFxDiskRate(from, to) {
    const hit = readFxDisk()[`${from}:${to}:latest`];
    return hit?.rate > 0 ? hit : null;
  }

  async function fetchExchangeRate(base, quote) {
    const from = String(base || "EUR").toUpperCase();
    const to = String(quote || "EUR").toUpperCase();
    if (from === to) return { rate: 1, provider: "identity" };
    const key = `${from}:${to}`;
    if (fxRateCache.has(key)) return fxRateCache.get(key);

    if (!navigator.onLine) {
      const cached = readFxDiskRate(from, to);
      if (cached) {
        fxRateCache.set(key, cached);
        return { ...cached, offline: true };
      }
    }

    const providers = [
      async () => {
        const data = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`, {
          signal: AbortSignal.timeout(10000),
        }).then((r) => r.json());
        const rate = Number(data?.rates?.[to]);
        if (!Number.isFinite(rate) || rate <= 0) throw new Error("er-api");
        return { rate, provider: "open.er-api", date: data?.time_last_update_utc || "" };
      },
      async () => {
        const data = await fetch(
          `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${from.toLowerCase()}.json`,
          { signal: AbortSignal.timeout(10000) }
        ).then((r) => r.json());
        const rate = Number(data?.[from.toLowerCase()]?.[to.toLowerCase()]);
        if (!Number.isFinite(rate) || rate <= 0) throw new Error("currency-api");
        return { rate, provider: "fawazahmed0", date: data?.date || "" };
      },
      async () => {
        // ECB subset (no ETB) — last resort for common pairs.
        const data = await fetch(
          `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`,
          { signal: AbortSignal.timeout(10000) }
        ).then((r) => r.json());
        const rate = Number(data?.rates?.[to]);
        if (!Number.isFinite(rate) || rate <= 0) throw new Error("frankfurter");
        return { rate, provider: "frankfurter", date: data?.date || "" };
      },
    ];

    let lastErr;
    for (const run of providers) {
      try {
        const hit = await run();
        fxRateCache.set(key, hit);
        writeFxDiskRate(from, to, hit);
        return hit;
      } catch (err) {
        lastErr = err;
      }
    }
    const cached = readFxDiskRate(from, to);
    if (cached) {
      fxRateCache.set(key, cached);
      return { ...cached, offline: true };
    }
    throw lastErr || new Error("fx-unavailable");
  }

  // Helpers for expense-suite.js
  window.__pvFetchExchangeRate = fetchExchangeRate;
  window.__pvResolveTripLocalCurrency = resolveTripLocalCurrency;
  window.__pvHomeCurrency = homeCurrency;
  window.__pvSetHomeCurrency = setHomeCurrency;

  let weatherCache = null; // { key, mode, daily, destination }
  let weatherShownForDay = null;
  let dayStripClickBound = false;
  let fxDoneKey = "";

  function itineraryHost() {
    // Prefer the panel that actually contains the day strip (not the heading wrapper).
    const strip = document.querySelector(".day-strip");
    if (strip?.parentElement) return strip.parentElement;
    const heading = [...document.querySelectorAll("h2")].find((el) =>
      /il nostro itinerario|itinerario/i.test(el.textContent || "")
    );
    return (
      heading?.closest("section") ||
      heading?.closest(".primary-panel") ||
      heading?.parentElement?.parentElement ||
      null
    );
  }

  function insertAfterDayStrip(el) {
    const host = itineraryHost();
    const dayStrip = host?.querySelector(".day-strip");
    if (!host || !dayStrip) return false;
    // Keep day strip first: insert after strip (and after utility-strip if present).
    const utility = dayStrip.nextElementSibling?.classList?.contains("utility-strip")
      ? dayStrip.nextElementSibling
      : null;
    const anchor = utility || dayStrip;
    anchor.insertAdjacentElement("afterend", el);
    return true;
  }

  function getSelectedDayIso(days) {
    const buttons = [...document.querySelectorAll(".day-strip button")];
    if (!buttons.length || !days.length) return null;
    const selected = buttons.find((b) => b.classList.contains("selected")) || buttons[0];
    const idx = buttons.indexOf(selected);
    return days[idx] || days[0] || null;
  }

  function bindDayStripWeather() {
    if (dayStripClickBound) return;
    dayStripClickBound = true;
    document.addEventListener(
      "click",
      (ev) => {
        const btn = ev.target?.closest?.(".day-strip button");
        if (!btn) return;
        setTimeout(() => void syncDayWeather(true), 50);
        setTimeout(() => void syncDayWeather(true), 300);
      },
      true
    );
  }

  function expensesHost() {
    const money = document.querySelector(".money-stats");
    if (money?.parentElement) return money.parentElement;
    const cols = document.querySelector(".expense-columns");
    if (cols?.parentElement) return cols.parentElement;
    const heading = [...document.querySelectorAll("h2")].find((el) =>
      /spese di gruppo|spese/i.test((el.textContent || "").trim())
    );
    return heading?.closest("section") || heading?.parentElement?.parentElement || heading?.parentElement || null;
  }

  function parseFxAmount(raw) {
    const n = Number(String(raw || "").replace(/\s/g, "").replace(",", ".").replace(/[^\d.-]/g, ""));
    return Number.isFinite(n) ? n : null;
  }

  function formatFxAmount(n, code) {
    if (!Number.isFinite(n)) return "";
    const digits = code === "JPY" || code === "ISK" || code === "HUF" || n >= 1000 ? 0 : 2;
    return n.toLocaleString("it-IT", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  }

  function injectFxCalculator() {
    const auth = tripAuth();
    if (!auth) return;
    // Remove legacy itinerary FX / mega-block if still present.
    document.querySelectorAll(".pv-useful,.pv-fx-box").forEach((el) => el.remove());
    if (document.querySelector(".pv-fx-calc")) return;
    if (fxDoneKey === `${auth.id}:skip`) return;
    const host = expensesHost();
    if (!host) return;

    const box = document.createElement("div");
    box.className = "pv-fx-calc";
    box.id = "pv-fx-calc";
    box.innerHTML = `
      <div class="pv-block-title">Cambio</div>
      <div class="pv-block-meta" id="pv-fx-meta">Caricamento…</div>
      <div id="pv-fx-body"></div>
    `;
    const money = host.querySelector(".money-stats");
    const budget = host.querySelector(".pv-budget-box");
    const chart = host.querySelector(".pv-chart-box");
    if (budget) budget.insertAdjacentElement("afterend", box);
    else if (money) money.insertAdjacentElement("afterend", box);
    else if (chart) chart.insertAdjacentElement("beforebegin", box);
    else host.insertBefore(box, host.firstChild);
    void fillFxCalculator(box, auth.id);
  }

  function homeCurrencyOptionsHtml(selected) {
    const opts = [
      { code: "EUR", name: "Euro" },
      { code: "USD", name: "Dollaro USA" },
      { code: "GBP", name: "Sterlina" },
      { code: "CHF", name: "Franco svizzero" },
      { code: "CAD", name: "Dollaro canadese" },
      { code: "AUD", name: "Dollaro australiano" },
      { code: "JPY", name: "Yen" },
      { code: "SEK", name: "Corona svedese" },
      { code: "NOK", name: "Corona norvegese" },
      { code: "DKK", name: "Corona danese" },
      { code: "PLN", name: "Złoty" },
      { code: "CZK", name: "Corona ceca" },
      { code: "HUF", name: "Fiorino" },
      { code: "RON", name: "Leu" },
      { code: "TRY", name: "Lira turca" },
      { code: "BRL", name: "Real" },
      { code: "MXN", name: "Peso messicano" },
      { code: "INR", name: "Rupia indiana" },
      { code: "CNY", name: "Yuan" },
      { code: "KRW", name: "Won sudcoreano" },
      { code: "THB", name: "Baht" },
      { code: "SGD", name: "Dollaro di Singapore" },
      { code: "HKD", name: "Dollaro di Hong Kong" },
      { code: "NZD", name: "Dollaro NZ" },
      { code: "ZAR", name: "Rand" },
      { code: "ILS", name: "Shekel" },
      { code: "AED", name: "Dirham UAE" },
    ];
    const sel = String(selected || "EUR").toUpperCase();
    if (!opts.some((o) => o.code === sel)) opts.unshift({ code: sel, name: sel });
    return opts
      .map(
        (o) =>
          `<option value="${escapeHtml(o.code)}"${o.code === sel ? " selected" : ""}>${escapeHtml(
            o.name
          )} (${escapeHtml(o.code)})</option>`
      )
      .join("");
  }

  async function fillFxCalculator(box, tripKey) {
    const meta = box.querySelector("#pv-fx-meta");
    const body = box.querySelector("#pv-fx-body");
    try {
      const { data } = await loadTrip();
      const trip = data.trip;
      let home = homeCurrency();
      const localFx = await resolveTripLocalCurrency(trip);

      const renderHomePicker = () => {
        const pick = document.createElement("div");
        pick.className = "pv-fx-home-pick";
        pick.innerHTML = `
          <label for="pv-fx-home-currency">La tua valuta</label>
          <select id="pv-fx-home-currency" aria-label="Valuta di casa">${homeCurrencyOptionsHtml(
            home.code
          )}</select>
        `;
        const select = pick.querySelector("select");
        select.addEventListener("change", () => {
          const opt = select.selectedOptions[0];
          const code = select.value;
          const name = (opt?.textContent || code).replace(/\s*\([A-Z]{3}\)\s*$/, "").trim();
          setHomeCurrency(code, name);
          fxDoneKey = "";
          box.remove();
          injectFxCalculator();
          // Force expense form to rebuild with new home currency.
          document.querySelectorAll(".pv-expense-fx").forEach((el) => el.remove());
          const native = document.querySelector("label.field.pv-expense-amount-native-hidden");
          if (native) native.classList.remove("pv-expense-amount-native-hidden");
          void enhanceExpenseCurrencyField();
        });
        return pick;
      };

      body.innerHTML = "";
      body.appendChild(renderHomePicker());

      if (!localFx) {
        fxDoneKey = `${tripKey}:skip`;
        meta.textContent =
          "Valuta locale non riconosciuta: puoi comunque aggiungere spese nella tua valuta o in euro.";
        return;
      }

      if (localFx.code === home.code) {
        fxDoneKey = `${tripKey}:skip`;
        meta.textContent = `Destinazione in ${home.code}: nessun cambio necessario.`;
        return;
      }

      const fx = await fetchExchangeRate(home.code, localFx.code);
      const rate = Number(fx.rate);
      if (!Number.isFinite(rate) || rate <= 0) throw new Error("no-rate");

      const digits = rate >= 100 ? 0 : 2;
      meta.textContent = `${localFx.name} (${localFx.code}) rilevata per ${
        trip.destination || "la destinazione"
      }`;
      const rows = document.createElement("div");
      rows.innerHTML = `
        <p class="pv-fx-rate">1 ${escapeHtml(home.code)} = ${rate.toLocaleString("it-IT", {
          maximumFractionDigits: digits,
        })} ${escapeHtml(localFx.code)}</p>
        <div class="pv-fx-rows">
          <label class="pv-fx-row">
            <input type="text" inputmode="decimal" id="pv-fx-home" value="1" aria-label="Importo in ${escapeHtml(
              home.code
            )}" />
            <span class="code">${escapeHtml(home.code)}</span>
          </label>
          <label class="pv-fx-row">
            <input type="text" inputmode="decimal" id="pv-fx-local" aria-label="Importo in ${escapeHtml(
              localFx.code
            )}" />
            <span class="code">${escapeHtml(localFx.code)}</span>
          </label>
        </div>
      `;
      body.appendChild(rows);
      const homeInput = body.querySelector("#pv-fx-home");
      const localInput = body.querySelector("#pv-fx-local");
      let syncing = false;

      const setFromHome = (raw) => {
        const n = parseFxAmount(raw);
        if (n == null) {
          localInput.value = "";
          return;
        }
        localInput.value = formatFxAmount(n * rate, localFx.code);
      };
      const setFromLocal = (raw) => {
        const n = parseFxAmount(raw);
        if (n == null) {
          homeInput.value = "";
          return;
        }
        homeInput.value = formatFxAmount(n / rate, home.code);
      };

      setFromHome(homeInput.value);
      homeInput.addEventListener("input", () => {
        if (syncing) return;
        syncing = true;
        setFromHome(homeInput.value);
        syncing = false;
      });
      localInput.addEventListener("input", () => {
        if (syncing) return;
        syncing = true;
        setFromLocal(localInput.value);
        syncing = false;
      });
      fxDoneKey = `${tripKey}:ok`;
    } catch (err) {
      meta.textContent =
        err instanceof Error && err.message !== "no-rate"
          ? err.message
          : "Cambio non disponibile al momento.";
      body.innerHTML = "";
      fxDoneKey = "";
      // Drop empty shell so the next tick can retry after remount / transient errors.
      box.remove();
    }
  }

  async function fetchTripWeather(trip) {
    const key = `${trip.destination}|${trip.start}|${trip.end}`;
    if (weatherCache?.key === key) return weatherCache;

    const place = await geocodeDestination(trip.destination);
    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lng}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto&start_date=${encodeURIComponent(trip.start)}&end_date=${encodeURIComponent(trip.end)}`;
    let daily = null;
    let mode = "forecast";
    try {
      const res = await fetch(forecastUrl, { signal: AbortSignal.timeout(12000) });
      const json = await res.json();
      if (res.ok && json.daily?.time?.length) daily = json.daily;
      else throw new Error(json.reason || "forecast-range");
    } catch {
      mode = "climate";
      try {
        const climateUrl =
          `https://climate-api.open-meteo.com/v1/climate?latitude=${place.lat}&longitude=${place.lng}` +
          `&start_date=${encodeURIComponent(trip.start)}&end_date=${encodeURIComponent(trip.end)}` +
          `&models=EC_Earth3P_HR&daily=temperature_2m_mean,precipitation_sum`;
        const json = await fetch(climateUrl, { signal: AbortSignal.timeout(15000) }).then((r) => r.json());
        if (json.daily?.time?.length) daily = json.daily;
      } catch {
        daily = null;
      }
    }
    weatherCache = { key, mode, daily, destination: trip.destination };
    return weatherCache;
  }

  function renderDayWeatherCard(box, trip, dayIso, cache) {
    const meta = box.querySelector("#pv-weather-meta");
    const cardHost = box.querySelector("#pv-weather-day");
    if (!cache?.daily?.time?.length) {
      meta.textContent = "Meteo non disponibile per queste date.";
      cardHost.innerHTML = "";
      return;
    }
    const i = cache.daily.time.indexOf(dayIso);
    if (i < 0) {
      meta.textContent = "Nessuna previsione per questo giorno.";
      cardHost.innerHTML = "";
      return;
    }
    const titleEl = box.querySelector(".pv-block-title");
    meta.textContent =
      cache.mode === "forecast"
        ? `Previsione · ${formatDayIt(dayIso)}`
        : `Media climatica · ${formatDayIt(dayIso)}`;
    if (cache.mode === "forecast") {
      const code = cache.daily.weather_code?.[i];
      const tmax = cache.daily.temperature_2m_max?.[i];
      const tmin = cache.daily.temperature_2m_min?.[i];
      const rain = cache.daily.precipitation_probability_max?.[i];
      const sticker = weatherStickerFromCode(code);
      if (titleEl) {
        titleEl.innerHTML = `<span class="pv-weather-sticker" aria-hidden="true">${sticker}</span> Meteo`;
      }
      cardHost.innerHTML = `
        <div class="pv-weather-card">
          <span class="pv-weather-sticker" aria-hidden="true">${sticker}</span>
          <div class="pv-weather-copy">
            <strong>${escapeHtml(trip.destination)}</strong>
            <span class="cond">${escapeHtml(weatherLabel(code))}${rain != null ? ` · ${rain}% pioggia` : ""}</span>
            <span class="temp">${tmin != null && tmax != null ? `${Math.round(tmin)}°–${Math.round(tmax)}°` : "—"}</span>
          </div>
        </div>
      `;
    } else {
      const tmean = cache.daily.temperature_2m_mean?.[i];
      const precip = cache.daily.precipitation_sum?.[i];
      const sticker = weatherStickerFromClimate(tmean, precip);
      if (titleEl) {
        titleEl.innerHTML = `<span class="pv-weather-sticker" aria-hidden="true">${sticker}</span> Meteo`;
      }
      cardHost.innerHTML = `
        <div class="pv-weather-card">
          <span class="pv-weather-sticker" aria-hidden="true">${sticker}</span>
          <div class="pv-weather-copy">
            <strong>${escapeHtml(trip.destination)}</strong>
            <span class="cond">${precip != null ? `${Number(precip).toFixed(1)} mm tipici` : "Clima medio"}</span>
            <span class="temp">${tmean != null ? `~${Math.round(tmean)}°` : "—"}</span>
          </div>
        </div>
      `;
    }
  }

  function ensureWeatherSkeleton() {
    let box = document.querySelector(".pv-day-weather");
    if (box) {
      const host = itineraryHost();
      const strip = host?.querySelector(".day-strip");
      if (host && strip && box.compareDocumentPosition(strip) & Node.DOCUMENT_POSITION_FOLLOWING) {
        insertAfterDayStrip(box);
      }
      return box;
    }
    if (!document.querySelector(".day-strip")) return null;
    box = document.createElement("div");
    box.className = "pv-day-weather";
    box.id = "pv-day-weather";
    box.innerHTML = `
      <div class="pv-block-title"><span class="pv-weather-sticker" aria-hidden="true">🌡️</span> Meteo</div>
      <div class="pv-block-meta" id="pv-weather-meta">Caricamento…</div>
      <div id="pv-weather-day"></div>
    `;
    if (!insertAfterDayStrip(box)) {
      box.remove();
      return null;
    }
    return box;
  }

  async function syncDayWeather(fromClick = false) {
    if (!tripAuth()) return;
    bindDayStripWeather();
    if (!document.querySelector(".day-strip")) {
      document.querySelector(".pv-day-weather")?.remove();
      weatherShownForDay = null;
      return;
    }

    // Show meteo as soon as the day strip exists (selected day or first day) — no click wait.
    const selectedBtn =
      document.querySelector(".day-strip button.selected") ||
      document.querySelector(".day-strip button[aria-pressed='true']") ||
      document.querySelector(".day-strip button");
    if (!selectedBtn && !weatherShownForDay) return;

    const box = ensureWeatherSkeleton();
    if (!box) return;

    try {
      const { data } = await loadTrip();
      const trip = data.trip;
      const days = tripDays(trip);
      const dayIso = getSelectedDayIso(days);
      if (!dayIso) return;

      if (!fromClick && weatherShownForDay === dayIso && box.querySelector(".pv-weather-card")) {
        return;
      }

      weatherShownForDay = dayIso;
      const cache = await fetchTripWeather(trip);
      renderDayWeatherCard(box, trip, dayIso, cache);
    } catch (err) {
      const live = document.querySelector(".pv-day-weather");
      if (live) {
        const meta = live.querySelector("#pv-weather-meta");
        if (meta) meta.textContent = err instanceof Error ? err.message : "Meteo non disponibile.";
      }
    }
  }

  function injectLinksAfterNotes() {
    if (!tripAuth()) return;
    if (document.querySelector(".pv-links-box")) return;

    // Notes tab content: heading "Appunti di viaggio" + .notes-paper
    const notesHeading = [...document.querySelectorAll("h2")].find((el) =>
      /appunti di viaggio|^note$/i.test((el.textContent || "").trim())
    );
    const notesPaper = document.querySelector(".notes-paper");
    const anchor = notesPaper || notesHeading?.closest(".section-heading") || notesHeading;
    if (!anchor) return;

    const host = notesPaper?.parentElement || notesHeading?.closest("section") || notesHeading?.parentElement;
    if (!host) return;

    const box = document.createElement("div");
    box.className = "pv-links-box";
    box.id = "pv-links-box";
    box.innerHTML = `
      <div class="pv-block-title">Link e azioni</div>
      <div class="pv-action-list" id="pv-actions-list"></div>
      <p class="pv-status" id="pv-links-status"></p>
    `;
    if (notesPaper) notesPaper.insertAdjacentElement("afterend", box);
    else if (notesHeading?.closest(".section-heading")) {
      notesHeading.closest(".section-heading").insertAdjacentElement("afterend", box);
    } else {
      host.appendChild(box);
    }
    void fillLinksBox(box);
  }

  async function fillLinksBox(box) {
    const actionsEl = box.querySelector("#pv-actions-list");
    try {
      const { data } = await loadTrip();
      const trip = data.trip;
      const destQ = encodeURIComponent(trip.destination);
      actionsEl.innerHTML = `
        <a href="https://www.google.com/maps/search/?api=1&query=${destQ}" target="_blank" rel="noopener noreferrer"><span>Apri in Google Maps</span><span class="hint">mappa</span></a>
        <a href="https://it.wikivoyage.org/wiki/Special:Search?search=${destQ}" target="_blank" rel="noopener noreferrer"><span>Guida Wikivoyage</span><span class="hint">consigli</span></a>
        <a href="https://it.wikipedia.org/wiki/Special:Search?search=${destQ}" target="_blank" rel="noopener noreferrer"><span>Wikipedia</span><span class="hint">info</span></a>
        <a href="https://www.google.com/search?q=${encodeURIComponent(trip.destination + " emergenza numero")}" target="_blank" rel="noopener noreferrer"><span>Numeri utili</span><span class="hint">emergenze</span></a>
        <button type="button" id="pv-copy-day"><span>Copia riepilogo del giorno</span><span class="hint">testo</span></button>
        <button type="button" id="pv-copy-trip"><span>Copia riepilogo del viaggio</span><span class="hint">testo</span></button>
      `;
      box.querySelector("#pv-copy-day").onclick = () => void copyDaySummary(box);
      box.querySelector("#pv-copy-trip").onclick = () => void copyTripSummary(box);
    } catch (err) {
      const status = box.querySelector("#pv-links-status");
      if (status) status.textContent = err instanceof Error ? err.message : "Link non disponibili.";
    }
  }

  async function copyDaySummary(box) {
    const status = box.querySelector("#pv-links-status") || box.querySelector("#pv-useful-status");
    try {
      const { data } = await loadTrip();
      const trip = data.trip;
      const days = tripDays(trip);
      const day = getSelectedDayIso(days) || days[0] || "";
      const dayIndex = Math.max(0, days.indexOf(day));
      const stops = (trip.stops || []).filter((s) => !day || s.day === day);
      const lines = [
        `${trip.title} — ${trip.destination}`,
        day ? `Giorno ${dayIndex + 1} (${day})` : "Itinerario",
        ...stops.map((s, i) => `${i + 1}. ${s.time ? s.time + " · " : ""}${s.title}${s.address ? " — " + s.address : ""}`),
        stops.length ? "" : "(nessuna tappa)",
      ];
      await navigator.clipboard.writeText(lines.join("\n"));
      if (status) status.textContent = "Riepilogo giorno copiato.";
    } catch (err) {
      if (status) status.textContent = err instanceof Error ? err.message : "Copia non riuscita";
    }
  }

  async function copyTripSummary(box) {
    const status = box.querySelector("#pv-links-status") || box.querySelector("#pv-useful-status");
    try {
      const { data } = await loadTrip();
      const trip = data.trip;
      const days = tripDays(trip);
      const lines = [
        `${trip.title}`,
        `${trip.destination} · ${trip.start} → ${trip.end}`,
        trip.budget ? `Budget ${formatEuro(trip.budget)}` : "",
        "",
      ];
      for (let i = 0; i < days.length; i++) {
        const day = days[i];
        const stops = (trip.stops || []).filter((s) => s.day === day);
        lines.push(`Giorno ${i + 1} — ${day}`);
        if (!stops.length) lines.push("  (nessuna tappa)");
        for (const s of stops) lines.push(`  • ${s.time ? s.time + " " : ""}${s.title}`);
        lines.push("");
      }
      await navigator.clipboard.writeText(lines.filter((l, idx, arr) => l || arr[idx - 1]).join("\n").trim());
      if (status) status.textContent = "Riepilogo viaggio copiato.";
    } catch (err) {
      if (status) status.textContent = err instanceof Error ? err.message : "Copia non riuscita";
    }
  }

  function tripDaysFromDom() {
    // Prefer real day-strip labels ("Giorno N") — never the concatenated button textContent.
    const labels = [...document.querySelectorAll(".day-strip button > span:first-child")]
      .map((el) => (el.textContent || "").trim())
      .filter((t) => /^Giorno\s+\d+$/i.test(t));
    return [...new Set(labels)].slice(0, 31);
  }

  function normalizeStopDay(day, trip) {
    const v = String(day ?? "").trim();
    if (!v || v === "unscheduled") return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      if (Number.isNaN(Date.parse(`${v}T12:00:00Z`))) return "";
      const start = String(trip?.start || "").slice(0, 10);
      const end = String(trip?.end || "").slice(0, 10);
      // Out of trip range → "da decidere" (do not clamp onto day 1 / last day).
      if (/^\d{4}-\d{2}-\d{2}$/.test(start) && v < start) return "";
      if (/^\d{4}-\d{2}-\d{2}$/.test(end) && v > end) return "";
      return v;
    }
    // Legacy labels like "Giorno 1" → real ISO day on the trip.
    // Do NOT fall back to day 1: an unknown label stays "da decidere".
    const m = v.match(/giorno\s*(\d+)/i);
    if (m) {
      const days = tripDays(trip);
      const idx = Math.max(0, Number(m[1]) - 1);
      return days[idx] || "";
    }
    return "";
  }

  function stopNeedsDay(stop, trip) {
    const raw = String(stop?.day ?? "").trim();
    if (!raw || /^unscheduled$/i.test(raw)) return true;
    const days = tripDays(trip);
    // Itinerary matches with strict === on ISO days. Legacy labels ("Giorno 6")
    // or out-of-range dates look "assigned" to the SPA (`!day`) but never appear
    // on a day strip — count them as still to organize.
    if (days.length) return !days.includes(raw);
    return !/^\d{4}-\d{2}-\d{2}$/.test(raw);
  }

  function readOpenTripSync() {
    try {
      if (magicTripCache && !magicTripCache._draftOnly) return magicTripCache;
      const hash = String(location.hash || "");
      const id = decodeURIComponent((hash.match(/[#&?]trip=([^&]+)/) || [])[1] || "");
      if (!id) return null;
      const row = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")[id];
      return row?.trip || null;
    } catch {
      return null;
    }
  }

  function openTripSection(section) {
    const tabs = [...document.querySelectorAll('#root .main-tabs [role="tab"], #root [role="tab"]')];
    const tab =
      tabs.find((el) => (el.getAttribute("aria-controls") || "").includes(section)) ||
      tabs.find((el) => new RegExp(section, "i").test(el.textContent || "")) ||
      tabs.find((el) => new RegExp(section, "i").test(el.getAttribute("data-pv-section") || ""));
    if (tab) {
      tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
      tab.click();
      return;
    }
    if (section === "preventivo" && typeof window.__pvOpenPreventivo === "function") {
      window.__pvOpenPreventivo();
    }
  }

  function collectPrepGaps(trip) {
    const days = tripDays(trip);
    const stops = Array.isArray(trip.stops) ? trip.stops : [];
    const emptyDays = days
      .map((day, index) => ({
        day,
        index,
        label: `Giorno ${index + 1}`,
        when: formatDayShort(day),
      }))
      .filter((row) => !stops.some((s) => String(s.day || "") === row.day));

    const unscheduled = stops.filter((s) => stopNeedsDay(s, trip));
    const noAddress = stops.filter((s) => !String(s.address || "").trim());
    const checklist = Array.isArray(trip.checklist) ? trip.checklist : [];
    const packingDone = checklist.filter((c) => c && c.done).length;
    const packingOpen = checklist.length - packingDone;
    const bookings = Array.isArray(trip.bookings) ? trip.bookings : [];
    const expenses = Array.isArray(trip.expenses) ? trip.expenses : [];
    const members = Array.isArray(trip.members) ? trip.members : [];
    const budget = Number(trip.budget) || 0;
    const notes = String(trip.notes || "").trim();

    const prep = [];
    if (unscheduled.length) {
      prep.push({
        id: "unscheduled",
        title:
          unscheduled.length === 1
            ? "1 tappa senza giorno"
            : `${unscheduled.length} tappe senza giorno`,
        detail: "Assegnale a un giorno dell’itinerario",
        section: "itinerary",
      });
    }
    if (noAddress.length) {
      prep.push({
        id: "address",
        title:
          noAddress.length === 1
            ? "1 tappa senza indirizzo"
            : `${noAddress.length} tappe senza indirizzo`,
        detail: "Serve per mappe e indicazioni",
        section: "itinerary",
      });
    }
    if (!checklist.length) {
      prep.push({
        id: "packing-empty",
        title: "Valigia ancora vuota",
        detail: "Aggiungi le cose da portare",
        section: "packing",
      });
    } else if (packingOpen > 0) {
      prep.push({
        id: "packing-open",
        title:
          packingOpen === 1 ? "1 voce in valigia da fare" : `${packingOpen} voci in valigia da fare`,
        detail: `${packingDone}/${checklist.length} già spuntate`,
        section: "packing",
      });
    }
    if (!bookings.length) {
      prep.push({
        id: "bookings",
        title: "Nessuna prenotazione salvata",
        detail: "Volo, hotel o trasferimenti",
        section: "bookings",
      });
    }
    if (budget <= 0) {
      prep.push({
        id: "budget",
        title: "Budget non impostato",
        detail: "Utile per spese e preventivo",
        section: "expenses",
      });
    } else if (!expenses.length) {
      prep.push({
        id: "expenses",
        title: "Nessuna spesa registrata",
        detail: "Puoi iniziare quando vuoi",
        section: "expenses",
      });
    }
    if (members.length < 2) {
      prep.push({
        id: "members",
        title: "Compagni di viaggio da aggiungere",
        detail: "Per condividere e dividere le spese",
        section: "settings",
      });
    }
    if (!notes) {
      prep.push({
        id: "notes",
        title: "Note di viaggio vuote",
        detail: "Promemoria utili per tutti",
        section: "notes",
      });
    }

    return { emptyDays, prep, total: emptyDays.length + prep.length };
  }

  function refreshOrganizeOverviewCard() {
    const card = document.querySelector("#root section.saved-card, #root .saved-card");
    if (!card) return;
    const trip = readOpenTripSync();
    if (!trip) return;
    const gaps = collectPrepGaps(trip);
    const sig = [
      gaps.total,
      gaps.emptyDays.map((d) => d.day).join(","),
      gaps.prep.map((p) => p.id).join(","),
    ].join("|");
    if (card.dataset.pvOrgSig === sig) return;
    card.dataset.pvOrgSig = sig;
    card.classList.add("pv-org-card");

    const heading = card.querySelector(".sub-heading h3");
    if (heading) heading.textContent = "Ancora da preparare";

    const countEl = card.querySelector(".round-count");
    if (countEl) countEl.textContent = String(gaps.total);

    card
      .querySelectorAll(".saved-place, .small-note, .pv-org-note, .pv-org-block, .pv-org-empty")
      .forEach((el) => el.remove());

    if (!gaps.total) {
      const note = document.createElement("p");
      note.className = "pv-org-empty";
      note.textContent = "Itinerario e preparazione sono a posto: nessun giorno vuoto e niente di urgente in sospeso.";
      card.appendChild(note);
      return;
    }

    if (gaps.emptyDays.length) {
      const block = document.createElement("div");
      block.className = "pv-org-block";
      block.innerHTML = `<p class="pv-org-label">Giorni senza tappe</p>`;
      const list = document.createElement("div");
      list.className = "pv-org-list";
      for (const row of gaps.emptyDays.slice(0, 6)) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pv-org-item";
        btn.innerHTML = `<span aria-hidden="true">📅</span><span><strong>${escapeHtml(
          row.label
        )}</strong><small>${escapeHtml(row.when)} · nessuna tappa</small></span>`;
        btn.addEventListener("click", () => openTripSection("itinerary"));
        list.appendChild(btn);
      }
      if (gaps.emptyDays.length > 6) {
        const more = document.createElement("p");
        more.className = "small-note pv-org-note";
        more.textContent = `Altri ${gaps.emptyDays.length - 6} giorni senza tappe.`;
        list.appendChild(more);
      }
      block.appendChild(list);
      card.appendChild(block);
    }

    if (gaps.prep.length) {
      const block = document.createElement("div");
      block.className = "pv-org-block";
      block.innerHTML = `<p class="pv-org-label">Manca nella preparazione</p>`;
      const list = document.createElement("div");
      list.className = "pv-org-list";
      for (const item of gaps.prep.slice(0, 6)) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pv-org-item";
        btn.innerHTML = `<span aria-hidden="true">✓</span><span><strong>${escapeHtml(
          item.title
        )}</strong><small>${escapeHtml(item.detail)}</small></span>`;
        btn.addEventListener("click", () => openTripSection(item.section));
        list.appendChild(btn);
      }
      block.appendChild(list);
      card.appendChild(block);
    }
  }

  function normalizeStopsInTrip(trip) {
    let changed = 0;
    trip.stops = Array.isArray(trip.stops) ? trip.stops : [];
    for (const stop of trip.stops) {
      const day = normalizeStopDay(stop.day, trip);
      if (day !== String(stop.day ?? "")) {
        stop.day = day;
        changed += 1;
      } else {
        stop.day = day;
      }
      const cat = normalizeStopCategory(stop.category);
      if (cat !== stop.category) {
        stop.category = cat;
        changed += 1;
      }
      if (stop.time == null) {
        stop.time = "";
        changed += 1;
      }
      if (stop.address == null) {
        stop.address = "";
        changed += 1;
      }
      if (stop.notes == null) {
        stop.notes = "";
        changed += 1;
      }
      if (stop.lat === undefined) {
        stop.lat = null;
        changed += 1;
      }
      if (stop.lng === undefined) {
        stop.lng = null;
        changed += 1;
      }
      if ((stop.lat == null) !== (stop.lng == null)) {
        stop.lat = null;
        stop.lng = null;
        changed += 1;
      }
    }
    return changed;
  }

  async function repairInvalidStopCategories() {
    if (!tripAuth()) return;
    if (document.documentElement.dataset.pvStopRepair === "1") return;
    document.documentElement.dataset.pvStopRepair = "pending";
    try {
      const { auth, data } = await loadTrip();
      const trip = structuredClone(data.trip);
      if (!Array.isArray(trip.stops) || !trip.stops.length) {
        document.documentElement.dataset.pvStopRepair = "1";
        document.documentElement.dataset.pvCatRepair = "1";
        return;
      }
      const changed = normalizeStopsInTrip(trip);
      document.documentElement.dataset.pvStopRepair = "1";
      document.documentElement.dataset.pvCatRepair = "1";
      if (!changed) return;
      await saveTrip(auth, trip, data.revision);
      setTimeout(() => location.reload(), 280);
    } catch {
      document.documentElement.dataset.pvStopRepair = "1";
      document.documentElement.dataset.pvCatRepair = "1";
    }
  }

  function relabelInvalidDateBadges() {
    for (const badge of document.querySelectorAll(".stop-footer .badge, article.stop-card .badge")) {
      if (!/invalid\s*date/i.test(badge.textContent || "")) continue;
      badge.textContent = "Giorno da impostare";
      badge.title = "La data della tappa non era valida: scegli un giorno o Da decidere.";
    }
  }

  function bindForceDeleteStop() {
    if (document.documentElement.dataset.pvForceDel === "1") return;
    document.documentElement.dataset.pvForceDel = "1";
    document.addEventListener(
      "click",
      (ev) => {
        const btn = ev.target?.closest?.("button");
        if (!btn) return;
        if ((btn.textContent || "").replace(/\s+/g, " ").trim() !== "Elimina") return;
        let root = btn.parentElement;
        for (let i = 0; i < 8 && root; i += 1, root = root.parentElement) {
          const text = root.textContent || "";
          if (/La voce verrà rimossa/i.test(text) && /Eliminare/i.test(text)) break;
        }
        if (!root || !/La voce verrà rimossa/i.test(root.textContent || "")) return;
        const titleMatch = (root.textContent || "").match(/Eliminare\s+(.+?)\s*\?/);
        const stopTitle = (titleMatch?.[1] || "").trim();
        if (!stopTitle || !tripAuth()) return;
        // Bypass React Zod save (fails on legacy "Giorno N" / missing fields with "Required").
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        void (async () => {
          try {
            const { auth, data } = await loadTrip({ force: true });
            const trip = structuredClone(data.trip);
            const before = (trip.stops || []).length;
            trip.stops = (trip.stops || []).filter((s) => String(s.title || "").trim() !== stopTitle);
            if (trip.stops.length === before) {
              throw new Error("Tappa non trovata");
            }
            normalizeStopsInTrip(trip);
            await saveTrip(auth, trip, data.revision);
            location.reload();
          } catch (err) {
            alert(err instanceof Error ? err.message : "Eliminazione non riuscita");
          }
        })();
      },
      true
    );
  }

  function extractStopImage(stop) {
    const notes = String(stop?.notes || "");
    const m = notes.match(/Foto:\s*(https?:\/\/\S+)/i) || notes.match(/(https?:\/\/\S+\.(?:jpe?g|png|webp)(?:\?\S*)?)/i);
    if (m && isUsablePlacePhoto(m[1])) return m[1];
    return placeImageUrl(stop);
  }

  function extractStopLinks(stop) {
    const notes = String(stop?.notes || "");
    const links = [];
    const ta = notes.match(/https?:\/\/(?:www\.)?tripadvisor\.[^\s]+/i);
    if (ta) links.push({ label: "TripAdvisor", href: ta[0] });
    if (stop?.address) {
      links.push({
        label: "Mappe",
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.address || stop.title)}`,
      });
    } else if (stop?.lat != null && stop?.lng != null) {
      links.push({
        label: "Mappe",
        href: `https://www.openstreetmap.org/?mlat=${stop.lat}&mlon=${stop.lng}#map=15/${stop.lat}/${stop.lng}`,
      });
    }
    return links;
  }

  function normalizeStopTime(raw) {
    const t = String(raw || "").trim();
    if (!t) return "";
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : "";
  }

  function syncStopTimePill(card, time) {
    const value = normalizeStopTime(time);
    const pills = [...card.querySelectorAll(".time-pill")];
    if (!value) {
      pills.forEach((el) => el.remove());
      return;
    }
    // Keep a single display pill — duplicates looked like a double "09:10".
    const pill = pills[0] || document.createElement("span");
    pills.slice(1).forEach((el) => el.remove());
    if (!pill.classList.contains("time-pill")) pill.className = "time-pill";
    if (!pill.isConnected) {
      const row = card.querySelector(".stop-body .row-between");
      if (row) {
        // Prefer after the title block, before inline action icons.
        const actions = row.querySelector(".inline-actions");
        if (actions) row.insertBefore(pill, actions);
        else row.appendChild(pill);
      } else {
        card.querySelector("h3")?.insertAdjacentElement("beforebegin", pill);
      }
    }
    pill.textContent = value;
  }

  async function swapStopOrder(stopId, delta) {
    const latest = await loadTrip({ force: true });
    const nextTrip = structuredClone(latest.data.trip);
    const stops = nextTrip.stops || [];
    const idx = stops.findIndex((s) => s.id === stopId);
    if (idx < 0) return false;
    const day = stops[idx].day || "";
    const sameDay = stops
      .map((s, i) => ({ s, i }))
      .filter((x) => (x.s.day || "") === day);
    const pos = sameDay.findIndex((x) => x.i === idx);
    const neighbor = sameDay[pos + delta];
    if (!neighbor) return false;
    const j = neighbor.i;
    const tmp = stops[idx];
    stops[idx] = stops[j];
    stops[j] = tmp;
    await saveTrip(latest.auth, nextTrip, latest.data.revision);
    remountTripSection(latest.auth, "itinerary");
    return true;
  }

  async function sortDayStopsByTime(dayIso) {
    const latest = await loadTrip({ force: true });
    const nextTrip = structuredClone(latest.data.trip);
    const stops = nextTrip.stops || [];
    const dayIndexes = stops
      .map((s, i) => i)
      .filter((i) => (stops[i].day || "") === (dayIso || ""));
    if (dayIndexes.length < 2) return false;
    const first = Math.min(...dayIndexes);
    const without = stops.filter((s) => (s.day || "") !== (dayIso || ""));
    const dayStops = stops
      .filter((s) => (s.day || "") === (dayIso || ""))
      .sort((a, b) => {
        const ta = normalizeStopTime(a.time) || "99:99";
        const tb = normalizeStopTime(b.time) || "99:99";
        return ta.localeCompare(tb);
      });
    nextTrip.stops = [...without.slice(0, first), ...dayStops, ...without.slice(first)];
    await saveTrip(latest.auth, nextTrip, latest.data.revision);
    remountTripSection(latest.auth, "itinerary");
    return true;
  }

  function ensureDayOrderTools(list, trip) {
    const heading = list.previousElementSibling?.classList?.contains("day-heading")
      ? list.previousElementSibling
      : list.parentElement?.querySelector(":scope > .day-heading");
    if (!heading || heading.querySelector(".pv-day-order-tools")) return;
    const dayIso =
      [...list.querySelectorAll("article.stop-card")].map((card) => {
        const title = card.querySelector("h3")?.textContent?.trim() || "";
        return findStopByTitle(trip, title)?.day || "";
      }).find(Boolean) || "";
    if (!dayIso) return;
    const tools = document.createElement("div");
    tools.className = "pv-day-order-tools";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Ordina per orario";
    btn.title = "Riordina le tappe di questo giorno in base all’orario";
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        await sortDayStopsByTime(dayIso);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Ordinamento non riuscito");
        btn.disabled = false;
      }
    };
    tools.appendChild(btn);
    heading.insertAdjacentElement("afterend", tools);
  }

  async function enhanceItineraryStops() {
    if (!tripAuth()) return;
    const list = document.querySelector(".stops-list");
    if (!list) return;
    const cards = [...list.querySelectorAll("article.stop-card")];
    if (!cards.length) return;
    let auth;
    let data;
    try {
      ({ auth, data } = await loadTrip());
    } catch {
      return;
    }
    const trip = structuredClone(data.trip);
    const days = tripDays(trip);
    let dirty = false;
    ensureDayOrderTools(list, trip);

    const geocodeFail = (window.__pvGeocodeFail ||= new Set());
    const imageFail = (window.__pvStopImageFail ||= new Set());
    // Geocode only from Indirizzo — never from the stop title.
    const needsCoords = (trip.stops || []).filter(
      (stop) =>
        (stop.lat == null || stop.lng == null) &&
        String(stop.address || "").trim().length >= 2 &&
        !geocodeFail.has(stop.id)
    );
    if (needsCoords.length) {
      const empty = document.querySelector(".map-card .map-empty p, .map-empty p");
      if (empty && !empty.dataset.pvGeocoding) {
        empty.dataset.pvGeocoding = "1";
        empty.textContent = "Cerco i luoghi delle tappe sulla mappa…";
      }
      let filled = 0;
      for (const stop of needsCoords) {
        const query = String(stop.address || "").trim();
        const place = await geocodePlace(
          trip.destination ? `${query}, ${trip.destination}` : query
        );
        if (!place) {
          geocodeFail.add(stop.id);
          continue;
        }
        stop.lat = place.lat;
        stop.lng = place.lng;
        dirty = true;
        filled += 1;
      }
      if (filled) {
        try {
          await saveTrip(auth, trip, data.revision);
          remountTripSection(auth, "itinerary");
          return;
        } catch {
          /* keep enhancing cards even if persist failed */
        }
      }
    }

    for (const card of cards) {
      const title = card.querySelector("h3")?.textContent?.trim() || "";
      const stop = findStopByTitle(trip, title);
      if (!stop) continue;
      card.classList.add("pv-stop-enhanced");
      if (stop.id) card.dataset.pvStopId = stop.id;
      const cat = normalizeStopCategory(stop.category);
      card.dataset.pvStopCat = cat;
      syncStopTimePill(card, stop.time);

      let media = card.querySelector(".pv-stop-media");
      if (!media) {
        media = document.createElement("div");
        media.className = "pv-stop-media";
        const initialSrc = extractStopImage(stop);
        const safeSrc = isUsablePlacePhoto(initialSrc)
          ? initialSrc
          : placeImageUrl({ address: stop.address, title: stop.title });
        media.innerHTML = `<img src="${escapeHtml(safeSrc)}" alt="" loading="lazy" />`;
        const symbol = card.querySelector(".stop-symbol");
        if (symbol) symbol.insertAdjacentElement("afterend", media);
        else card.insertBefore(media, card.firstChild);
      }

      const addrKey = String(stop.address || "").trim();
      const imgEl = media.querySelector("img");
      const currentSrc = imgEl?.currentSrc || imgEl?.src || extractStopImage(stop) || "";
      const hasBadPhoto = !isUsablePlacePhoto(currentSrc);
      const needsAddressImage =
        addrKey.length >= 2 &&
        (media.dataset.pvAddr !== addrKey || hasBadPhoto) &&
        !imageFail.has(`${stop.id}::${addrKey}`);
      if (needsAddressImage) {
        const photo = await fetchStopPlaceImage(addrKey, trip.destination);
        if (photo && isUsablePlacePhoto(photo)) {
          stop.notes = upsertFotoNote(stop.notes, photo);
          if (imgEl) imgEl.src = photo;
          media.dataset.pvAddr = addrKey;
          dirty = true;
        } else {
          imageFail.add(`${stop.id}::${addrKey}`);
          media.dataset.pvAddr = addrKey;
          if (hasBadPhoto && imgEl) {
            imgEl.src = placeImageUrl({ address: stop.address, title: stop.title });
          }
        }
      }

      let sticker = media.querySelector(".pv-stop-sticker");
      const emoji = stopCategorySticker(cat);
      if (!sticker) {
        sticker = document.createElement("span");
        sticker.className = "pv-stop-sticker";
        sticker.setAttribute("aria-hidden", "true");
        media.appendChild(sticker);
      }
      if (sticker.dataset.cat !== cat) {
        sticker.dataset.cat = cat;
        sticker.textContent = emoji;
        sticker.title = cat;
      }

      // Never show raw Foto:/URL lines — photo lives in the thumbnail only.
      scrubStopFotoNotes(card);
      ensureStopMiniMap(card);

      let extras = card.querySelector(".pv-stop-extras");
      if (!extras) {
        extras = document.createElement("div");
        extras.className = "pv-stop-extras";
        const body = card.querySelector(".stop-body") || card;
        body.appendChild(extras);
      }

      // Replace the old always-visible "Giorno N · …" select with a clear "Sposta al" control.
      const legacyDay = extras.querySelector("select[data-pv-day]");
      if (legacyDay && !legacyDay.closest(".pv-stop-move")) {
        legacyDay.closest("label")?.remove();
        legacyDay.remove();
      }
      if (!extras.querySelector(".pv-stop-move")) {
        const move = document.createElement("div");
        move.className = "pv-stop-move";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "Sposta al";
        btn.setAttribute("aria-hidden", "true");
        btn.tabIndex = -1;
        const select = document.createElement("select");
        select.dataset.pvDay = stop.id;
        select.setAttribute("aria-label", "Sposta a un altro giorno");
        const current = stop.day || "";
        const options = [
          `<option value="" disabled selected>Sposta al…</option>`,
          `<option value="">Da decidere</option>`,
          ...days.map((d, i) => {
            if (d === current) return "";
            return `<option value="${escapeHtml(d)}">Giorno ${i + 1} · ${escapeHtml(formatDayShort(d))}</option>`;
          }),
        ].filter(Boolean);
        select.innerHTML = options.join("");
        select.onchange = async () => {
          const nextDay = select.value;
          select.selectedIndex = 0;
          try {
            const latest = await loadTrip({ force: true });
            const nextTrip = structuredClone(latest.data.trip);
            const target = (nextTrip.stops || []).find((s) => s.id === stop.id) || findStopByTitle(nextTrip, title);
            if (!target) return;
            target.day = nextDay || "";
            target.category = normalizeStopCategory(target.category);
            await saveTrip(latest.auth, nextTrip, latest.data.revision);
            remountTripSection(latest.auth, "itinerary");
          } catch (err) {
            alert(err instanceof Error ? err.message : "Spostamento non riuscito");
          }
        };
        move.append(btn, select);
        extras.appendChild(move);
      }

      if (!extras.querySelector("input[data-pv-time]")) {
        const label = document.createElement("label");
        label.innerHTML = `<span>Orario</span>`;
        const input = document.createElement("input");
        input.type = "time";
        input.dataset.pvTime = stop.id;
        input.setAttribute("aria-label", "Orario della tappa");
        input.value = normalizeStopTime(stop.time);
        const persistTime = async () => {
          try {
            const latest = await loadTrip({ force: true });
            const nextTrip = structuredClone(latest.data.trip);
            const target = (nextTrip.stops || []).find((s) => s.id === stop.id) || findStopByTitle(nextTrip, title);
            if (!target) return;
            target.time = normalizeStopTime(input.value);
            target.category = normalizeStopCategory(target.category);
            await saveTrip(latest.auth, nextTrip, latest.data.revision);
            syncStopTimePill(card, target.time);
            input.blur();
          } catch (err) {
            alert(err instanceof Error ? err.message : "Orario non salvato");
          }
        };
        input.onchange = () => void persistTime();
        label.appendChild(input);
        extras.appendChild(label);
      }

      // Card already has ↑/↓ icon actions — drop the redundant Prima/Dopo row.
      extras.querySelector(".pv-stop-order")?.remove();

      if (!extras.querySelector(".pv-stop-links")) {
        const links = extractStopLinks(stop);
        if (links.length) {
          const wrap = document.createElement("div");
          wrap.className = "pv-stop-links";
          wrap.innerHTML = links
            .map(
              (l) =>
                `<a href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
            )
            .join("");
          extras.appendChild(wrap);
        }
      }

      const normalized = normalizeStopCategory(stop.category);
      if (normalized !== stop.category) {
        stop.category = normalized;
        dirty = true;
      }
    }

    if (dirty) {
      try {
        await saveTrip(auth, trip, data.revision);
      } catch {
        /* ignore */
      }
    }

    // Keep the itinerary side map in sync with geocoded stops.
    if ((trip.stops || []).some((s) => s.lat != null && s.lng != null)) {
      void pushColoredMapPoints();
    } else {
      const empty = document.querySelector(".map-card .map-empty p, .map-empty p");
      if (empty && !empty.dataset.pvGeocodeDone) {
        empty.dataset.pvGeocodeDone = "1";
        empty.textContent =
          "Aggiungi un indirizzo alle tappe: così compare la cartina dell'itinerario.";
      }
    }
  }

  // Enrich map postMessage with day colors by patching postMessage calls.
  window.addEventListener("message", (event) => {
    if (event.data?.type === "viavia-ready") {
      void pushColoredMapPoints();
    }
  });

  async function pushColoredMapPoints(selectedId = null) {
    const iframe = document.querySelector(
      '.map-card iframe[src*="map.html"], iframe.travel-map, iframe[src*="map.html"]'
    );
    if (!iframe?.contentWindow || !tripAuth()) return;
    try {
      const { data } = await loadTrip();
      const days = tripDays(data.trip);
      const dayIndex = Object.fromEntries(days.map((d, i) => [d, i]));
      const points = (data.trip.stops || [])
        .filter((s) => s.lat != null && s.lng != null)
        .map((s) => ({
          id: s.id,
          title: s.title,
          lat: s.lat,
          lng: s.lng,
          color: DAY_COLORS[(dayIndex[s.day] ?? days.length) % DAY_COLORS.length],
          day: s.day || "",
        }));
      const selected =
        selectedId ||
        overviewFocusStopId ||
        (points.length === 1 ? points[0].id : null);
      iframe.contentWindow.postMessage(
        {
          type: "viavia-map",
          points,
          selected,
          pick: false,
          destination: data.trip.destination || data.trip.title || "",
        },
        location.origin
      );
      // Leaflet needs a size refresh after the iframe becomes full-bleed.
      setTimeout(() => {
        try {
          iframe.contentWindow.postMessage({ type: "viavia-map-resize" }, location.origin);
        } catch {
          /* ignore */
        }
      }, 80);
    } catch {
      /* ignore */
    }
  }

  /** Settlement currency for shared expenses (React schema is always EUR cents). */
  const SETTLEMENT_CURRENCY = "EUR";

  let expenseFxState = {
    entryCode: "EUR",
    localCode: "EUR",
    homeCode: "EUR",
    localName: "Euro",
    homeName: "Euro",
    /** local units per 1 home */
    rateLocalPerHome: 1,
    /** local units per 1 EUR */
    rateLocalPerEur: 1,
    rateDate: null,
    lastLocal: null,
    lastHome: null,
  };
  Object.defineProperty(window, "__pvExpenseFxState", {
    get: () => expenseFxState,
    configurable: true,
  });
  window.__pvSetExpenseFxRate = function setExpenseFxRate(rate, day) {
    if (!Number.isFinite(rate) || rate <= 0) return;
    expenseFxState.rateLocalPerEur = rate;
    expenseFxState.rateDate = day || expenseFxState.rateDate;
    // Keep home rate roughly aligned when home is EUR.
    if (expenseFxState.homeCode === "EUR") expenseFxState.rateLocalPerHome = rate;
  };

  function setNativeInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (setter) setter.call(input, value);
    else input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function findExpenseAmountLabel() {
    return [...document.querySelectorAll("label.field")].find((label) => {
      const span = label.querySelector(":scope > span");
      return span && /^Totale in/i.test((span.textContent || "").trim());
    });
  }

  async function enhanceExpenseCurrencyField() {
    const amountLabel = findExpenseAmountLabel();
    if (!amountLabel) return;

    const auth = tripAuth();
    if (!auth) return;

    const host = amountLabel.closest(".form-grid") || amountLabel.parentElement;
    if (!host) return;
    if (host.querySelector(".pv-expense-fx")) return;

    let localFx = null;
    let home = homeCurrency();
    let rateLocalPerHome = 1;
    let rateLocalPerEur = 1;
    let tripDest = "";

    try {
      const { data } = await loadTrip();
      tripDest = data.trip?.destination || data.trip?.title || "";
      localFx = await resolveTripLocalCurrency(data.trip);
      home = homeCurrency();
      if (localFx) {
        if (localFx.code === home.code) {
          rateLocalPerHome = 1;
        } else {
          const fxHome = await fetchExchangeRate(home.code, localFx.code);
          rateLocalPerHome = Number(fxHome.rate);
        }
        if (localFx.code === SETTLEMENT_CURRENCY) {
          rateLocalPerEur = 1;
        } else {
          const fxEur = await fetchExchangeRate(SETTLEMENT_CURRENCY, localFx.code);
          rateLocalPerEur = Number(fxEur.rate);
        }
        if (!Number.isFinite(rateLocalPerHome) || rateLocalPerHome <= 0) localFx = null;
        if (!Number.isFinite(rateLocalPerEur) || rateLocalPerEur <= 0) localFx = null;
      }
    } catch {
      localFx = null;
    }

    // Re-check after await — React may have remounted.
    if (host.querySelector(".pv-expense-fx")) return;
    if (!document.contains(amountLabel)) return;

    const nativeInput = amountLabel.querySelector("input");
    if (!nativeInput) return;

    // Euro destination + euro home: keep native field.
    if (!localFx || (localFx.code === SETTLEMENT_CURRENCY && home.code === SETTLEMENT_CURRENCY)) {
      const tip = document.createElement("div");
      tip.className = "field pv-expense-fx";
      tip.innerHTML = `<p class="pv-expense-fx-hint">Importi in euro · saldo condiviso in euro.</p>`;
      amountLabel.insertAdjacentElement("afterend", tip);
      expenseFxState = {
        entryCode: SETTLEMENT_CURRENCY,
        localCode: SETTLEMENT_CURRENCY,
        homeCode: SETTLEMENT_CURRENCY,
        localName: "Euro",
        homeName: "Euro",
        rateLocalPerHome: 1,
        rateLocalPerEur: 1,
        lastLocal: null,
        lastHome: null,
      };
      return;
    }

    amountLabel.classList.add("pv-expense-amount-native-hidden");
    amountLabel.setAttribute("aria-hidden", "true");

    const sameLocalHome = localFx.code === home.code;
    const box = document.createElement("div");
    box.className = "field pv-expense-fx";
    const spendOptions = [];
    spendOptions.push(
      `<option value="${escapeHtml(localFx.code)}" selected>${escapeHtml(localFx.name)} (${escapeHtml(
        localFx.code
      )}) · posto</option>`
    );
    if (!sameLocalHome) {
      spendOptions.push(
        `<option value="${escapeHtml(home.code)}">${escapeHtml(home.name)} (${escapeHtml(
          home.code
        )}) · tua</option>`
      );
    }
    if (SETTLEMENT_CURRENCY !== localFx.code && SETTLEMENT_CURRENCY !== home.code) {
      spendOptions.push(`<option value="EUR">Euro (EUR) · condiviso</option>`);
    }

    const homeRow = sameLocalHome
      ? `
        <label class="pv-expense-fx-row">
          <input type="text" inputmode="decimal" id="pv-expense-home" autocomplete="off" aria-label="Importo in euro" readonly />
          <span class="code">EUR</span>
        </label>`
      : `
        <label class="pv-expense-fx-row">
          <input type="text" inputmode="decimal" id="pv-expense-home" autocomplete="off" aria-label="Importo in ${escapeHtml(
            home.code
          )}" />
          <span class="code">${escapeHtml(home.code)}</span>
        </label>`;

    box.innerHTML = `
      <span>Importo della spesa</span>
      <p class="pv-expense-fx-meta" id="pv-expense-fx-detect">
        Valuta del posto: <strong>${escapeHtml(localFx.name)} (${escapeHtml(localFx.code)})</strong>${
          tripDest ? ` · ${escapeHtml(tripDest)}` : ""
        }
      </p>
      <label class="pv-expense-fx-meta" for="pv-expense-entry-currency" style="display:block;margin:0">
        Inserisci in
      </label>
      <select id="pv-expense-entry-currency" aria-label="Valuta di inserimento">${spendOptions.join(
        ""
      )}</select>
      <div class="pv-expense-fx-rows" id="pv-expense-fx-rows">
        <label class="pv-expense-fx-row">
          <input type="text" inputmode="decimal" id="pv-expense-local" autocomplete="off" aria-label="Importo in ${escapeHtml(
            localFx.code
          )}" />
          <span class="code">${escapeHtml(localFx.code)}</span>
        </label>
        ${homeRow}
      </div>
      <p class="pv-expense-fx-hint" id="pv-expense-fx-hint"></p>
    `;
    amountLabel.insertAdjacentElement("afterend", box);

    const entrySelect = box.querySelector("#pv-expense-entry-currency");
    const localInput = box.querySelector("#pv-expense-local");
    const homeInput = box.querySelector("#pv-expense-home");
    const hint = box.querySelector("#pv-expense-fx-hint");
    // Second row shows home currency, or EUR mirror when home === local.
    const mirrorCode = sameLocalHome ? SETTLEMENT_CURRENCY : home.code;
    const rateDigits =
      (sameLocalHome ? rateLocalPerEur : rateLocalPerHome) >= 100 ? 0 : 2;

    expenseFxState = {
      entryCode: localFx.code,
      localCode: localFx.code,
      homeCode: home.code,
      localName: localFx.name,
      homeName: home.name,
      rateLocalPerHome,
      rateLocalPerEur,
      lastLocal: null,
      lastHome: null,
    };

    let syncing = false;

    const eurFromLocal = (localAmt) =>
      localFx.code === SETTLEMENT_CURRENCY ? localAmt : localAmt / rateLocalPerEur;
    const homeFromLocal = (localAmt) => {
      if (sameLocalHome) return eurFromLocal(localAmt);
      return localFx.code === home.code ? localAmt : localAmt / rateLocalPerHome;
    };
    const localFromHome = (homeAmt) => {
      if (sameLocalHome) {
        return localFx.code === SETTLEMENT_CURRENCY ? homeAmt : homeAmt * rateLocalPerEur;
      }
      return localFx.code === home.code ? homeAmt : homeAmt * rateLocalPerHome;
    };

    const writeNativeEur = (localAmt) => {
      if (localAmt == null || !Number.isFinite(localAmt)) {
        setNativeInputValue(nativeInput, "");
        return;
      }
      const eur = Math.round(eurFromLocal(localAmt) * 100) / 100;
      setNativeInputValue(nativeInput, String(eur));
    };

    const refreshHint = (localAmt) => {
      const quoteCode = sameLocalHome ? SETTLEMENT_CURRENCY : home.code;
      const quoteRate = sameLocalHome ? rateLocalPerEur : rateLocalPerHome;
      const rateTxt =
        localFx.code === quoteCode
          ? `Valuta ${localFx.code}`
          : `1 ${quoteCode} = ${quoteRate.toLocaleString("it-IT", {
              maximumFractionDigits: rateDigits,
            })} ${localFx.code}`;
      if (localAmt == null) {
        hint.textContent = `${rateTxt} · al salvataggio convertiamo in euro per i saldi di gruppo.`;
        return;
      }
      const eur = eurFromLocal(localAmt);
      hint.textContent = `${rateTxt} · ≈ ${eur.toLocaleString("it-IT", {
        style: "currency",
        currency: "EUR",
      })} salvati per la condivisione`;
    };

    const applyLocal = (raw) => {
      const n = parseFxAmount(raw);
      expenseFxState.lastLocal = n;
      if (n == null) {
        homeInput.value = "";
        expenseFxState.lastHome = null;
        writeNativeEur(null);
        refreshHint(null);
        return;
      }
      const h = homeFromLocal(n);
      expenseFxState.lastHome = h;
      homeInput.value = formatFxAmount(h, mirrorCode);
      writeNativeEur(n);
      refreshHint(n);
    };

    const applyHome = (raw) => {
      if (sameLocalHome) return; // EUR mirror is read-only
      const n = parseFxAmount(raw);
      expenseFxState.lastHome = n;
      if (n == null) {
        localInput.value = "";
        expenseFxState.lastLocal = null;
        writeNativeEur(null);
        refreshHint(null);
        return;
      }
      const loc = localFromHome(n);
      expenseFxState.lastLocal = loc;
      localInput.value = formatFxAmount(loc, localFx.code);
      writeNativeEur(loc);
      refreshHint(loc);
    };

    const focusPrimary = () => {
      const code = entrySelect.value;
      expenseFxState.entryCode = code;
      if (code === localFx.code) localInput.focus();
      else if (!sameLocalHome && code === home.code) homeInput.focus();
      else localInput.focus();
    };

    entrySelect.addEventListener("change", () => {
      focusPrimary();
      refreshHint(expenseFxState.lastLocal);
    });

    localInput.addEventListener("input", () => {
      if (syncing) return;
      syncing = true;
      expenseFxState.entryCode = localFx.code;
      entrySelect.value = localFx.code;
      applyLocal(localInput.value);
      syncing = false;
    });
    if (!sameLocalHome) {
      homeInput.addEventListener("input", () => {
        if (syncing) return;
        syncing = true;
        expenseFxState.entryCode = home.code;
        if ([...entrySelect.options].some((o) => o.value === home.code)) entrySelect.value = home.code;
        applyHome(homeInput.value);
        syncing = false;
      });
    }

    // Seed from any value already typed in the native field.
    const seed = parseFxAmount(nativeInput.value);
    if (seed != null && seed > 0) {
      // Native is always EUR settlement units.
      const localAmt = localFx.code === SETTLEMENT_CURRENCY ? seed : seed * rateLocalPerEur;
      syncing = true;
      localInput.value = formatFxAmount(localAmt, localFx.code);
      applyLocal(localInput.value);
      syncing = false;
    } else {
      refreshHint(null);
    }
  }

  function convertExpenseAmountBeforeSubmit() {
    const box = document.querySelector(".pv-expense-fx");
    if (!box || !box.querySelector("#pv-expense-local")) return;

    const amountLabel = findExpenseAmountLabel();
    const nativeInput = amountLabel?.querySelector("input");
    if (!nativeInput) return;

    const localInput = box.querySelector("#pv-expense-local");
    const homeInput = box.querySelector("#pv-expense-home");
    const entrySelect = box.querySelector("#pv-expense-entry-currency");
    const entry = entrySelect?.value || expenseFxState.localCode;

    let localAmt = parseFxAmount(localInput?.value);
    if (localAmt == null && entry === expenseFxState.homeCode) {
      const homeAmt = parseFxAmount(homeInput?.value);
      if (homeAmt != null) {
        localAmt =
          expenseFxState.localCode === expenseFxState.homeCode
            ? homeAmt
            : homeAmt * (expenseFxState.rateLocalPerHome || 1);
      }
    }
    if (localAmt == null) return;

    const rateEur = expenseFxState.rateLocalPerEur || 1;
    const eur =
      expenseFxState.localCode === SETTLEMENT_CURRENCY
        ? localAmt
        : Math.round((localAmt / rateEur) * 100) / 100;
    setNativeInputValue(nativeInput, String(eur));

    const titleLabel = [...document.querySelectorAll("label.field")].find((label) => {
      const span = label.querySelector(":scope > span");
      return span && /Per cosa avete speso/i.test((span.textContent || "").trim());
    });
    const titleInput = titleLabel?.querySelector("input");
    if (titleInput && titleInput.value) {
      const code = expenseFxState.localCode;
      const rate = expenseFxState.rateLocalPerEur;
      const ratePart =
        rate && rate > 0 && code !== "EUR"
          ? ` @ ${Number(rate).toFixed(rate >= 100 ? 1 : 4)}`
          : "";
      const tag = `(${formatFxAmount(localAmt, code)} ${code}${ratePart})`;
      const cleaned = titleInput.value
        .replace(/\s*\([0-9]+(?:[.,][0-9]+)?\s*[A-Z]{3}[^)]*\)\s*$/, "")
        .trim();
      setNativeInputValue(titleInput, `${cleaned} ${tag}`);
    }
    if (typeof window.__pvExpenseSuite?.capturePendingExpenseMeta === "function") {
      setTimeout(() => window.__pvExpenseSuite.capturePendingExpenseMeta(), 0);
    }
  }

  if (!window.__pvExpenseFxBound) {
    window.__pvExpenseFxBound = true;
    document.addEventListener(
      "click",
      (event) => {
        const btn = event.target?.closest?.("button[type='submit']");
        if (!btn) return;
        if (!document.querySelector(".pv-expense-fx #pv-expense-local")) return;
        convertExpenseAmountBeforeSubmit();
      },
      true
    );
    document.addEventListener(
      "submit",
      () => {
        if (!document.querySelector(".pv-expense-fx #pv-expense-local")) return;
        convertExpenseAmountBeforeSubmit();
      },
      true
    );
  }

  function injectLocalOnlyBanner() {
    const openTrip = (() => {
      try {
        const p = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
        return p.get("trip") || "";
      } catch {
        return "";
      }
    })();
    const isLocal =
      openTrip &&
      typeof window.__pvIsTripLocalOnly === "function" &&
      window.__pvIsTripLocalOnly(openTrip);
    let banner = document.getElementById("pv-local-only-banner");
    if (!isLocal) {
      if (banner) banner.remove();
      return;
    }
    const dismissKey = `pv-local-banner-dismissed:${openTrip}`;
    // Persist across tabs/sessions — otherwise it feels like the banner "never goes away".
    try {
      if (sessionStorage.getItem(dismissKey) === "1") {
        localStorage.setItem(dismissKey, "1");
        sessionStorage.removeItem(dismissKey);
      }
    } catch {
      /* ignore */
    }
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(dismissKey) === "1";
    } catch {
      dismissed = false;
    }
    if (dismissed) {
      banner?.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "pv-local-only-banner";
      banner.setAttribute("role", "status");
      // Relative: sits in document flow under the fixed account chip (body padding-top).
      banner.style.cssText =
        "position:relative;top:auto;z-index:1;margin:0;padding:10px 14px;background:#fff4e5;color:#7a4b00;border-bottom:1px solid #f0d3a0;font:600 13px/1.35 inherit;display:flex;gap:10px;align-items:flex-start;justify-content:center;text-align:left";
      document.body.prepend(banner);
    }
    if (banner.dataset.pvBound === "1") return;
    banner.dataset.pvBound = "1";
    banner.innerHTML = `<span style="flex:1">Questo viaggio è solo su questo dispositivo. Per gli amici: <strong>Condividi viaggio</strong> e aspetta il link pronto.</span><button type="button" data-pv-local-dismiss aria-label="Chiudi avviso" style="appearance:none;border:0;background:#f3e2c2;color:#7a4b00;border-radius:999px;width:32px;height:32px;font:700 16px/1 inherit;cursor:pointer;flex:0 0 auto">×</button>`;
    banner.querySelector("[data-pv-local-dismiss]")?.addEventListener(
      "click",
      () => {
        try {
          localStorage.setItem(dismissKey, "1");
        } catch {
          /* ignore */
        }
        banner.remove();
      },
      { once: true }
    );
  }

  function fixItalianTappeGrammar() {
    const root = document.getElementById("root");
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const t = node.nodeValue || "";
      if (!t.includes("tappe")) continue;
      const next = t
        .replace(/\b1 tappe\b/g, "1 tappa")
        .replace(/\b0 tappe\b/g, "0 tappe");
      if (next !== t) node.nodeValue = next;
    }
    // Day cards often split "1" and "tappe" across nodes — fix by element text.
    for (const el of root.querySelectorAll("span, small, em, strong, p, div, button")) {
      if (el.children.length) continue;
      const t = (el.textContent || "").trim();
      if (/^1\s+tappe$/i.test(t)) el.textContent = "1 tappa";
    }
  }

  const coverCache = new Map();
  let coverInflight = null;

  function isDefaultBalosCover(img) {
    if (!img) return false;
    const hay = `${img.src || ""} ${img.alt || ""}`;
    return /coast\.jpg|balos|creta|crete|greece|santorini|mykonos/i.test(hay);
  }

  function coverSearchQueries(destination) {
    const cleaned = String(destination || "")
      .replace(/\([^)]*\)/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return [];
    const parts = cleaned
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const out = [];
    out.push(cleaned);
    if (parts[0]) out.push(parts[0]);
    if (parts[0]) out.push(`${parts[0]} city`);
    if (parts[0]) out.push(`${parts[0]} landscape`);
    if (parts.length > 1) out.push(`${parts[0]} ${parts[parts.length - 1]}`);
    return [...new Set(out.map((q) => q.trim()).filter((q) => q.length >= 2))];
  }

  function stripHtml(value) {
    return String(value || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isUsableCoverFile(page, info) {
    const title = String(page?.title || "");
    const mime = String(info?.mime || "");
    if (!/\.(jpe?g|png|webp)$/i.test(title) && !/^image\/(jpeg|png|webp)$/i.test(mime)) return false;
    if (/\.svg$/i.test(title) || /image\/svg/i.test(mime)) return false;
    if (/flag|coat of arms|logo|map|diagram|icon|emblem|banner of|seal of/i.test(title)) return false;
    const url = info?.thumburl || info?.url || "";
    if (!url || !/^https?:\/\//i.test(url)) return false;
    const w = Number(info?.thumbwidth || info?.width || 0);
    if (w && w < 640) return false;
    return true;
  }

  async function fetchCommonsCover(query) {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: query,
      gsrlimit: "8",
      gsrnamespace: "6",
      prop: "imageinfo",
      iiprop: "url|mime|size|extmetadata",
      iiurlwidth: "1600",
      format: "json",
      origin: "*",
    });
    const data = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
      signal: AbortSignal.timeout(10000),
    }).then((r) => r.json());
    const pages = Object.values(data?.query?.pages || {});
    pages.sort((a, b) => (a.index || 0) - (b.index || 0));
    for (const page of pages) {
      const info = (page.imageinfo || [])[0];
      if (!isUsableCoverFile(page, info)) continue;
      const meta = info.extmetadata || {};
      const artist = stripHtml(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons");
      const license = stripHtml(meta.LicenseShortName?.value || meta.License?.value || "");
      const fileTitle = String(page.title || "").replace(/^File:/i, "");
      const creditName = fileTitle.replace(/_/g, " ").replace(/\.[^.]+$/, "").slice(0, 48);
      return {
        url: info.thumburl || info.url,
        alt: `Copertina: ${creditName}`,
        credit: [`Copertina: ${creditName}`, artist.split("\n")[0].slice(0, 40), license]
          .filter(Boolean)
          .join(" · "),
        creditUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || "")}`,
      };
    }
    return null;
  }

  async function resolveCoverForDestination(destination) {
    const key = String(destination || "").trim().toLowerCase();
    if (!key) return null;
    if (coverCache.has(key)) return coverCache.get(key);

    if (/\b(?:accra|ghana)\b/i.test(destination) && !/kumasi|tamale|cape coast|takoradi/i.test(destination)) {
      const accra = {
        url: new URL("assets/ghana-collage.webp", location.href).href,
        alt: "Collage illustrativo del Ghana: spiaggia, castello di Elmina ed elefanti del parco di Mole",
        credit: "Collage illustrativo del Ghana",
        creditUrl: "",
      };
      coverCache.set(key, accra);
      return accra;
    }

    const scenes = await Promise.all(["landmark", "landscape", "city"].map(subject =>
      fetchCommonsCover(`${key} ${subject}`).catch(() => null)));
    const photos = [...new Map(scenes.filter(Boolean).map(photo => [photo.creditUrl, photo])).values()];
    if (photos.length) {
      const result = { ...photos[0], photos };
      coverCache.set(key, result);
      return result;
    }

    if (/islanda|iceland|reykjav/i.test(destination)) {
      const iceland = {
        url: new URL("iceland.svg", location.href).href,
        alt: "Copertina Islanda",
        credit: "Copertina: Islanda",
        creditUrl: "",
      };
      // Still try a real photo first; fall back to local SVG.
      for (const q of coverSearchQueries(destination)) {
        try {
          const hit = await fetchCommonsCover(q);
          if (hit) {
            coverCache.set(key, hit);
            return hit;
          }
        } catch {
          /* try next */
        }
      }
      coverCache.set(key, iceland);
      return iceland;
    }

    for (const q of coverSearchQueries(destination)) {
      try {
        const hit = await fetchCommonsCover(q);
        if (hit) {
          coverCache.set(key, hit);
          return hit;
        }
      } catch {
        /* try next query */
      }
    }
    coverCache.set(key, null);
    return null;
  }

  function renderDestinationCollage(cover, photos) {
    cover.querySelector(".pv-destination-collage")?.remove();
    if (!photos?.length) return;
    const collage = document.createElement("div");
    collage.className = "pv-destination-collage";
    for (const photo of photos) {
      const tile = document.createElement("a");
      tile.href = photo.creditUrl;
      tile.target = "_blank";
      tile.rel = "noopener noreferrer";
      tile.title = photo.credit;
      const image = document.createElement("img");
      image.src = photo.url;
      image.alt = photo.credit || photo.alt;
      image.addEventListener("error", () => {
        tile.remove();
        if (!collage.childElementCount) collage.remove();
      }, { once: true });
      tile.append(image);
      collage.append(tile);
    }
    cover.prepend(collage);
  }

  function applyTripCover(cover, result, destination) {
    const img = cover.querySelector(":scope > img");
    if (!img || !result?.url) return;
    renderDestinationCollage(cover, result.photos);
    img.dataset.pvCoverSwap = "1";
    img.dataset.pvCoverFor = destination;
    img.src = result.url;
    img.alt = result.alt || `Copertina ${destination}`;
    const credit = cover.querySelector("a.photo-credit, .photo-credit");
    if (credit) {
      credit.textContent = result.credit || `Copertina: ${destination}`;
      if (result.creditUrl) {
        credit.setAttribute("href", result.creditUrl);
        credit.setAttribute("target", "_blank");
        credit.setAttribute("rel", "noreferrer");
      } else {
        credit.removeAttribute("href");
      }
    }
    cover.dataset.pvCoverDest = destination;
    cover.dataset.pvCoverUrl = result.url;
    cover.dataset.pvCoverReady = "1";
    img.addEventListener("error", () => {
      if (cover.dataset.pvCoverUrl === result.url && img.src === result.url) {
        delete cover.dataset.pvCoverReady;
        cover.dataset.pvCoverFailed = result.url;
      }
    }, { once: true });
  }

  function daysUntilIso(iso) {
    if (!iso) return null;
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return null;
    const start = new Date(t);
    start.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((start - today) / 86400000);
  }

  function readOpenTripStartDate() {
    try {
      const hash = String(location.hash || "");
      const id = decodeURIComponent((hash.match(/[#&?]trip=([^&]+)/) || [])[1] || "");
      if (!id) return "";
      const row = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")[id];
      const trip = row?.trip || {};
      return String(trip.startDate || trip.start || trip.from || "").trim();
    } catch {
      return "";
    }
  }

  function injectCoverCountdown() {
    const cover = document.querySelector("#root .trip-cover[data-pv-trip-cover], #root .trip-cover");
    if (!cover) return;
    const start = readOpenTripStartDate();
    const days = daysUntilIso(start);
    let box = cover.querySelector(":scope > .pv-cover-countdown");
    if (days == null) {
      box?.remove();
      return;
    }
    if (!box) {
      box = document.createElement("div");
      box.className = "pv-cover-countdown";
      box.setAttribute("aria-live", "polite");
      cover.appendChild(box);
    }
    let label;
    let value;
    let meta = "";
    if (days > 1) {
      label = "Alla partenza";
      value = `Tra ${days} giorni`;
    } else if (days === 1) {
      label = "Alla partenza";
      value = "Domani";
    } else if (days === 0) {
      label = "Partenza";
      value = "Oggi";
    } else if (days >= -1) {
      label = "In viaggio";
      value = "Buon viaggio";
    } else {
      label = "Vacanza";
      value = `Da ${Math.abs(days)} giorni`;
    }
    try {
      const d = new Date(start);
      if (!Number.isNaN(+d)) {
        meta = d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
      }
    } catch { /* ignore */ }
    const sig = `${days}|${value}|${meta}`;
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = `<span class="pv-cover-count-label">${label}</span><p class="pv-cover-count-value">${value}</p>${
      meta ? `<p class="pv-cover-count-meta">${meta}</p>` : ""
    }`;
  }

  function syncTripCoverToDestination() {
    const cover = document.querySelector(".trip-cover");
    if (!cover) return;
    injectCoverCountdown();
    const destination = (
      cover.querySelector(".destination")?.textContent ||
      cover.querySelector("h1")?.textContent ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim();
    if (!destination) return;

    const img = cover.querySelector(":scope > img");
    const alreadyGood =
      cover.dataset.pvCoverDest === destination &&
      cover.dataset.pvCoverUrl &&
      img &&
      img.src === cover.dataset.pvCoverUrl &&
      !isDefaultBalosCover(img) && cover.dataset.pvCoverReady === "1";
    if (alreadyGood || (img && cover.dataset.pvCoverDest === destination && cover.dataset.pvCoverFailed === img.src)) return;
    delete cover.dataset.pvCoverReady;
    if (cover.dataset.pvCoverDest !== destination) cover.querySelector(".pv-destination-collage")?.remove();

    // React often re-renders the hardcoded Balos coast.jpg — re-apply cached cover immediately.
    const cached = coverCache.get(destination.toLowerCase());
    if (cached?.url) {
      applyTripCover(cover, cached, destination);
      return;
    }

    if (coverInflight === destination) return;
    coverInflight = destination;
    void resolveCoverForDestination(destination)
      .then((result) => {
        if (coverInflight !== destination) return;
        const live = document.querySelector(".trip-cover");
        if (!live) return;
        const liveDest = (live.querySelector(".destination")?.textContent || "").replace(/\s+/g, " ").trim();
        if (liveDest !== destination) return;
        if (result) applyTripCover(live, result, destination);
      })
      .finally(() => {
        if (coverInflight === destination) coverInflight = null;
      });
  }

  function injectCloudStatusBanner() {
    if (window.__pvCloudBannerBound) return;
    window.__pvCloudBannerBound = true;
    // Free Netlify endpoint only (no dead paid/tunnel fallbacks).
    const ENDPOINTS = ["https://pronti-via-k7es.netlify.app/api/trips"];
    const run = async () => {
      // Un solo stato connessione: se il telefono è online non mostrare
      // un falso "non disponibile" per un endpoint di un altro host.
      let ok = navigator.onLine !== false;
      if (!ok) {
        for (const url of ENDPOINTS) {
          try {
            const ctrl = new AbortController();
            const t = setTimeout(() => ctrl.abort(), 4000);
            const res = await fetch(url, { method: "GET", signal: ctrl.signal, cache: "no-store" });
            clearTimeout(t);
            if (res.status < 500) { ok = true; break; }
          } catch { /* resta offline */ }
        }
      }
      let el = document.getElementById("pv-cloud-status-banner");
      try { if (sessionStorage.getItem("pv-cloud-banner-dismissed") === "1") ok = true; } catch { /* ignore */ }
      if (ok) {
        if (el) el.remove();
        return;
      }
      if (!el) {
        el = document.createElement("div");
        el.id = "pv-cloud-status-banner";
        el.setAttribute("role", "status");
        el.style.cssText =
          "position:relative;top:auto;z-index:1;margin:0;padding:8px 14px;background:#fde8e8;color:#7a1f1f;border-bottom:1px solid #f0c0c0;font:600 12px/1.35 inherit;text-align:center";
        document.body.prepend(el);
      }
      el.innerHTML = "";
      const msg = document.createElement("span");
      msg.textContent = "Sei senza connessione: i viaggi restano su questo telefono e si sincronizzano quando torni online.";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "pv-cloud-close";
      closeBtn.setAttribute("aria-label", "Chiudi avviso connessione");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", () => {
        try { sessionStorage.setItem("pv-cloud-banner-dismissed", "1"); } catch { /* ignore */ }
        el.remove();
      });
      el.append(msg, closeBtn);
    };
    void run();
    setInterval(run, 120000);
  }

  function readTripPreventivoFromCache(tripId) {
    try {
      const raw = localStorage.getItem("viavia-local-trips-v1");
      const db = raw ? JSON.parse(raw) : null;
      return db?.[tripId]?.trip?.meta?.preventivo || null;
    } catch {
      return null;
    }
  }

  function ensurePreventivoSectionStyles() {
    let style = document.getElementById("pv-trip-preventivo-css");
    if (!style) {
      style = document.createElement("style");
      style.id = "pv-trip-preventivo-css";
      document.head.appendChild(style);
    }
    // Keep style text replaceable so cache-busted deploys can fix layout without a hard reload of an old <style> tag.
    style.textContent = `
      /* Banner removed: Preventivo lives in the main tabs; sticky strip was covering the page. */
      #pv-preventivo-trip-banner{display:none!important}
      .pv-preventivo-workspace{padding:4px 0 28px;color:#153b47;font:500 14px/1.4 "Segoe UI","Helvetica Neue",sans-serif}
      .pv-preventivo-workspace .pv-tp-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin:0 0 14px}
      .pv-preventivo-workspace .pv-tp-head h2{margin:0;font-size:1.35rem;letter-spacing:-.02em}
      .pv-preventivo-workspace .pv-tp-eyebrow{margin:0 0 2px;font-weight:700;color:#007d82;text-transform:uppercase;font-size:.75rem;letter-spacing:.04em}
      .pv-tp-root .pv-tp-card,.pv-preventivo-workspace .pv-tp-card{background:#fff;border:1px solid #d7e4e6;border-radius:16px;padding:14px;margin:0 0 12px}
      .pv-tp-root .pv-tp-card h3,.pv-preventivo-workspace .pv-tp-card h3{margin:0 0 8px;font-size:1rem}
      .pv-tp-root .pv-tp-muted,.pv-preventivo-workspace .pv-tp-muted{color:#5b7380;font-size:.88rem;margin:0 0 10px}
      .pv-tp-root .pv-tp-lines,.pv-preventivo-workspace .pv-tp-lines{display:grid;gap:8px}
      .pv-tp-root .pv-tp-line,.pv-preventivo-workspace .pv-tp-line{display:grid;grid-template-columns:1fr 88px 118px auto;gap:8px;align-items:center}
      .pv-tp-root .pv-tp-line input,.pv-tp-root .pv-tp-line select,.pv-preventivo-workspace .pv-tp-line input,.pv-preventivo-workspace .pv-tp-line select{width:100%;box-sizing:border-box;border:1px solid #d7e4e6;border-radius:10px;padding:9px 10px;font:inherit}
      .pv-tp-root .pv-tp-actions,.pv-preventivo-workspace .pv-tp-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
      .pv-tp-root .pv-tp-actions button,.pv-preventivo-workspace .pv-tp-actions button{appearance:none;border:0;border-radius:999px;padding:11px 14px;font:700 13px inherit;cursor:pointer}
      .pv-tp-root .pv-tp-primary,.pv-preventivo-workspace .pv-tp-primary{background:#007d82;color:#fff}
      .pv-tp-root .pv-tp-ghost,.pv-preventivo-workspace .pv-tp-ghost{background:#eef5f5;color:#153b47}
      .pv-tp-root .pv-tp-danger,.pv-preventivo-workspace .pv-tp-danger{background:#f3e4e2;color:#7a2e28}
      .pv-tp-root .pv-tp-status,.pv-preventivo-workspace .pv-tp-status{min-height:1.2em;margin:8px 0 0;font-size:.85rem;color:#5b7380}
      .pv-tp-root .pv-esim-grid,.pv-preventivo-workspace .pv-esim-grid{display:grid;gap:10px}
      .pv-tp-root .pv-esim-card,.pv-preventivo-workspace .pv-esim-card{border:1px solid #d9e7e7;border-radius:14px;padding:12px;background:#f7fbfb}
      .pv-tp-root .pv-esim-card ul,.pv-preventivo-workspace .pv-esim-card ul{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}
      .pv-tp-root .pv-esim-card li,.pv-preventivo-workspace .pv-esim-card li{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:.88rem}
      .pv-tp-root .pv-esim-link,.pv-preventivo-workspace .pv-esim-link{display:inline-flex;padding:8px 12px;border-radius:999px;background:#007d82;color:#fff;text-decoration:none;font-weight:700;font-size:.85rem}
      .pv-tp-root .pv-badge,.pv-preventivo-workspace .pv-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:.68rem;font-weight:700}
      .pv-tp-root .pv-badge.STIMA,.pv-preventivo-workspace .pv-badge.STIMA{background:#fff3cd;color:#7a5b00}
      .pv-tp-root .pv-badge.WARN,.pv-tp-root .pv-badge.DA\\ VERIFICARE,.pv-preventivo-workspace .pv-badge.WARN,.pv-preventivo-workspace .pv-badge.DA\\ VERIFICARE{background:#fde8e8;color:#8a1f1f}
      .pv-tp-root .pv-badge.VERIFICATO,.pv-preventivo-workspace .pv-badge.VERIFICATO{background:#e3f6ea;color:#0f5a30}
      #pv-trip-preventivo-panel{position:fixed;inset:0;z-index:100020;display:grid;place-items:end center}
      #pv-trip-preventivo-panel[hidden]{display:none!important}
      #pv-trip-preventivo-panel .pv-tp-backdrop{position:absolute;inset:0;background:rgba(12,32,40,.42)}
      #pv-trip-preventivo-panel .pv-tp-sheet{position:relative;z-index:1;width:min(520px,100%);max-height:min(88vh,820px);overflow:auto;background:#f7fafb;border-radius:22px 22px 0 0;padding:16px 16px 28px;box-shadow:0 -18px 50px rgba(21,59,71,.18)}
      #pv-trip-preventivo-panel .pv-tp-close{border:0;width:36px;height:36px;border-radius:999px;background:#eef5f5;font-size:1.3rem;cursor:pointer}
      @media (max-width:640px){
        .pv-tp-root .pv-tp-line,.pv-preventivo-workspace .pv-tp-line{grid-template-columns:1fr 1fr}
        .pv-tp-root .pv-tp-line input:first-child,.pv-preventivo-workspace .pv-tp-line input:first-child{grid-column:1/-1}
      }
      @media (min-width:720px){
        #pv-trip-preventivo-panel{place-items:center;padding:24px 16px}
        #pv-trip-preventivo-panel .pv-tp-sheet{border-radius:22px;max-height:min(84vh,760px)}
      }
      .pv-quote-summary{background:var(--pv-accent,#174f48);color:white;padding:18px;border-radius:14px;margin-bottom:16px}
      .pv-quote-summary h3{font-size:1.7rem!important;color:inherit;margin:4px 0!important;font-variant-numeric:tabular-nums}
      .pv-quote-summary small{font-size:.82rem;font-weight:500}
      #pv-tp-lines .pv-tp-line{display:block;border:1px solid #cbdad3;border-radius:14px;padding:12px 14px 14px;background:var(--pv-surface,Canvas);color:CanvasText}
      #pv-tp-lines .pv-tp-line[data-dirty="1"]{border-color:#007d82;box-shadow:0 0 0 1px rgba(0,125,130,.22)}
      .pv-tp-line-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;overflow-wrap:anywhere}
      .pv-tp-line-head-main{display:grid;gap:4px;min-width:0}
      .pv-tp-line-title-row{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}
      .pv-tp-line-head b[data-line-total]{white-space:nowrap;font-variant-numeric:tabular-nums;font-size:1.05rem}
      .pv-payment-info{font-size:.88rem;margin:0;color:#5b7380}
      .pv-tp-pay-strip{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:end;margin:12px 0 4px;padding:10px;border-radius:12px;background:#f3f8f8;border:1px solid #d7e4e6}
      .pv-tp-pay-strip label{display:grid;gap:4px;margin:0;font-size:.82rem;font-weight:650;color:#3d5a63}
      .pv-tp-pay-strip input{width:100%;box-sizing:border-box;border:1px solid #d7e4e6;border-radius:10px;padding:9px 10px;font:inherit;min-height:44px;background:#fff}
      .pv-tp-pay-strip .pv-tp-ghost,.pv-tp-pay-strip .pv-tp-primary{margin:0;min-height:44px}
      .pv-tp-pay-hint{grid-column:1/-1;margin:0;font-size:.82rem;color:#5b7380}
      .pv-tp-line .pv-tp-edit-panel{border-top:1px solid #becdc6;margin-top:10px}
      .pv-tp-line .pv-tp-edit-panel > summary{padding:12px 0;min-height:44px;box-sizing:border-box;cursor:pointer;font-weight:650;list-style:none}
      .pv-tp-line .pv-tp-edit-panel > summary::-webkit-details-marker{display:none}
      .pv-tp-line .pv-tp-edit-panel > summary::before{content:"▸ ";color:#007d82}
      .pv-tp-line .pv-tp-edit-panel[open] > summary::before{content:"▾ "}
      .pv-tp-line label{display:grid;gap:4px;margin:8px 0;font-size:.88rem;font-weight:650;color:#3d5a63}
      .pv-tp-line-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .pv-tp-line-actions .pv-tp-primary,.pv-tp-line-actions .pv-tp-danger,.pv-tp-line-actions .pv-tp-ghost{margin:0;min-height:44px;border-radius:999px;padding:11px 16px;font:700 13px inherit;border:0;cursor:pointer}
      .pv-tp-line [data-pay-status]:empty,.pv-tp-line [data-line-status]:empty{display:none}
      .pv-tp-line [data-line-status],.pv-tp-line [data-pay-status]{margin:6px 0 0;font-size:.85rem;color:#0f5a30}
      .pv-tp-line [data-line-status][data-err="1"],.pv-tp-line [data-pay-status][data-err="1"]{color:#7a2e28}
      .pv-personal-payments li{margin:.65em 0}
      .pv-tp-personal-ledger .pv-tp-personal-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
      .pv-tp-personal-ledger .pv-tp-personal-list li{padding:8px 10px;border-radius:10px;background:#f4faf9;border:1px solid #d7e4e6}
      .pv-funding-plan{margin:10px 0 12px;padding:12px;border-radius:12px;background:linear-gradient(180deg,#eef8f7,#f7fbfb);border:1px solid #cfe3df}
      .pv-funding-plan h3{margin:0 0 6px;font-size:1rem}
      .pv-funding-meta{margin:0 0 6px;font-size:.88rem;color:#3d5a63}
      .pv-funding-ok{margin:0;font-weight:650;color:#0f5a30}
      .pv-funding-plan p{margin:0}
      .pv-personal-payments .pv-funding-plan{background:#f3faf8}
      .pv-food-plan .pv-food-meals{display:grid;gap:10px;margin:12px 0}
      .pv-food-plan .pv-food-meals label{display:grid;gap:4px;margin:0;font-size:.88rem;font-weight:650;color:#3d5a63}
      .pv-food-plan .pv-food-meals select{width:100%;box-sizing:border-box;border:1px solid #d7e4e6;border-radius:10px;padding:10px;font:inherit;min-height:44px;background:#fff}
      .pv-food-summary{padding:10px 12px;border-radius:12px;background:#f3f8f8;border:1px solid #d7e4e6;margin-bottom:10px}
      .pv-food-summary p{margin:0 0 4px}
      .pv-food-summary p:last-child{margin:0}
      @media (max-width:520px){
        .pv-tp-pay-strip{grid-template-columns:1fr 1fr}
        .pv-tp-pay-strip label{grid-column:1/-1}
      }
      /* Contrasto riquadri 20261228l */
      #pv-trip-preventivo-panel .pv-tp-sheet{background:#efdfc0;border-top:2px solid rgba(23,48,44,.45);color:#17302c}
      .pv-tp-root .pv-tp-card,.pv-preventivo-workspace .pv-tp-card,#pv-tp-lines .pv-tp-line,.pv-tp-root .pv-esim-card,.pv-funding-plan,.pv-food-summary,.pv-tp-pay-strip{border:1.5px solid rgba(23,48,44,.45);box-shadow:0 8px 22px rgba(7,51,47,.12)}
      html[data-pv-theme="dark"] #pv-trip-preventivo-panel .pv-tp-sheet{background:#07110e;border-top-color:rgba(238,243,236,.45);color:#eef3ec}
      html[data-pv-theme="dark"] :is(.pv-tp-root .pv-tp-card,.pv-preventivo-workspace .pv-tp-card,#pv-tp-lines .pv-tp-line,.pv-tp-root .pv-esim-card,.pv-funding-plan,.pv-food-summary,.pv-tp-pay-strip,.pv-tp-personal-ledger .pv-tp-personal-list li){background:#21382e;border-color:rgba(238,243,236,.45);color:#eef3ec}
      html[data-pv-theme="dark"] :is(.pv-tp-muted,.pv-payment-info,.pv-funding-meta,.pv-tp-pay-hint,.pv-tp-status){color:#c9dcd2}
      html[data-pv-theme="dark"] :is(.pv-tp-line label,.pv-tp-pay-strip label,.pv-food-plan .pv-food-meals label){color:#eef3ec}
      html[data-pv-theme="dark"] :is(.pv-tp-line input,.pv-tp-line select,.pv-tp-pay-strip input,.pv-food-plan .pv-food-meals select){background:#2d4a3c;color:#eef3ec;border-color:rgba(238,243,236,.45)}
      html[data-pv-theme="dark"] .pv-tp-ghost{background:#2d4a3c;color:#eef3ec;border:1.5px solid rgba(238,243,236,.45)}
      html[data-pv-theme="dark"] #pv-trip-preventivo-panel .pv-tp-close{background:#21382e;color:#eef3ec;border:1.5px solid rgba(238,243,236,.45)}
    `;
  }

  function findPreventivoMainTab() {
    return (
      document.querySelector(".main-tabs .pv-tab-preventivo") ||
      [...document.querySelectorAll(".main-tabs [role='tab'], .main-tabs button")].find((el) =>
        /Preventivo/i.test(el.textContent || "")
      ) ||
      null
    );
  }

  function isPreventivoTabActive() {
    const tab = findPreventivoMainTab();
    return Boolean(tab && tab.getAttribute("data-state") === "active");
  }

  function clickPreventivoMainTab() {
    const tab = findPreventivoMainTab();
    if (!tab) return false;
    try {
      tab.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" });
    } catch {
      tab.scrollIntoView();
    }
    // Radix Tabs often needs a full pointer sequence; bare .click() can no-op.
    const opts = { bubbles: true, cancelable: true, view: window, pointerId: 1, pointerType: "touch" };
    try {
      tab.dispatchEvent(new PointerEvent("pointerdown", opts));
      tab.dispatchEvent(new PointerEvent("pointerup", opts));
    } catch {
      /* older engines */
    }
    tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window }));
    tab.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window }));
    tab.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    tab.click();
    return isPreventivoTabActive();
  }

  function mountPreventivoTabPanel() {
    ensurePreventivoSectionStyles();
    const mount = document.getElementById("pv-preventivo-tab-mount");
    if (!mount) return false;
    if (!mount.querySelector("#pv-tp-body")) {
      mount.innerHTML = `
        <header class="pv-tp-head">
          <div>

            <h2 id="pv-tp-title">Preventivo</h2>
          </div>
        </header>
        <div class="pv-tp-root" id="pv-tp-body"></div>`;
    }
    return true;
  }

  function injectPreventivoTripBanner() {
    ensurePreventivoSectionStyles();
    // Sticky top strip covered the trip header; Preventivo is in the main tabs instead.
    document.getElementById("pv-preventivo-trip-banner")?.remove();
    if (isPreventivoTabActive()) mountPreventivoTabPanel();
  }

  function closeTripPreventivoSection() {
    const panel = document.getElementById("pv-trip-preventivo-panel");
    if (panel) panel.hidden = true;
    document.documentElement.style.overflow = "";
  }

  function ensurePreventivoSheet() {
    let panel = document.getElementById("pv-trip-preventivo-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "pv-trip-preventivo-panel";
      panel.hidden = true;
      panel.innerHTML = `
        <div class="pv-tp-backdrop" data-tp-close></div>
        <div class="pv-tp-sheet" role="dialog" aria-modal="true" aria-labelledby="pv-tp-title">
          <header class="pv-tp-head">
            <div>
              <p class="pv-tp-eyebrow">Sezione viaggio</p>
              <h2 id="pv-tp-title">Preventivo</h2>
            </div>
            <button type="button" class="pv-tp-close" data-tp-close aria-label="Chiudi">×</button>
          </header>
          <div class="pv-tp-root" id="pv-tp-sheet-body"></div>
        </div>`;
      document.body.appendChild(panel);
      panel.addEventListener("click", (ev) => {
        if (ev.target?.closest?.("[data-tp-close]")) closeTripPreventivoSection();
      });
    } else if (!document.getElementById("pv-tp-sheet-body") && document.getElementById("pv-tp-body")?.closest?.("#pv-trip-preventivo-panel")) {
      // Migrate old sheet body id so it never steals getElementById from the tab mount.
      document.getElementById("pv-tp-body").id = "pv-tp-sheet-body";
    }
    return panel;
  }

  function getPreventivoRenderRoot() {
    const mountBody = document.querySelector("#pv-preventivo-tab-mount #pv-tp-body");
    const sheet = document.getElementById("pv-trip-preventivo-panel");
    const sheetBody = document.getElementById("pv-tp-sheet-body");
    const sheetOpen = Boolean(sheet && !sheet.hidden);
    // Prefer the Preventivo tab whenever it is active, even if a sheet exists in the DOM.
    if (typeof isPreventivoTabActive === "function" && isPreventivoTabActive() && mountBody) {
      return mountBody;
    }
    if (sheetOpen && sheetBody) return sheetBody;
    if (mountBody) return mountBody;
    return sheetBody || document.getElementById("pv-tp-body");
  }

  async function openTripPreventivoSection() {
    ensurePreventivoSectionStyles();
    // Try the native workspace tab first.
    clickPreventivoMainTab();
    for (let i = 0; i < 10; i++) {
      if (isPreventivoTabActive() || document.getElementById("pv-preventivo-tab-mount")) {
        if (mountPreventivoTabPanel()) {
          await renderTripPreventivoSection();
          document.getElementById("pv-preventivo-tab-mount")?.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
      await new Promise((r) => setTimeout(r, 40));
      if (!isPreventivoTabActive()) clickPreventivoMainTab();
    }
    // Reliable fallback: open the sheet so "Vai a Preventivo" never no-ops.
    const panel = ensurePreventivoSheet();
    panel.hidden = false;
    document.documentElement.style.overflow = "hidden";
    await renderTripPreventivoSection();
  }

  function escapeTp(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function paymentPrefix(id) {
    const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
    const owner = session?.user?.username;
    return owner ? "pv-personal-pay:" + JSON.stringify([owner, id]) + ":" : "";
  }

  function lineAmount(line) {
    return Number(line.totalCents ?? (Number(line.unitCents || 0) * Number(line.qty ?? 1)));
  }

  /**
   * Share used for "Da saldare" in Spese.
   * Verificato often updates the preventivo amount; if the user already fully settled
   * the stored share, do not invent a new debt from the live price until they Salda again.
   */
  function settledShareForDisplay(entry, line, travelers) {
    const live =
      line != null
        ? Math.round(lineAmount(line) / Math.max(1, Number(travelers) || 1))
        : 0;
    const stored = Math.max(0, Math.round(Number(entry?.share) || 0));
    const paid = Math.max(0, Math.round(Number(entry?.paid) || 0));
    if (paid > 0 && stored > 0 && paid >= stored) {
      return Math.max(stored, paid);
    }
    return live || stored || paid;
  }

  function personalPayStatusLabel(paid, share) {
    const due = Math.max(0, share - paid);
    if (due <= 0) return `Versato ${formatEuro(paid)} · Saldato`;
    return `Versato ${formatEuro(paid)} · Da saldare ${formatEuro(due)}`;
  }

  function listPersonalPaymentEntries(tripId) {
    const prefix = paymentPrefix(tripId);
    if (!prefix) return [];
    const out = [];
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      try {
        const entry = JSON.parse(localStorage.getItem(key) || "null");
        if (!entry || !Number.isFinite(Number(entry.paid))) continue;
        out.push({
          key,
          lineId: key.slice(prefix.length),
          title: String(entry.title || "Voce preventivo"),
          paid: Math.max(0, Math.round(Number(entry.paid) || 0)),
          share: Math.max(0, Math.round(Number(entry.share) || 0)),
        });
      } catch {
        /* skip bad rows */
      }
    }
    return out;
  }

  function totalPersonalPaidCents(tripId) {
    return listPersonalPaymentEntries(tripId).reduce((sum, row) => sum + row.paid, 0);
  }

  function personalBudgetRemaining(tripId) {
    const budget = readPrivateBudgetCents(tripId);
    if (budget == null) return { budget: null, personal: totalPersonalPaidCents(tripId), remaining: null };
    const personal = totalPersonalPaidCents(tripId);
    return { budget, personal, remaining: budget - personal };
  }

  function monthsUntilMonthBeforeDeparture(startIso) {
    const raw = String(startIso || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
    const start = new Date(`${raw}T12:00:00`);
    if (Number.isNaN(+start)) return null;
    const deadline = new Date(start.getFullYear(), start.getMonth(), 1);
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    if (deadline <= today) return 0;
    return Math.max(
      0,
      (deadline.getFullYear() - today.getFullYear()) * 12 + (deadline.getMonth() - today.getMonth())
    );
  }

  function resolveTripForPersonalPlan(tripId) {
    try {
      if (
        tripLoadCache?.payload?.auth?.id === tripId &&
        tripLoadCache.payload?.data?.trip
      ) {
        return tripLoadCache.payload.data.trip;
      }
      const row = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}")[tripId];
      return row?.trip || null;
    } catch {
      return null;
    }
  }

  function buildPersonalFundingPlan(tripId, trip = null, quote = null) {
    const liveTrip = trip || resolveTripForPersonalPlan(tripId);
    const pv = quote || liveTrip?.meta?.preventivo || null;
    const lines = Array.isArray(pv?.lines) ? pv.lines : [];
    const travelers = Math.max(1, Number(pv?.params?.travelers || liveTrip?.members?.length || 1));
    const entries = Object.fromEntries(
      listPersonalPaymentEntries(tripId).map((row) => [row.lineId, row])
    );
    let shareTotal = 0;
    let paidTotal = 0;
    let dueTotal = 0;
    for (const line of lines) {
      const entry = line?.id ? entries[line.id] : null;
      const paid = Math.max(0, Math.round(Number(entry?.paid) || 0));
      const share = settledShareForDisplay(
        entry || { paid, share: Math.round(lineAmount(line) / travelers) },
        line,
        travelers
      );
      shareTotal += share;
      paidTotal += Math.min(paid, share);
      dueTotal += Math.max(0, share - paid);
    }
    const start = String(pv?.params?.start || liveTrip?.start || liveTrip?.startDate || "").slice(0, 10);
    const months = monthsUntilMonthBeforeDeparture(start);
    const monthly =
      dueTotal <= 0 ? 0 : months == null ? null : months === 0 ? dueTotal : Math.ceil(dueTotal / months);
    let deadlineLabel = "";
    if (start && /^\d{4}-\d{2}-\d{2}$/.test(start)) {
      const d = new Date(`${start}T12:00:00`);
      const prev = new Date(d.getFullYear(), d.getMonth() - 1, 1);
      deadlineLabel = prev.toLocaleDateString("it-IT", { month: "long", year: "numeric" });
    }
    return {
      shareTotal,
      paidTotal,
      due: dueTotal,
      months,
      monthly,
      start,
      deadlineLabel,
      travelers,
      lineCount: lines.length,
    };
  }

  function personalFundingPlanHtml(plan, { compact = false } = {}) {
    if (!plan || plan.lineCount <= 0) return "";
    let body;
    if (plan.due <= 0) {
      body = `<p class="pv-funding-ok">Hai già coperto tutta la tua quota (${formatEuro(plan.shareTotal)}).</p>`;
    } else if (plan.months == null) {
      body = `<p>Ti manca <strong>${formatEuro(plan.due)}</strong>. Imposta la data di partenza del viaggio per il piano mensile.</p>`;
    } else if (plan.months === 0) {
      body = `<p>Ti manca <strong>${formatEuro(plan.due)}</strong>. Sei nel mese della partenza (o oltre): metti da parte subito il residuo.</p>`;
    } else {
      body = `<p>Da pagare ancora: <strong>${formatEuro(plan.due)}</strong>. Per finire di pagare entro <strong>${escapeTp(
        plan.deadlineLabel || "il mese prima"
      )}</strong>: <strong>${formatEuro(plan.monthly)} / mese</strong> × ${plan.months} ${
        plan.months === 1 ? "mese" : "mesi"
      }.</p>`;
    }
    return `<div class="pv-funding-plan" data-pv-funding="1">
      ${compact ? "" : "<h3>Il tuo piano personale</h3>"}
      <p class="pv-funding-meta">La tua quota del preventivo: ${formatEuro(plan.shareTotal)} · Già pagato: ${formatEuro(
      plan.paidTotal
    )} · Da pagare ancora: ${formatEuro(plan.due)}</p>
      <p class="pv-funding-meta">Questi sono i pagamenti del preventivo. Il risparmio che scrivi tu in «Risparmio» è una cosa diversa.</p>
      ${body}
    </div>`;
  }

  const FOOD_MEAL_CHOICES = {
    breakfast: [
      { id: "hotel_free", label: "Colazione hotel inclusa", weight: 0 },
      { id: "cafe", label: "Colazione al bar / caffè", weight: 0.22 },
      { id: "skip", label: "Salto la colazione", weight: 0 },
    ],
    lunch: [
      { id: "packed", label: "Cibo al sacco", weight: 0.18 },
      { id: "fast", label: "Fast food / street food", weight: 0.32 },
      { id: "restaurant", label: "Ristorante a pranzo", weight: 0.48 },
      { id: "skip", label: "Salto il pranzo", weight: 0 },
    ],
    dinner: [
      { id: "packed", label: "Cena semplice / al sacco", weight: 0.2 },
      { id: "fast", label: "Fast food / street food", weight: 0.36 },
      { id: "restaurant", label: "Ristorante a cena", weight: 0.55 },
      { id: "skip", label: "Salto la cena", weight: 0 },
    ],
  };

  function foodPlanStorageKey(tripId) {
    const session = JSON.parse(localStorage.getItem("viavia-account-v1") || "null");
    const owner = session?.user?.username;
    return owner && tripId ? `pv-food-plan:${JSON.stringify([owner, tripId])}` : "";
  }

  function readFoodPlan(tripId, pv = null) {
    const fallback = {
      breakfast: "hotel_free",
      lunch: "fast",
      dinner: "restaurant",
    };
    try {
      const fromMeta = pv?.foodPlan;
      if (fromMeta && typeof fromMeta === "object") {
        return {
          breakfast: fromMeta.breakfast || fallback.breakfast,
          lunch: fromMeta.lunch || fallback.lunch,
          dinner: fromMeta.dinner || fallback.dinner,
        };
      }
      const key = foodPlanStorageKey(tripId);
      if (!key) return fallback;
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (!raw || typeof raw !== "object") return fallback;
      return {
        breakfast: raw.breakfast || fallback.breakfast,
        lunch: raw.lunch || fallback.lunch,
        dinner: raw.dinner || fallback.dinner,
      };
    } catch {
      return fallback;
    }
  }

  function writeFoodPlan(tripId, plan) {
    const key = foodPlanStorageKey(tripId);
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(plan));
    } catch {
      /* ignore */
    }
  }

  function stayDaysForFood(start, end, trip) {
    if (start && end) {
      const a = Date.parse(start);
      const b = Date.parse(end);
      if (Number.isFinite(a) && Number.isFinite(b) && b >= a) {
        return Math.max(1, Math.round((b - a) / 86400000) + 1);
      }
    }
    const days = tripDays(trip || {});
    return days.length || 7;
  }

  function estimateFoodPlan(destination, title, start, end, trip, choices) {
    const band = destinationCostBand(destination, title);
    const days = stayDaysForFood(start, end, trip);
    const mid = ((Number(band.foodDay[0]) || 0) + (Number(band.foodDay[1]) || 0)) / 2;
    const pick = (slot, id) =>
      (FOOD_MEAL_CHOICES[slot] || []).find((row) => row.id === id) || FOOD_MEAL_CHOICES[slot][0];
    const breakfast = pick("breakfast", choices.breakfast);
    const lunch = pick("lunch", choices.lunch);
    const dinner = pick("dinner", choices.dinner);
    const dayEuro = mid * (breakfast.weight + lunch.weight + dinner.weight);
    const dayCents = Math.max(0, Math.round(dayEuro * 100));
    const totalCents = dayCents * days;
    return {
      band,
      days,
      mid,
      breakfast,
      lunch,
      dinner,
      dayCents,
      totalCents,
      loDayCents: Math.max(0, Math.round(band.foodDay[0] * (breakfast.weight + lunch.weight + dinner.weight) * 100)),
      hiDayCents: Math.max(0, Math.round(band.foodDay[1] * (breakfast.weight + lunch.weight + dinner.weight) * 100)),
    };
  }

  function foodMealSelectHtml(slot, selectedId, estimate) {
    const mid = estimate.mid || 30;
    return `<label>${slot === "breakfast" ? "Colazione" : slot === "lunch" ? "Pranzo" : "Cena"}
      <select data-food-meal="${slot}">${(FOOD_MEAL_CHOICES[slot] || [])
        .map((opt) => {
          const euro = Math.round(mid * opt.weight);
          const hint = opt.weight === 0 ? "0 €" : `~${euro} €`;
          return `<option value="${opt.id}" ${opt.id === selectedId ? "selected" : ""}>${escapeTp(
            opt.label
          )} (${hint}/gg)</option>`;
        })
        .join("")}</select>
    </label>`;
  }

  function foodPlanCardHtml(tripId, dest, title, start, end, trip, pv) {
    const choices = readFoodPlan(tripId, pv);
    const estimate = estimateFoodPlan(dest, title, start, end, trip, choices);
    return `<section class="pv-tp-card pv-food-plan" data-pv-food-plan="1">
      <h3>Stima cibo sul posto</h3>
      <p class="pv-tp-muted">Prezzi medi per <strong>${escapeTp(dest || "destinazione")}</strong> (${escapeTp(
        estimate.band.label
      )}, tipico ${estimate.band.foodDay[0]}–${estimate.band.foodDay[1]} €/giorno). Scegli lo stile dei pasti: la stima si aggiorna subito per ${estimate.days} giorni.</p>
      <div class="pv-food-meals">
        ${foodMealSelectHtml("breakfast", choices.breakfast, estimate)}
        ${foodMealSelectHtml("lunch", choices.lunch, estimate)}
        ${foodMealSelectHtml("dinner", choices.dinner, estimate)}
      </div>
      <div class="pv-food-summary" data-food-summary>
        <p><strong>${formatEuro(estimate.dayCents)}</strong> a persona / giorno · totale viaggio <strong data-food-total>${formatEuro(
          estimate.totalCents
        )}</strong></p>
        <p class="pv-tp-muted">Fascia orientativa ${formatEuro(estimate.loDayCents * estimate.days)}–${formatEuro(
          estimate.hiDayCents * estimate.days
        )}. ${escapeTp(estimate.band.note)}</p>
      </div>
      <div class="pv-tp-actions">
        <button type="button" class="pv-tp-primary" data-food-add-line>Aggiungi stima cibo al preventivo</button>
      </div>
      <p class="pv-tp-status" data-food-status></p>
    </section>`;
  }

  function refreshFoodPlanSummary(root, tripId, dest, title, start, end, trip, pv) {
    const card = root?.querySelector?.("[data-pv-food-plan]");
    if (!card) return null;
    const choices = {
      breakfast: card.querySelector('[data-food-meal="breakfast"]')?.value || "hotel_free",
      lunch: card.querySelector('[data-food-meal="lunch"]')?.value || "fast",
      dinner: card.querySelector('[data-food-meal="dinner"]')?.value || "restaurant",
    };
    writeFoodPlan(tripId, choices);
    const estimate = estimateFoodPlan(dest, title, start, end, trip, choices);
    const summary = card.querySelector("[data-food-summary]");
    if (summary) {
      summary.innerHTML = `<p><strong>${formatEuro(estimate.dayCents)}</strong> a persona / giorno · totale viaggio <strong data-food-total>${formatEuro(
        estimate.totalCents
      )}</strong></p>
        <p class="pv-tp-muted">Fascia orientativa ${formatEuro(estimate.loDayCents * estimate.days)}–${formatEuro(
          estimate.hiDayCents * estimate.days
        )}. ${escapeTp(estimate.band.note)}</p>`;
    }
    // Refresh option hints with live mid price.
    for (const slot of ["breakfast", "lunch", "dinner"]) {
      const select = card.querySelector(`[data-food-meal="${slot}"]`);
      if (!select) continue;
      const selected = select.value;
      select.innerHTML = (FOOD_MEAL_CHOICES[slot] || [])
        .map((opt) => {
          const euro = Math.round(estimate.mid * opt.weight);
          const hint = opt.weight === 0 ? "0 €" : `~${euro} €`;
          return `<option value="${opt.id}" ${opt.id === selected ? "selected" : ""}>${escapeTp(
            opt.label
          )} (${hint}/gg)</option>`;
        })
        .join("");
    }
    return { choices, estimate };
  }

  function syncBudgetCardWithPersonal(tripId) {
    const budget = readPrivateBudgetCents(tripId);
    if (budget == null) return;
    const personal = totalPersonalPaidCents(tripId);
    const card = document.querySelector("#root .budget-card");
    if (card) {
      card.dataset.pvPersonalBudget = "1";
      const strong = card.querySelector(".budget-total strong");
      const su = card.querySelector(".budget-total span");
      const avail = card.querySelector(".row-between > span");
      if (strong) strong.textContent = formatEuro(personal);
      if (su) su.textContent = `su ${formatEuro(budget)}`;
      if (avail) {
        const left = budget - personal;
        avail.textContent = left < 0 ? "Budget superato" : `${formatEuro(left)} disponibili`;
      }
      const bar = card.querySelector(".budget-total + *");
      if (bar && bar !== card.querySelector(".row-between")) {
        const pct = budget > 0 ? Math.min(100, Math.round((personal / budget) * 100)) : 0;
        if (bar.style) bar.style.setProperty("--pv-budget-pct", `${pct}%`);
        const fill = bar.querySelector?.("[style*='width'], .fill, span");
        if (fill?.style) fill.style.width = `${pct}%`;
      }
    }
    const box = document.querySelector(".pv-budget-box:not(.pv-personal-payments)");
    if (box) {
      let meta = box.querySelector(".pv-budget-personal-meta");
      if (!meta) {
        meta = document.createElement("p");
        meta.className = "pv-budget-personal-meta";
        meta.style.cssText = "margin:8px 0 0;font-size:.82rem;color:#5b7076";
        box.appendChild(meta);
      }
      const left = budget - personal;
      meta.textContent =
        personal > 0
          ? `Spese personali preventivo ${formatEuro(personal)} · ${left < 0 ? "oltre budget" : formatEuro(left) + " ancora disponibili"}`
          : "Le quote saldate in Preventivo scalano questo budget.";
    }
  }

  function renderPreventivoPersonalLedger(host, tripId) {
    if (!host) return;
    let box = host.querySelector(":scope > .pv-tp-personal-ledger, .pv-tp-personal-ledger");
    const trip = resolveTripForPersonalPlan(tripId);
    const quote = trip?.meta?.preventivo || null;
    const plan = buildPersonalFundingPlan(tripId, trip, quote);
    const rows = listPersonalPaymentEntries(tripId).filter((r) => r.paid > 0);
    if (!rows.length && plan.lineCount <= 0) {
      box?.remove();
      return;
    }
    if (!box) {
      box = document.createElement("section");
      box.className = "pv-tp-card pv-tp-personal-ledger";
      const lines = host.querySelector("#pv-tp-lines");
      if (lines?.parentElement) lines.parentElement.insertAdjacentElement("afterend", box);
      else host.prepend(box);
    }
    const total = rows.reduce((s, r) => s + r.paid, 0);
    const budget = readPrivateBudgetCents(tripId);
    const left = budget != null ? budget - total : null;
    const listHtml = rows.length
      ? `<ul class="pv-tp-personal-list">${rows
          .map((r) => {
            const line = quote?.lines?.find((l) => l.id === r.lineId);
            const share = settledShareForDisplay(r, line, plan.travelers);
            return `<li><strong>${escapeTp(line?.title || r.title)}</strong><br>${personalPayStatusLabel(
              r.paid,
              share
            )}</li>`;
          })
          .join("")}</ul>`
      : `<p class="pv-tp-muted">Nessun versamento registrato ancora: segna «Hai già versato» sulle voci sopra.</p>`;
    box.innerHTML = `
      <h3>Pagamenti personali del preventivo</h3>
      ${personalFundingPlanHtml(plan)}
      <p class="pv-tp-muted">Quote già versate su questo dispositivo · totale ${formatEuro(total)}${
        budget != null
          ? ` · budget ${formatEuro(budget)} · ${left < 0 ? "superato" : formatEuro(left) + " disponibili"}`
          : ""
      }</p>
      ${listHtml}
    `;
  }

  function refreshPersonalBudgetUi(tripId) {
    const authId = tripId || tripAuth()?.id;
    if (!authId) return;
    const money = document.querySelector(".money-stats");
    if (money) showPersonalPayments(money);
    syncBudgetCardWithPersonal(authId);
    const pvHost =
      document.getElementById("pv-tp-body") ||
      document.querySelector(".pv-tp-root") ||
      document.querySelector(".pv-preventivo-workspace");
    if (pvHost) renderPreventivoPersonalLedger(pvHost, authId);
    const trip = resolveTripForPersonalPlan(authId);
    const plan = buildPersonalFundingPlan(authId, trip, trip?.meta?.preventivo || null);
    const planHtml = personalFundingPlanHtml(plan, { compact: true });
    for (const slot of document.querySelectorAll("[data-pv-funding-slot]")) {
      slot.innerHTML = planHtml;
    }
  }

  function paymentRow(line, idx, travelers, prefix, opts = {}) {
    const total = lineAmount(line);
    const share = Math.round(total / travelers);
    const stored =
      prefix && line.id ? JSON.parse(localStorage.getItem(prefix + line.id) || "null") : null;
    const paid = Number(stored?.paid) || 0;
    const displayShare = settledShareForDisplay(
      { paid, share: Number(stored?.share) || share },
      line,
      travelers
    );
    const due = Math.max(0, displayShare - paid);
    const residualLabel = due > 0 ? `Residuo ${formatEuro(due)}` : "Saldato";
    const status = ["STIMA", "DA VERIFICARE", "VERIFICATO", "SCADUTO"].includes(line.status)
      ? line.status
      : "STIMA";
    const badgeClass = status === "DA VERIFICARE" ? "WARN" : status;
    const openEdit = opts.openEdit ? " open" : "";
    const canPay = Boolean(line.id && prefix);
    const payStrip = canPay
      ? `<div class="pv-tp-pay-strip">
          <label>Hai già versato (€)
            <input data-paid type="number" min="0" step="0.01" inputmode="decimal" value="${paid / 100}">
          </label>
          <button type="button" class="pv-tp-ghost" data-payment="partial">Salva</button>
          <button type="button" class="pv-tp-primary" data-payment="full">Salda tutto</button>
          <p role="status" data-pay-status></p>
        </div>`
      : `<p class="pv-tp-pay-hint">Salva la voce per registrare quanto hai versato della tua quota.</p>`;
    return `<article class="pv-tp-line" data-line-idx="${idx}">
      <header class="pv-tp-line-head">
        <div class="pv-tp-line-head-main">
          <div class="pv-tp-line-title-row">
            <strong data-line-title>${escapeTp(line.title || "Nuova voce")}</strong>
            <span class="pv-badge ${badgeClass}" data-line-badge>${escapeTp(status)}</span>
          </div>
          <p class="pv-payment-info" data-line-share>La tua quota <strong>${formatEuro(share)}</strong> · Versato ${formatEuro(paid)} · ${residualLabel}</p>
        </div>
        <b data-line-total>${formatEuro(total)}</b>
      </header>
      ${payStrip}
      <details class="pv-tp-edit-panel"${openEdit}>
        <summary>Modifica voce</summary>
        <label>Descrizione<input data-k="title" value="${escapeTp(line.title || "Nuova voce")}"></label>
        <label>Importo di gruppo (€)<input data-k="euros" type="number" min="0" step="0.01" inputmode="decimal" value="${total / 100}"></label>
        <label>Stato del prezzo<select data-k="status">${["STIMA", "DA VERIFICARE", "VERIFICATO", "SCADUTO"]
          .map((v) => `<option ${v === status ? "selected" : ""}>${v}</option>`)
          .join("")}</select></label>
        <p class="pv-tp-muted">Verificato = prezzo confermato. Usa «Hai già versato» sopra per le quote pagate.</p>
        <div class="pv-tp-line-actions">
          <button type="button" class="pv-tp-primary" data-save-line>Salva voce</button>
          <button type="button" class="pv-tp-danger" data-remove-line>Elimina</button>
        </div>
        <p role="status" data-line-status></p>
      </details>
    </article>`;
  }

  function syncPreventivoLinePreview(row, travelers) {
    if (!row) return;
    const titleInput = row.querySelector('[data-k="title"]');
    const eurosInput = row.querySelector('[data-k="euros"]');
    const statusInput = row.querySelector('[data-k="status"]');
    const titleEl = row.querySelector("[data-line-title]");
    const totalEl = row.querySelector("[data-line-total]");
    const shareEl = row.querySelector("[data-line-share]");
    const badge = row.querySelector("[data-line-badge]");
    const paidField = row.querySelector("[data-paid]");
    const title = titleInput?.value?.trim() || "Nuova voce";
    const totalCents = Math.max(0, Math.round(Number(eurosInput?.value || 0) * 100));
    const share = Math.round(totalCents / Math.max(1, travelers));
    const paid = Math.max(0, Math.round(Number(paidField?.value || 0) * 100));
    const due = Math.max(0, share - paid);
    if (titleEl) titleEl.textContent = title;
    if (totalEl) totalEl.textContent = formatEuro(totalCents);
    if (shareEl) {
      shareEl.innerHTML = `La tua quota <strong>${formatEuro(share)}</strong> · Versato ${formatEuro(paid)} · ${
        due > 0 ? `Residuo ${formatEuro(due)}` : "Saldato"
      }`;
    }
    if (badge && statusInput) {
      const status = statusInput.value || "STIMA";
      badge.textContent = status;
      badge.className = `pv-badge ${status === "DA VERIFICARE" ? "WARN" : status}`;
    }
    row.dataset.dirty = "1";
  }

  function showPersonalPayments(money) {
    if (!money?.parentElement) return;
    const auth = tripAuth();
    const prefix = auth && paymentPrefix(auth.id);
    let box = money.parentElement.querySelector(".pv-personal-payments");
    if (!prefix) {
      box?.remove();
      return;
    }
    const trip =
      tripLoadCache?.payload?.auth?.id === auth.id && tripLoadCache.payload.auth.key === auth.key
        ? tripLoadCache.payload.data.trip
        : resolveTripForPersonalPlan(auth.id);
    const quote = trip?.meta?.preventivo;
    const travelers = Math.max(1, Number(quote?.params?.travelers || trip?.members?.length || 1));
    const plan = buildPersonalFundingPlan(auth.id, trip, quote);
    const entries = listPersonalPaymentEntries(auth.id).filter((r) => r.paid > 0);
    const rows = entries.map((entry) => {
      const line = quote?.lines?.find((l) => l.id === entry.lineId);
      const share = settledShareForDisplay(entry, line, travelers);
      return `<li><strong>${escapeTp(line?.title || entry.title)}</strong><br>${personalPayStatusLabel(entry.paid, share)}</li>`;
    });
    if (!rows.length && plan.lineCount <= 0) {
      box?.remove();
      return;
    }
    if (!box) {
      box = document.createElement("section");
      box.className = "pv-budget-box pv-personal-payments";
      money.after(box);
    }
    const total = entries.reduce((s, r) => s + r.paid, 0);
    const budget = readPrivateBudgetCents(auth.id);
    const left = budget != null ? budget - total : null;
    const budgetLine =
      budget != null
        ? `<p>Totale versato ${formatEuro(total)} · budget privato ${formatEuro(budget)} · ${
            left < 0 ? "superato" : formatEuro(left) + " disponibili"
          }</p>`
        : `<p>Totale versato ${formatEuro(total)} (imposta un budget privato per vedere il residuo sul budget)</p>`;
    const listHtml = rows.length
      ? `<ul>${rows.join("")}</ul>`
      : `<p>Nessun versamento ancora: apri Preventivo e segna quanto hai già pagato.</p>`;
    const html = `<h3>Pagamenti personali del preventivo</h3><p>Quanto hai già pagato delle voci del preventivo, su questo dispositivo. Diverso dal risparmio scritto a mano.</p>${personalFundingPlanHtml(
      plan
    )}${budgetLine}${listHtml}`;
    if (box.innerHTML !== html) box.innerHTML = html;
  }

  async function renderTripPreventivoSection() {
    const body = getPreventivoRenderRoot();
    if (!body) return;
    body.innerHTML = `<p class="pv-tp-muted">Caricamento preventivo…</p>`;
    try {
      // Mai bloccato su «Caricamento…» (bug video): timeout 8s, poi Riprova.
      const { auth, data } = await Promise.race([
        loadTrip({ force: true }),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Il preventivo ci mette troppo. Controlla la connessione e tocca Riprova.")),
            8000
          )
        ),
      ]);
      const trip = data.trip || {};
      const pv = trip.meta?.preventivo || { scenario: "economico", lines: [], totals: {} };
      const lines = Array.isArray(pv.lines) ? pv.lines : [];
      const group = Number(pv.totals?.groupCents) || lines.reduce((s, l) => s + (Number(l.totalCents) || (Number(l.unitCents) || 0) * (Number(l.qty) || 1)), 0);
      const travelers = Math.max(1, Number(pv.params?.travelers || trip.members?.length || 1));
      const pp = Math.round(group / travelers);
      const dest = pv.params?.destination || trip.destination || "";
      const start = pv.params?.start || trip.start || "";
      const end = pv.params?.end || trip.end || "";
      const esimHtml =
        typeof window.__pvEsimBlockHtml === "function"
          ? window.__pvEsimBlockHtml(dest, start, end, { compact: true })
          : `<p class="pv-tp-muted">Parte eSIM (SIM digitale) non ancora pronta. Ricarica la pagina e riprova.</p>`;
      const fundingPlan = buildPersonalFundingPlan(auth.id, trip, pv);
      const foodHtml = foodPlanCardHtml(
        auth.id,
        dest,
        trip.title || pv.params?.title || "",
        start,
        end,
        trip,
        pv
      );

      const lineRows = lines.length
        ? lines
            .map((line, idx) => paymentRow(line, idx, travelers, paymentPrefix(auth.id)))
            .join("")
        : `<p class="pv-tp-muted">Nessuna voce ancora. Aggiungine una o apri il Preventivo intelligente.</p>`;

      body.innerHTML = `
        <section class="pv-tp-card">
          <header class="pv-quote-summary"><span>Scenario ${escapeTp(pv.scenario || "viaggio")}</span><h3>${formatEuro(pp)} <small>a persona</small></h3><span>${formatEuro(group)} per il gruppo · ${travelers} ${travelers === 1 ? "persona" : "persone"}</span></header>
          <div data-pv-funding-slot>${personalFundingPlanHtml(fundingPlan, { compact: true })}</div>
          <div class="pv-tp-lines" id="pv-tp-lines">${lineRows}</div>
          <div class="pv-tp-actions">
            <button type="button" class="pv-tp-primary" id="pv-tp-add-line">+ Aggiungi voce</button>
            <button type="button" class="pv-tp-ghost" id="pv-tp-save">Salva tutte</button>
            <button type="button" class="pv-tp-ghost" id="pv-tp-import">Importa foglio / PDF / foto</button>
            <button type="button" class="pv-tp-ghost" id="pv-tp-open-smart">Apri Preventivo intelligente</button>
          </div>
          <p class="pv-tp-status" id="pv-tp-status"></p>
        </section>
        ${foodHtml}
        <section class="pv-tp-card">
          <h3>eSIM per ${escapeTp(dest || "destinazione")}</h3>
          <p class="pv-tp-muted">Tariffe indicative per i giorni di permanenza. Tocca un operatore per verificare prezzi aggiornati.</p>
          ${esimHtml}
        </section>
      `;

      const list = body.querySelector("#pv-tp-lines");
      const markPayStatus = (el, text, isErr = false) => {
        if (!el) return;
        el.textContent = text;
        if (isErr) el.dataset.err = "1";
        else delete el.dataset.err;
      };
      list.oninput = (event) => {
        const row = event.target.closest(".pv-tp-line");
        if (!row) return;
        if (
          event.target.matches('[data-k="title"], [data-k="euros"], [data-k="status"], [data-paid]')
        ) {
          syncPreventivoLinePreview(row, travelers);
        }
      };
      list.onchange = list.oninput;
      list.onclick = (event) => {
        const row = event.target.closest(".pv-tp-line");
        if (!row) return;
        if (event.target.closest("[data-save-line]")) {
          const lineStatus = row.querySelector("[data-line-status]");
          markPayStatus(lineStatus, "Salvataggio…");
          void saveTripPreventivoSection(auth, data, pv).then(() => {
            /* render refreshes status */
          });
          return;
        }
        if (event.target.closest("[data-remove-line]")) {
          row.remove();
          void saveTripPreventivoSection(auth, data, pv);
          return;
        }
        const action = event.target.closest("[data-payment]")?.dataset.payment;
        if (!action) return;
        const line = lines[Number(row.dataset.lineIdx)];
        const status = row.querySelector("[data-pay-status]");
        const field = row.querySelector("[data-paid]");
        try {
          const prefix = paymentPrefix(auth.id);
          if (!prefix || !line?.id) throw new Error("Accedi e salva la voce prima di registrare il pagamento.");
          if (Math.round(Number(row.querySelector('[data-k="euros"]').value) * 100) !== lineAmount(line)) {
            throw new Error("Salva prima la voce con il nuovo importo.");
          }
          const share = Math.round(lineAmount(line) / travelers);
          const paid = action === "full" ? share : Math.round(field.valueAsNumber * 100);
          if (
            !Number.isSafeInteger(paid) ||
            paid < 0 ||
            paid > share ||
            (action !== "full" && !field.validity.valid)
          ) {
            throw new Error("Inserisci un importo tra zero e la tua quota.");
          }
          localStorage.setItem(prefix + line.id, JSON.stringify({ title: line.title, paid, share }));
          field.value = String(paid / 100);
          syncPreventivoLinePreview(row, travelers);
          delete row.dataset.dirty;
          refreshPersonalBudgetUi(auth.id);
          const budgetInfo = personalBudgetRemaining(auth.id);
          if (budgetInfo.budget == null) {
            markPayStatus(
              status,
              "Registrato nelle spese personali. Imposta un budget privato in Spese per scalare il residuo."
            );
          } else if (budgetInfo.remaining < 0) {
            markPayStatus(
              status,
              `Registrato nelle spese personali. Budget superato di ${formatEuro(-budgetInfo.remaining)}.`
            );
          } else {
            markPayStatus(
              status,
              `Registrato nelle spese personali. Restano ${formatEuro(budgetInfo.remaining)} sul budget privato.`
            );
          }
        } catch (err) {
          markPayStatus(status, err.message || "Pagamento non salvato.", true);
        }
      };
      body.querySelector("#pv-tp-add-line").onclick = () => {
        list.querySelector(":scope > .pv-tp-muted")?.remove();
        list.insertAdjacentHTML(
          "beforeend",
          paymentRow({}, -1, travelers, "", { openEdit: true })
        );
        const created = list.lastElementChild;
        syncPreventivoLinePreview(created, travelers);
        created.querySelector('[data-k="title"]')?.focus();
      };
      body.querySelector("#pv-tp-open-smart")?.addEventListener("click", () => {
        if (document.getElementById("pv-trip-preventivo-panel") && !document.getElementById("pv-trip-preventivo-panel").hidden) {
          closeTripPreventivoSection();
        }
        if (typeof window.__pvOpenPreventivoSection === "function") window.__pvOpenPreventivoSection("budget");
        else if (typeof window.__pvOpenPreventivo === "function") window.__pvOpenPreventivo();
      });
      body.querySelector("#pv-tp-import")?.addEventListener("click", () => {
        if (typeof window.__pvOpenPreventivoImport === "function") {
          window.__pvOpenPreventivoImport();
          return;
        }
        if (typeof window.__pvOpenPreventivoSection === "function") window.__pvOpenPreventivoSection("budget");
        else if (typeof window.__pvOpenPreventivo === "function") window.__pvOpenPreventivo();
      });
      body.querySelector("#pv-tp-save")?.addEventListener("click", () =>
        void saveTripPreventivoSection(auth, data, pv)
      );
      const foodCard = body.querySelector("[data-pv-food-plan]");
      if (foodCard) {
        const syncFood = () =>
          refreshFoodPlanSummary(
            body,
            auth.id,
            dest,
            trip.title || pv.params?.title || "",
            start,
            end,
            trip,
            pv
          );
        foodCard.addEventListener("change", (ev) => {
          if (ev.target?.matches?.("[data-food-meal]")) syncFood();
        });
        foodCard.querySelector("[data-food-add-line]")?.addEventListener("click", () => {
          const live = syncFood() || {
            choices: readFoodPlan(auth.id, pv),
            estimate: estimateFoodPlan(
              dest,
              trip.title || "",
              start,
              end,
              trip,
              readFoodPlan(auth.id, pv)
            ),
          };
          const euros = Math.max(0, Number((live.estimate.totalCents / 100).toFixed(2)));
          const title = `Cibo (${live.choices.breakfast}/${live.choices.lunch}/${live.choices.dinner})`;
          list.querySelector(":scope > .pv-tp-muted")?.remove();
          const existing = [...list.querySelectorAll(".pv-tp-line")].find((row) =>
            /^Cibo\b/i.test(row.querySelector('[data-k="title"]')?.value || "")
          );
          if (existing) {
            const titleInput = existing.querySelector('[data-k="title"]');
            const eurosInput = existing.querySelector('[data-k="euros"]');
            const statusInput = existing.querySelector('[data-k="status"]');
            if (titleInput) titleInput.value = title;
            if (eurosInput) eurosInput.value = String(euros);
            if (statusInput) statusInput.value = "STIMA";
            existing.querySelector(".pv-tp-edit-panel")?.setAttribute("open", "");
            syncPreventivoLinePreview(existing, travelers);
          } else {
            list.insertAdjacentHTML(
              "beforeend",
              paymentRow(
                { title, status: "STIMA", totalCents: live.estimate.totalCents },
                -1,
                travelers,
                "",
                { openEdit: true }
              )
            );
            syncPreventivoLinePreview(list.lastElementChild, travelers);
          }
          const status = foodCard.querySelector("[data-food-status]");
          if (status) {
            status.textContent = "Stima cibo aggiunta alle voci. Tocca «Salva voce» o «Salva tutte».";
          }
          writeFoodPlan(auth.id, live.choices);
        });
      }
      refreshPersonalBudgetUi(auth.id);
    } catch (err) {
      body.innerHTML = `<p class="pv-tp-status" style="color:#7a2e28">${escapeTp(err.message || "Preventivo non disponibile")}</p>
        <button type="button" class="pv-tp-ghost" id="pv-tp-retry" style="min-height:48px">Riprova</button>`;
      body.querySelector("#pv-tp-retry")?.addEventListener("click", () => void renderTripPreventivoSection());
    }
  }

  async function saveTripPreventivoSection(auth, data, prevPv) {
    const root = getPreventivoRenderRoot() || document;
    const status = root.querySelector?.("#pv-tp-status") || document.getElementById("pv-tp-status");
    const saveBtn = root.querySelector?.("#pv-tp-save") || document.getElementById("pv-tp-save");
    const lineSaveBtns = [...(root.querySelectorAll?.("[data-save-line]") || [])];
    if (saveBtn) saveBtn.disabled = true;
    for (const btn of lineSaveBtns) btn.disabled = true;
    if (status) status.textContent = "Salvataggio…";
    try {
      const rows = [...(root.querySelectorAll?.("#pv-tp-lines .pv-tp-line") || document.querySelectorAll("#pv-tp-lines .pv-tp-line"))];
      const lines = rows.map((row, i) => {
        const original = prevPv?.lines?.[Number(row.dataset.lineIdx)] || {};
        const title = row.querySelector('[data-k="title"]')?.value?.trim() || `Voce ${i + 1}`;
        const euros = Number(row.querySelector('[data-k="euros"]')?.value || 0);
        const statusVal = row.querySelector('[data-k="status"]')?.value || "STIMA";
        const totalCents = Math.max(0, Math.round(euros * 100));
        return {
          ...original,
          id: original.id || uid(),
          title,
          status: statusVal,
          unitCents: totalCents === lineAmount(original) ? original.unitCents ?? totalCents : totalCents,
          qty: totalCents === lineAmount(original) ? original.qty ?? 1 : 1,
          totalCents,
          source: original.source || "",
          key: original.key || "",
          mode: original.mode || "",
        };
      });
      const groupCents = lines.reduce((s, l) => s + (l.totalCents || 0), 0);
      const travelers = Math.max(1, Number(prevPv?.params?.travelers || data.trip?.members?.length || 1));
      const dest = prevPv?.params?.destination || data.trip?.destination || "";
      const start = prevPv?.params?.start || data.trip?.start || "";
      const end = prevPv?.params?.end || data.trip?.end || "";
      const esim =
        typeof window.__pvBuildEsimCatalog === "function"
          ? window.__pvBuildEsimCatalog(dest, start, end)
          : prevPv?.esim || null;
      const byStatus = { VERIFICATO: 0, STIMA: 0, "DA VERIFICARE": 0, SCADUTO: 0 };
      for (const l of lines) {
        const key = byStatus[l.status] != null ? l.status : "STIMA";
        byStatus[key] = (byStatus[key] || 0) + (l.totalCents || 0);
      }
      const foodChoices = readFoodPlan(auth.id, prevPv);
      const foodEstimate = estimateFoodPlan(
        dest,
        prevPv?.params?.title || data.trip?.title || "",
        start,
        end,
        data.trip,
        foodChoices
      );
      const preventivo = {
        ...(prevPv || {}),
        version: prevPv?.version || "20261029a",
        updated: new Date().toISOString(),
        scenario: prevPv?.scenario || "economico",
        params: {
          title: prevPv?.params?.title || data.trip?.title || "",
          destination: dest,
          start,
          end,
          travelers,
          currency: prevPv?.params?.currency || "EUR",
          airportIn: prevPv?.params?.airportIn || "",
          departureCity: prevPv?.params?.departureCity || "",
        },
        totals: {
          groupCents,
          perPersonCents: Math.round(groupCents / travelers),
          perDayPpCents: Math.round(groupCents / travelers / Math.max(1, Number(esim?.days) || 1)),
          byStatus,
        },
        lines,
        esim,
        foodPlan: {
          ...foodChoices,
          days: foodEstimate.days,
          dayCents: foodEstimate.dayCents,
          totalCents: foodEstimate.totalCents,
          band: foodEstimate.band.label,
        },
      };
      const trip = { ...data.trip };
      const meta = { ...(trip.meta && typeof trip.meta === "object" ? trip.meta : {}) };
      meta.preventivo = preventivo;
      trip.meta = meta;
      trip.notes =
        typeof window.__pvStripPreventivoNotes === "function"
          ? window.__pvStripPreventivoNotes(trip.notes)
          : String(trip.notes || "")
              .replace(/\n\n\[Preventivo [^\]]*\][^\n]*/g, "")
              .trim();
      let saved;
      try {
        saved = await saveTrip(auth, trip, data.revision);
      } catch (err) {
        // One retry after fresh GET (stale revision / concurrent SPA poll).
        const again = await loadTrip({ force: true });
        const trip2 = { ...again.data.trip };
        const meta2 = { ...(trip2.meta && typeof trip2.meta === "object" ? trip2.meta : {}) };
        meta2.preventivo = preventivo;
        trip2.meta = meta2;
        trip2.notes =
          typeof window.__pvStripPreventivoNotes === "function"
            ? window.__pvStripPreventivoNotes(trip2.notes)
            : String(trip2.notes || "")
                .replace(/\n\n\[Preventivo [^\]]*\][^\n]*/g, "")
                .trim();
        saved = await saveTrip(again.auth, trip2, again.data.revision);
      }
      try {
        const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}");
        const slot = db[auth.id] || { id: auth.id, key: auth.key };
        slot.trip = saved.trip || trip;
        slot.revision = saved.revision || (Number(data.revision) || 1) + 1;
        slot.key = auth.key;
        slot.updated = new Date().toISOString();
        db[auth.id] = slot;
        localStorage.setItem("viavia-local-trips-v1", JSON.stringify(db));
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new CustomEvent("pv-preventivo-synced", { detail: { tripId: auth.id } }));
      if (status) status.textContent = "Voci salvate.";
      injectPreventivoTripBanner();
      await renderTripPreventivoSection();
      const freshStatus =
        getPreventivoRenderRoot()?.querySelector?.("#pv-tp-status") ||
        document.getElementById("pv-tp-status");
      if (freshStatus) freshStatus.textContent = "Voci salvate.";
    } catch (err) {
      if (status) status.textContent = err.message || "Salvataggio non riuscito.";
    } finally {
      if (saveBtn) saveBtn.disabled = false;
      for (const btn of lineSaveBtns) btn.disabled = false;
    }
  }

  if (!window.__pvPreventivoBannerBound) {
    window.__pvPreventivoBannerBound = true;
    window.addEventListener("pv-preventivo-synced", () => {
      try {
        injectPreventivoTripBanner();
      } catch {
        /* ignore */
      }
    });
    // Delegated click: survives banner innerHTML rewrites from MutationObserver ticks.
    document.addEventListener(
      "click",
      (ev) => {
        if (ev.target?.closest?.("[data-pv-open-section]")) {
          ev.preventDefault();
          ev.stopPropagation();
          void openTripPreventivoSection();
          return;
        }
        const tab = ev.target?.closest?.(".pv-tab-preventivo, .main-tabs [role='tab'], .main-tabs button");
        if (!tab) return;
        const isPreventivo =
          tab.classList?.contains("pv-tab-preventivo") || /Preventivo/i.test(tab.textContent || "");
        if (!isPreventivo) return;
        const fill = () => {
          if (mountPreventivoTabPanel()) void renderTripPreventivoSection();
        };
        requestAnimationFrame(fill);
        setTimeout(fill, 40);
        setTimeout(fill, 160);
      },
      true
    );
    window.__pvOpenTripPreventivoSection = openTripPreventivoSection;
  }

  function ensureShareToast() {
    if (window.__pvShareToastBound) return;
    window.__pvShareToastBound = true;
    window.addEventListener("pv-share-blocked", (ev) => {
      const msg = ev?.detail?.message || "Condivisione non pronta.";
      let el = document.getElementById("pv-share-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "pv-share-toast";
        el.style.cssText =
          "position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:120000;max-width:min(420px,92vw);background:#7a1f1f;color:#fff;padding:12px 14px;border-radius:12px;font:600 13px/1.35 inherit;box-shadow:0 10px 30px rgba(0,0,0,.25)";
        document.body.appendChild(el);
      }
      el.textContent = msg;
      clearTimeout(el._t);
      el._t = setTimeout(() => el.remove(), 5200);
    });
  }

  function ensureMemberRemoveStyles() {
    let style = document.getElementById("pv-member-remove-css");
    if (!style) {
      style = document.createElement("style");
      style.id = "pv-member-remove-css";
      document.head.appendChild(style);
    }
    style.textContent = `
      .members-list > div{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      .members-list > div .pv-member-remove{
        appearance:none;border:0;margin-left:auto;border-radius:999px;padding:7px 11px;
        background:#f3e4e2;color:#7a2e28;font:700 12px inherit;cursor:pointer
      }
      .members-list > div .pv-member-remove:disabled{opacity:.55;cursor:wait}
      .pv-member-remove-note{margin:8px 0 0;color:#5b7380;font-size:.82rem;line-height:1.35}
      .pv-member-remove-toast{
        position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:120000;
        max-width:min(420px,92vw);background:#153b47;color:#fff;padding:12px 14px;border-radius:12px;
        font:600 13px/1.35 inherit;box-shadow:0 10px 30px rgba(0,0,0,.25)
      }
      .pv-member-remove-toast.err{background:#7a1f1f}
    `;
  }

  function showMemberRemoveToast(msg, isErr) {
    let el = document.getElementById("pv-member-remove-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "pv-member-remove-toast";
      el.className = "pv-member-remove-toast";
      document.body.appendChild(el);
    }
    el.className = "pv-member-remove-toast" + (isErr ? " err" : "");
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(() => el.remove(), 4200);
  }

  function scrubTripMemberRefs(trip, memberId) {
    const expenses = Array.isArray(trip.expenses) ? trip.expenses : [];
    const transfers = Array.isArray(trip.transfers) ? trip.transfers : [];
    const nextExpenses = [];
    for (const exp of expenses) {
      if (exp?.payer === memberId) continue;
      const shares = (Array.isArray(exp.shares) ? exp.shares : []).filter((s) => s?.member !== memberId);
      if (!shares.length) continue;
      const sum = shares.reduce((a, s) => a + (Number(s.amount) || 0), 0);
      const amount = Number(exp.amount) || 0;
      if (sum === amount) {
        nextExpenses.push({ ...exp, shares });
        continue;
      }
      // Redistribute remaining shares to match the expense total.
      if (shares.length && amount > 0) {
        const base = Math.floor(amount / shares.length);
        let rem = amount - base * shares.length;
        const fixed = shares.map((s, i) => ({
          ...s,
          amount: base + (i < rem ? 1 : 0),
        }));
        nextExpenses.push({ ...exp, shares: fixed });
      }
    }
    const nextTransfers = transfers.filter((t) => t?.from !== memberId && t?.to !== memberId);
    return { ...trip, expenses: nextExpenses, transfers: nextTransfers };
  }

  function currentAccountNames() {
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

  function isTripCreator(members) {
    const list = Array.isArray(members) ? members : [];
    const creator = list[0];
    if (!creator) return false;
    const me = currentAccountNames();
    if (me.guest) return false;
    return (
      namesMatchMember(me.displayName, creator.name) || namesMatchMember(me.username, creator.name)
    );
  }

  function normalizeCompanionRole(role) {
    const r = String(role || "")
      .trim()
      .toLowerCase();
    if (r === "readonly" || r === "visualizzatore" || r === "viewer") return "readonly";
    return "member";
  }

  async function setMemberRole(memberId, role) {
    const id = String(memberId || "").trim();
    if (!id) throw new Error("Partecipante non valido.");
    const nextRole = normalizeCompanionRole(role);
    const { auth, data } = await loadTrip({ force: true });
    const trip = { ...(data.trip || {}) };
    const members = Array.isArray(trip.members) ? trip.members : [];
    if (!isTripCreator(members)) throw new Error("Solo chi ha creato il viaggio può cambiare i permessi.");
    const creator = members[0];
    if (creator?.id === id) throw new Error("Il creatore mantiene sempre i permessi completi.");
    const target = members.find((m) => m?.id === id);
    if (!target) throw new Error("Persona non trovata.");
    const meta = { ...(trip.meta && typeof trip.meta === "object" ? trip.meta : {}) };
    const roles = { ...(meta.roles && typeof meta.roles === "object" ? meta.roles : {}) };
    if (creator?.id) roles[creator.id] = "owner";
    roles[id] = nextRole;
    meta.roles = roles;
    const nextTrip = { ...trip, meta };
    await saveTrip(auth, nextTrip, data.revision, { memberId: creator?.id });
    try {
      const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}");
      const slot = db[auth.id] || { id: auth.id, key: auth.key };
      slot.trip = nextTrip;
      slot.revision = (Number(data.revision) || 1) + 1;
      slot.key = auth.key;
      slot.updated = new Date().toISOString();
      db[auth.id] = slot;
      localStorage.setItem("viavia-local-trips-v1", JSON.stringify(db));
    } catch {
      /* ignore */
    }
    return { role: nextRole, memberId: id, name: target.name };
  }

  async function removeSharedMemberByName(name) {
    const want = String(name || "").trim();
    if (!want) return;
    if (!window.confirm(`Rimuovere «${want}» dal viaggio?\nNon potrà rientrare automaticamente con lo stesso nome dal link.`)) {
      return;
    }
    try {
      const { auth, data } = await loadTrip({ force: true });
      const trip = { ...(data.trip || {}) };
      const members = Array.isArray(trip.members) ? trip.members : [];
      if (members.length <= 1) throw new Error("Serve almeno un viaggiatore.");
      if (!isTripCreator(members)) throw new Error("Solo chi ha creato il viaggio può eliminare i partecipanti.");
      const creator = members[0];
      if (namesMatchMember(want, creator?.name)) throw new Error("Non puoi eliminare il creatore del viaggio.");
      const target = members.find((m) => String(m?.name || "").trim().toLowerCase() === want.toLowerCase());
      if (!target) throw new Error("Persona non trovata.");
      const nextMembers = members.filter((m) => m.id !== target.id);
      if (!nextMembers.length) throw new Error("Serve almeno un viaggiatore.");
      let nextTrip = scrubTripMemberRefs({ ...trip, members: nextMembers }, target.id);
      const meta = { ...(nextTrip.meta && typeof nextTrip.meta === "object" ? nextTrip.meta : {}) };
      const blocked = Array.isArray(meta.blockedMembers) ? meta.blockedMembers.slice() : [];
      const key = want.toLowerCase();
      if (!blocked.some((b) => String(typeof b === "string" ? b : b?.name || "").toLowerCase() === key)) {
        blocked.push({ name: want, blockedAt: new Date().toISOString() });
      }
      meta.blockedMembers = blocked.slice(-50);
      if (meta.roles && typeof meta.roles === "object" && target.id) {
        const nextRoles = { ...meta.roles };
        delete nextRoles[target.id];
        meta.roles = nextRoles;
      }
      nextTrip.meta = meta;
      await saveTrip(auth, nextTrip, data.revision, { memberId: creator?.id });
      try {
        const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}");
        const slot = db[auth.id] || { id: auth.id, key: auth.key };
        slot.trip = nextTrip;
        slot.revision = (Number(data.revision) || 1) + 1;
        slot.key = auth.key;
        slot.updated = new Date().toISOString();
        db[auth.id] = slot;
        localStorage.setItem("viavia-local-trips-v1", JSON.stringify(db));
      } catch {
        /* ignore */
      }
      showMemberRemoveToast(`«${want}» rimosso dal viaggio`);
      // Refresh React UI by nudging hash (keeps trip/key).
      const hash = location.hash.replace(/^#/, "");
      history.replaceState(null, "", `#${hash}&_rm=${Date.now().toString(36)}`);
      setTimeout(() => {
        history.replaceState(null, "", `#${hash}`);
        location.reload();
      }, 120);
    } catch (err) {
      showMemberRemoveToast(err.message || "Rimozione non riuscita", true);
    }
  }

  function namesMatchMember(a, b) {
    return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  }

  function injectMemberRemoveControls() {
    ensureMemberRemoveStyles();
    const list = document.querySelector(".members-list");
    if (!list) return;
    const host = list.parentElement;
    if (!host) return;
    // Edit mode only: the add-member field is present when the link can modify.
    const canEdit = Boolean(
      host.querySelector(
        'input[placeholder*="Nome"], input[placeholder*="compagno"], input[placeholder*="univoco"], label.field input'
      )
    );
    const names = [...list.querySelectorAll(":scope > div strong")].map((el) => (el.textContent || "").trim());
    const creatorName = names[0] || "";
    const creatorOk = isTripCreator(names.map((n, i) => ({ id: String(i), name: n })));
    const canManage = canEdit && creatorOk;

    let note = host.querySelector(".pv-member-remove-note");
    if (!note) {
      note = document.createElement("p");
      note.className = "pv-member-remove-note";
      list.after(note);
    }
    const message = canManage
      ? "Come creatore puoi eliminare chi è entrato dal link (es. Ospite). Non rientrerà in automatico con lo stesso nome."
      : !creatorOk
        ? "Solo il creatore del viaggio può eliminare i partecipanti dal link."
        : "Apri il viaggio con il link di modifica per gestire i compagni.";
    if (note.textContent !== message) note.textContent = message;
    if (!canManage) {
      list.querySelectorAll(".pv-member-remove").forEach(button => button.remove());
      return;
    }

    for (const row of list.querySelectorAll(":scope > div")) {
      if (row.querySelector(".pv-member-remove")) continue;
      const name = (row.querySelector("strong")?.textContent || "").trim();
      if (!name) continue;
      if (namesMatchMember(name, creatorName)) continue; // never delete the creator row
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pv-member-remove";
      btn.dataset.pvRemoveMember = name;
      btn.setAttribute("aria-label", `Rimuovi ${name}`);
      btn.textContent = /^ospite/i.test(name) ? "Elimina ospite" : "Elimina";
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        btn.disabled = true;
        void removeSharedMemberByName(name).finally(() => {
          btn.disabled = false;
        });
      });
      row.appendChild(btn);
    }
  }

  // Used by ux-suite "Gestione compagni" modal.
  window.__pvRemoveSharedMemberByName = removeSharedMemberByName;
  window.__pvSetMemberRole = setMemberRole;
  window.__pvAddPackingItems = addPackingItems;
  window.__pvAppendTripNote = appendTripNote;
  window.__pvPackingSuggestionsForDestination = packingSuggestionsForDestination;
  window.__pvOpenCompanionsSheet = function openCompanionsSheet() {
    const btn = [...document.querySelectorAll("button")].find((el) =>
      /\d+\s+viaggiator/i.test((el.textContent || "").replace(/\s+/g, " "))
    );
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  };

  let itineraryEnhancement;
  function tick() {
    if (typeof document !== "undefined" && document.hidden) return;
    // Solo schermata nuova: gli enhancer della vecchia SPA sotto non devono
    // geocodificare/salvare/ricaricare mentre Andrea usa menu e mappa nuovi.
    if (document.body?.classList.contains("pv-nv-open")) return;
    renderFab();
    injectPackingTemplates();
    injectBudgetAndCharts();
    injectDistancesAndLegend();
    void ensureOverviewMap();
    stripStopMiniMaps();
    bindDayStripWeather();
    injectFxCalculator();
    void syncDayWeather(false);
    injectLinksAfterNotes();
    void enhanceExpenseCurrencyField();
    markPrivateBudgetLabels();
    injectLocalOnlyBanner();
    injectPreventivoTripBanner();
    injectMemberRemoveControls();
    fixItalianTappeGrammar();
    syncTripCoverToDestination();
    injectCoverCountdown();
    refreshOrganizeOverviewCard();
    ensureShareToast();
    injectCloudStatusBanner();
    bindForceDeleteStop();
    relabelInvalidDateBadges();
    void repairInvalidStopCategories();
    const stopList = document.querySelector(".stops-list");
    const needsStopEnhance =
      stopList &&
      ([...stopList.querySelectorAll("article.stop-card")].some((card) => {
        if (!card.querySelector(".pv-stop-media")) return true;
        if (
          [...card.querySelectorAll(".stop-body p")].some((p) =>
            /Foto:\s*https?:\/\/|https?:\/\/\S+\.(?:jpe?g|png|webp|svg)/i.test(p.textContent || "")
          )
        ) {
          return true;
        }
        const imgSrc = card.querySelector(".pv-stop-media img")?.getAttribute("src") || "";
        if (imgSrc && !isUsablePlacePhoto(imgSrc)) return true;
        return false;
      }) ||
        document.querySelector(".map-card .map-empty"));
    if (!itineraryEnhancement && needsStopEnhance) {
      itineraryEnhancement = enhanceItineraryStops().catch(() => {}).finally(() => { itineraryEnhancement = null; });
    }
  }

  function markPrivateBudgetLabels() {
    for (const span of document.querySelectorAll("label.field > span")) {
      const t = (span.textContent || "").trim();
      if (/^Budget opzionale/i.test(t)) span.textContent = "Budget privato (€)";
      if (/^Budget del viaggio$/i.test(t) && !span.dataset.pvPrivate) {
        span.dataset.pvPrivate = "1";
        span.insertAdjacentHTML(
          "beforeend",
          ` <em class="pv-private-tag" style="font-style:normal;margin-left:6px;padding:2px 8px;border-radius:999px;background:#eef6f6;color:#3c5c62;font-size:.7rem;font-weight:700">PRIVATO</em>`
        );
      }
    }
    for (const el of document.querySelectorAll(".budget-card .eyebrow, .money-stats span")) {
      const t = (el.textContent || "").trim();
      if (
        !el.dataset.pvPrivate &&
        (/IL BUDGET/i.test(t) || /^Budget del viaggio$/i.test(t))
      ) {
        el.dataset.pvPrivate = "1";
        el.textContent = "IL TUO BUDGET PRIVATO";
      }
    }
  }

  const obs = new MutationObserver(records => {
    if (document.hidden || tick._running || tick._t) return;
    const relevant = records.some(record =>
      record.target.closest?.('#root, [role="dialog"]') ||
      [...record.addedNodes].some(node => node.matches?.('#root, [role="dialog"], [data-radix-portal]')));
    if (!relevant) return;
    tick._t = setTimeout(() => {
      tick._t = 0;
      tick._running = true;
      try {
        tick();
      } finally {
        // Allow a short quiet window so our own DOM writes don't re-enter immediately.
        setTimeout(() => {
          tick._running = false;
        }, 400);
      }
    }, 400);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("hashchange", () => {
    weatherCache = null;
    weatherShownForDay = null;
    fxDoneKey = "";
    magicTripCache = null;
    tripLoadCache = null;
    tripLoadInflight = null;
    chatPlaces = [];
    chatHistory = [];
    chatPendingFiles = [];
    chatImportDraft = null;
    lastChatTopic = "";
    suggestedPackTitles = new Set();
    chatAskBusy = false;
    pendingPois = [];
    delete document.documentElement.dataset.pvDistAttempted;
    delete document.documentElement.dataset.pvCatRepair;
    try {
      window.__pvGeocodeFail?.clear?.();
      window.__pvStopImageFail?.clear?.();
    } catch { /* ignore */ }
    overviewFocusStopId = "";
    delete window.__pvOverviewFocusTitle;
    delete document.documentElement.dataset.pvOverviewMapLinks;
    setMagicOpen(false);
    document.querySelectorAll(".pv-useful,.pv-fx-box,.pv-fx-calc,.pv-day-weather,.pv-links-box").forEach((el) => el.remove());
    const root = document.getElementById(ROOT_ID);
    if (root) root.innerHTML = "";
    setTimeout(tick, 300);
  });
  setTimeout(tick, 800);
  setTimeout(tick, 2000);
})();
