// Pacchetto A condivisione chiara 20261228l: audit payload veri,
// classificazione, invito guidato, anteprima amico, etichette, stamp.
import { readFileSync, existsSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
let failed = 0;
const ok = (n, c, d = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`); if (!c) failed++; };
const read = (f) => readFileSync(f, "utf8");
const lib = await import("../../lib/nuovo-viaggio.mjs");
const trip = {
  title: "Viaggio di prova", destination: "Roma", start: "2027-07-01", end: "2027-07-03",
  budget: 120000, checklist: [{ id: "c1", title: "Voce personale" }],
  members: [{ id: "m1", name: "Prova Uno" }, { id: "m2", name: "Prova Due" }],
  stops: [{ id: "s1", title: "Tappa gruppo" }], bookings: [], expenses: [], transfers: [],
  notes: "Nota gruppo",
  meta: {
    savings: { savedEur: 134, goalEur: 2250, movements: [{ amountEur: 67 }] },
    insurance: { product: "Polizza prova", policyNumber: "SEGRETISSIMO" },
    prepReminders: [{ id: "r1", title: "Promemoria tuo" }],
    roles: { m1: "owner" }, blockedMembers: ["m9"], offlinePrep: { ready: true },
    pinnedDocs: ["d1", "personal:segreto"],
    polls: [{ id: "p1", title: "Cena?", status: "open", options: [
      { id: "o1", label: "Sì", votes: [] }, { id: "o2", label: "No", votes: [] }] }],
    preventivo: { totals: { groupCents: 1000 }, lines: [] },
    usefulPhrases: [{ id: "f1", text: "Grazie", meaning: "Grazie" }],
    notes: [{ id: "n1", text: "Nota gruppo 2" }],
  },
};
const friend = lib.friendPreviewTrip(trip);
ok("anteprima amico nasconde personali", friend.budget === 0 && friend.checklist.length === 0 &&
  !friend.meta.savings && !friend.meta.insurance && !friend.meta.prepReminders &&
  !friend.meta.roles && friend.meta.pinnedDocs.join() === "d1" &&
  friend.stops.length === 1 && friend.meta.polls.length === 1 && friend.meta.preventivo);
ok("originale intatto dopo filtro", trip.meta.savings.savedEur === 134 && trip.checklist.length === 1);
const vis = Object.fromEntries(lib.ENTITY_VISIBILITY);
ok("classificazione vera", vis["Lista e valigia"] === "telefono" && vis["Budget"] === "telefono" &&
  vis["Risparmio"] === "soloTu" && vis["Assicurazione (polizza)"] === "soloTu" &&
  vis["Promemoria tuoi"] === "soloTu" && vis["Spese, saldi e rimborsi"] === "gruppo" &&
  vis["Note del viaggio"] === "gruppo" && vis["Frasi utili"] === "gruppo");
const pv = lib.invitePreview("Prova Due", "viewer", 7);
const pe = lib.invitePreview("Prova Due", "editor", 90);
ok("anteprima invito vedra/non vedra", pv.roleLabel === "Sola lettura" && pv.days === 7 &&
  pv.vedra.some((x) => /votare/.test(x)) && pv.nonVedra.some((x) => /risparmio/.test(x)) &&
  pe.roleLabel === "Può modificare" && pe.nonVedra.some((x) => /compagni, ruoli e inviti/.test(x)));
ok("badge parola intera", lib.visBadge("gruppo").includes(">Gruppo<") &&
  lib.visBadge("soloTu").includes(">Solo tu<") &&
  lib.visBadge("telefono").includes(">Solo questo telefono<"));
ok("scelta ambito esplicita", lib.scopeChoiceHtml({}).includes("Solo per me") &&
  lib.scopeChoiceHtml({}).includes("Condividi col gruppo"));
const who = lib.invitesSectionHtml({ trip, invites: [{ id: "i1", name: "Prova Due", role: "viewer",
  memberId: "m2", expiresAt: "2027-08-01T00:00:00.000Z" }], isOwner: true,
  draft: { name: "Prova Due", role: "viewer", days: 30, memberId: "m2" } });
ok("Gruppo in alto chi puo vedere + guidato 1-4", who.includes("Chi può vedere questo viaggio") &&
  who.includes("Sola lettura") && who.includes("Revoca") && who.includes("1 · Chi inviti?") &&
  who.includes("2 · Cosa può fare?") && who.includes("3 · Per quanto tempo?") &&
  who.includes("4 · Controlla prima di inviare") && who.includes("Prova Due vedrà") &&
  who.includes("Prova Due non vedrà") && who.includes("Vedi come un amico"));

// Server vero (store locale temporaneo, fixture generiche)
const dir = mkdtempSync(join(tmpdir(), "pronti-a-"));
process.env.PRONTI_KV_DIR = dir;
const { default: trips } = await import("../../netlify/functions/trips.mjs");
const { handler: share } = await import("../../netlify/functions/share.mjs");
const token = () => randomBytes(32).toString("hex");
const id = `pv-${randomUUID()}`; const key = token(); const viewToken = token();
const call = async (path, method, k, body) => {
  const r = await trips(new Request(`https://pronti-via-k7es.netlify.app/api/trips/${path}`, {
    method, headers: { "Content-Type": "application/json", ...(k ? { Authorization: `Bearer ${k}` } : {}) },
    body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, data: await r.json() };
};
const noPersonal = (t) => t && t.budget === 0 && (t.checklist || []).length === 0 &&
  !t.meta?.savings && !t.meta?.insurance && !t.meta?.prepReminders && !t.meta?.roles &&
  !JSON.stringify(t).includes("SEGRETISSIMO");
try {
  const created = await call("publish-offline", "POST", key, { pvPublish: { id, viewToken }, trip });
  ok("proprietario vede tutto", created.status === 201 && created.data.trip.meta.savings.savedEur === 134);
  const viewerLink = await call(id, "GET", viewToken);
  ok("vecchio link sola lettura filtrato", viewerLink.data.canEdit === false && noPersonal(viewerLink.data.trip));
  const vInv = await call(`${id}/access`, "POST", key, { name: "Prova Due", role: "viewer", memberId: "m2", expiresInDays: 7 });
  const eInv = await call(`${id}/access`, "POST", key, { name: "Prova Due", role: "editor", memberId: "m2", expiresInDays: 30 });
  const vRead = await call(id, "GET", vInv.data.token);
  const eRead = await call(id, "GET", eInv.data.token);
  ok("viewer personale filtrato, vota", vRead.data.canEdit === false && noPersonal(vRead.data.trip) && vRead.data.trip.meta.polls.length === 1);
  ok("editor personale filtrato", eRead.data.canEdit === true && noPersonal(eRead.data.trip));
  const voteTrip = JSON.parse(JSON.stringify(vRead.data.trip));
  voteTrip.meta.polls[0].options[0].votes = ["m2"];
  const vote = await call(id, "PUT", vInv.data.token, { trip: voteTrip, revision: vRead.data.revision });
  ok("viewer vota con payload filtrato", vote.status === 200 && noPersonal(vote.data.trip), String(vote.status));
  const badVote = JSON.parse(JSON.stringify(vote.data.trip)); badVote.title = "Cambiato";
  ok("viewer non modifica altro", (await call(id, "PUT", vInv.data.token,
    { trip: badVote, revision: vote.data.revision })).status === 403);
  const eTrip = JSON.parse(JSON.stringify((await call(id, "GET", eInv.data.token)).data.trip));
  eTrip.title = "Titolo editor"; eTrip.meta.insurance = { policyNumber: "FALSO" };
  eTrip.meta.usefulPhrases = [{ id: "f2", text: "Ciao", meaning: "Ciao" }];
  const edited = await call(id, "PUT", eInv.data.token, { trip: eTrip, revision: vote.data.revision });
  ok("editor modifica contenuti, non assicurazione", edited.status === 200 &&
    edited.data.trip.title === "Titolo editor" && noPersonal(edited.data.trip) &&
    edited.data.trip.meta.usefulPhrases[0].id === "f2", String(edited.status));
  const owner = await call(id, "GET", key);
  ok("personali proprietario intatti dopo editor", owner.data.trip.meta.savings.savedEur === 134 &&
    owner.data.trip.meta.insurance.policyNumber === "SEGRETISSIMO" &&
    owner.data.trip.meta.polls[0].options[0].votes.join() === "m2" &&
    owner.data.trip.meta.pinnedDocs.includes("personal:segreto"));
  const membersBad = JSON.parse(JSON.stringify(edited.data.trip)); membersBad.members = [];
  ok("editor non gestisce membri", (await call(id, "PUT", eInv.data.token,
    { trip: membersBad, revision: edited.data.revision })).status === 403);
  // Snapshot condiviso: personale tolto prima di salvare
  const sh = await share({ httpMethod: "POST", headers: { authorization: `Bearer ${key}` },
    body: JSON.stringify({ record: { id, key, trip } }) });
  const shData = JSON.parse(sh.body);
  const shGet = await share({ httpMethod: "GET", path: `/api/share/${shData.key}`,
    headers: { authorization: `Bearer ${key}` } });
  ok("snapshot condiviso senza personali", sh.statusCode === 201 &&
    noPersonal(JSON.parse(shGet.body).trip));
} finally { rmSync(dir, { recursive: true, force: true }); }

const nv = read("nuovo-viaggio.js"), shim = read("api-shim.js");
ok("UI anteprima amico dichiarata con uscita", nv.includes("preview-exit") &&
  lib.previewBannerHtml("viewer").includes("Esci dall'anteprima") &&
  nv.includes("friendPreviewTrip") && nv.includes("niente viene salvato davvero"));
ok("form scelta ambito + limiti file", nv.includes("scopeChoiceHtml") &&
  nv.includes("massimo 2 MB") && nv.includes("massimo 500 KB") &&
  nv.includes("viavia-private-bookings-v1") && nv.includes("pv-nv-personal-notes"));
ok("etichette nelle sezioni", (nv.match(/vis\("/g) || []).length >= 20 &&
  nv.includes('vis("telefono")') && nv.includes('vis("soloTu")') && nv.includes('vis("gruppo")'));
ok("snapshot client senza personali", shim.includes('"savings", "insurance", "prepReminders"') &&
  shim.includes("checklist: []"));
ok("stamp c, precedente b, storico a via, budget", read("lib/architettura.mjs").includes('STAMP = "20261229c"') &&
  existsSync("assets/nuovo-viaggio-20261229c.js") && existsSync("assets/nuovo-viaggio-20261228i.js") &&
  !existsSync("assets/nuovo-viaggio-20261220c.js") &&
  read("assets/nuovo-viaggio-20261229c.js") === nv && statSync("nuovo-viaggio.js").size < 378000 /* + indice sezioni, colori e copia evento 20261229c */,
  `${statSync("nuovo-viaggio.js").size} byte`);
console.log(`\ncondivisione chiara 20261228l: ${failed ? `FAIL ${failed}` : "tutto ok"}`);
if (failed) process.exit(1);
