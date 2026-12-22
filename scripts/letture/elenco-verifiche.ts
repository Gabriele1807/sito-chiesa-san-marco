/**
 * Riscrive docs/letture-da-verificare.md: tutte le letture segnate «da
 * verificare» sul sito, dai dati salvati nel progetto.
 *
 *   npx tsx scripts/letture/elenco-verifiche.ts
 */
import { writeFileSync } from "node:fs";
import messaggi from "../../src/messages/it.json";
import { copticMonthName } from "../../src/lib/calendario/months";
import { gregorianToJdn, isoKeyOfJdn } from "../../src/lib/calendario/jdn";
import { letturePerGiorno } from "../../src/lib/letture/letture";
import { numeriRiferimento, riferimentoLettura } from "../../src/lib/letture/riferimenti";
import { daVerificare, numerazioneFonte, type Riferimento, type Sezione } from "../../src/lib/letture/tipi";

const t = messaggi.letture as unknown as Record<string, Record<string, string>>;
const nome = (r: Riferimento) => `${t.libri[r.libro]} ${numeriRiferimento(r, "it")}`;

function giorno(chiave: string): string {
  const fisso = /^A(\d\d)-(\d\d)/.exec(chiave);
  if (fisso) return `${Number(fisso[2])} ${copticMonthName(Number(fisso[1]), "it")}`;
  const domenica = /^S(\d\d)-(\d)/.exec(chiave);
  if (domenica) return `${domenica[2]}ª domenica di ${copticMonthName(Number(domenica[1]), "it")}`;
  const mobile = /^E([+-]\d+)/.exec(chiave);
  if (mobile) return Number(mobile[1]) === 0 ? "Pasqua" : `Pasqua ${mobile[1]} giorni`;
  return "5ª domenica del mese";
}

const righe = new Map<string, string[]>();
const serie = new Map<string, string>();
let totale = 0;

function raccogli(chiave: string, etichetta: string, sezioni: Sezione[]) {
  const trovate: string[] = [];
  for (const s of sezioni) {
    const dove = `${t.sezioni[s.nome]}${s.vigiliaDi ? ` (${t.vigilie[s.vigiliaDi]})` : ""}`;
    if (s.profezieAltre || s.profezieUnaFonte) {
      const motivo = s.profezieAltre ? `altra versione: ${s.profezieAltre.map(nome).join(", ")}` : "una sola fonte";
      trovate.push(`| ${etichetta} | ${dove} | Profezie | ${s.profezie.map(nome).join(", ")} | ${motivo} |`);
      totale++;
    }
    for (const l of s.letture) {
      if (!daVerificare(l)) continue;
      const motivi = [
        l.altra && `altra versione: ${nome(l.altra.rif)}${numerazioneFonte(l.altra.rif, l.altra.salmo) ? " (numerazione della fonte)" : ""}`,
        l.unaFonte && "una sola fonte",
        l.soloRif && "solo riferimento, testo mancante",
        l.salmo?.dubbio && `taglio del Salmo incerto${l.salmo.dubbio.nota ? `: ${l.salmo.dubbio.nota}` : ""}`,
      ].filter(Boolean);
      trovate.push(`| ${etichetta} | ${dove} | ${t.tipi[l.tipo]} | ${nome(riferimentoLettura(l))} | ${motivi.join("; ").replaceAll("|", "/")} |`);
      totale++;
    }
  }
  righe.set(chiave, trovate);
}

for (let j = gregorianToJdn(1990, 1, 1); j < gregorianToJdn(2060, 1, 1); j++) {
  const g = letturePerGiorno(j);
  if (!g) throw new Error(`Nessuna lettura per ${isoKeyOfJdn(j)}`);
  if (!righe.has(g.chiave)) raccogli(g.chiave, giorno(g.chiave), g.sezioni);
  if (g.alternativa?.motivo === "tabella" && !serie.has(g.chiave)) {
    serie.set(g.chiave, giorno(g.chiave));
    raccogli(`${g.chiave}*`, `${giorno(g.chiave)}, altra serie`, g.alternativa.sezioni);
  }
}

const ordine = [...righe.keys()].sort((a, b) => {
  const e = (k: string) => (k.startsWith("E") ? Number(k.slice(1).replace("*", "")) : 0);
  return a[0] === b[0] && a[0] === "E" ? e(a) - e(b) : a.localeCompare(b);
});
const corpo = ordine.flatMap((k) => righe.get(k)!);
writeFileSync(
  "docs/letture-da-verificare.md",
  `# Letture da verificare

File generato da \`npx tsx scripts/letture/elenco-verifiche.ts\`: non modificarlo a mano.
Le regole di confronto sono in \`docs/letture.md\`. Totale: ${totale} letture.

## Giorni con due serie intere di letture

La fonte principale dà una serie diversa dalle fonti di controllo: ${[...serie.values()].join(", ")}.

Si aggiungono, a seconda dell'anno, le coincidenze tra festa e domenica, la quinta
domenica del mese, la domenica 29, le domeniche di Kiahk e di Tut e le vigilie.

## Singole letture

| Giorno | Momento | Lettura | Riferimento mostrato | Motivo |
|---|---|---|---|---|
${corpo.join("\n")}
`
);
console.log(totale, "letture,", serie.size, "doppie serie");
