/** Indice del giorno: le voci fra cui il lettore si sposta. Funzioni pure. */

import { riferimentoLettura } from "./riferimenti";
import { daVerificare, type Riferimento, type Sezione } from "./tipi";

export interface VoceIndice {
  /** Ancora nella pagina. */
  id: string;
  /** Dove cercare il nome fra i messaggi: `sezioni.vespri` oppure `tipi.vangelo`. */
  gruppo: "sezioni" | "tipi";
  nome: string;
  vigiliaDi?: string;
  riferimenti: Riferimento[];
  daVerificare: boolean;
}

/**
 * Nei giorni comuni la Liturgia è divisa nelle sue letture (Paolina, Cattolica,
 * Atti, Salmo, Vangelo); nella Settimana Santa le voci sono le ore.
 */
export function indiceLetture(sezioni: Sezione[]): VoceIndice[] {
  const perOre = sezioni.some((s) => s.nome.startsWith("ora"));
  return sezioni.flatMap((s): VoceIndice[] => {
    if (s.nome === "liturgia" && !perOre) {
      return s.letture.map((l) => ({
        id: l.id,
        gruppo: "tipi",
        nome: l.tipo,
        riferimenti: [riferimentoLettura(l)],
        daVerificare: daVerificare(l),
      }));
    }
    return [
      {
        id: s.id,
        gruppo: "sezioni",
        nome: s.nome,
        ...(s.vigiliaDi ? { vigiliaDi: s.vigiliaDi } : {}),
        riferimenti: s.letture.length ? s.letture.map(riferimentoLettura) : s.profezie,
        daVerificare:
          s.letture.some(daVerificare) || Boolean(s.profezieAltre || s.profezieUnaFonte),
      },
    ];
  });
}
