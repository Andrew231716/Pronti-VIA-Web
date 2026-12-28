// Login Failed to fetch (20261228j): account @via su Vercel stessa origine,
// origine principale in CORS, errori rete in italiano semplice.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isAllowedOrigin, corsHeadersFor } from "../../lib/cors.mjs";
const account = readFileSync("account.js", "utf8");
let failed = 0;
const ok = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"}  ${name}`); if (!cond) failed++; };
ok("stamp 20261228j", readFileSync("lib/architettura.mjs", "utf8").includes('STAMP = "20261228j"'));
ok("recovery stessa origine su Vercel", account.includes('suVercel\n      ? `/api/recovery-account${query}`'));
ok("email stessa origine su Vercel", account.includes('suVercel\n      ? "/api/email-recovery"'));
ok("niente recovery assoluta incondizionata", !account.includes('fetch(`https://pronti-via.vercel.app/api/recovery-account'));
ok("fallback diretto Netlify non su Vercel", account.includes("const targets = suVercel"));
ok("errore rete italiano con riprova", account.includes("Non riesco a raggiungere il servizio di accesso. Controlla la connessione e riprova."));
ok("Failed to fetch mai a schermo", account.includes("/failed to fetch|networkerror|load failed|fetch|timeout|aborted|unexpected token|json/i"));
ok("origine principale Andrea autorizzata", isAllowedOrigin("https://pronti-via-andreapozzi408-6917.vercel.app"));
ok("anteprima Netlify progetto autorizzata", isAllowedOrigin("https://deploy-preview-198--pronti-via-k7es.netlify.app"));
ok("origine estranea respinta", !isAllowedOrigin("https://evil-attacker.vercel.app"));
const h = corsHeadersFor({ headers: { origin: "https://pronti-via-andreapozzi408-6917.vercel.app" } });
ok("ACAO origine principale", h["Access-Control-Allow-Origin"] === "https://pronti-via-andreapozzi408-6917.vercel.app");
console.log(`\nlogin fetch 20261228j: 11 controlli${failed ? ` FAIL ${failed}` : ""}`);
process.exit(failed ? 1 : 0);
