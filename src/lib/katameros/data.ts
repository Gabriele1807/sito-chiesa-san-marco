/**
 * Katameros italiano: lettura dei dati (solo lato server).
 *
 * - `sets.json`: per ogni insieme di letture le sezioni (Vespri, Mattutino,
 *   Liturgia, ore della Settimana Santa) con gli id delle letture; alcune
 *   feste rimandano a un altro insieme ("->annual:05-11").
 * - `readings.json`: ogni lettura con il riferimento e i versetti.
 *
 * ⚠️ Solo lato server (il file delle letture pesa ~1,5 MB).
 *
 * Il testo biblico è estratto esclusivamente da "La Bibbia di Gerusalemme"
 * (EDB). Le letture sono generate dagli script in `scripts/katameros/`.
 */

import setsData from "@/data/katameros/sets.json";
import readingsData from "@/data/katameros/readings.json";
import {
  KATAMEROS_KINDS,
  SET_ID_PATTERN,
  type KatamerosKind,
  type KatamerosSection,
  type KatamerosSectionType,
  type KatamerosSet,
} from "./types";

type RawSet = string | [string, string[]][];
type RawVerse = [number, number, string] | [number, number, string, number];
type RawReading = [string, string, RawVerse[]];

const sets = setsData as unknown as Record<string, RawSet>;
const readings = readingsData as unknown as Record<string, RawReading>;

export function isKnownSetId(setId: string): boolean {
  return SET_ID_PATTERN.test(setId) && Object.prototype.hasOwnProperty.call(sets, setId);
}

export function getKatamerosSet(setId: string): KatamerosSet | null {
  if (!isKnownSetId(setId)) return null;
  let raw = sets[setId];
  // rimandi ("->annual:05-11"), al massimo pochi passaggi
  for (let i = 0; typeof raw === "string" && i < 3; i++) raw = sets[raw.slice(2)];
  if (!raw || typeof raw === "string") return null;

  const sections: KatamerosSection[] = raw.map(([type, ids]) => ({
    type: type as KatamerosSectionType,
    readings: ids
      .map((id) => readings[id])
      .filter((r): r is RawReading => Boolean(r) && KATAMEROS_KINDS.includes(r[0] as KatamerosKind))
      .map(([kind, ref, verses]) => ({
        kind: kind as KatamerosKind,
        ref,
        verses: verses.map(([c, v, text, partial]) => ({ c, v, text, partial: partial === 1 })),
      })),
  }));
  return { setId, sections };
}
