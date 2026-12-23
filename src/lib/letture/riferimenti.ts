/** Lettura e scrittura dei riferimenti biblici. Funzioni pure. */

import type { Intervallo, Lettura, ParteSalmo, Riferimento } from "./tipi";

/**
 * "MAT 24:42-24:47,25:1-25:5" (dati), "PSA 73:23-24;73:28" o
 * "EXO 8:20-end" (fonte): il finale "end" diventa 0, cioè «fino alla fine».
 */
export function leggiRiferimento(testo: string): Riferimento {
  const libro = testo.slice(0, 3);
  const intervalli = testo
    .slice(4)
    .split(/[;,]/)
    .map((parte): Intervallo => {
      const m = /^(\d+):(\d+)(?:-(?:(\d+):)?(\d+|end))?$/.exec(parte.trim());
      if (!m) throw new Error(`Riferimento non valido: ${testo}`);
      const c = Number(m[1]);
      const v = Number(m[2]);
      const c2 = m[3] ? Number(m[3]) : c;
      const v2 = m[4] === "end" ? 0 : m[4] ? Number(m[4]) : v;
      return [c, v, c2, v2];
    });
  return { libro, intervalli };
}

/** Numero del Salmo nella numerazione greca (Settanta), quella dei libri copti. */
export function salmoGreco(ebraico: number, primoVersetto: number): number {
  if (ebraico <= 8 || ebraico >= 148) return ebraico;
  if (ebraico <= 10) return 9;
  if (ebraico <= 113) return ebraico - 1;
  if (ebraico <= 115) return 113;
  if (ebraico === 116) return primoVersetto < 10 ? 114 : 115;
  if (ebraico === 147) return primoVersetto < 12 ? 146 : 147;
  return ebraico - 1;
}

/** Numeri greci dei Salmi di un riferimento, solo dove differiscono da quelli ebraici. */
export function numeriGreci(rif: Riferimento): number[] {
  const greci = rif.intervalli.flatMap(([n, v]) => (salmoGreco(n, v) === n ? [] : [salmoGreco(n, v)]));
  return [...new Set(greci)];
}

/** Segni di punteggiatura dei riferimenti: «24,42-47» in italiano, «24: 42-47» in arabo. */
function segni(locale: string) {
  // In una riga araba «14:3-9» verrebbe mostrato «9-14:3»: ogni gruppo di numeri
  // resta isolato da sinistra a destra (caratteri LRI e PDI).
  return locale === "ar"
    ? { cap: ":", salto: "، ", gruppo: "؛ ", fine: "…", apri: "\u2066", chiudi: "\u2069" }
    : { cap: ",", salto: ".", gruppo: "; ", fine: "ss", apri: "", chiudi: "" };
}

/** Capitoli e versetti senza il nome del libro: «24,42-47», «12,25–13,12». */
export function numeriRiferimento(rif: Riferimento, locale: string): string {
  const s = segni(locale);
  let capitolo = 0;
  let testo = "";
  for (const [c, v, c2, v2] of rif.intervalli) {
    const coda =
      c2 !== c
        ? `–${c2}${s.cap}${v2 || s.fine}`
        : v2 === 0
          ? s.fine
          : v2 !== v
            ? `-${v2}`
            : "";
    if (c === capitolo) testo += `${s.salto}${v}${coda}`;
    else testo += `${testo ? `${s.chiudi}${s.gruppo}` : ""}${s.apri}${c}${s.cap}${v}${coda}`;
    capitolo = c2;
  }
  return testo + s.chiudi;
}

/** Riferimento di un Salmo: i versetti nell'ordine in cui si leggono. */
export function riferimentoSalmo(parti: ParteSalmo[]): Riferimento {
  const intervalli: Intervallo[] = [];
  for (const { numero, righe } of parti) {
    for (const { v } of righe) {
      const ultimo = intervalli.at(-1);
      if (ultimo && ultimo[0] === numero && (v === ultimo[3] || v === ultimo[3] + 1)) ultimo[3] = v;
      else intervalli.push([numero, v, numero, v]);
    }
  }
  return { libro: "PSA", intervalli };
}

/** Riferimento di una lettura, qualunque sia il suo contenuto. */
export function riferimentoLettura(lettura: Lettura): Riferimento {
  return (lettura.salmo?.rif ?? lettura.brano?.rif ?? lettura.soloRif)!;
}
