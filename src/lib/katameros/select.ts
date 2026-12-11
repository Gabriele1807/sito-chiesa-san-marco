/**
 * Katameros: sceglie l'insieme di letture di un giorno liturgico.
 *
 * Porta in TypeScript la logica di `LectionaryRepository` del progetto open
 * source katameros-api (licenza MIT, https://github.com/pierresaid/katameros-api):
 *
 * 1. casi speciali di Kiahk e del Paramoun della Teofania;
 * 2. feste (fisse copte, mobili rispetto alla Pasqua, Natale);
 * 3. Grande Quaresima (55 giorni), Cinquantina, 29 del mese di domenica;
 * 4. domeniche del mese copto, altrimenti il giorno del lezionario annuale.
 *
 * Funzione pura: nessun accesso a rete o database. Gli id restituiti sono le
 * chiavi di `src/data/katameros/sets.json`.
 */

import { gregorianToJdn, jdnToGregorian, weekdayOfJdn } from "@/lib/calendario/jdn";
import { copticToJdn, jdnToCoptic } from "@/lib/calendario/coptic";
import { copticEasterJdn } from "@/lib/calendario/easter";

export type KatamerosFeast =
  | "natale"
  | "paramoun-natale"
  | "paramoun-teofania"
  | "teofania"
  | "nozze-cana"
  | "nayrouz"
  | "croce"
  | "ingresso-tempio"
  | "ingresso-egitto"
  | "annunciazione"
  | "digiuno-ninive"
  | "pasqua-giona"
  | "sabato-prima-quaresima"
  | "domenica-prima-quaresima"
  | "sabato-lazzaro"
  | "palme"
  | "lunedi-santo"
  | "martedi-santo"
  | "mercoledi-santo"
  | "giovedi-santo"
  | "venerdi-santo"
  | "sabato-santo"
  | "pasqua"
  | "domenica-tommaso"
  | "ascensione"
  | "pentecoste"
  | "circoncisione"
  | "apostoli"
  | "trasfigurazione"
  | "assunzione";

export interface KatamerosDay {
  /** Chiave in sets.json, es. "annual:04-02", "sunday:04-1", "lent:1-3", "feast:ConstructEaster". */
  setId: string;
  feast: KatamerosFeast | null;
  /** Periodo usato per scegliere le letture (utile per l'etichetta). */
  period: "annuale" | "domenica" | "quaresima" | "cinquantina" | "festa";
  /** Per le domeniche: quale domenica del mese copto (1-5). */
  sunday?: number;
  /** Per Quaresima e Cinquantina: settimana. */
  week?: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Domeniche del mese copto trascorse fino al giorno incluso. */
function sundaysElapsed(jdn: number, copticDay: number): number {
  let n = 0;
  for (let k = jdn - copticDay + 1; k <= jdn; k++) if (weekdayOfJdn(k) === 0) n++;
  return n;
}

type Rule =
  | { kind: "easter"; offset: number; set?: string; feast: KatamerosFeast }
  | { kind: "coptic"; month: number; day: number; set?: string; feast: KatamerosFeast };

/**
 * Ordine di FeastsFactory: le prime voci vincono. `set` assente = la festa dà
 * solo il titolo e le letture restano quelle del periodo.
 */
const RULES: Rule[] = [
  { kind: "easter", offset: 39, feast: "ascensione" },
  { kind: "easter", offset: 49, feast: "pentecoste" },
  { kind: "easter", offset: 7, feast: "domenica-tommaso" },
  { kind: "easter", offset: -8, set: "feast:ConstructLazarusSaturday", feast: "sabato-lazzaro" },
  { kind: "coptic", month: 8, day: 6, set: "feast:ConstructTempleEntrance", feast: "ingresso-tempio" },
  { kind: "coptic", month: 9, day: 24, set: "feast:ConstructEgyptEntrance", feast: "ingresso-egitto" },
  { kind: "coptic", month: 7, day: 29, set: "feast:ConstructAnnunciation", feast: "annunciazione" },
  { kind: "coptic", month: 7, day: 10, set: "feast:ConstructFeastOfTheCross", feast: "croce" },
  { kind: "coptic", month: 1, day: 17, set: "feast:ConstructFeastOfTheCross", feast: "croce" },
  { kind: "coptic", month: 1, day: 18, set: "feast:ConstructFeastOfTheCross2", feast: "croce" },
  { kind: "coptic", month: 1, day: 19, set: "feast:ConstructFeastOfTheCross3", feast: "croce" },
  { kind: "easter", offset: -69, set: "feast:ConstructFastOfNinevah1", feast: "digiuno-ninive" },
  { kind: "easter", offset: -68, set: "feast:ConstructFastOfNinevah2", feast: "digiuno-ninive" },
  { kind: "easter", offset: -67, set: "feast:ConstructFastOfNinevah3", feast: "digiuno-ninive" },
  { kind: "easter", offset: -66, set: "feast:ConstructFeastOfJonas", feast: "pasqua-giona" },
  { kind: "easter", offset: -7, set: "feast:ConstructPalmSunday", feast: "palme" },
  { kind: "easter", offset: -6, set: "feast:ConstructPaschaMonday", feast: "lunedi-santo" },
  { kind: "easter", offset: -5, set: "feast:ConstructPaschaTuesday", feast: "martedi-santo" },
  { kind: "coptic", month: 5, day: 10, set: "feast:ConstructParamounTheophany", feast: "paramoun-teofania" },
  { kind: "coptic", month: 5, day: 11, set: "annual:05-11", feast: "teofania" },
  { kind: "coptic", month: 5, day: 13, set: "annual:05-13", feast: "nozze-cana" },
  { kind: "easter", offset: -57, set: "feast:ConstructGreatLentPreparationSaturday", feast: "sabato-prima-quaresima" },
  { kind: "easter", offset: -56, set: "feast:ConstructGreatLentPreparationSunday", feast: "domenica-prima-quaresima" },
  { kind: "easter", offset: -4, set: "feast:ConstructPaschaWednesday", feast: "mercoledi-santo" },
  { kind: "easter", offset: -3, set: "feast:ConstructPaschaThursday", feast: "giovedi-santo" },
  { kind: "easter", offset: -2, set: "feast:ConstructPaschaFriday", feast: "venerdi-santo" },
  { kind: "easter", offset: -1, set: "feast:ConstructPaschaSaturday", feast: "sabato-santo" },
  { kind: "easter", offset: 0, set: "feast:ConstructEaster", feast: "pasqua" },
  { kind: "coptic", month: 1, day: 1, set: "annual:01-01", feast: "nayrouz" },
  { kind: "coptic", month: 5, day: 6, feast: "circoncisione" },
  { kind: "coptic", month: 11, day: 5, feast: "apostoli" },
  { kind: "coptic", month: 12, day: 13, feast: "trasfigurazione" },
  { kind: "coptic", month: 12, day: 16, feast: "assunzione" },
];

export interface SelectOptions {
  /**
   * Il giorno è il Natale secondo le regole del calendario del sito. Se non
   * indicato si usa la regola del lezionario: il 7 gennaio gregoriano.
   */
  isNativity?: boolean;
}

/** Insieme di letture del giorno liturgico `jdn` (il giorno copto, da tramonto a tramonto). */
export function selectKatameros(jdn: number, options: SelectOptions = {}): KatamerosDay {
  const g = jdnToGregorian(jdn);
  const c = jdnToCoptic(jdn);
  const wd = weekdayOfJdn(jdn);

  // --- Casi speciali di Kiahk ---
  // Domenica 30 Kiahk (subito dopo il Natale): letture annuali del 30 Kiahk.
  if (c.month === 4 && wd === 0 && c.day === 30) {
    return { setId: "annual:04-30", feast: null, period: "annuale" };
  }
  // Natale il 28 Kiahk: il 29 Kiahk si leggono le letture annuali del 29.
  if (c.month === 4 && c.day === 29 && jdnToCoptic(gregorianToJdn(g.year, 1, 7)).day === 28) {
    return { setId: "annual:04-29", feast: null, period: "annuale" };
  }
  // Quarta domenica di Kiahk subito prima del Natale: si prende in prestito
  // la quinta domenica di Hatur e si sposta la numerazione di Kiahk.
  const nextParamoun = gregorianToJdn(g.year + 1, 1, 6);
  if (g.month !== 1 && weekdayOfJdn(nextParamoun) === 0 && wd === 0) {
    const nb = sundaysElapsed(jdn, c.day);
    if (c.month === 3 && c.day + 7 > 30) {
      return { setId: "sunday:04-1", feast: null, period: "domenica", sunday: 1 };
    }
    if (c.month === 4) {
      return { setId: `sunday:04-${nb + 1}`, feast: null, period: "domenica", sunday: nb + 1 };
    }
  }
  // Paramoun della Teofania anticipato quando la festa cade di domenica o di lunedì.
  if (c.month === 5) {
    const th = copticToJdn(c.year, 5, 11);
    const thWd = weekdayOfJdn(th);
    if (
      (thWd === 1 && ((wd === 5 && c.day === 8) || (wd === 6 && c.day === 9))) ||
      (thWd === 0 && wd === 5 && c.day === 9)
    ) {
      return { setId: "feast:TheophanyParamounSpecial", feast: "paramoun-teofania", period: "festa" };
    }
  }

  // --- Feste ---
  const easter = copticEasterJdn(g.year);
  const e = jdn - easter;

  const nativity = options.isNativity ?? (g.month === 1 && g.day === 7);
  if (nativity) return { setId: "feast:ConstructChristmas", feast: "natale", period: "festa" };

  const paramoun = gregorianToJdn(g.year, 1, 6);
  const pWd = weekdayOfJdn(paramoun);
  if (
    c.month === 4 &&
    ((pWd === 0 && jdn >= paramoun - 2 && jdn < paramoun) ||
      (pWd === 6 && jdn >= paramoun - 1 && jdn < paramoun) ||
      jdn === paramoun)
  ) {
    return { setId: "annual:04-28", feast: "paramoun-natale", period: "festa" };
  }

  let titleOnly: KatamerosFeast | null = null;
  for (const r of RULES) {
    const hit =
      r.kind === "easter"
        ? e === r.offset
        : r.month === c.month && r.day === c.day && !(e >= -8 && e <= 0); // in Settimana Santa prevale il mobile
    if (!hit) continue;
    if (r.set) return { setId: r.set, feast: r.feast, period: "festa" };
    titleOnly = r.feast;
    break;
  }

  // --- Periodi ---
  const lentStart = easter - 55;
  const lentEnd = easter - 9;
  if (jdn >= lentStart && jdn <= lentEnd) {
    const week = Math.floor((jdn - lentStart) / 7) + 1;
    return { setId: `lent:${week}-${wd}`, feast: titleOnly, period: "quaresima", week };
  }
  if (e > 0 && e <= 49) {
    const week = Math.floor(e / 7) + 1 - (wd === 0 ? 1 : 0);
    return { setId: `pentecost:${week}-${wd}`, feast: titleOnly, period: "cinquantina", week };
  }
  if (c.day === 29 && wd === 0 && c.month !== 6 && c.month !== 5) {
    return { setId: "feast:Construct29OfMonth", feast: titleOnly, period: "festa" };
  }
  if (wd === 0) {
    const nb = sundaysElapsed(jdn, c.day);
    return { setId: `sunday:${pad(c.month)}-${nb}`, feast: titleOnly, period: "domenica", sunday: nb };
  }
  return { setId: `annual:${pad(c.month)}-${pad(c.day)}`, feast: titleOnly, period: "annuale" };
}
