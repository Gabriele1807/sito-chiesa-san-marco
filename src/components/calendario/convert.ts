/**
 * Raccordo di presentazione per la conversione gregoriano → copto.
 *
 * Nessuna logica di conversione propria: compone `gregorianToJdn` e
 * `jdnToCoptic` (già usate dal resto del calendario) e controlla soltanto
 * che la data esista e cada da 1 A.M. in poi, come fa già l'inversa in
 * `CopticToGregorian` (anno copto da 1 a 9000).
 */

import { gregorianToJdn, isValidGregorianDate, type YMD } from "@/lib/calendario/jdn";
import { jdnToCoptic, type CopticDate } from "@/lib/calendario/coptic";

const COPTIC_YEAR_MIN = 1;
const COPTIC_YEAR_MAX = 9000;

export interface GregorianToCopticResult {
  jdn: number;
  gregorian: YMD;
  coptic: CopticDate;
}

export function gregorianDateToCoptic(date: YMD): GregorianToCopticResult | "invalid" {
  if (!isValidGregorianDate(date.year, date.month, date.day)) return "invalid";
  const jdn = gregorianToJdn(date.year, date.month, date.day);
  const coptic = jdnToCoptic(jdn);
  if (coptic.year < COPTIC_YEAR_MIN || coptic.year > COPTIC_YEAR_MAX) return "invalid";
  return { jdn, gregorian: date, coptic };
}
