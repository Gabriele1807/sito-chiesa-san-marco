/**
 * Festività più vicina a una data: la prima festa (fissa o mobile) di oggi
 * o successiva, in tutto il calendario, anche nell'anno copto seguente.
 *
 * Funzione pura e indipendente dal database: non usa l'orologio, riceve il
 * giorno (JDN) e la configurazione. Non ha regole proprie: legge l'elenco
 * dell'anno costruito da `buildCopticYearCalendar`, quindi coincide con ciò
 * che mostrano il calendario e l'elenco delle feste (feste aggiunte
 * dall'admin incluse; il Natale solo se la sua regola è attiva).
 * Digiuni e periodi non sono feste e non vengono mai restituiti.
 */

import { jdnToCoptic } from "./coptic";
import type { LocalizedText } from "./content";
import { DEFAULT_CONFIG, type CalendarConfig } from "./resolver";
import { buildCopticYearCalendar, type DayRef, type YearEntryKind } from "./year";

export interface NextFeast {
  /** Univoca nell'anno: `${kind}:${id}`. */
  key: string;
  id: string;
  kind: Extract<YearEntryKind, "fissa" | "mobile">;
  name?: LocalizedText;
  start: DayRef;
  /** Giorni da oggi alla festa: 0 se è oggi. */
  daysAway: number;
}

/** Anni copti esaminati dopo quello di oggi prima di rinunciare. */
const YEARS_AHEAD = 2;

export function nextFeast(
  todayJdn: number,
  config: CalendarConfig = DEFAULT_CONFIG
): NextFeast | null {
  const firstYear = jdnToCoptic(todayJdn).year;
  for (let year = firstYear; year <= firstYear + YEARS_AHEAD; year++) {
    const entry = buildCopticYearCalendar(year, config).entries.find(
      (e) => (e.kind === "fissa" || e.kind === "mobile") && e.start.jdn >= todayJdn
    );
    if (entry) {
      return {
        key: entry.key,
        id: entry.id,
        kind: entry.kind as NextFeast["kind"],
        name: entry.name,
        start: entry.start,
        daysAway: entry.start.jdn - todayJdn,
      };
    }
  }
  return null;
}
