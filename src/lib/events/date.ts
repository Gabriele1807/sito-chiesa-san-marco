import { FUSO_CHIESA } from "@/lib/next-celebration";

/**
 * Le date degli eventi sono salvate come «2026-10-04T09:30», in ora di Milano e
 * senza fuso. `new Date()` le leggerebbe nel fuso di chi esegue il codice (UTC
 * sul server, quello del telefono nel browser): qui restano ore di Milano.
 */
const SENZA_FUSO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?$/;

/** Il giorno a Milano, come «2026-10-04». */
export function giornoAMilano(istante: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO_CHIESA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(istante);
}

/** Il giorno di una data salvata, come «2026-10-04»; null se non si legge. */
function giornoSalvato(data: string | undefined): string | null {
  if (!data) return null;
  if (SENZA_FUSO.test(data)) return data.slice(0, 10);
  const istante = new Date(data);
  return Number.isNaN(istante.getTime()) ? null : giornoAMilano(istante);
}

/**
 * Vero dal giorno dopo l'ultimo giorno dell'evento. Una data illeggibile non
 * chiude l'evento.
 */
export function eventoPassato(
  evento: { data: string; dataFine?: string },
  adesso: Date = new Date()
): boolean {
  const ultimo = giornoSalvato(evento.dataFine) ?? giornoSalvato(evento.data);
  return ultimo !== null && ultimo < giornoAMilano(adesso);
}

/** La data di un evento nella lingua del sito; «» se non si legge. */
export function formattaDataEvento(
  data: string | undefined,
  locale: string,
  opzioni: Intl.DateTimeFormatOptions
): string {
  if (!data) return "";
  const senzaFuso = SENZA_FUSO.test(data);
  const istante = new Date(senzaFuso && data.includes("T") ? `${data}Z` : data);
  if (Number.isNaN(istante.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "it-IT", {
    ...opzioni,
    timeZone: senzaFuso ? "UTC" : FUSO_CHIESA,
  }).format(istante);
}

/**
 * Giorno e ora in cifre («14/01/2027, 15:00»), in ora di Milano anche quando il
 * codice gira su un server in UTC. Senza un'ora indicata resta solo il giorno.
 */
export function formattaDataOra(data: string | undefined): string {
  const giorno = { day: "2-digit", month: "2-digit", year: "numeric" } as const;
  const senzaOra = SENZA_FUSO.test(data ?? "") && oraEvento(data) === null;
  return formattaDataEvento(
    data,
    "it",
    senzaOra ? giorno : { ...giorno, hour: "2-digit", minute: "2-digit" }
  );
}

/** L'ora «09:30» di una data salvata; null se manca o è mezzanotte (non indicata). */
export function oraEvento(data: string | undefined): string | null {
  if (!data || !SENZA_FUSO.test(data) || !data.includes("T")) return null;
  const ora = data.slice(11, 16);
  return ora === "00:00" ? null : ora;
}
