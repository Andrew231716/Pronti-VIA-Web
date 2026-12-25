// Vaccini Ghana (2026-12-25): informazioni generali Gruppo, uguali per
// tutti gli invitati. Non contiene dati sanitari personali e non viene
// salvata nel viaggio: compare in Lista -> Da preparare nei viaggi Ghana,
// senza doppioni e senza cancellare o sovrascrivere dati esistenti.
// Le spunte "Fatto per me" restano solo sul telefono di chi le tocca.
export const VACCINI_GHANA = [
  {
    id: "controlla-vaccinazioni",
    title: "Controlla libretto o PDF delle vaccinazioni",
    note: "Guarda quali vaccini hai già fatto. Porta il libretto o il PDF alla consulenza.",
    links: [],
  },
  {
    id: "prenota-counseling",
    title: "Prenota il Counseling viaggiatori internazionali",
    note: "Per il Ghana, 31 luglio–13 agosto 2027. Prenota con largo anticipo, almeno 4–6 settimane prima della partenza. Zona Rozzano: cerca la sede di via delle Magnolie 1, Rozzano. Telefono da cellulare 02 999 599, lunedì–sabato 8:00–20:00; da fisso 800 638 638.",
    links: [
      {
        label: "Apri PrenotaSalute",
        url: "https://prenotasalute.regione.lombardia.it/sito/Home-page-items/In-Evidenza/Prenota-Vaccinazioni-e-Counseling-viaggiatori",
      },
      { label: "Chiama 02 999 599", url: "tel:+3902999599" },
      { label: "Chiama 800 638 638", url: "tel:+39800638638" },
    ],
  },
  {
    id: "febbre-gialla",
    title: "Febbre gialla: vaccino e certificato",
    note: "Per entrare in Ghana è obbligatorio, con certificato internazionale. Il certificato vale da 10 giorni dopo la dose e per tutta la vita.",
    links: [],
  },
  {
    id: "chiedi-al-medico",
    title: "Chiedi al medico quali vaccini ti servono",
    note: "Tifo; epatite A ed epatite B se non le hai fatte; richiamo difterite-tetano-pertosse se l'ultimo è di più di 10 anni fa; morbillo-parotite-rosolia se non sei coperto; meningococco ACWY solo se il medico lo indica per il viaggio.",
    links: [],
  },
  {
    id: "profilassi-malaria",
    title: "Profilassi antimalarica col medico",
    note: "Per gli adulti non c'è un vaccino contro la malaria. Il medico prescrive il farmaco adatto a te e si compra in farmacia con ricetta.",
    links: [],
  },
  {
    id: "porta-documenti",
    title: "Porta documenti ed elenco medicine",
    note: "Documento, tessera sanitaria, libretto o PDF delle vaccinazioni ed elenco delle medicine che prendi. Consulenza e vaccini sono in co-pagamento.",
    links: [],
  },
];

export function vacciniGhanaView(done = {}) {
  const items = VACCINI_GHANA.map((item) => ({
    ...item,
    links: item.links.map((link) => ({ ...link })),
    done: Boolean(done?.[item.id]),
    visibility: "gruppo",
  }));
  return {
    items,
    total: items.length,
    done: items.filter((item) => item.done).length,
  };
}

const escDefault = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function vacciniGhanaHtml(done = {}, { esc = escDefault, vis = () => "" } = {}) {
  const view = vacciniGhanaView(done);
  return `<h3 class="pv-nv-h2">Da preparare · Vaccini Ghana ${vis("gruppo")}</h3>
  <p class="pv-nv-note">Informazioni uguali per tutto il gruppo. La spunta «Fatto per me» resta ${vis("telefono")}: nessuno vede il tuo stato.</p>
  <p class="pv-nv-note" role="status">${view.done} di ${view.total} fatte per te su questo telefono.</p>
  <div class="pv-nv-vaccini">${view.items.map((item) => `<article class="pv-nv-card pv-nv-vaccino" aria-label="${esc(item.title)}">
  ${vis("gruppo")}${item.done ? `<span class="pv-nv-kind pv-nv-vaccino-done">Fatto per me</span>` : ""}
  <strong>${esc(item.title)}</strong><p>${esc(item.note)}</p>
  <div class="pv-nv-row"><button type="button" data-nv-vaccino="${esc(item.id)}" aria-pressed="${item.done}">${item.done ? "✓ Fatto per me" : "Segna fatto per me"}</button>
  ${item.links.map((link) => `<a href="${esc(link.url)}" ${link.url.startsWith("http") ? `target="_blank" rel="noopener"` : ""}>${esc(link.label)}</a>`).join("")}</div>
  </article>`).join("")}</div>`;
}
