/**
 * Colore delle sezioni, uno solo per sezione e uguale ovunque: indice, titoli,
 * filetti, emblemi, date.
 *
 * - indaco: orari, celebrazioni, dirette, contatti;
 * - verderame: eventi e iscrizioni;
 * - minio: calendario, letture, feste e tutto il resto.
 *
 * Il colore accompagna sempre un nome o un'icona, non li sostituisce. I valori
 * stanno in globals.css (`data-tono`).
 */
export type Tono = "indaco" | "verderame" | "minio";

const TONI: Record<string, Tono> = {
  orari: "indaco",
  "video-corsi": "indaco",
  contatti: "indaco",
  eventi: "verderame",
  iscrizioni: "verderame",
  profilo: "verderame",
};

/** Tono di una sezione dal suo id, che è anche il primo tratto dell'indirizzo. */
export function tonoDi(sezione: string | undefined): Tono {
  return (sezione && TONI[sezione]) || "minio";
}

export function tonoDaPercorso(pathname: string): Tono {
  return tonoDi(pathname.split("/")[1]);
}

/** Pagine da leggere dall'inizio alla fine: testata completa. */
const LETTURA = /^\/(letture|preghiere|chi-siamo|privacy|cookie-policy|termini)(\/|$)|^\/(icone|libreria)\/[^/]+/;

export function eLettura(pathname: string): boolean {
  return LETTURA.test(pathname);
}

/** Il testo sta su un foglio posato sul tavolo. L'elenco delle preghiere no: si scorre. */
export function haFoglio(pathname: string): boolean {
  return eLettura(pathname) && !/^\/preghiere\/?$/.test(pathname);
}
