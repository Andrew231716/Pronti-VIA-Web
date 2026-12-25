// Pacchetto F (2026-12-18) + rotazione chiave (2026-12-19): architettura dichiarata in un posto solo.
// Sorgente unica: i file root. assets/ contiene SOLO la copia servita
// generata da scripts/build-servita.mjs (+ precedente di nuovo-viaggio).
export const STAMP = "20261225a";
export const HOSTING = {
  principale: { nome: "Vercel", url: "https://pronti-via-andreapozzi408-6917.vercel.app", ruolo: "sito principale da usare e provare" },
  specchio: { nome: "GitHub Pages", url: "https://andrew231716.github.io/Pronti-VIA-Web/", ruolo: "specchio statico, stessa versione" },
  backend: { nome: "Netlify", url: "https://pronti-via-k7es.netlify.app", ruolo: "funzioni server (account, viaggi, inviti); la pagina pubblica puo' restare indietro" },
};
// modulo: [sorgente root, copia servita in assets/]
export const MODULI_SERVITI = [
  ["nuovo-viaggio.js", `assets/nuovo-viaggio-${STAMP}.js`],
  ["ux-suite.js", "assets/ux-suite-20261216b.js"],
  ["magic-extras.js", "assets/magic-extras-20261120s.js"],
  ["app-suite.js", "assets/app-suite-20261118h.js"],
  ["api-shim.js", "assets/api-shim-20261119f.js"],
  ["pv-platform.js", "assets/pv-platform-20261118c.js"],
  ["destination-theme.js", "assets/destination-theme-20261119u.js"],
  ["expense-suite.js", "assets/expense-suite-20261111m.js"],
  ["expense-splitwise.js", "assets/expense-splitwise-20261111o.js"],
  ["preventivo-islanda.js", "assets/preventivo-islanda-20261117e.js"],
  ["assicurazione.js", "assets/assicurazione-20261120w.js"],
];
// Dati: cosa resta sul telefono e cosa e' condiviso col gruppo.
export const DATI_PERSONALI = ["lista e valigia", "budget", "documenti personali", "pin personali", "prenotazioni personali", "note personali", "modelli tuoi", "prova senza account", "risparmio (solo tu, mai agli invitati)", "assicurazione (solo tu)", "promemoria tuoi (solo tu)", "consigli reflusso cibo (solo tu)"];
export const DATI_CONDIVISI = ["tappe", "prenotazioni del viaggio", "spese e rimborsi", "preventivo dettagliato", "compagni e votazioni", "documenti condivisi", "note del viaggio", "luoghi salvati", "frasi utili", "ricordi e diario", "cibo in Ghana: lista e consigli generali", "vaccini Ghana: cose da fare in Lista"];
// Diff conteggi per conflitti/import: solo differenze, in italiano.
const ETICHETTE = { stops:"tappe", bookings:"prenotazioni", expenses:"spese", transfers:"rimborsi", checklist:"voci lista", members:"compagni", documents:"documenti", notes:"note" };
export function diffConteggi(prima = {}, dopo = {}) {
  return Object.keys(ETICHETTE)
    .filter((k) => (prima[k] || 0) !== (dopo[k] || 0))
    .map((k) => ({ chiave: k, etichetta: ETICHETTE[k], prima: prima[k] || 0, dopo: dopo[k] || 0,
      testo: `${ETICHETTE[k]}: ${prima[k] || 0} \u2192 ${dopo[k] || 0}` }));
}
export function conflittoRiepilogo(mie = {}, online = {}) {
  const diff = diffConteggi(online, mie);
  return { uguali: diff.length === 0, diff,
    testo: diff.length ? `Le tue modifiche cambiano: ${diff.map((d) => d.testo).join(", ")}.`
      : "Nessuna differenza di conteggi: cambiano solo i dettagli." };
}
