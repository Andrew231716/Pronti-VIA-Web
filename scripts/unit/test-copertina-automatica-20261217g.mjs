#!/usr/bin/env node
// Copertina automatica paese+citta' (2026-12-17, stamp 20261217h):
// Andrea: «cerca sempre tu una foto che riguarda il paese e la
// citta' del viaggio». Fonte Wikimedia Commons gratuita senza chiave,
// licenza/autore dichiarati, priorita' scelta Andrea > esplicita >
// automatica > locale > tappa > riserva. Fixture generiche.
import { readFileSync, existsSync } from "node:fs";
import {
  coverPlace, commonsCoverSearchUrl, parseCommonsCovers, coverForTrip,
  setCoverChoice, setCoverAutoChoice, validAutoCover, tripCounts,
  countsPreserved,
} from "../../lib/nuovo-viaggio.mjs";
import { assetMirrors, shellVerCoerente } from "./stamp-helpers.mjs";

let failed = 0;
function ok(name, cond, detail = "") {
  if (cond) console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (f) => readFileSync(f, "utf8");
const suite = read("nuovo-viaggio.js");
const headers = read("_headers");
const vercel = read("vercel.json");
const sw = read("sw.js");

const accra = { title: "Congresso", destination: "Accra, Ghana", stops: [], meta: {} };
const reyk = { title: "Islanda", destination: "Islanda", stops: [
  { id: "s1", title: "Centro", address: "Via Esempio 1, Reykjavik", lat: 64.15, lng: -21.94 },
], meta: {} };
const roma = { title: "Roma", destination: "Roma, Italia", stops: [], meta: {} };

// Luogo da dati esistenti, niente inventato
ok("luogo Accra Ghana", coverPlace(accra).city === "Accra" && coverPlace(accra).country === "Ghana" &&
  coverPlace(accra).queries[0] === "Accra Ghana");
ok("luogo Reykjavik da tappa + Islanda", coverPlace(reyk).city === "Reykjavik" &&
  coverPlace(reyk).queries[0] === "Reykjavik Iceland", JSON.stringify(coverPlace(reyk)));
ok("luogo Roma Italia alias ricerca", coverPlace(roma).queries[0] === "Rome Italy");
ok("luogo vuoto senza dati", coverPlace({ stops: [] }).queries.length === 0);
ok("URL Commons senza chiave", commonsCoverSearchUrl("Accra Ghana")
  .startsWith("https://commons.wikimedia.org/w/api.php?") &&
  commonsCoverSearchUrl("Accra Ghana").includes("gsrnamespace=6"));

// Parsing Commons: pertinenza, licenza, filtri
const page = (title, index, extra = {}) => ({
  title, index,
  imageinfo: [{
    mime: "image/jpeg", width: 3000, height: 2000,
    thumburl: `https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/${index}.jpg/1280px-${index}.jpg?utm_source=x`,
    descriptionurl: `https://commons.wikimedia.org/wiki/File:${index}.jpg`,
    extmetadata: {
      LicenseShortName: { value: "CC BY-SA 4.0" },
      Artist: { value: "<a href=\"#\">Fotografo Prova</a>" },
    },
    ...extra,
  }],
});
const json = { query: { pages: {
  1: page("File:Accra Ghana skyline.jpg", 1),
  2: page("File:Accra map diagram.png", 2, { mime: "image/png" }),
  3: page("File:Paris France.jpg", 3),
  4: page("File:Accra Ghana no license.jpg", 4, {
    extmetadata: { LicenseShortName: { value: "All rights reserved" }, Artist: { value: "X" } },
  }),
  5: page("File:Jamestown Accra.jpg", 5),
  6: page("File:Accra Ghana small.jpg", 6, { width: 400, height: 300 }),
  7: page("File:Accra Ghana evil.jpg", 7, { thumburl: "https://evil.example/x.jpg" }),
} } };
const covers = parseCommonsCovers(json, coverPlace(accra));
ok("parse solo pertinenti licenza libera", covers.length === 2 &&
  covers[0].title.includes("Accra Ghana skyline"), JSON.stringify(covers.map((c) => c.title)));
ok("parse autore licenza fonte dichiarati", covers[0].artist === "Fotografo Prova" &&
  covers[0].license === "CC BY-SA 4.0" && covers[0].sourceUrl.startsWith("https://commons.wikimedia.org/"));
ok("parse URL stabile senza utm", covers.every((c) => !c.src.includes("utm_") &&
  c.src.startsWith("https://thumb.wikimedia.org/")));
const reykCovers = parseCommonsCovers({ query: { pages: {
  1: page("File:Reykjavik Iceland harbour.jpg", 1),
  2: page("File:Iceland waterfall.jpg", 2),
} } }, coverPlace(reyk));
ok("parse Reykjavik prima del solo paese", reykCovers[0].title.includes("Reykjavik") &&
  reykCovers.length === 2);

// Priorita'
const auto = covers[0];
ok("automatica vince su locale Ghana", coverForTrip(accra, auto).kind === "automatica");
ok("senza automatica riserva locale Ghana", coverForTrip(accra).src === "assets/ghana-collage.webp");
ok("esplicita vince su automatica", coverForTrip({ ...accra, cover: "https://example.com/x.jpg" }, auto).kind === "viaggio");
const chosen = setCoverChoice(accra, "https://example.com/mia.jpg").trip;
ok("scelta Andrea vince su tutto", coverForTrip(chosen, auto).kind === "scelta");
ok("rimuovi scelta torna automatica", coverForTrip(setCoverChoice(chosen, "").trip, auto).kind === "automatica");
ok("automatica altra destinazione ignorata",
  coverForTrip(roma, auto).kind !== "automatica");
ok("tappa dopo automatica, prima riserva", coverForTrip(
  { destination: "Luogo, Paese", stops: [{ id: "s", title: "T", image: "https://example.com/t.jpg" }], meta: {} },
).kind === "tappa");
ok("riserva elegante finale", coverForTrip({ destination: "", stops: [], meta: {} }).src === "coast.jpg");

// Scelta «un'altra foto» ricordata, rimozione torna automatica
const before = tripCounts(accra);
const saved = setCoverAutoChoice(accra, covers[1], "2027-01-01T00:00:00Z");
ok("altra foto salvata meta facoltativo", saved.trip.meta.coverAuto.src === covers[1].src &&
  coverForTrip(saved.trip).src === covers[1].src && countsPreserved(before, tripCounts(saved.trip), {}));
ok("rimuovi scelta automatica", setCoverAutoChoice(saved.trip, null).trip.meta.coverAuto === undefined);
ok("validazione host wikimedia", validAutoCover({ src: "https://evil.example/x.jpg" }, coverPlace(accra)) === null);

// UI / CSP / offline / regole
ok("UI cerca sempre foto citta paese", /Cerco una foto di/.test(suite) &&
  /Cerca un'altra foto/.test(suite) && /Wikimedia Commons/.test(suite));
ok("UI attribuzione licenza fonte", /pv-nv-cover-credit/.test(suite) && /pagina della foto/.test(suite));
ok("UI errore con Riprova foto", /Riprova foto/.test(suite) && /cover-retry/.test(suite));
ok("UI cache per viaggio destinazione", /pv-cover:/.test(suite) && /placeKey/.test(suite));
ok("UI alt italiano foto luogo", /Foto di \$\{/.test(suite) || /Foto di /.test(suite));
ok("CSP Netlify wikimedia", /upload\.wikimedia\.org/.test(headers) &&
  /thumb\.wikimedia\.org/.test(headers) && /commons\.wikimedia\.org/.test(headers));
ok("CSP Vercel wikimedia", /upload\.wikimedia\.org/.test(vercel) && /commons\.wikimedia\.org/.test(vercel));
ok("SW cache foto copertina offline", /pv-cover-images-v1/.test(sw) && /thumb\.wikimedia\.org/.test(sw));
ok("prepara/durante e vecchia predefinita", /Preparazione prima della partenza/.test(suite) &&
  /Utile durante il viaggio/.test(suite) && /La vecchia schermata resta quella predefinita/.test(suite));
ok("copia servita identica stamp g", assetMirrors("nuovo-viaggio", "nuovo-viaggio.js") &&
  existsSync("assets/nuovo-viaggio-20261217g.js"));
ok("stamp coerenti g", shellVerCoerente(read("account.js")) &&
  read("index.html").includes("20261217h") && sw.includes("20261217h") &&
  suite.includes('STAMP = "20261217h"'));

if (failed) { console.log(`\n${failed} FAIL`); process.exit(1); }
console.log("\ncopertina automatica 20261217h ok");
