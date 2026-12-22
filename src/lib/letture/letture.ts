/**
 * Letture complete di un giorno, dai dati salvati nel progetto.
 *
 * SOLO SERVER: i file JSON pesano circa 1 MB. La pagina passa al browser
 * soltanto il giorno richiesto; i componenti client importano al massimo i
 * tipi (`tipi.ts`) e le funzioni pure (`riferimenti.ts`).
 *
 * Come sono nati i dati e come si correggono: docs/letture.md.
 */

import giorniJson from "@/data/letture/giorni.json";
import noteJson from "@/data/letture/note-versetti.json";
import testoJson from "@/data/letture/nuovo-testamento.json";
import salmiJson from "@/data/letture/salmi.json";
import { chiaveLetture } from "./chiave";
import { leggiRiferimento, riferimentoSalmo, salmoGreco } from "./riferimenti";
import type {
  Brano,
  Lettura,
  LettureGiorno,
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
const TESTO = testoJson as unknown as Record<string, Record<string, [number, string][]>>;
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

function brano(r: string): Brano {
  const rif = leggiRiferimento(r);
  const versetti: Versetto[] = [];
  for (const [c, v, c2, v2] of rif.intervalli) {
    for (let cap = c; cap <= c2; cap++) {
      for (const [n, testo] of TESTO[rif.libro][cap]) {
        if ((cap === c && n < v) || (cap === c2 && n > v2)) continue;
        versetti.push({ c: cap, v: n, testo });
      }
    }
  }
  return { rif, versetti, note: (NOTE[r] ?? []).map(leggiNota) };
}

function salmo(id: string): Salmo {
  const dati = SALMI[id];
  return {
    parti: dati.p.map((parte) => ({
      numero: parte.n,
      greco: salmoGreco(parte.n, parte.v[0][0]),
      righe: parte.v.map(([v, testo]) => ({ v, testo })),
      parziali: parte.parziali,
    })),
    ...(dati.dubbio !== undefined ? { dubbio: { nota: dati.dubbio } } : {}),
    ...(dati.nota ? { nota: dati.nota } : {}),
  };
}

function lettura(dati: LetturaDati, id: string): Lettura {
  const altroSalmo = dati.alt?.s ? salmo(dati.alt.s) : undefined;
  const altra = dati.alt && {
    // Con il testo, il riferimento si ricava dai versetti del PDF: `alt.rif` ha
    // la numerazione della fonte.
    rif: altroSalmo ? riferimentoSalmo(altroSalmo) : leggiRiferimento((dati.alt.r ?? dati.alt.rif)!),
    ...(dati.alt.r ? { brano: brano(dati.alt.r) } : {}),
    ...(altroSalmo ? { salmo: altroSalmo } : {}),
  };
  return {
    id,
    tipo: dati.t,
    ...(dati.s ? { salmo: salmo(dati.s) } : {}),
    ...(dati.r ? { brano: brano(dati.r) } : {}),
    ...(dati.manca ? { soloRif: leggiRiferimento(dati.manca) } : {}),
    ...(dati.solo ? { unaFonte: true } : {}),
    ...(altra ? { altra } : {}),
  };
}

function sezioni(chiave: string, prefisso = ""): Sezione[] {
  return GIORNI[chiave].map((s) => {
    const id = `${prefisso}${s.g ? `${s.g}-` : ""}${s.id}`;
    return {
      id,
      nome: s.id,
      ...(s.g ? { vigiliaDi: s.g } : {}),
      profezie: (s.rif ?? []).map(leggiRiferimento),
      ...(s.rifAlt ? { profezieAltre: s.rifAlt.map(leggiRiferimento) } : {}),
      ...(s.solo ? { profezieUnaFonte: true } : {}),
      letture: (s.l ?? []).map((l, i) => lettura(l, `${id}-${i + 1}`)),
    };
  });
}

/** Letture del giorno, o `null` se i dati non coprono quella data. */
export function letturePerGiorno(jdn: number): LettureGiorno | null {
  const { chiave, alternativa } = chiaveLetture(jdn);
  if (!GIORNI[chiave]) return null;
  // `chiave*`: la fonte principale assegna al giorno un'altra serie di letture.
  const altra =
    alternativa ??
    (GIORNI[`${chiave}*`] ? { chiave: `${chiave}*`, motivo: "tabella" as const } : undefined);
  return {
    chiave,
    sezioni: sezioni(chiave),
    ...(altra && GIORNI[altra.chiave]
      ? { alternativa: { motivo: altra.motivo, sezioni: sezioni(altra.chiave, "altra-") } }
      : {}),
  };
}
