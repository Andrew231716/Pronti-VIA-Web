// Pacchetto F dati/architettura (2026-12-18)
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as arch from "../../lib/architettura.mjs";
let pass=0,fail=0; const ok=(n,c)=>{if(c){pass++;console.log("PASS",n)}else{fail++;console.log("FAIL",n)}};
const read=f=>readFileSync(f,"utf8");
ok("stamp F", arch.STAMP==="20261229c");
ok("hosting canonico Vercel", /Vercel/.test(arch.HOSTING.principale.nome) && /Pages/.test(arch.HOSTING.specchio.nome) && /Netlify/.test(arch.HOSTING.backend.nome));
ok("moduli serviti", arch.MODULI_SERVITI.length===11 && arch.MODULI_SERVITI[0][1]==="assets/nuovo-viaggio-20261229c.js");
for (const [src,dst] of arch.MODULI_SERVITI) ok(`copia servita identica ${src}`, existsSync(dst) && readFileSync(dst).equals(readFileSync(src)));
ok("precedente ripiego resta", existsSync("assets/nuovo-viaggio-20261228i.js"));
for (const f of ["api-shim-20261119e.js","magic-extras-20261120r.js","ux-suite-20261124b.js","nuovo-viaggio-20261218a.js"])
  ok(`storico rimosso ${f}`, !existsSync(`assets/${f}`));
ok("assets snelli", readdirSync("assets").length<=25); // +nuovo-viaggio 20261229c, precedente a ripiego (snapshot non cancella)
const out=execFileSync("node",["scripts/build-servita.mjs","--check"],{encoding:"utf8"});
ok("guard build-servita", /allineata/.test(out));
for (const f of ["index.html","sw.js","account.js"]) ok(`stamp unico ${f}`, read(f).includes("20261229c") && !read(f).includes("20261219a"));
ok("account carica asset c", read("account.js").includes("assets/nuovo-viaggio-20261229c.js"));
const d=arch.diffConteggi({stops:2,expenses:1},{stops:3,expenses:1});
ok("diff conteggi", d.length===1 && /tappe: 2/.test(d[0].testo));
ok("conflitto riepilogo", /cambiano/.test(arch.conflittoRiepilogo({stops:3},{stops:2}).testo) && arch.conflittoRiepilogo({stops:2},{stops:2}).uguali);
ok("dati personali/condivisi", arch.DATI_PERSONALI.length>=4 && arch.DATI_CONDIVISI.length>=6);
const suite=read("nuovo-viaggio.js");
ok("Strumenti Dati e condivisione", /Dati e condivisione/.test(suite) && /Solo questo telefono/.test(read("lib/nuovo-viaggio.mjs")) && /non rimuoverla/.test(suite));
ok("menu basso Pronty intatti", /Strumenti/.test(suite) && /Cusco/.test(suite));
const pages=read(".github/workflows/pages.yml");
ok("Pages genera icone PNG proposto in doc (workflow 403)", /genera-icone|icone PNG/.test(read("docs/ARCHITETTURA-F.md")));
ok("doc architettura Netlify diagnosi", /Netlify/.test(read("docs/ARCHITETTURA-F.md")) && /non avanza/.test(read("docs/ARCHITETTURA-F.md")));
console.log(`\nPacchetto F: ${pass} PASS, ${fail} FAIL`); if(fail) process.exit(1);
