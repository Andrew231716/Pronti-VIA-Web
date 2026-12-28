#!/usr/bin/env node
// Pacchetto A (2026-12-17, stamp 20261228k): sblocco navigazione e
// sicurezza link. Inviti viewer/editor/revoca/scadenza simulati con
// i veri handler Netlify su KV temporaneo; fixture generiche.
import { readFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import { NAV_ORDER, PHASE_NAV, deleteChecklistItem, checklistView } from "../../lib/nuovo-viaggio.mjs";

let failed = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : " " + extra}`);
  if (!cond) failed += 1;
};
const read = (p) => readFileSync(p, "utf8");
const suite = read("nuovo-viaggio.js");
const libSuite = read("lib/nuovo-viaggio.mjs");
const shim = read("api-shim.js");
const ux = read("ux-suite.js");

// Navigazione
ok("menu ordine fisso Prima/Durante", JSON.stringify(PHASE_NAV.prepara) === JSON.stringify(NAV_ORDER) &&
  JSON.stringify(PHASE_NAV.durante) === JSON.stringify(NAV_ORDER) && NAV_ORDER.length === 10);
ok("hero solo home, testata compatta altrove", /isHome \? heroHtml/.test(suite) && /pv-nv-compact/.test(suite));
ok("barra una riga con fade scorri", /\.pv-nv-sticky\{display:flex/.test(suite) && /mask-image:linear-gradient\(90deg/.test(suite));
ok("tocco sezione scrolla al contenuto", /scrollToContent = true/.test(suite) && /#pv-nv-content/.test(suite));
ok("moduli visibili con focus e spazio tastiera", /scroll-margin-top:72px/.test(suite) &&
  /padding-bottom:48vh/.test(suite) && /querySelector\("input,select,textarea"\)\?\.focus/.test(suite));
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const fabBg = suite.match(/\.pv-nv-add-expense\{[^}]*background:(#[0-9a-f]{6})/i)?.[1] || "";
const contrast = (1.05) / (lum(fabBg || "#ffffff") + 0.05);
ok("+ Spesa in contenuto contrasto >=4.5", contrast >= 4.5 && (suite.match(/pv-nv-add-expense" data-nv="add-expense"/g) || []).length === 2,
  `${fabBg} ${contrast.toFixed(2)}`);
ok("niente doppie entrate spesa/documenti/gruppo", !/pv-nv-quick/.test(suite) &&
  !/Vai ai saldi/.test(suite) && !/Assicurazione qui sopra/.test(suite));

// Lista: doppione, senza id, ultima voce
const dupTrip = { checklist: [
  { id: "c1", title: "Passaporto", section: "Documenti" },
  { id: "c2", title: "Passaporto", section: "Documenti" },
  { title: "Caricabatterie", section: "Elettronica" },
] };
const delDup = deleteChecklistItem(dupTrip, "c1");
ok("cancella doppione: via entrambe le copie", delDup.removed === 2 && delDup.trip.checklist.length === 1);
const view = checklistView(delDup.trip);
const delNoId = deleteChecklistItem(delDup.trip, view.groups[0].items[0].id);
ok("cancella voce senza id e ultima voce", delNoId.removed === 1 && delNoId.trip.checklist.length === 0);
ok("lista viaggi non tagliata", /grid-template-columns:minmax\(0,1fr\)/.test(ux) && /pv-trip-info/.test(ux));

// Sicurezza: sorgenti
ok("Invita crea link personale, mai chiave totale", /invito-personale#trip=/.test(suite) &&
  !/action === "invite"[\s\S]{0,300}key=\$\{encodeURIComponent\(state\.auth\.key\)\}/.test(suite));
ok("permesso predefinito sola lettura, scadenza scelta", /roleRadio\("viewer", "Sola lettura"/.test(libSuite) && /name="role"/.test(libSuite) && /checked/.test(libSuite) &&
  /expiresInDays/.test(suite) && /data-nv-revoke/.test(libSuite));
ok("niente snapshot automatico ne terzi", !/setInterval/.test(shim) && !/publishBytebin/.test(shim) &&
  /chiave totale del viaggio: non lo copio/.test(shim));
ok("codice 6 caratteri rimosso dalla UX", !/makeInviteCode/.test(ux) && /non si usa più/.test(ux));
ok("landing personale dichiara permesso", existsSync("invito-personale.html") &&
  /potrai leggere il viaggio e votare/.test(read("invito-personale.html")) &&
  /potrai modificare il viaggio/.test(read("invito-personale.html")));
ok("copie servite identiche", read("assets/nuovo-viaggio-20261228k.js") === suite &&
  read("assets/api-shim-20261119f.js") === shim && read("assets/ux-suite-20261216b.js") === ux &&
  read("assets/pv-platform-20261118c.js") === read("pv-platform.js"));
ok("stamp j coerente", suite.includes('STAMP = "20261228k"') && read("index.html").includes("20261228k") &&
  read("sw.js").includes("20261228k") && read("account.js").includes("nuovo-viaggio-20261228k.js?v=20261228k"));

// Backend simulato: inviti, voto viewer, revoca, scadenza, share pubblico
const dir = mkdtempSync(join(tmpdir(), "pv-pacchetto-a-"));
process.env.PRONTI_KV_DIR = dir;
try {
  const { default: trips } = await import("../../netlify/functions/trips.mjs");
  const { handler: share } = await import("../../netlify/functions/share.mjs");
  const { handler: inviteLanding } = await import("../../netlify/functions/invite.mjs");
  const base = "https://pronti-via-k7es.netlify.app";
  const call = async (path, method, key, body) => {
    const res = await trips(new Request(`${base}/api/trips/${path}`, {
      method,
      headers: { Origin: "https://andrew231716.github.io", "Content-Type": "application/json",
        ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }));
    return { status: res.status, data: await res.json() };
  };
  const id = `pv-${randomUUID()}`;
  const ownerKey = randomBytes(32).toString("hex");
  const viewToken = randomBytes(32).toString("hex");
  const trip = { title: "Viaggio prova", destination: "Roma, Italia", start: "2027-06-01", end: "2027-06-03",
    members: [{ id: "m1", name: "Prova Uno" }, { id: "m2", name: "Prova Due" }],
    stops: [], bookings: [], expenses: [], transfers: [], checklist: [],
    meta: { polls: [{ id: "p1", title: "Cena?", status: "open", options: [
      { id: "o1", label: "Sì", votes: [] }, { id: "o2", label: "No", votes: [] }] }] } };
  await call("publish-offline", "POST", ownerKey, { pvPublish: { id, viewToken }, trip });

  const viewer = await call(`${id}/access`, "POST", ownerKey,
    { name: "Prova Due", role: "viewer", expiresInDays: 30, memberId: "m2" });
  const editor = await call(`${id}/access`, "POST", ownerKey,
    { name: "Prova Uno", role: "editor", expiresInDays: 7, memberId: "m1" });
  ok("inviti creati con scadenza e compagno", viewer.status === 201 && editor.status === 201 &&
    Boolean(viewer.data.expiresAt) && viewer.data.memberId === "m2");
  const list = await call(`${id}/access`, "GET", ownerKey);
  ok("elenco inviti senza token/hash", list.data.invites.length === 2 &&
    list.data.invites.every((i) => !i.token && !i.hash && i.expiresAt));

  const readViewer = await call(id, "GET", viewer.data.token);
  ok("viewer legge, identita collegata, niente chiavi", readViewer.status === 200 &&
    readViewer.data.canEdit === false && readViewer.data.personalMemberId === "m2" &&
    readViewer.data.key === undefined && readViewer.data.viewToken === undefined);
  const voteTrip = structuredClone(trip);
  voteTrip.meta.polls[0].options[0].votes = ["m2"];
  const voted = await call(id, "PUT", viewer.data.token, { trip: voteTrip, revision: 1 });
  ok("viewer vota davvero", voted.status === 200 &&
    voted.data.trip.meta.polls[0].options[0].votes.includes("m2"));
  const cheatTrip = structuredClone(voted.data.trip);
  cheatTrip.title = "Cambiato dal viewer";
  const cheat = await call(id, "PUT", viewer.data.token, { trip: cheatTrip, revision: 2 });
  ok("viewer non modifica altro", cheat.status === 403);
  const otherVote = structuredClone(voted.data.trip);
  otherVote.meta.polls[0].options[1].votes = ["m1"];
  ok("viewer non vota per altri", (await call(id, "PUT", viewer.data.token,
    { trip: otherVote, revision: 2 })).status === 403);
  const edited = await call(id, "PUT", editor.data.token,
    { trip: { ...voted.data.trip, title: "Viaggio prova 2" }, revision: 2 });
  ok("editor modifica", edited.status === 200 && edited.data.trip.title === "Viaggio prova 2");

  const short = await call(`${id}/access`, "POST", ownerKey,
    { name: "Scade Subito", role: "viewer", expiresInDays: 1 });
  // Scadenza simulata: invito con expiresInDays minimo 1 resta valido;
  // la scadenza passata e' provata revocando e con data forzata sotto.
  ok("invito breve creato", short.status === 201);
  const { readAccess, writeAccess } = await import("../../netlify/functions/_trip-access-store.mjs");
  const slot = await readAccess(`invites:${id}`);
  const expiredInvites = slot.data.invites.map((i) => i.id === short.data.id
    ? { ...i, expiresAt: new Date(Date.now() - 1000).toISOString() } : i);
  await writeAccess(`invites:${id}`, { ...slot.data, invites: expiredInvites }, slot);
  ok("invito scaduto bloccato", (await call(id, "GET", short.data.token)).status === 403);
  const revoked = await call(`${id}/access`, "DELETE", ownerKey, { id: viewer.data.id });
  ok("revoca blocca subito", revoked.status === 200 &&
    (await call(id, "GET", viewer.data.token)).status === 403);

  // Share pubblico: niente revokeToken, chiave, viaggio intero
  const sharePost = await share({ httpMethod: "POST", path: "/api/share", headers: {},
    body: JSON.stringify({ record: { id, key: ownerKey, viewToken, trip } }) });
  const shareData = JSON.parse(sharePost.body);
  ok("share creato senza revokeToken in risposta", sharePost.statusCode === 201 && !shareData.revokeToken);
  const shareGet = await share({ httpMethod: "GET", path: `/api/share/${shareData.key}`, headers: {} });
  const pub = JSON.parse(shareGet.body);
  ok("record pubblico minimo", shareGet.statusCode === 200 && !pub.revokeToken && !pub.key &&
    !pub.viewToken && !pub.trip && pub.preview.title === "Viaggio prova" && pub.canEdit === false,
    JSON.stringify(pub).slice(0, 200));
  const codePost = await share({ httpMethod: "POST", path: "/api/share", headers: {},
    body: JSON.stringify({ inviteCode: "ABC123", record: { kind: "invite", code: "ABC123", id, key: ownerKey } }) });
  ok("codice 6 caratteri rifiutato dal server", codePost.statusCode === 410);
  const { createKv } = await import("../../netlify/functions/_store.mjs");
  await createKv("pronti-via-shares").setJSON("share:vecchio-link-prova",
    { id, key: ownerKey, trip, expiresAt: new Date(Date.now() + 86400000).toISOString() });
  const landing = await inviteLanding({ httpMethod: "GET", path: "/invito/vecchio-link-prova",
    headers: { host: "pronti-via-k7es.netlify.app" } });
  ok("landing vecchio link dichiara chiave totale, niente auto-redirect",
    landing.body.includes("vecchio link") && landing.body.includes("potrà modificare") &&
    !landing.body.includes("http-equiv=\"refresh\" content=\"0") && landing.body.includes("Entra nel viaggio"));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\npacchetto A 20261228k ok");
