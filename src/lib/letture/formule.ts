/** Formule recitate prima e dopo ogni lettura. Funzioni pure: i testi sono in `letture.formule`. */

import { riferimentoLettura } from "./riferimenti";
import type { Lettura } from "./tipi";

export interface Formula {
  /** Chiave del testo in `letture.formule`. */
  chiave:
    | "salmo"
    | "salmoFine"
    | "vangelo"
    | "vangeloSeguente"
    | "paolina"
    | "paolinaFine"
    | "cattolica"
    | "cattolicaFine"
    | "atti"
    | "attiFine";
  /** Libro che completa la formula: evangelista, destinatari o autore. */
  libro?: string;
}

/** Numero della lettera («prima», «seconda», «terza»), o "0" se è una sola. */
export const numeroLettera = (libro: string) => /^\d/.exec(libro)?.[0] ?? "0";

/**
 * Il Salmo si apre annunciando anche l'evangelista del Vangelo che segue. Quando
 * dopo un solo Salmo si leggono più Vangeli (Settimana Santa, Domenica delle
 * Palme) i successivi hanno il solo annuncio del loro evangelista.
 */
export function formuleLettura(lettura: Lettura): { prima: Formula; dopo?: Formula } {
  const { libro } = riferimentoLettura(lettura);
  switch (lettura.tipo) {
    case "salmo":
      return { prima: { chiave: "salmo", libro: lettura.annuncia }, dopo: { chiave: "salmoFine" } };
    case "vangelo":
      return {
        prima: lettura.dopoSalmo ? { chiave: "vangelo" } : { chiave: "vangeloSeguente", libro },
      };
    case "paolina":
      return { prima: { chiave: "paolina", libro }, dopo: { chiave: "paolinaFine" } };
    case "cattolica":
      return { prima: { chiave: "cattolica", libro }, dopo: { chiave: "cattolicaFine" } };
    case "atti":
      return { prima: { chiave: "atti" }, dopo: { chiave: "attiFine" } };
  }
}
