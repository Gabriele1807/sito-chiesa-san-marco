/** Tipi condivisi (client e server) del Katameros. */

export const KATAMEROS_SECTIONS = [
  "vespri",
  "mattutino",
  "liturgia",
  "ora-1",
  "ora-3",
  "ora-6",
  "ora-9",
  "ora-11",
  "ora-12",
  "vigilia-ora-1",
  "vigilia-ora-3",
  "vigilia-ora-6",
  "vigilia-ora-9",
  "vigilia-ora-11",
] as const;
export type KatamerosSectionType = (typeof KATAMEROS_SECTIONS)[number];

export const KATAMEROS_KINDS = ["paolino", "cattolico", "atti", "salmo", "vangelo"] as const;
export type KatamerosKind = (typeof KATAMEROS_KINDS)[number];

export interface KatamerosVerse {
  c: number;
  v: number;
  /** Testo della Bibbia di Gerusalemme; le righe poetiche sono separate da "\n". */
  text: string;
  /** true = nel lezionario si legge solo una parte del versetto. */
  partial: boolean;
}

export interface KatamerosReading {
  kind: KatamerosKind;
  /** Riferimento nella numerazione della Bibbia di Gerusalemme, es. "Sal 32,11; 33,1". */
  ref: string;
  verses: KatamerosVerse[];
}

export interface KatamerosSection {
  type: KatamerosSectionType;
  readings: KatamerosReading[];
}

export interface KatamerosSet {
  setId: string;
  sections: KatamerosSection[];
}

/** Id di un insieme di letture: "annual:MM-GG", "sunday:MM-N", "lent:S-G", "pentecost:S-G", "feast:Nome". */
export const SET_ID_PATTERN = /^(annual:(0[1-9]|1[0-3])-(0[1-9]|[12]\d|30)|sunday:(0[1-9]|1[0-3])-[1-5]|lent:[1-8]-[0-6]|pentecost:[1-8]-[0-6]|feast:[A-Za-z0-9]{1,48})$/;
