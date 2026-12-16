/**
 * Destination theme engine — Pronti? VIA!
 * Auto-applies palette, nav icons and a soft canvas atmosphere from trip.destination.
 * Orthogonal to Gruppo light/dark (`data-pv-theme`).
 */
(() => {
  const STYLE_ID = "pv-dest-theme-css";
  const CANVAS_ID = "pv-dest-atmosphere";
  const BADGE_ID = "pv-dest-theme-badge";
  const DEFAULT_ID = "default";

  const ICO = {
    home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z"/></svg>`,
    trips: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h9l2 4H7l2-4z"/><path d="M7 8v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/></svg>`,
    hub: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.5 19"/><path d="M14 14.2c1.5-.7 3.2-.5 4.8.8.6.5 1 1.2 1.2 2"/></svg>`,
    ai: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.2 4.2L17.5 8.5 13.2 9.8 12 14l-1.2-4.2L6.5 8.5l4.3-1.3L12 3z"/><path d="M18.5 14.5 19 16l1.5.5L19 17l-.5 1.5L18 17l-1.5-.5L18 16l.5-1.5z"/></svg>`,
    profile: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M5 19.2c1.2-3.2 3.6-4.7 7-4.7s5.8 1.5 7 4.7"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.86l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.86-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.86.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.86 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.86l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.86.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.86-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.86V9c.14.65.7 1.12 1.55 1.12H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>`,
  };

  function ghanaIcon(path) {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  }

  /**
   * Country / region themes — distinctive but on-brand travel feel.
   * CONTRAST: every new template is audited automatically (light + dark) by
   * `scripts/lib/dest-theme-contrast.mjs` / unit test, and `applyCssVars`
   * auto-darkens ink/muted until sand contrast passes WCAG AA.
   * Use `node scripts/add-dest-theme.mjs` to scaffold a new template.
   */
  const THEMES = {
    default: {
      id: "default",
      label: "Pronti? VIA!",
      motif: "globe",
      flag: "🌍",
      stickers: ["✈️", "🧳", "🗺️", "📸", "🧭", "🌴"],
      teal: "#007d82",
      tealDeep: "#00656a",
      ink: "#12343c",
      muted: "#3f5860",
      sand: "#f3f8f8",
      line: "#d5e3e6",
      accent: "#2aa3a8",
      wash: "rgba(0,125,130,.08)",
      icons: ICO,
    },
    gh: {
      id: "gh", label: "Ghana", motif: "tile", flag: "🇬🇭",
      stickers: ["⭐", "🥁", "🌴", "☀️", "🐘", "🏖️"],
      teal: "#176348", tealDeep: "#104d37", ink: "#29271e", muted: "#605645",
      sand: "#fff5df", line: "#e5d2ac", accent: "#dba62f", wash: "rgba(179,63,44,.12)",
      icons: {
        home: ghanaIcon('<path d="M3 10h18L12 4 3 10Zm3 1v8m4-8v8m4-8v8m4-8v8M4 20h16"/>'),
        trips: ghanaIcon('<path d="M4 20v-8h4V7h8v5h4v8M10 20v-4a2 2 0 0 1 4 0v4M3 20h18"/><path d="m12 2 .7 1.5 1.6.2-1.2 1.1.3 1.6L12 5.6l-1.4.8.3-1.6-1.2-1.1 1.6-.2Z"/>'),
        hub: ghanaIcon('<path d="M6 5h12l-2 5v4l2 5H6l2-5v-4L6 5Zm2 5h8m-8 4h8M8 5l8 14m0-14L8 19"/>'),
        ai: ghanaIcon('<path d="m12 3 2.6 5.5 6 .8-4.3 4.2 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.3-4.2 6-.8L12 3Z"/>'),
        profile: ghanaIcon('<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2M8 17l2 2 2-2 2 2 2-2"/>'),
        budget: ghanaIcon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 4h2m4 0h2m-8 4h2m4 0h2m-8 3h8"/>'),
        settings: ghanaIcon('<circle cx="12" cy="12" r="3"/><path d="M4 12h2m12 0h2M12 4v2m0 12v2M6.3 6.3l1.4 1.4m8.6 8.6 1.4 1.4m0-11.4-1.4 1.4M7.7 16.3l-1.4 1.4"/>'),
      },
    },
    it: {
      id: "it",
      label: "Italia",
      motif: "cypress",
      flag: "🇮🇹",
      stickers: ["🍝", "🏛️", "🍋", "🛵", "🍷", "⛵"],
      teal: "#0b6e6a",
      tealDeep: "#085651",
      ink: "#1a3030",
      muted: "#3f5854",
      sand: "#f4f7f4",
      line: "#d3e2dc",
      accent: "#c4a35a",
      wash: "rgba(11,110,106,.1)",
      icons: {
        ...ICO,
        trips: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.5 3.5 6 7.2 6 11a6 6 0 1 1-12 0c0-3.8 3.5-7.5 6-11z"/><circle cx="12" cy="14" r="2"/></svg>`,
        home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/><path d="M12 4v3"/></svg>`,
      },
    },
    is: {
      id: "is",
      label: "Islanda",
      motif: "aurora",
      flag: "🇮🇸",
      stickers: ["🌋", "🌌", "🐋", "❄️", "♨️", "🐑"],
      teal: "#1a7f9c",
      tealDeep: "#0f5f78",
      ink: "#0e2a38",
      muted: "#3a5764",
      sand: "#eef6fa",
      line: "#c9dde6",
      accent: "#6bc4b0",
      wash: "rgba(26,127,156,.12)",
      icons: {
        ...ICO,
        home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c2-4 5-7 9-7s7 3 9 7"/><path d="M5 18h14"/><path d="M8 14l2-5 2 3 2-4 2 6"/></svg>`,
        ai: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16c3-6 6-9 8-9s5 3 8 9"/><path d="M12 4v3"/><circle cx="12" cy="9" r="1.2"/></svg>`,
      },
    },
    jp: {
      id: "jp",
      label: "Giappone",
      motif: "sakura",
      flag: "🇯🇵",
      stickers: ["🌸", "⛩️", "🍣", "🗻", "🏯", "🍵"],
      teal: "#2c6b6f",
      tealDeep: "#1f5256",
      ink: "#1c2426",
      muted: "#425054",
      sand: "#f7f4f2",
      line: "#e0d6d2",
      accent: "#c45c5c",
      wash: "rgba(196,92,92,.08)",
      icons: {
        ...ICO,
        home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V11l8-6 8 6v9"/><path d="M9 20v-5h6v5"/><circle cx="12" cy="8" r="2"/></svg>`,
        ai: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>`,
      },
    },
    gr: {
      id: "gr",
      label: "Grecia",
      motif: "waves",
      flag: "🇬🇷",
      stickers: ["🏛️", "🫒", "🌊", "☀️", "🧿", "⛵"],
      teal: "#1d6fa5",
      tealDeep: "#14557f",
      ink: "#123246",
      muted: "#3d5568",
      sand: "#f3f8fb",
      line: "#c9dae6",
      accent: "#d9c9a0",
      wash: "rgba(29,111,165,.12)",
      icons: {
        ...ICO,
        trips: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18c2-2 4-3 8-3s6 1 8 3"/><path d="M4 13c2-2 4-3 8-3s6 1 8 3"/><path d="M4 8c2-2 4-3 8-3s6 1 8 3"/></svg>`,
        home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V9l7-5 7 5v11"/><path d="M9 20v-7h6v7"/><path d="M8 9h8"/></svg>`,
      },
    },
    es: {
      id: "es",
      label: "Spagna",
      motif: "sun",
      flag: "🇪🇸",
      stickers: ["☀️", "💃", "🍊", "🏰", "🍷", "⚽"],
      teal: "#0f7a72",
      tealDeep: "#0b5e58",
      ink: "#1f2e2c",
      muted: "#425550",
      sand: "#f7f5ef",
      line: "#e0dccf",
      accent: "#d4a017",
      wash: "rgba(212,160,23,.1)",
      icons: {
        ...ICO,
        ai: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>`,
      },
    },
    fr: {
      id: "fr",
      label: "Francia",
      motif: "arc",
      flag: "🇫🇷",
      stickers: ["🥐", "🗼", "🧀", "🎨", "🥖", "🍷"],
      teal: "#2f6f8f",
      tealDeep: "#245872",
      ink: "#1a2c38",
      muted: "#405560",
      sand: "#f4f6f8",
      line: "#d0dae2",
      accent: "#c45c5c",
      wash: "rgba(47,111,143,.1)",
      icons: {
        ...ICO,
        home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-5a3 3 0 0 1 6 0v5"/><path d="M12 4v3"/></svg>`,
      },
    },
    th: {
      id: "th",
      label: "Thailandia",
      motif: "lotus",
      flag: "🇹🇭",
      stickers: ["🛕", "🐘", "🍜", "🏝️", "🪷", "🥭"],
      teal: "#0d7a6f",
      tealDeep: "#0a5e56",
      ink: "#16332f",
      muted: "#3d5853",
      sand: "#f3f8f5",
      line: "#cee3dc",
      accent: "#d4a84b",
      wash: "rgba(13,122,111,.12)",
      icons: {
        ...ICO,
        trips: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 3 5 5 5 9a5 5 0 1 1-10 0c0-4 3-6 5-9z"/><path d="M12 12v9"/><path d="M9 16h6"/></svg>`,
      },
    },
    no: {
      id: "no",
      label: "Norvegia",
      motif: "fjord",
      flag: "🇳🇴",
      stickers: ["🏔️", "🦌", "⛴️", "❄️", "🎣", "🌌"],
      teal: "#1b6b7a",
      tealDeep: "#14515c",
      ink: "#0f2830",
      muted: "#3a545c",
      sand: "#eef5f6",
      line: "#c8dce0",
      accent: "#d94f4f",
      wash: "rgba(27,107,122,.12)",
      icons: ICO,
    },
    eg: {
      id: "eg",
      label: "Egitto",
      motif: "pyramid",
      flag: "🇪🇬",
      stickers: ["🏜️", "🐪", "☀️", "🏺", "🛶", "🧿"],
      teal: "#1f6f7a",
      tealDeep: "#17555e",
      ink: "#2a2418",
      muted: "#554c3c",
      sand: "#f7f2e8",
      line: "#e2d8c4",
      accent: "#c9a227",
      wash: "rgba(201,162,39,.12)",
      icons: {
        ...ICO,
        home: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18L12 4z"/><path d="M12 10v6"/><path d="M9 16h6"/></svg>`,
      },
    },
    ma: {
      id: "ma",
      label: "Marocco",
      motif: "tile",
      flag: "🇲🇦",
      stickers: ["🕌", "🍵", "🧭", "🐪", "🌅", "🧿"],
      teal: "#1f5f6e",
      tealDeep: "#164853",
      ink: "#1a2430",
      muted: "#40505c",
      sand: "#f3f1ec",
      line: "#d9d3c7",
      accent: "#b8860b",
      wash: "rgba(31,95,110,.1)",
      icons: ICO,
    },
    gb: {
      id: "gb",
      label: "Regno Unito",
      flag: "🇬🇧",
      stickers: ["☔", "🫖", "🚌", "🏰", "🎸", "🌫️"],
      motif: "mist",
      teal: "#3a6b7a",
      tealDeep: "#2c5360",
      ink: "#1c2a32",
      muted: "#41525a",
      sand: "#f3f5f6",
      line: "#d0d8dc",
      accent: "#c45c5c",
      wash: "rgba(58,107,122,.1)",
      icons: ICO,
    },
    us: {
      id: "us",
      label: "Stati Uniti",
      motif: "skyline",
      flag: "🇺🇸",
      stickers: ["🗽", "🍔", "🎸", "🌵", "🎬", "🌃"],
      teal: "#1f6f8f",
      tealDeep: "#175572",
      ink: "#152433",
      muted: "#405564",
      sand: "#f3f6f9",
      line: "#cfd9e3",
      accent: "#d17a3a",
      wash: "rgba(31,111,143,.1)",
      icons: ICO,
    },
    br: {
      id: "br",
      label: "Brasile",
      motif: "leaf",
      flag: "🇧🇷",
      stickers: ["🌴", "⚽", "🦜", "🏖️", "🍹", "🎉"],
      teal: "#1b7a4a",
      tealDeep: "#145c38",
      ink: "#143024",
      muted: "#3d574c",
      sand: "#f2f8f4",
      line: "#cce0d4",
      accent: "#d4a017",
      wash: "rgba(27,122,74,.12)",
      icons: {
        ...ICO,
        trips: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c4-4 7-8 7-12a7 7 0 1 0-14 0c0 4 3 8 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
      },
    },
    de: {
      id: "de",
      label: "Germania",
      motif: "forest",
      flag: "🇩🇪",
      stickers: ["🥨", "🏰", "🍺", "🌲", "🚂", "🎼"],
      teal: "#2f6b5c",
      tealDeep: "#245246",
      ink: "#1a2a26",
      muted: "#40554f",
      sand: "#f3f6f4",
      line: "#d0ddd6",
      accent: "#c45c5c",
      wash: "rgba(47,107,92,.1)",
      icons: ICO,
    },
    pt: {
      id: "pt",
      label: "Portogallo",
      motif: "tile",
      flag: "🇵🇹",
      stickers: ["🐟", "🚋", "🏖️", "🍷", "🌅", "⛵"],
      teal: "#1a6f7a",
      tealDeep: "#13555e",
      ink: "#1a2c30",
      muted: "#40555a",
      sand: "#f4f7f6",
      line: "#d0dedc",
      accent: "#c45c3a",
      wash: "rgba(26,111,122,.1)",
      icons: ICO,
    },
    hr: {
      id: "hr",
      label: "Croazia",
      motif: "waves",
      flag: "🇭🇷",
      stickers: ["🌊", "🏰", "⛵", "🦞", "☀️", "🪨"],
      teal: "#1a7a8a",
      tealDeep: "#135c69",
      ink: "#123038",
      muted: "#3d5760",
      sand: "#f2f8f9",
      line: "#c9e0e4",
      accent: "#d4a017",
      wash: "rgba(26,122,138,.12)",
      icons: ICO,
    },
    tr: {
      id: "tr",
      label: "Turchia",
      motif: "crescent",
      flag: "🇹🇷",
      stickers: ["🌙", "🫖", "🕌", "🎈", "🧿", "🥙"],
      teal: "#1f6f6a",
      tealDeep: "#175550",
      ink: "#1a2a28",
      muted: "#405550",
      sand: "#f5f3ef",
      line: "#ddd6cb",
      accent: "#c45c5c",
      wash: "rgba(31,111,106,.1)",
      icons: {
        ...ICO,
        ai: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6a6 6 0 1 0 0 12 7.5 7.5 0 1 1 0-12z"/><circle cx="17.5" cy="7" r="1"/></svg>`,
      },
    },
    nl: {
      id: "nl",
      label: "Paesi Bassi",
      motif: "canal",
      flag: "🇳🇱",
      stickers: ["🌷", "🚲", "🧀", "🛶", "🌬️", "🎨"],
      teal: "#2a6f8f",
      tealDeep: "#205672",
      ink: "#152833",
      muted: "#405560",
      sand: "#f3f7f9",
      line: "#cfdce4",
      accent: "#d17a3a",
      wash: "rgba(42,111,143,.1)",
      icons: ICO,
    },
    se: {
      id: "se",
      label: "Svezia",
      motif: "aurora",
      flag: "🇸🇪",
      stickers: ["🦌", "🌲", "❄️", "🛶", "🕯️", "🌌"],
      teal: "#1f6f8f",
      tealDeep: "#175572",
      ink: "#132633",
      muted: "#3c5564",
      sand: "#eef5f8",
      line: "#c9dde6",
      accent: "#d4a017",
      wash: "rgba(31,111,143,.12)",
      icons: ICO,
    },
    cn: {
      id: "cn",
      label: "Cina",
      motif: "lantern",
      flag: "🇨🇳",
      stickers: ["🏮", "🐼", "🏯", "🐉", "🍜", "🎋"],
      teal: "#1f6b6f",
      tealDeep: "#175255",
      ink: "#1c2426",
      muted: "#425054",
      sand: "#f6f3f0",
      line: "#e0d6d0",
      accent: "#c45c5c",
      wash: "rgba(196,92,92,.08)",
      icons: ICO,
    },
    in: {
      id: "in",
      label: "India",
      motif: "lotus",
      flag: "🇮🇳",
      stickers: ["🕌", "🪷", "🐘", "🍛", "🕉️", "🎨"],
      teal: "#0f6e6a",
      tealDeep: "#0b5451",
      ink: "#1a2c2a",
      muted: "#405550",
      sand: "#f6f3ea",
      line: "#e2d9c6",
      accent: "#d17a3a",
      wash: "rgba(209,122,58,.1)",
      icons: ICO,
    },
  };

  const RULES = [
    { id: "gh", re: /\b(?:ghana|accra|kumasi|tamale|cape coast|tema|takoradi)\b/ },
    { id: "is", re: /islanda|\bisland\b|iceland|reykjav|akureyr/ },
    { id: "jp", re: /giappone|japan|tokyo|osaka|kyoto|hokkaido/ },
    { id: "gr", re: /grecia|greece|athen|atene|santorini|mykonos|creta|crete/ },
    { id: "es", re: /spain|spagna|madrid|barcellona|barcelona|sevilla|valencia|ibiza|mallorca/ },
    { id: "fr", re: /france|francia|parigi|paris|lyon|marsiglia|nizza|\bnice\b|bordeaux/ },
    { id: "th", re: /thailandia|thailand|bangkok|phuket|chiang/ },
    { id: "no", re: /norvegia|norway|oslo|bergen|troms[oø]/ },
    { id: "eg", re: /egitto|egypt|cairo|luxor|sharm|giza|aswan/ },
    { id: "ma", re: /marocco|morocco|marrakech|casablanca|fez|rabat/ },
    { id: "gb", re: /regno unito|\buk\b|inghilterra|scozia|london|londra|edinburgh|manchester|wales|galles/ },
    { id: "us", re: /stati uniti|\busa\b|new york|california|miami|hawaii|los angeles|chicago|boston/ },
    { id: "br", re: /brasile|brazil|rio de janeiro|s[aã]o paulo|salvador|brasilia/ },
    { id: "de", re: /germania|germany|berlin|monaco di baviera|münchen|munich|hamburg|colonia|köln/ },
    { id: "pt", re: /portugal|portogallo|lisbona|lisboa|\bporto\b|algarve/ },
    { id: "hr", re: /croazia|croatia|dubrovnik|zagabria|zagreb|split|hvar/ },
    { id: "tr", re: /turchia|turkey|istanbul|ankara|antalya|cappadocia/ },
    { id: "nl", re: /olanda|netherlands|amsterdam|rotterdam|paesi bassi/ },
    { id: "se", re: /svezia|sweden|stockholm|stoccolma|gothenburg/ },
    { id: "cn", re: /cina|china|pechino|beijing|shanghai|hong kong|xi.?an/ },
    { id: "in", re: /india|delhi|mumbai|goa|jaipur|agra|kerala/ },
    { id: "it", re: /italia|italy|\brome\b|\broma\b|\bmilan\b|\bmilano\b|firenze|napoli|venezia|torino|bologna|sicilia|sardegna|toscana|amalfi|positano|cinque terre/ },
  ];

  let currentId = null;
  let canvasRaf = 0;
  let activeTrip = "";
  let themeRequest = 0;
  let remoteTrip = null;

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

  function readLocalTrip(id) {
    try {
      const db = JSON.parse(localStorage.getItem("viavia-local-trips-v1") || "{}");
      return db?.[id]?.trip || null;
    } catch {
      return null;
    }
  }

  function readTripHints(id) {
    let destination = "";
    let title = "";
    try {
      const meta = JSON.parse(localStorage.getItem(`viavia-trip-card-meta:${id}`) || "null");
      if (meta && typeof meta === "object") {
        destination = String(meta.destination || "").trim();
        title = String(meta.title || "").trim();
      }
    } catch {
      /* ignore */
    }
    try {
      const recent = JSON.parse(localStorage.getItem("viavia-recent-links-v1") || "[]");
      if (Array.isArray(recent)) {
        const hit = recent.find((r) => r && r.id === id);
        if (hit) {
          destination = destination || String(hit.destination || "").trim();
          title = title || String(hit.title || "").trim();
        }
      }
    } catch {
      /* ignore */
    }
    return { destination, title };
  }

  async function loadTripDestination(hintTrip) {
    const auth = tripAuth();
    if (!auth) return { destination: "", title: "" };

    if (hintTrip && typeof hintTrip === "object") {
      const destination = String(hintTrip.destination || "").trim();
      const title = String(hintTrip.title || "").trim();
      if (destination || title) return { destination, title };
    }

    const local = readLocalTrip(auth.id);
    if (local && (local.destination || local.title)) {
      return {
        destination: String(local.destination || "").trim(),
        title: String(local.title || "").trim(),
      };
    }

    const hints = readTripHints(auth.id);
    if (hints.destination || hints.title) return hints;

    if (remoteTrip?.id !== auth.id || remoteTrip?.key !== auth.key || remoteTrip.expires < Date.now()) {
      remoteTrip = {
        ...auth,
        expires: Infinity,
        result: fetch(`/api/trips/${encodeURIComponent(auth.id)}`, {
          headers: { Authorization: `Bearer ${auth.key}` },
          cache: "no-store",
        }).then((res) => res.ok ? res.json() : null).catch(() => null).then((data) => ({
          destination: String(data?.trip?.destination || "").trim(),
          title: String(data?.trip?.title || "").trim(),
        })),
      };
      const request = remoteTrip;
      request.result.then(() => { request.expires = Date.now() + 10000; });
    }
    return remoteTrip.result;
  }

  function resolveThemeId(destination, title = "") {
    const q = `${String(destination).trim() || title}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (!q.trim()) return DEFAULT_ID;
    for (const rule of RULES) {
      if (rule.re.test(q)) return rule.id;
    }
    // Prefer language helper when available
    try {
      const lang = window.__pvLanguageForDestination?.(String(destination).trim() || title);
      if (lang?.code === "is") return "is";
      if (lang?.code === "ja") return "jp";
      if (lang?.code === "el") return "gr";
      if (lang?.code === "es") return "es";
      if (lang?.code === "fr") return "fr";
      if (lang?.code === "th") return "th";
      if (lang?.code === "no") return "no";
      if (lang?.code === "ar" && /egitto|egypt|cairo/.test(q)) return "eg";
      if (lang?.code === "ar" && /marocco|morocco/.test(q)) return "ma";
      if (lang?.code === "en" && /uk|londra|london|inghilterra/.test(q)) return "gb";
      if (lang?.code === "en" && /usa|new york|stati uniti/.test(q)) return "us";
      if (lang?.code === "pt" && /brasil|rio|paulo/.test(q)) return "br";
      if (lang?.code === "de") return "de";
      if (lang?.code === "pt") return "pt";
      if (lang?.code === "hr") return "hr";
      if (lang?.code === "tr") return "tr";
      if (lang?.code === "nl") return "nl";
      if (lang?.code === "sv") return "se";
      if (lang?.code === "zh-CN" || lang?.code === "zh") return "cn";
    } catch {
      /* ignore */
    }
    return DEFAULT_ID;
  }

  function ensureStyle() {
    let style = document.getElementById(STYLE_ID);
    if (style) return;
    style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      html[data-pv-dest]{
        --pv-dest-wash-soft: var(--pv-dest-wash);
        --pv-account-teal: var(--pv-dest-teal);
        --pv-account-teal-deep: var(--pv-dest-teal-deep);
        --pv-account-teal-soft: var(--pv-dest-wash);
        --pv-account-ink: var(--pv-dest-ink);
        --pv-account-muted: var(--pv-dest-muted);
        --pv-account-sand: var(--pv-dest-sand);
        --pv-account-line: var(--pv-dest-line);
        --pv-teal: var(--pv-dest-teal);
        --pv-teal-deep: var(--pv-dest-teal-deep);
        --pv-ink: var(--pv-dest-ink);
        --pv-muted: var(--pv-dest-muted);
        --pv-line: var(--pv-dest-line);
        --pv-wash: var(--pv-dest-wash);
        /* Full Gruppo palette follows destination */
        --pv-plat-accent: var(--pv-dest-teal);
        --pv-plat-accent-deep: var(--pv-dest-teal-deep);
        --pv-plat-ink: var(--pv-dest-ink);
        --pv-plat-muted: var(--pv-dest-muted);
        --pv-plat-bg: var(--pv-dest-sand);
        --pv-plat-wash: var(--pv-dest-wash);
        --pv-plat-border: var(--pv-dest-line);
        --pv-plat-panel-bg: linear-gradient(180deg, color-mix(in srgb, var(--pv-dest-sand) 88%, #fff), color-mix(in srgb, var(--pv-dest-wash) 35%, var(--pv-dest-sand)) 42%, var(--pv-dest-sand));
      }
      /* Dark mode: keep destination accents, but force readable light ink on dark chrome */
      html[data-pv-theme="dark"][data-pv-dest]{
        --pv-account-ink: #eef6f7;
        --pv-account-muted: #c5d6da;
        --pv-account-sand: #0f1c1f;
        --pv-account-line: rgba(231,242,243,.16);
        --pv-ink: #eef6f7;
        --pv-muted: #c5d6da;
        --pv-line: rgba(231,242,243,.16);
        --pv-plat-ink: #eef6f7;
        --pv-plat-muted: #c5d6da;
        --pv-plat-bg: #0f1c1f;
        --pv-plat-card: #1a2d32;
        --pv-plat-border: rgba(231,242,243,.16);
        --pv-plat-glass: rgba(22,40,44,.9);
        --pv-plat-group-track: rgba(231,242,243,.12);
        --pv-plat-group-on-bg: #24383d;
        --pv-plat-panel-edge: rgba(255,255,255,.08);
        --pv-plat-panel-bg: linear-gradient(180deg, rgba(18,34,38,.96), #121f23 40%, #0e191c);
        --pv-plat-shadow: 0 12px 32px rgba(0,0,0,.4);
      }
      body.pv-account-ready{
        background:
          radial-gradient(1100px 520px at 0% -10%, color-mix(in srgb, var(--pv-dest-teal) 28%, transparent), transparent 58%),
          radial-gradient(900px 480px at 100% 0%, color-mix(in srgb, var(--pv-dest-accent, #2aa3a8) 26%, transparent), transparent 52%),
          var(--pv-plat-panel-bg, linear-gradient(180deg, var(--pv-dest-sand, #f7fbfb) 0%, #f3f7f8 100%)) !important;
        background-attachment: fixed;
        transition: background .45s ease;
        color: var(--pv-plat-ink, var(--pv-dest-ink, #12343c));
      }
      /* —— Section frame: tint of page wash, but strongly toward white (all sections) —— */
      html[data-pv-dest]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"]:not([hidden]){
        background: color-mix(in srgb, var(--pv-dest-sand, #f3f8f8) 28%, #ffffff) !important;
        border: 1px solid color-mix(in srgb, var(--pv-dest-line, #d5e3e6) 70%, #cfd8dc) !important;
        box-shadow: 0 12px 28px color-mix(in srgb, var(--pv-dest-teal, #007d82) 12%, transparent) !important;
        color: var(--pv-dest-ink, #12343c) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest] #root .primary-panel > [role="tabpanel"]:not([hidden]){
        background: #24383d !important;
        border: 1px solid rgba(231,242,243,.16) !important;
        box-shadow: 0 14px 32px rgba(0,0,0,.42) !important;
        color: #edf5f5 !important;
      }
      /* —— Auto contrast for EVERY destination template (light + dark) —— */
      html[data-pv-dest]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"]
        :is(.stop-card, .booking-card, .check-row, .expense-row, .saved-card, .text-card, .empty-state, .notes-paper){
        color: var(--pv-dest-ink, #12343c) !important;
      }
      html[data-pv-dest]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"]
        :is(.stop-card, .booking-card, .empty-state)
        :is(p, span, strong, small, label, a, h3):not(button):not(button *){
        color: var(--pv-dest-ink, #12343c) !important;
      }
      html[data-pv-dest]:not([data-pv-theme="dark"]) #root :is(.eyebrow, .pv-section-guide, .address, .hint){
        color: var(--pv-dest-muted, #3f5860) !important;
        opacity: 1 !important;
      }
      html[data-pv-theme="dark"][data-pv-dest] #root .primary-panel > [role="tabpanel"]
        :is(.stop-card, .booking-card, .check-row, .expense-row, .saved-card, .text-card, .empty-state){
        background: var(--pv-dest-card-dark, #203439) !important;
        color: var(--pv-dest-ink-dark, #edf5f5) !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent, #2aa3a8) 28%, #3d555a) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest] #root .primary-panel > [role="tabpanel"]
        :is(.stop-card, .booking-card, .empty-state, .expense-row)
        :is(p, span, strong, small, label, a, h3, div):not(button):not(button *):not(.pv-weather-sticker):not(.pv-stop-sticker){
        color: var(--pv-dest-muted-dark, #d7e6e8) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest] #root .day-heading,
      html[data-pv-theme="dark"][data-pv-dest] #root .section-heading h2{
        color: var(--pv-dest-ink-dark, #edf5f5) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest] #root .icon-btn,
      html[data-pv-theme="dark"][data-pv-dest] #root .text-button{
        color: var(--pv-dest-muted-dark, #d7e6e8) !important;
      }
      /* Ghana: warmer page wash + white cards so layers don't blend (wins over diary.css). */
      html[data-pv-dest="gh"] body.pv-account-ready{
        background:
          radial-gradient(900px 420px at 8% -8%, color-mix(in srgb, var(--pv-dest-teal,#176348) 42%, transparent), transparent 58%),
          radial-gradient(760px 380px at 100% 0%, color-mix(in srgb, var(--pv-dest-accent,#dba62f) 34%, transparent), transparent 52%),
          linear-gradient(180deg, #d4c07a 0%, #e8d9a4 40%, #dcc98a 100%) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] body.pv-account-ready{
        background:
          radial-gradient(900px 420px at 10% -10%, color-mix(in srgb, var(--pv-dest-teal,#176348) 48%, transparent), transparent 55%),
          radial-gradient(700px 360px at 100% 0%, color-mix(in srgb, var(--pv-dest-accent,#dba62f) 26%, transparent), transparent 50%),
          linear-gradient(180deg, #0a1210 0%, #101c18 55%, #08100e 100%) !important;
      }
      /* Ghana: gold PAGE wash; section frame = soft cream (sand→white), not pure white. */
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"]:not([hidden]){
        background: color-mix(in srgb, var(--pv-dest-sand,#fff5df) 34%, #ffffff) !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 34%, #d2be8a) !important;
        border-block-start: 3px solid var(--pv-dest-accent,#dba62f) !important;
        box-shadow: 0 14px 32px color-mix(in srgb, var(--pv-dest-teal,#176348) 18%, transparent) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"]:not([hidden]){
        background: #2a4038 !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 28%, #3d555a) !important;
        border-block-start: 3px solid var(--pv-dest-accent,#dba62f) !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .pv-day-weather,
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"] :is(.stop-card, .booking-card, .check-row, .expense-row, .saved-card, .text-card, .notes-paper, .empty-state),
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .empty-state{
        background:#fff !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 42%, #c9b27e) !important;
        box-shadow: 0 8px 20px color-mix(in srgb, var(--pv-dest-teal,#176348) 16%, transparent) !important;
        color:#29271e !important;
      }
      html[data-pv-dest="gh"] #root .empty-state{
        border-style:solid !important;
        border-width:1.5px !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .empty-state :is(p, strong, span, button),
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .empty-state > p{
        color:#29271e !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .day-heading{
        color:#29271e !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .day-heading > span{
        color:#3a4630 !important;
        font-weight:700 !important;
        background:#fff !important;
        border:1px solid color-mix(in srgb, var(--pv-dest-accent,#dba62f) 34%, #d2be8a);
        border-radius:999px;
        padding:.2rem .65rem;
        box-shadow:0 2px 8px color-mix(in srgb, var(--pv-dest-teal,#176348) 10%, transparent);
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .section-heading :is(.eyebrow, p),
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"] .pv-section-guide{
        color:#3a4630 !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .section-heading h2,
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"]{
        color:#29271e !important;
      }
      html[data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stops-list{
        border-inline-start-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 55%, var(--pv-dest-teal,#176348)) !important;
      }
      html[data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card::before{
        background: var(--pv-dest-teal,#176348) !important;
        box-shadow:0 0 0 3px color-mix(in srgb, var(--pv-dest-accent,#dba62f) 45%, transparent) !important;
      }
      html[data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .pv-stop-media{
        box-shadow:0 4px 12px color-mix(in srgb, var(--pv-dest-teal,#176348) 16%, transparent);
        border:1px solid color-mix(in srgb, var(--pv-dest-accent,#dba62f) 28%, transparent);
      }
      html[data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card .pv-stop-sticker{
        background: color-mix(in srgb, var(--pv-dest-sand,#fff5df) 70%, #fff);
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 40%, transparent);
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card h3{
        color: var(--pv-dest-teal-deep,#104d37) !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .add-dashed{
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 50%, #c9b27e) !important;
        background:#fff !important;
        color:#29271e !important;
        box-shadow: 0 4px 12px color-mix(in srgb, var(--pv-dest-teal,#176348) 12%, transparent) !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .stop-card .pv-stop-extras :is(select, input[type="time"]),
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .stop-card .pv-stop-order button,
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .pv-day-order-tools button{
        background:#fff !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 34%, #d2be8a) !important;
        color:#29271e !important;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .stop-card .time-pill{
        background: color-mix(in srgb, var(--pv-dest-teal,#176348) 14%, #fff);
        color: var(--pv-dest-teal-deep,#104d37);
        border:1px solid color-mix(in srgb, var(--pv-dest-accent,#dba62f) 35%, transparent);
        border-radius:999px;padding:.2rem .55rem;font-weight:750;
      }
      html[data-pv-dest="gh"]:not([data-pv-theme="dark"]) #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-strip > button:not(.selected):not([aria-pressed="true"]){
        background:#fff !important;
        border-color:#d2be8a !important;
        color:#29271e !important;
      }
      /* Ghana dark weather: keep light ink (override global dark white-paper + #12343c) */
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-day-weather
        :is(p, span, strong, small, label, div, em, .pv-block-title, .pv-block-meta, .cond, .hint):not(button):not(button *):not(.pv-weather-sticker){
        color:#d7e6e8 !important;
      }
      /* —— Dark Ghana: light ink on dark cards (overrides light #29271e force) —— */
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"]:not([hidden]){
        color:#edf5f5 !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-day-weather,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-links-box,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-fx-calc,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-budget-box,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-chart-box,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .empty-state,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"] :is(.stop-card, .booking-card, .check-row, .expense-row, .saved-card, .text-card, .notes-paper, .empty-state),
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .add-dashed{
        background:#243830 !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 34%, #3d555a) !important;
        color:#edf5f5 !important;
        box-shadow: 0 8px 22px rgba(0,0,0,.35) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .empty-state :is(p, strong, span, button),
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .day-heading,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .day-heading h3,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .section-heading h2,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"] .pv-section-guide,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"] .section-heading :is(.eyebrow, p){
        color:#edf5f5 !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .day-heading > span{
        background:#1a2a24 !important;
        color:#d7e6e8 !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 30%, #3d555a) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"] :is(.stop-card, .booking-card, .check-row, .expense-row, .saved-card, .text-card, .notes-paper, .empty-state, .pv-day-weather)
        :is(p, span, strong, small, label, div, em, li, time, h3, h4, a):not(button):not(button *):not(.pv-weather-sticker):not(.pv-stop-sticker){
        color:#d7e6e8 !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .stop-card h3{
        color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 55%, #edf5f5) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-day-weather .temp{
        color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 70%, white) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .stop-card .time-pill{
        background: color-mix(in srgb, var(--pv-dest-teal,#176348) 28%, #1a2a24);
        color:#edf5f5;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 40%, transparent);
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .stop-card .pv-stop-extras :is(select, input[type="time"]),
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .stop-card .pv-stop-order button,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-day-order-tools button{
        background:#1a2a24 !important;
        color:#edf5f5 !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 34%, #3d555a) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-strip > button:not(.selected):not([aria-pressed="true"]){
        background:#243830 !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 30%, #3d555a) !important;
        color:#edf5f5 !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .primary-panel > [role="tabpanel"][data-pv-section="itinerary"] .day-strip > button:not(.selected):not([aria-pressed="true"]) :is(span, strong){
        color:#edf5f5 !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .pv-section-stickers span{
        background: color-mix(in srgb, var(--pv-dest-teal,#176348) 28%, #1a2a24) !important;
        border-color: color-mix(in srgb, var(--pv-dest-accent,#dba62f) 42%, rgba(255,255,255,.12)) !important;
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .icon-btn,
      html[data-pv-theme="dark"][data-pv-dest="gh"] #root .text-button{
        color:#d7e6e8 !important;
      }
      /* Mobile: hide floating stickers — they collide with CTAs; section stickers stay. */
      @media (max-width:767px){
        body.pv-dest-theme-ready .pv-dest-floaters{ display:none!important; }
      }
      /* Bottom nav + chip follow Gruppo/destination accents */
      body.pv-dest-theme-ready #pv-primary-nav .pv-nav-item{
        color: var(--pv-plat-muted) !important;
      }
      body.pv-dest-theme-ready #pv-primary-nav .pv-nav-item.is-active .pv-nav-ico,
      body.pv-dest-theme-ready #pv-primary-nav #pv-hub-nav[aria-expanded="true"] .pv-nav-ico,
      body.pv-dest-theme-ready #pv-primary-nav #pv-nav-ai[aria-expanded="true"] .pv-nav-ico{
        background: var(--pv-dest-teal) !important;
        color: #fff !important;
      }
      body.pv-dest-theme-ready #pv-primary-nav .pv-nav-item.is-active{
        color: var(--pv-plat-accent-deep, var(--pv-dest-teal-deep)) !important;
        background: var(--pv-plat-group-on-bg, #fff) !important;
      }
      html[data-pv-theme="dark"] body.pv-dest-theme-ready #pv-primary-nav .pv-nav-item{
        color: #c5d6da !important;
      }
      html[data-pv-theme="dark"] body.pv-dest-theme-ready #pv-primary-nav .pv-nav-item.is-active{
        color: var(--pv-plat-accent, #5eead4) !important;
        background: #24383d !important;
      }
      body.pv-dest-theme-ready #pv-account-chip .pv-account-chip-who{
        color: var(--pv-plat-muted) !important;
      }
      body.pv-dest-theme-ready #pv-account-chip strong{
        color: var(--pv-plat-ink) !important;
      }
      body.pv-dest-theme-ready #pv-account-chip .pv-account-chip-hint{
        color: var(--pv-dest-teal) !important;
      }
      html[data-pv-theme="dark"] #pv-dest-theme-badge{
        color: #eef6f7;
        background: color-mix(in srgb, var(--pv-dest-teal, #2dd4bf) 22%, #1a2d32);
        border-color: rgba(231,242,243,.14);
      }
      #pv-dest-atmosphere{
        position:fixed; inset:0; z-index:1; pointer-events:none;
        opacity:.78;
        mix-blend-mode: multiply;
      }
      html[data-pv-theme="dark"] #pv-dest-atmosphere{
        opacity:.55;
        mix-blend-mode: screen;
      }
      #root{ position:relative; z-index:2; background:transparent; }
      #pv-dest-theme-badge{
        display:inline-flex; align-items:center; gap:6px;
        margin-left:8px; padding:4px 10px; border-radius:999px;
        font:750 .7rem/1 inherit; letter-spacing:.01em;
        color: var(--pv-dest-ink, #12343c);
        background: color-mix(in srgb, var(--pv-dest-wash, rgba(0,125,130,.12)) 70%, #fff);
        border:1px solid color-mix(in srgb, var(--pv-dest-teal, #007d82) 24%, transparent);
        max-width:min(260px, 48vw); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
        transition: opacity .25s ease, transform .25s ease;
        box-shadow: 0 2px 10px rgba(16,42,48,.06);
      }
      #pv-dest-theme-badge .pv-dest-flag{ font-size:1rem; line-height:1; }
      .pv-dest-floaters{
        position:fixed; inset:auto 8px calc(96px + env(safe-area-inset-bottom,0px)) auto;
        z-index:2; display:flex; gap:6px; pointer-events:none;
        opacity:.92; filter: drop-shadow(0 4px 10px rgba(16,42,48,.12));
        transition: opacity .2s ease, transform .2s ease;
      }
      .pv-dest-floaters span{
        font-size:1.2rem; line-height:1; padding:6px 7px; border-radius:14px;
        background:rgba(255,255,255,.82); border:1px solid rgba(16,42,48,.08);
        backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
      }
      html[data-pv-theme="dark"] .pv-dest-floaters span{
        background:rgba(20,36,40,.78); border-color:rgba(255,255,255,.08);
      }
      /* Keep floaters clear of floating Gruppo on tablet/desktop */
      body.pv-plat-open .pv-dest-floaters{ opacity:0; transform:translateY(8px); }
      #pv-dest-theme-badge[hidden]{ display:none!important; }
      #pv-primary-nav .pv-nav-ico svg{ transition: transform .22s ease, color .22s ease; }
      body.pv-dest-theme-ready #pv-primary-nav .pv-nav-item.is-active .pv-nav-ico{
        background: var(--pv-dest-teal, #007d82) !important;
        color: #fff !important;
      }
      @media (min-width:768px){
        #pv-dest-theme-badge{
          max-width:min(300px, 36vw); font-size:.74rem; padding:5px 12px;
        }
        #pv-dest-atmosphere{ opacity:.72; }
        .pv-dest-floaters{
          top: calc(72px + env(safe-area-inset-top,0px));
          right: max(16px, env(safe-area-inset-right,0px));
          bottom: auto;
          flex-direction: column;
          gap: 8px;
        }
        .pv-dest-floaters span{ font-size:1.45rem; padding:9px 10px; border-radius:16px; }
        body.pv-plat-open .pv-dest-floaters{
          opacity:.55; transform:none;
          right: max(12px, calc((100vw - 680px) / 2 - 56px));
        }
      }
      @media (min-width:1100px){
        #pv-dest-theme-badge{ max-width:340px; }
        #pv-dest-atmosphere{ opacity:.68; }
        #pv-account-chip .pv-account-chip-main{ gap:16px; }
        .pv-dest-floaters{
          top: calc(78px + env(safe-area-inset-top,0px));
          right: max(24px, env(safe-area-inset-right,0px));
          gap: 10px;
        }
        .pv-dest-floaters span{ font-size:1.6rem; padding:10px 11px; border-radius:18px; }
        body.pv-plat-open .pv-dest-floaters{
          opacity:.65;
          right: max(16px, calc((100vw - 820px) / 2 - 64px));
        }
        /* Extra scrapbook rail on the left for wide desktops */
        .pv-dest-floaters-left{
          position:fixed; top:calc(120px + env(safe-area-inset-top,0px));
          left: max(22px, env(safe-area-inset-left,0px));
          z-index:2; display:flex; flex-direction:column; gap:10px; pointer-events:none;
          filter: drop-shadow(0 4px 10px rgba(16,42,48,.1));
        }
        .pv-dest-floaters-left span{
          font-size:1.45rem; line-height:1; padding:9px 10px; border-radius:16px;
          background:rgba(255,255,255,.8); border:1px solid rgba(16,42,48,.08);
          backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
        }
        html[data-pv-theme="dark"] .pv-dest-floaters-left span{
          background:rgba(20,36,40,.78); border-color:rgba(255,255,255,.08);
        }
        body.pv-plat-open .pv-dest-floaters-left{ opacity:.5; }
      }
      @media (max-width:1099px){
        .pv-dest-floaters-left{ display:none!important; }
      }
      @media (prefers-reduced-motion: reduce){
        body.pv-account-ready{ transition:none; }
        #pv-dest-atmosphere{ opacity:.55; }
        .pv-dest-floaters, .pv-dest-floaters-left{ display:none!important; }
      }
      /* Section scrapbook stickers (Ghana + other dest themes) inside trip panels */
      .pv-section-stickers{
        display:flex; flex-wrap:wrap; gap:6px; align-items:center;
        margin:0 0 .15rem; padding:0; list-style:none;
      }
      .pv-section-stickers span{
        font-size:1.15rem; line-height:1; padding:6px 8px; border-radius:14px;
        background:rgba(255,255,255,.88); border:1px solid rgba(16,42,48,.08);
        box-shadow:0 2px 8px rgba(16,42,48,.06);
        backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
      }
      html[data-pv-theme="dark"] .pv-section-stickers span{
        background:rgba(20,36,40,.82); border-color:rgba(255,255,255,.1);
        box-shadow:0 2px 10px rgba(0,0,0,.28);
      }
      html[data-pv-dest="gh"] .pv-section-stickers span{
        background:color-mix(in srgb, var(--pv-dest-sand,#fff5df) 78%, #fff);
        border-color:color-mix(in srgb, var(--pv-dest-accent,#dba62f) 35%, transparent);
      }
      html[data-pv-theme="dark"][data-pv-dest="gh"] .pv-section-stickers span{
        background:color-mix(in srgb, var(--pv-dest-teal,#176348) 28%, #1a2a24);
        border-color:color-mix(in srgb, var(--pv-dest-accent,#dba62f) 42%, rgba(255,255,255,.12));
      }
      @media (prefers-reduced-motion: reduce){
        .pv-section-stickers{ opacity:.85; }
      }
    `;
    document.head.appendChild(style);
  }

  function pvParseHex(input) {
    const m = String(input || "").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return null;
    let h = m[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  function pvLum(hex) {
    const rgb = pvParseHex(hex);
    if (!rgb) return null;
    const ch = (c) => {
      const n = c / 255;
      return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * ch(rgb.r) + 0.7152 * ch(rgb.g) + 0.0722 * ch(rgb.b);
  }
  function pvContrast(a, b) {
    const la = pvLum(a);
    const lb = pvLum(b);
    if (la == null || lb == null) return null;
    const light = Math.max(la, lb);
    const dark = Math.min(la, lb);
    return (light + 0.05) / (dark + 0.05);
  }
  function pvDarken(hex) {
    const rgb = pvParseHex(hex);
    if (!rgb) return hex;
    const r = Math.max(0, Math.round(rgb.r * 0.86));
    const g = Math.max(0, Math.round(rgb.g * 0.86));
    const b = Math.max(0, Math.round(rgb.b * 0.86));
    return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  }
  /** Auto-fix ink/muted for readable contrast on sand (runs for every template apply). */
  function ensureThemeContrast(theme) {
    const sand = theme.sand || "#ffffff";
    let ink = theme.ink;
    let muted = theme.muted;
    let fixed = false;
    let ratio = pvContrast(ink, sand);
    let guard = 0;
    while (ratio != null && ratio < 4.5 && guard < 18) {
      ink = pvDarken(ink);
      ratio = pvContrast(ink, sand);
      fixed = true;
      guard += 1;
    }
    ratio = pvContrast(muted, sand);
    guard = 0;
    while (ratio != null && ratio < 3 && guard < 18) {
      muted = pvDarken(muted);
      ratio = pvContrast(muted, sand);
      fixed = true;
      guard += 1;
    }
    return {
      ...theme,
      ink,
      muted,
      _contrast: {
        fixed,
        inkOnSand: pvContrast(ink, sand),
        mutedOnSand: pvContrast(muted, sand),
        darkInkOnCard: pvContrast("#edf5f5", "#203439"),
      },
    };
  }
  function auditThemeContrastReport(theme) {
    const t = ensureThemeContrast(theme);
    const pairs = [
      ["ink-on-sand", t.ink, t.sand, 4.5],
      ["muted-on-sand", t.muted, t.sand, 3],
      ["ink-on-white", t.ink, "#ffffff", 4.5],
      ["dark-ink-on-card", "#edf5f5", "#203439", 4.5],
      ["white-on-teal", "#ffffff", t.teal, 3],
    ];
    const issues = [];
    for (const [name, fg, bg, min] of pairs) {
      const r = pvContrast(fg, bg);
      if (r == null || r < min) issues.push(`${t.id}/${name}: ${r == null ? "n/a" : r.toFixed(2)} < ${min}`);
    }
    return { id: t.id, ok: issues.length === 0, issues, theme: t };
  }

  function applyCssVars(theme) {
    const safe = ensureThemeContrast(theme);
    const root = document.documentElement;
    root.style.setProperty("--pv-dest-teal", safe.teal);
    root.style.setProperty("--pv-dest-teal-deep", safe.tealDeep);
    root.style.setProperty("--pv-dest-ink", safe.ink);
    root.style.setProperty("--pv-dest-muted", safe.muted);
    root.style.setProperty("--pv-dest-sand", safe.sand);
    root.style.setProperty("--pv-dest-line", safe.line);
    root.style.setProperty("--pv-dest-accent", safe.accent);
    root.style.setProperty("--pv-dest-wash", safe.wash);
    /* Auto dark surfaces for every destination template */
    root.style.setProperty("--pv-dest-card-dark", "#203439");
    root.style.setProperty("--pv-dest-ink-dark", "#edf5f5");
    root.style.setProperty("--pv-dest-muted-dark", "#d7e6e8");
    root.dataset.pvDest = safe.id;
    document.body.classList.add("pv-dest-theme-ready");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", safe.teal);
    if (safe._contrast?.fixed && typeof console !== "undefined") {
      console.info("[pv-dest-theme] contrasto auto-corretto", safe.id, safe._contrast);
    }
    return safe;
  }

  function applyNavIcons(theme) {
    const map = {
      "pv-nav-home": theme.icons.home,
      "pv-nav-trips": theme.icons.trips,
      "pv-hub-nav": theme.icons.hub,
      "pv-nav-ai": theme.icons.ai,
      "pv-account-menu": theme.icons.profile,
      "pv-nav-budget": theme.icons.budget || ghanaIcon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 4h2m4 0h2m-8 4h2m4 0h2"/>'),
      "pv-nav-settings": theme.icons.settings || ICO.settings,
    };
    for (const [id, svg] of Object.entries(map)) {
      const ico = document.querySelector(`#${id} .pv-nav-ico`);
      if (ico && svg && ico.dataset.pvDestIcon !== theme.id) {
        ico.innerHTML = svg;
        ico.dataset.pvDestIcon = theme.id;
      }
    }
  }

  function ensureBadge(theme) {
    const hint = document.getElementById("pv-account-chip-hint");
    if (!hint) return;
    let badge = document.getElementById(BADGE_ID);
    if (!badge) {
      badge = document.createElement("span");
      badge.id = BADGE_ID;
      hint.insertAdjacentElement("afterend", badge);
    }
    if (!tripAuth() || theme.id === DEFAULT_ID) {
      if (!badge.hidden) badge.hidden = true;
      return;
    }
    if (badge.hidden) badge.hidden = false;
    if (badge.dataset.pvDest === theme.id) return;
    badge.dataset.pvDest = theme.id;
    const flag = theme.flag || "🌍";
    badge.innerHTML = `<span class="pv-dest-flag" aria-hidden="true">${flag}</span> Tema · ${theme.label}`;
    badge.title = `Grafica adattata a ${theme.label}`;
  }

  function ensureSectionStickers(theme) {
    const panels = document.querySelectorAll(
      '#root .primary-panel > [role="tabpanel"][data-pv-section]'
    );
    if (!theme || theme.id === DEFAULT_ID || !tripAuth()) {
      document.querySelectorAll(".pv-section-stickers").forEach((el) => el.remove());
      return;
    }
    const stickers = [theme.flag, ...(theme.stickers || [])].filter(Boolean).slice(0, 6);
    const key = `${theme.id}:${stickers.join("")}`;
    for (const panel of panels) {
      if (panel.hidden) {
        panel.querySelector(":scope > .pv-section-stickers")?.remove();
        continue;
      }
      let rail = panel.querySelector(":scope > .pv-section-stickers");
      if (!rail) {
        rail = document.createElement("div");
        rail.className = "pv-section-stickers";
        rail.setAttribute("aria-hidden", "true");
        const heading = panel.querySelector(":scope > .section-heading");
        const guide = panel.querySelector(":scope > .pv-section-guide");
        const anchor = guide || heading;
        if (anchor?.parentElement === panel) anchor.after(rail);
        else panel.prepend(rail);
      }
      if (rail.dataset.pvDest !== key) {
        rail.dataset.pvDest = key;
        rail.innerHTML = stickers.map((emoji) => `<span>${emoji}</span>`).join("");
      }
    }
  }

  function ensureFloaters(theme) {
    let row = document.querySelector(".pv-dest-floaters");
    let left = document.querySelector(".pv-dest-floaters-left");
    if (!theme || theme.id === DEFAULT_ID || !tripAuth()) {
      if (row) row.remove();
      if (left) left.remove();
      return;
    }
    const stickers = theme.stickers || [];
    if (!row) {
      row = document.createElement("div");
      row.className = "pv-dest-floaters";
      row.setAttribute("aria-hidden", "true");
      document.body.appendChild(row);
    }
    const wide = window.matchMedia?.("(min-width: 1100px)")?.matches;
    const tablet = window.matchMedia?.("(min-width: 768px)")?.matches;
    const rightCount = wide ? 4 : tablet ? 3 : 3;
    const layoutKey = `${theme.id}:${rightCount}`;
    if (row.dataset.pvDest !== layoutKey) {
      row.innerHTML = stickers.slice(0, rightCount).map((e) => `<span>${e}</span>`).join("");
      row.dataset.pvDest = layoutKey;
    }

    if (wide && stickers.length > 3) {
      if (!left) {
        left = document.createElement("div");
        left.className = "pv-dest-floaters-left";
        left.setAttribute("aria-hidden", "true");
        document.body.appendChild(left);
      }
      if (left.dataset.pvDest !== layoutKey) {
        left.innerHTML = stickers.slice(rightCount).map((e) => `<span>${e}</span>`).join("");
        left.dataset.pvDest = layoutKey;
      }
    } else if (left) {
      left.remove();
    }
  }

  function ensureCanvas() {
    let c = document.getElementById(CANVAS_ID);
    if (!c) {
      c = document.createElement("canvas");
      c.id = CANVAS_ID;
      c.setAttribute("aria-hidden", "true");
      document.body.prepend(c);
    }
    return c;
  }

  function drawAtmosphere(theme, coverCanvas) {
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    const canvas = coverCanvas || ensureCanvas();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 640 ? 1 : 2);
    const w = coverCanvas ? 480 : window.innerWidth;
    const h = coverCanvas ? 200 : window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    if (!coverCanvas) {
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const accent = theme.accent || theme.teal;
    const teal = theme.teal;
    const wide = w >= 1100;
    const density = wide ? 1.45 : w >= 768 ? 1.2 : 1;

    // Soft photo-like color blobs (less geometric)
    for (let i = 0; i < Math.round(4 * density); i++) {
      const cx = ((i * 173) % w) + (i % 2 ? w * 0.08 : -w * 0.05);
      const cy = h * (0.12 + (i % 4) * 0.18);
      const radius = (wide ? 180 : 130) + i * 28;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius);
      g.addColorStop(0, hexAlpha(i % 2 ? accent : teal, 0.16));
      g.addColorStop(0.55, hexAlpha(i % 2 ? teal : accent, 0.06));
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (theme.motif === "aurora") {
      for (let i = 0; i < Math.round(4 * density); i++) {
        const g = ctx.createLinearGradient(0, h * 0.08 * i, w, h * 0.18 * (i + 1));
        g.addColorStop(0, "transparent");
        g.addColorStop(0.4, hexAlpha(teal, 0.09 + i * 0.015));
        g.addColorStop(0.7, hexAlpha(accent, 0.07));
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 36 + i * 26);
        for (let x = 0; x <= w; x += 24) {
          ctx.lineTo(x, 55 + i * 28 + Math.sin(x * 0.01 + i) * 16);
        }
        ctx.lineTo(w, h * 0.55);
        ctx.lineTo(0, h * 0.55);
        ctx.fill();
      }
    } else if (theme.motif === "waves" || theme.motif === "canal" || theme.motif === "fjord") {
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = hexAlpha(teal, 0.1 + i * 0.02);
        ctx.lineWidth = 2;
        ctx.beginPath();
        const y0 = h * 0.58 + i * 22;
        ctx.moveTo(0, y0);
        for (let x = 0; x <= w; x += 14) {
          ctx.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 9);
        }
        ctx.stroke();
      }
    } else if (theme.motif === "sakura") {
      const count = Math.round(22 * density);
      for (let i = 0; i < count; i++) {
        const x = (i * 97) % w;
        const y = (i * 53) % (h * 0.72);
        ctx.fillStyle = hexAlpha(accent, 0.14 + (i % 5) * 0.02);
        petal(ctx, x, y, 6 + (i % 4));
      }
    } else if (theme.motif === "sun" || theme.motif === "pyramid") {
      const cx = w * 0.82;
      const cy = h * 0.1;
      const radius = wide ? 240 : w >= 768 ? 190 : 170;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius);
      g.addColorStop(0, hexAlpha(accent, 0.28));
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      if (theme.motif === "pyramid") {
        ctx.fillStyle = hexAlpha(accent, 0.12);
        ctx.beginPath();
        ctx.moveTo(w * 0.12, h * 0.88);
        ctx.lineTo(w * 0.34, h * 0.52);
        ctx.lineTo(w * 0.56, h * 0.88);
        ctx.fill();
      }
    } else if (theme.motif === "lotus" || theme.motif === "leaf" || theme.motif === "forest") {
      for (let i = 0; i < 12; i++) {
        ctx.strokeStyle = hexAlpha(teal, 0.1);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const x = (w / 11) * i + 16;
        ctx.moveTo(x, h);
        ctx.quadraticCurveTo(x + 28, h * 0.62, x + 8, h * 0.32);
        ctx.stroke();
      }
    } else if (theme.motif === "cypress") {
      for (let i = 0; i < 8; i++) {
        const x = 24 + i * (w / 8);
        ctx.fillStyle = hexAlpha(teal, 0.09);
        ctx.beginPath();
        ctx.moveTo(x, h * 0.32);
        ctx.lineTo(x + 16, h * 0.84);
        ctx.lineTo(x - 16, h * 0.84);
        ctx.fill();
      }
    } else if (theme.motif === "skyline" || theme.motif === "arc") {
      ctx.fillStyle = hexAlpha(teal, 0.08);
      const bases = [0.55, 0.62, 0.48, 0.7, 0.58, 0.65, 0.5];
      bases.forEach((bh, i) => {
        const bw = w / bases.length;
        ctx.fillRect(i * bw + 6, h * bh, bw - 14, h * (1 - bh));
      });
    } else if (theme.motif === "lantern" || theme.motif === "crescent" || theme.motif === "tile") {
      for (let i = 0; i < Math.round(10 * density); i++) {
        const x = ((i * 131) % w) + 10;
        const y = ((i * 79) % (h * 0.55)) + 40;
        ctx.fillStyle = hexAlpha(accent, 0.12);
        ctx.beginPath();
        ctx.arc(x, y, 10 + (i % 4) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = hexAlpha(teal, 0.09);
      ctx.lineWidth = 1.4;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.18, 90 * i, 32 * i, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Figurative sticker layer — emoji scattered like travel scrapbook
    if (coverCanvas) {
      ctx.textAlign = "center";
      ctx.font = "62px sans-serif";
      ctx.fillText(theme.stickers[0], w * 0.84, h * 0.64);
      ctx.font = "27px sans-serif";
      ctx.fillText(theme.flag, w * 0.94, h * 0.28);
      ctx.fillText(theme.stickers[1], w * 0.74, h * 0.85);
    } else if (!reduced) drawEmojiStickers(ctx, theme, w, h, density);
  }

  function drawEmojiStickers(ctx, theme, w, h, density) {
    const stickers = theme.stickers || [];
    if (!stickers.length) return;
    const count = Math.min(Math.round(14 * density), stickers.length * 4);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < count; i++) {
      const emo = stickers[i % stickers.length];
      const rail = i % 2 === 0;
      const x = rail
        ? 18 + ((i * 37) % Math.max(36, Math.floor(w * 0.18)))
        : w - 18 - ((i * 41) % Math.max(36, Math.floor(w * 0.18)));
      const y = 64 + ((i * 89) % Math.max(80, h * 0.72));
      const size = 26 + (i % 4) * 8;
      ctx.save();
      ctx.globalAlpha = 0.55 + (i % 5) * 0.08;
      ctx.translate(x, y);
      ctx.rotate(((i % 7) - 3) * 0.08);
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.fillText(emo, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function petal(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.ellipse(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, r, r * 0.45, a, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function hexAlpha(hex, a) {
    const h = String(hex || "#007d82").replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(full.slice(0, 6), 16);
    if (!Number.isFinite(n)) return `rgba(0,125,130,${a})`;
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r},${g},${b},${a})`;
  }

  function renderCover(theme) {
    const mount = document.querySelector("#root .trip-cover");
    if (!mount || document.querySelector("#root .demo-notice")) return;
    // The local Accra cover follows the rendered trip, independent of image replacement.
    const destination = mount.querySelector(".destination")?.textContent || "";
    mount.toggleAttribute("data-pv-trip-cover", Boolean(tripAuth()));
    mount.toggleAttribute("data-pv-accra-cover", Boolean(tripAuth() && /\b(?:accra|ghana)\b/i.test(destination)));
    let canvas = mount.querySelector(".pv-diary-cover");
    if (!tripAuth()) {
      canvas?.remove();
      return;
    }
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "pv-diary-cover";
      canvas.setAttribute("aria-hidden", "true");
      mount.prepend(canvas);
    }
    if (canvas.dataset.pvDest === theme.id) return;
    canvas.dataset.pvDest = theme.id;
    drawAtmosphere(theme, canvas);
  }

  function applyTheme(theme) {
    ensureStyle();
    const safe = applyCssVars(theme);
    cancelAnimationFrame(canvasRaf);
    canvasRaf = requestAnimationFrame(() => drawAtmosphere(safe));
    currentId = safe.id;
    window.__pvDestTheme = {
      id: safe.id,
      label: safe.label,
      motif: safe.motif,
      flag: safe.flag || "🌍",
      stickers: safe.stickers || [],
      contrast: safe._contrast || null,
    };
    window.dispatchEvent(new CustomEvent("pv-dest-theme", { detail: window.__pvDestTheme }));
  }

  async function syncTheme(force = false, hintTrip = null) {
    ensureStyle();
    const request = ++themeRequest;
    const auth = tripAuth();
    const trip = auth ? `${auth.id}|${auth.key}` : "";
    if (trip !== activeTrip || currentId === null) {
      activeTrip = trip;
      if (currentId !== DEFAULT_ID) applyTheme(THEMES.default);
      applyNavIcons(THEMES.default);
      ensureBadge(THEMES.default);
      ensureFloaters(null);
      ensureSectionStickers(null);
      renderCover(THEMES.default);
    }
    let theme = THEMES.default;
    if (auth) {
      const { destination, title } = await loadTripDestination(hintTrip);
      const active = tripAuth();
      if (request !== themeRequest || active?.id !== auth.id || active?.key !== auth.key) return THEMES[currentId];
      theme = THEMES[resolveThemeId(destination, title)] || THEMES.default;
    }
    if (currentId !== theme.id) applyTheme(theme);
    applyNavIcons(theme);
    ensureBadge(theme);
    ensureFloaters(theme);
    ensureSectionStickers(theme);
    renderCover(theme);
    return theme;
  }

  function onResize() {
    if (!currentId) return;
    const theme = THEMES[currentId] || THEMES.default;
    cancelAnimationFrame(canvasRaf);
    canvasRaf = requestAnimationFrame(() => {
      drawAtmosphere(theme);
      ensureFloaters(theme.id === DEFAULT_ID ? null : theme);
      ensureSectionStickers(theme.id === DEFAULT_ID ? null : theme);
    });
  }

  window.__pvApplyDestTheme = syncTheme;
  window.__pvRefreshSectionStickers = () => {
    const theme = THEMES[currentId] || THEMES.default;
    ensureSectionStickers(theme.id === DEFAULT_ID ? null : theme);
  };
  window.__pvResolveDestThemeId = resolveThemeId;
  window.__pvDestThemes = THEMES;
  /** Automatic light/dark contrast audit for one or all destination templates. */
  window.__pvAuditDestThemeContrast = (id) => {
    if (id) {
      const theme = THEMES[id] || Object.values(THEMES).find((t) => t.id === id);
      return theme ? auditThemeContrastReport(theme) : { ok: false, issues: [`unknown theme: ${id}`] };
    }
    const results = Object.values(THEMES).map((t) => auditThemeContrastReport(t));
    return { ok: results.every((r) => r.ok), results, failed: results.filter((r) => !r.ok) };
  };

  addEventListener("hashchange", () => {
    void syncTheme(true);
  });
  addEventListener("resize", onResize);
  addEventListener("pv-trip-loaded", (ev) => {
    const trip = ev?.detail?.trip || null;
    if (!ev?.detail?.id || ev.detail.id === tripAuth()?.id) void syncTheme(true, trip);
  });

  // Boot + light polling so SPA trip loads are picked up without fighting React.
  setTimeout(() => void syncTheme(true), 400);
  setInterval(() => {
    if (document.hidden) return;
    try {
      void syncTheme(false);
    } catch {
      /* ignore */
    }
  }, 2500);
})();
