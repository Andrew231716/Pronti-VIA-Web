// Cibo in Ghana 20261222b: catalogo ricercabile con foto libere,
// consigli generali Gruppo, consigli reflusso Solo tu mai agli invitati.
import { readFileSync, existsSync } from "node:fs";
import { CIBO_GHANA, ciboView, isGhanaTrip } from "../../lib/cibo-ghana.mjs";
import { friendPreviewTrip, invitePreview, PERSONAL_META_FIELDS as LIB_FIELDS } from "../../lib/nuovo-viaggio.mjs";
import { stripPersonalTrip, sanitizeGuestBody, PERSONAL_META_FIELDS as SERVER_FIELDS } from "../../netlify/functions/_trip-access.mjs";
let failed = 0, n = 0;
const ok = (name, cond) => { n++; if (!cond) { failed++; console.log("FAIL", name); } };
const read = (f) => readFileSync(f, "utf8");

ok("catalogo ampio", CIBO_GHANA.length >= 32);
ok("piatti lista Andrea presenti", ["jollof","waakye","tilapia","red-red","kelewele","ampesi","kontomire","banku","fufu","kenkey","zuppa-arachidi","chinchinga","bofrot","sobolo","shito","mango","papaya","cocco-mais","banku-tilapia","kenkey-pesce-fritto","fufu-light-soup","tatale","oto","ghana-salad","ananas"]
  .every((id) => CIBO_GHANA.some((f) => f.id === id)));
ok("ogni cibo foto libera autore licenza pagina alt", CIBO_GHANA.every((f) =>
  /^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(f.img.src) && f.img.author && /CC|Public/.test(f.img.license)
  && f.img.page.startsWith("https://commons.wikimedia.org/wiki/File:") && f.img.alt.length > 8));
ok("ogni cibo descrizione consiglio ingredienti", CIBO_GHANA.every((f) =>
  f.desc.length > 30 && f.advice.length > 20 && f.ingredients.length >= 1 && f.kind));
ok("id unici", new Set(CIBO_GHANA.map((f) => f.id)).size === CIBO_GHANA.length);

const trip = { title: "Congresso Ghana", destination: "Accra, Ghana", stops: [{ id: "s1", title: "Accra" }],
  meta: { ghanaReflux: { jollof: { level: "cautela", note: "nota personale prova" } }, savings: { goal: 1 } },
  budget: 500, checklist: [{ id: "c1" }] };
ok("riconosce viaggio Ghana", isGhanaTrip(trip) && isGhanaTrip({ destination: "Accra" })
  && !isGhanaTrip({ title: "Weekend", destination: "Roma", stops: [] }));

const group = ciboView(trip, { personal: false });
ok("vista gruppo senza reflusso", group.foods.length === CIBO_GHANA.length
  && group.foods.every((f) => !("reflux" in f))
  && !JSON.stringify(group).includes("reflusso") && !JSON.stringify(group).includes("nota personale"));
const mine = ciboView(trip, { personal: true });
ok("vista proprietario con reflusso e nota sua", mine.foods.every((f) => f.reflux?.note)
  && mine.foods.find((f) => f.id === "jollof").reflux.note === "nota personale prova");
ok("livelli reflusso lista Andrea", mine.foods.find((f) => f.id === "shito").reflux.level === "pochissimo"
  && mine.foods.find((f) => f.id === "kenkey").reflux.level === "cautela"
  && mine.foods.find((f) => f.id === "jollof").reflux.level === "cautela");
ok("ricerca nome", ciboView(trip, { query: "jollof" }).foods.map((f) => f.id).join() === "jollof");
ok("ricerca nuovi piatti", ["tatale","oto","ghana salad","banku con tilapia"].every((q)=>ciboView(trip,{query:q}).foods.length>=1));
ok("ricerca ingrediente", ciboView(trip, { query: "arachidi" }).foods.some((f) => f.id === "zuppa-arachidi"));
ok("ricerca senza accenti e filtro tipo", ciboView(trip, { kind: "Frutta" }).foods.length >= 2
  && ciboView(trip, { query: "platano" }).foods.length >= 3);
ok("ricerca zero risultati onesta", ciboView(trip, { query: "pizza" }).foods.length === 0);
ok("frasi e regole", group.phrases.map((f) => f.en).join("|") ===
  "Not spicy, please|A little spicy is okay|No pepper, please" && group.rules.length === 5);

// Payload: meta.ghanaReflux mai a viewer/editor/link, originale intatto.
ok("campo personale lib+server", LIB_FIELDS.includes("ghanaReflux") && SERVER_FIELDS.includes("ghanaReflux"));
const stripped = stripPersonalTrip(trip);
ok("server strip reflusso", !("ghanaReflux" in stripped.meta) && stripped.budget === 0
  && trip.meta.ghanaReflux && trip.budget === 500);
const guest = JSON.parse(sanitizeGuestBody(JSON.stringify({ trip, canEdit: false, personalRole: "viewer" })));
ok("payload viewer senza reflusso", !JSON.stringify(guest).includes("ghanaReflux")
  && !JSON.stringify(guest).includes("nota personale"));
const editor = JSON.parse(sanitizeGuestBody(JSON.stringify({ trip, canEdit: true, personalRole: "editor" })));
ok("payload editor senza reflusso", !("ghanaReflux" in editor.trip.meta));
ok("anteprima amico senza reflusso", !("ghanaReflux" in friendPreviewTrip(trip).meta));
const prev = invitePreview("Luca", "viewer", 30);
ok("anteprima invito dichiara cibo gruppo e reflusso nascosto",
  prev.vedra.some((x) => x.includes("Cibo in Ghana")) && prev.nonVedra.some((x) => x.includes("reflusso")));

// Schermata: sezione, card Panoramica, ricerca, dettaglio, frasi, fallback foto.
const nv = read("nuovo-viaggio.js");
ok("sezione Cibo nel menu solo Ghana", nv.includes('cibo: "Cibo"') && nv.includes('ids.splice(ids.indexOf("lista") + 1, 0, "cibo")'));
ok("card Panoramica prepara e durante", (nv.match(/Cibo in Ghana: lista, foto e consigli/g) || []).length >= 2);
ok("ricerca e filtri tipo", nv.includes("data-nv-cibo-search") && nv.includes("data-nv-cibo-kind")
  && nv.includes("Nessun cibo trovato") && nv.includes("Mostra tutti i cibi"));
ok("dettaglio frase ascolta copia", nv.includes("Dettaglio e frase da dire")
  && nv.includes('data-nv-pronty-speak="Not spicy, please"') && nv.includes('data-nv-pronty-copy="Not spicy, please"'));
ok("reflusso solo proprietario in schermata", nv.includes("const personal = isOwner();")
  && nv.includes("Per il tuo reflusso") && nv.includes('vis("soloTu")'));
ok("foto lazy alt credito fallback", nv.includes('loading="lazy"') && nv.includes("Wikimedia Commons")
  && nv.includes('closest?.(".pv-nv-cibo-img")'));
ok("stamp e copia servita", read("lib/architettura.mjs").includes('STAMP = "20261222b"')
  && existsSync("assets/nuovo-viaggio-20261222b.js")
  && read("assets/nuovo-viaggio-20261222b.js") === nv
  && existsSync("assets/nuovo-viaggio-20261220g.js"));
ok("loader ripiego root se asset manca", read("account.js").includes('"/nuovo-viaggio.js"') && read("account.js").includes("Ripiego copia servita"));
ok("guard copia servita in npm test", JSON.parse(read("package.json")).scripts.test.includes("build-servita.mjs --check"));
console.log(`\ncibo Ghana 20261222b: ${n} controlli${failed ? ` FAIL ${failed}` : " ok"}`);
if (failed) process.exit(1);
