// Pacchetto C rifinitura sezioni 20261220f
import { readFileSync, existsSync, statSync } from "node:fs";
let failed=0; const ok=(n,c)=>{console.log(`${c?"PASS":"FAIL"} ${n}`); if(!c)failed++;};
const nv=readFileSync("nuovo-viaggio.js","utf8");
ok("Pronty/luoghi aggiungi dichiara Gruppo", (nv.match(/Aggiungi all'itinerario \(Gruppo\)/g)||[]).length>=2);
ok("Ricordi anteprima riepilogo senza personali", nv.includes("Anteprima riepilogo") && nv.includes("Non contiene lista, budget, risparmio"));
ok("Strumenti raggruppati", ["Aspetto","Offline e copie","Modelli","Dati e condivisione"].every(s=>nv.includes(s)));
ok("Lista Da preparare/Valigia/Fatto", nv.includes("Gruppi lista") && nv.includes("<strong>Fatto</strong>"));
ok("Soldi separati etichette", nv.includes("agli invitati non vengono mandati budget e risparmio"));
ok("stamp e precedente d storico c via budget", readFileSync("lib/architettura.mjs","utf8").includes('STAMP = "20261220f"') && existsSync("assets/nuovo-viaggio-20261220f.js") && existsSync("assets/nuovo-viaggio-20261220e.js") && !existsSync("assets/nuovo-viaggio-20261220c.js") && readFileSync("assets/nuovo-viaggio-20261220f.js","utf8")===nv && statSync("nuovo-viaggio.js").size<300000);
console.log(`\nrifinitura sezioni 20261220f: ${failed?`FAIL ${failed}`:"tutto ok"}`); process.exit(failed?1:0);
