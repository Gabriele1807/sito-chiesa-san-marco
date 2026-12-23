/** Tipi delle letture del giorno, condivisi fra server e componenti. */

import type { Motivo } from "./chiave";

/** Lingua dei testi biblici: italiano (Bibbia di Gerusalemme) o arabo (Katamares e Van Dyck). */
export type Lingua = "it" | "ar";

export type TipoLettura = "salmo" | "vangelo" | "paolina" | "cattolica" | "atti";

/** Intervallo di versetti: [capitolo, versetto, capitolo finale, versetto finale]. */
export type Intervallo = [number, number, number, number];

export interface Riferimento {
  libro: string;
  intervalli: Intervallo[];
}

export interface Versetto {
  c: number;
  v: number;
  testo: string;
}

/**
 * Particolarità del PDF che il lettore deve sapere:
 * `omesso` il versetto non è nel testo; `unito` è stampato, senza numero, in coda
 * al versetto `in`; `lacuna` nel PDF manca una parte del versetto.
 */
export interface NotaVersetto {
  tipo: "omesso" | "unito" | "lacuna";
  c: number;
  v: number;
  in?: number;
}

export interface Brano {
  rif: Riferimento;
  versetti: Versetto[];
  note: NotaVersetto[];
}

export interface ParteSalmo {
  /** Numero ebraico, quello stampato nella Bibbia di Gerusalemme. */
  numero: number;
  /** Righe lette, nell'ordine della liturgia. */
  righe: { v: number; testo: string }[];
  /** Versetti di cui si legge solo una parte. */
  parziali: number[];
}

export interface Salmo {
  /** Versetti letti, nell'ordine della liturgia. */
  rif: Riferimento;
  /** Numeri greci dei Salmi letti, se diversi da quelli del riferimento. */
  greci: number[];
  /** Italiano: il testo riga per riga. Vuoto in arabo. */
  parti: ParteSalmo[];
  /** Arabo: il testo liturgico del Katamares, tutto di seguito. */
  testo?: string;
  /** Presente se il taglio non è certo; la nota può essere vuota. */
  dubbio?: { nota: string };
  /** Il taglio è certo, ma il testo liturgico (dal greco) dice qualcosa di diverso. */
  nota?: string;
}

export interface Lettura {
  id: string;
  tipo: TipoLettura;
  salmo?: Salmo;
  brano?: Brano;
  /** Solo il riferimento della fonte: il testo non è ricavabile con certezza. */
  soloRif?: Riferimento;
  /** Salmo: libro del Vangelo che segue, annunciato insieme al Salmo. */
  annuncia?: string;
  /** Vangelo: si legge subito dopo il Salmo (nella Settimana Santa ne possono seguire altri). */
  dopoSalmo?: true;
  /** Riportata soltanto dalla fonte principale. */
  unaFonte?: boolean;
  /**
   * Versione dell'altra fonte, quando non coincidono. Per un Salmo senza testo `rif`
   * ha la numerazione della fonte, che può differire da quella del PDF.
   */
  altra?: { rif: Riferimento; salmo?: Salmo; brano?: Brano };
}

export interface Sezione {
  id: string;
  /** Tipo di sezione: vespri, mattutino, liturgia, ora1… (chiave dei messaggi). */
  nome: string;
  /** Per la Settimana Santa: giorno di cui l'ora notturna è la vigilia. */
  vigiliaDi?: string;
  /** Profezie: solo riferimenti, con la numerazione della fonte. */
  profezie: Riferimento[];
  /** Profezie discordanti: i riferimenti dell'altra fonte. */
  profezieAltre?: Riferimento[];
  /** Profezie riportate da una sola fonte. */
  profezieUnaFonte?: boolean;
  letture: Lettura[];
}

export interface LettureGiorno {
  chiave: string;
  sezioni: Sezione[];
  alternativa?: { motivo: Motivo; sezioni: Sezione[] };
}

/** Il riferimento è quello grezzo della fonte: nei Salmi la numerazione può non essere quella del PDF. */
export function numerazioneFonte(rif: Riferimento, salmo?: Salmo): boolean {
  return rif.libro === "PSA" && !salmo;
}

/** La lettura ha qualcosa da verificare. */
export function daVerificare(lettura: Lettura): boolean {
  return Boolean(
    lettura.altra || lettura.unaFonte || lettura.soloRif || lettura.salmo?.dubbio
  );
}
