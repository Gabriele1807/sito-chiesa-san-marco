/**
 * Letture complete di un giorno, dai dati salvati nel progetto.
 *
 * SOLO SERVER: i file JSON pesano circa 3 MB. La pagina passa al browser
 * soltanto il giorno richiesto; i componenti client importano al massimo i
 * tipi (`tipi.ts`) e le funzioni pure (`riferimenti.ts`).
 *
 * Come sono nati i dati e come si correggono: docs/letture.md.
 */

import giorniJson from "@/data/letture/giorni.json";
import noteJson from "@/data/letture/note-versetti.json";
import testoArJson from "@/data/letture/nuovo-testamento-ar.json";
import testoJson from "@/data/letture/nuovo-testamento.json";
import salmiArJson from "@/data/letture/salmi-ar.json";
import salmiJson from "@/data/letture/salmi.json";
import { chiaveLetture } from "./chiave";
import { leggiRiferimento, numeriGreci, riferimentoLettura, riferimentoSalmo } from "./riferimenti";
import type {
  Brano,
  Intervallo,
  Lettura,
  LettureGiorno,
  Lingua,
  NotaVersetto,
  Salmo,
  Sezione,
  TipoLettura,
  Versetto,
} from "./tipi";

interface LetturaDati {
  t: TipoLettura;
  /** Salmo: identificativo del taglio in salmi.json. */
  s?: string;
  /** Brano: riferimento nel formato "MAT 1:1-1:17". */
  r?: string;
  manca?: string;
  solo?: 1;
  alt?: { r?: string; s?: string; rif?: string };
}
interface SezioneDati {
  id: string;
  g?: string;
  rif?: string[];
  rifAlt?: string[];
  solo?: 1;
  l?: LetturaDati[];
}
interface SalmoDati {
  p: { n: number; v: [number, string][]; parziali: number[] }[];
  dubbio?: string;
  nota?: string;
}

const GIORNI = giorniJson as unknown as Record<string, SezioneDati[]>;
const SALMI = salmiJson as unknown as Record<string, SalmoDati>;
/** Salmi in arabo: riferimento e testo liturgico, con gli stessi identificativi. */
const SALMI_AR = salmiArJson as unknown as Record<string, [string, string]>;
type NuovoTestamento = Record<string, Record<string, [number, string][]>>;
const TESTO: Record<Lingua, NuovoTestamento> = {
  it: testoJson as unknown as NuovoTestamento,
  ar: testoArJson as unknown as NuovoTestamento,
};
const NOTE = noteJson as Record<string, string[]>;

function leggiNota(nota: string): NotaVersetto {
  const [tipo, posizione, unitoA] = nota.split(" ");
  const [c, v] = posizione.split(":").map(Number);
  return {
    tipo: tipo as NotaVersetto["tipo"],
    c,
    v,
    ...(unitoA ? { in: Number(unitoA) } : {}),
  };
}

function brano(r: string, lingua: Lingua): Brano {
  const rif = leggiRiferimento(r);
  const libro = TESTO[lingua][rif.libro];
  // La Van Dyck divide in modo diverso la fine di due capitoli (Atti 2, 3 Giovanni):
  // il riferimento si ferma all'ultimo versetto che c'è.
  const intervalli =
    lingua === "it"
      ? rif.intervalli
      : rif.intervalli.map(
          ([c, v, c2, v2]): Intervallo => [c, v, c2, Math.min(v2, libro[c2].at(-1)![0])]
        );
  const versetti: Versetto[] = [];
  for (const [c, v, c2, v2] of intervalli) {
    for (let cap = c; cap <= c2; cap++) {
      for (const [n, testo] of libro[cap]) {
        if ((cap === c && n < v) || (cap === c2 && n > v2)) continue;
        versetti.push({ c: cap, v: n, testo });
      }
    }
  }
  return {
    rif: { ...rif, intervalli },
    versetti,
    // Le particolarità annotate sono del PDF italiano.
    note: lingua === "it" ? (NOTE[r] ?? []).map(leggiNota) : [],
  };
}

function salmo(id: string, lingua: Lingua): Salmo {
  if (lingua === "ar") {
    // Il testo arabo è quello letto in chiesa: i dubbi sul taglio dell'italiano non lo riguardano.
    const [r, testo] = SALMI_AR[id];
    const rif = leggiRiferimento(r);
    return { rif, greci: numeriGreci(rif), parti: [], testo };
  }
  const dati = SALMI[id];
  const parti = dati.p.map((parte) => ({
    numero: parte.n,
    righe: parte.v.map(([v, testo]) => ({ v, testo })),
    parziali: parte.parziali,
  }));
  const rif = riferimentoSalmo(parti);
  return {
    rif,
    greci: numeriGreci(rif),
    parti,
    ...(dati.dubbio !== undefined ? { dubbio: { nota: dati.dubbio } } : {}),
    ...(dati.nota ? { nota: dati.nota } : {}),
  };
}

function lettura(dati: LetturaDati, id: string, lingua: Lingua): Lettura {
  const altroSalmo = dati.alt?.s ? salmo(dati.alt.s, lingua) : undefined;
  const altroBrano = dati.alt?.r ? brano(dati.alt.r, lingua) : undefined;
  const altra = dati.alt && {
    // Con il testo, il riferimento è quello dei versetti mostrati: `alt.rif` ha
    // la numerazione della fonte.
    rif: altroSalmo?.rif ?? altroBrano?.rif ?? leggiRiferimento(dati.alt.rif!),
    ...(altroBrano ? { brano: altroBrano } : {}),
    ...(altroSalmo ? { salmo: altroSalmo } : {}),
  };
  return {
    id,
    tipo: dati.t,
    ...(dati.s ? { salmo: salmo(dati.s, lingua) } : {}),
    ...(dati.r ? { brano: brano(dati.r, lingua) } : {}),
    ...(dati.manca ? { soloRif: leggiRiferimento(dati.manca) } : {}),
    ...(dati.solo ? { unaFonte: true } : {}),
    ...(altra ? { altra } : {}),
  };
}

/** Collega ogni Salmo al Vangelo che annuncia: serve alle formule (`formule.ts`). */
function collega(letture: Lettura[]): Lettura[] {
  return letture.map((l, i) => {
    const dopo = letture[i + 1];
    if (l.tipo === "salmo" && dopo?.tipo === "vangelo") {
      return { ...l, annuncia: riferimentoLettura(dopo).libro };
    }
    if (l.tipo === "vangelo" && letture[i - 1]?.tipo === "salmo") return { ...l, dopoSalmo: true };
    return l;
  });
}

function sezioni(chiave: string, lingua: Lingua, prefisso = ""): Sezione[] {
  return GIORNI[chiave].map((s) => {
    const id = `${prefisso}${s.g ? `${s.g}-` : ""}${s.id}`;
    return {
      id,
      nome: s.id,
      ...(s.g ? { vigiliaDi: s.g } : {}),
      profezie: (s.rif ?? []).map(leggiRiferimento),
      ...(s.rifAlt ? { profezieAltre: s.rifAlt.map(leggiRiferimento) } : {}),
      ...(s.solo ? { profezieUnaFonte: true } : {}),
      letture: collega((s.l ?? []).map((l, i) => lettura(l, `${id}-${i + 1}`, lingua))),
    };
  });
}

/** Letture del giorno, o `null` se i dati non coprono quella data. */
export function letturePerGiorno(jdn: number, lingua: Lingua = "it"): LettureGiorno | null {
  const { chiave, alternativa } = chiaveLetture(jdn);
  if (!GIORNI[chiave]) return null;
  // `chiave*`: la fonte principale assegna al giorno un'altra serie di letture.
  const altra =
    alternativa ??
    (GIORNI[`${chiave}*`] ? { chiave: `${chiave}*`, motivo: "tabella" as const } : undefined);
  return {
    chiave,
    sezioni: sezioni(chiave, lingua),
    ...(altra && GIORNI[altra.chiave]
      ? { alternativa: { motivo: altra.motivo, sezioni: sezioni(altra.chiave, lingua, "altra-") } }
      : {}),
  };
}
