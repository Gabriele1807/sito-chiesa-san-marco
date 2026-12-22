/**
 * Quale giorno del lezionario (Katamares) si legge in una data.
 *
 * Le letture non seguono la data gregoriana: dipendono dalla data copta, dalla
 * domenica del mese copto e dalla distanza dalla Pasqua. Questa funzione, pura
 * e senza database, traduce un giorno (JDN) nella chiave dei dati in
 * `src/data/letture/giorni.json`:
 *
 * - `Amm-gg`  giorno del mese copto (feriali e feste fisse);
 * - `Smm-n`   n-esima domenica del mese copto; `S5a`/`S5b` quinta domenica;
 * - `E±n`     giorni dalla Pasqua: Giona, Quaresima, Settimana Santa, Cinquantina.
 *
 * Quando le fonti non applicano la stessa precedenza, `chiave` è la versione
 * sostenuta da più fonti e `alternativa` l'altra: la pagina le mostra entrambe
 * come «da verificare». Fonti e motivi: docs/letture.md.
 */

import { copticToJdn, jdnToCoptic } from "../calendario/coptic";
import { easterJdnForCopticYear } from "../calendario/easter";
import { weekdayOfJdn } from "../calendario/jdn";

export const MOTIVI = [
  "festa-domenica",
  "quinta-domenica",
  "domenica-29",
  "domeniche-kiahk",
  "domeniche-tut",
  "paramoun",
  "festa-mobile",
  "tabella",
] as const;
export type Motivo = (typeof MOTIVI)[number];

export interface ChiaveLetture {
  chiave: string;
  alternativa?: { chiave: string; motivo: Motivo };
}

const due = (n: number) => String(n).padStart(2, "0");
const annuale = (mese: number, giorno: number) => `A${due(mese)}-${due(giorno)}`;
const domenica = (mese: number, n: number) => `S${due(mese)}-${n}`;
const mobile = (e: number) => `E${e < 0 ? "-" : "+"}${Math.abs(e)}`;

const NATALE = annuale(4, 29);
const PARAMOUN_NATALE = annuale(4, 28);
const ANNUNCIAZIONE = annuale(7, 29);

/** Feste fisse le cui letture sostituiscono sempre quelle della domenica. */
const FESTE_SULLA_DOMENICA = new Set(["A05-06", "A05-10", "A05-11", "A05-12", "A05-13", "A06-08"]);

const con = (chiave: string, altra?: string, motivo?: Motivo): ChiaveLetture =>
  altra && motivo && altra !== chiave
    ? { chiave, alternativa: { chiave: altra, motivo } }
    : { chiave };

/** Natale: 29 Kiahk, oppure 28 Kiahk dopo un anno copto bisestile (il 7 gennaio, fino al 2100). */
export function nataleJdn(annoCopto: number): number {
  const k29 = copticToJdn(annoCopto, 4, 29);
  return annoCopto % 4 === 0 ? k29 - 1 : k29;
}

/** Letture proprie del giorno, senza tenere conto delle vigilie anticipate. */
function domenicale(mese: number, giorno: number, vigiliaDomenica: boolean, tutDomenica: boolean) {
  const n = Math.ceil(giorno / 7);
  const a = annuale(mese, giorno);
  if (mese === 13) return con(domenica(13, 1));
  if (mese === 1 && giorno === 1) return con(a, domenica(1, 1), "festa-domenica");
  // Circoncisione e Cana: un controllo legge invece la domenica
  if (a === "A05-06" || a === "A05-12") return con(a, domenica(mese, n), "festa-domenica");
  if (FESTE_SULLA_DOMENICA.has(a)) return con(a);
  // Festa della Croce (17-19 Tut)
  if (mese === 1 && giorno >= 17 && giorno <= 19) {
    return con(a, domenica(1, n), "festa-domenica");
  }
  // Trasfigurazione: la domenica prevale in due fonti su tre
  if (mese === 12 && giorno === 13) return con(domenica(12, n), a, "festa-domenica");
  if (mese === 4 && giorno === 30) return con(a);

  // Con la vigilia di Natale di domenica, le quattro domeniche di Kiahk
  // cominciano dall'ultima domenica di Hatur.
  if (vigiliaDomenica && mese === 3 && giorno + 7 > 30) {
    return con(domenica(4, 1), n === 5 ? "S5a" : domenica(3, n), "domeniche-kiahk");
  }
  if (vigiliaDomenica && mese === 4 && n <= 3) {
    return con(domenica(4, n + 1), domenica(4, n), "domeniche-kiahk");
  }
  if (n === 5) {
    if (giorno === 29 && mese !== 5 && mese !== 6) return con(ANNUNCIAZIONE, "S5a", "domenica-29");
    return mese <= 6 ? con("S5a") : con("S5b", "S5a", "quinta-domenica");
  }
  if (tutDomenica) return con(domenica(1, n), domenica(1, n - 1), "domeniche-tut");
  return con(domenica(mese, n));
}

export function chiaveLetture(jdn: number): ChiaveLetture {
  const { year, month, day } = jdnToCoptic(jdn);
  const e = jdn - easterJdnForCopticYear(year);
  const giornoSettimana = weekdayOfJdn(jdn);
  const fissa = annuale(month, day);

  // --- Natale e la sua vigilia (Paramoun) ---
  const natale = nataleJdn(year);
  if (jdn === natale || (month === 4 && day === 29)) return con(NATALE);
  if (jdn === natale - 1) return con(PARAMOUN_NATALE);

  // --- Tempi legati alla Pasqua ---
  if ((e >= -69 && e <= -66) || (e >= -57 && e <= 49)) {
    const propria = mobile(e);
    if (fissa === ANNUNCIAZIONE) {
      // Non si celebra dall'ultimo venerdì di Quaresima al Lunedì di Pasqua.
      if (e <= -10 || e >= 2) return con(fissa);
      return e === -9 || e === 1 ? con(propria, fissa, "festa-mobile") : con(propria);
    }
    if ((fissa === "A06-08" || fissa === "A07-10") && e < -9) {
      return con(fissa, propria, "festa-mobile");
    }
    // Ingresso in Egitto (24 Bashans)
    if (fissa === "A09-24" && e > 0 && e !== 39) {
      return e === 49 ? con(propria, fissa, "festa-mobile") : con(fissa);
    }
    return con(propria);
  }

  // --- Domeniche ---
  const vigiliaNatale = weekdayOfJdn(natale - 1);
  if (giornoSettimana === 0) {
    const tutDomenica = month === 1 && weekdayOfJdn(jdn - day + 1) === 0;
    return domenicale(month, day, vigiliaNatale === 0, tutDomenica);
  }

  // --- Vigilie anticipate: se cadono di sabato o domenica il digiuno parte dal venerdì ---
  if (vigiliaNatale === 0 && jdn === natale - 2) return con(PARAMOUN_NATALE, fissa, "paramoun");
  if (vigiliaNatale === 0 && jdn === natale - 3) return con(fissa, PARAMOUN_NATALE, "paramoun");
  if (vigiliaNatale === 6 && jdn === natale - 2) return con(fissa, PARAMOUN_NATALE, "paramoun");
  if (month === 5 && (day === 8 || day === 9)) {
    const vigilia = weekdayOfJdn(jdn + 10 - day);
    if (vigilia === 0 && day === 9) return con("A05-10", fissa, "paramoun");
    if (vigilia === 0 || (vigilia === 6 && day === 9)) return con(fissa, "A05-10", "paramoun");
  }

  return con(fissa);
}
