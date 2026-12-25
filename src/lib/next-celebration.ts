import type { OrarioSettimanale } from "@/types";

export const GIORNI_IT = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];

// I giorni sono salvati nel database in italiano.
const GIORNI_AR: Record<string, string> = {
  Domenica: "الأحد",
  Lunedì: "الاثنين",
  Martedì: "الثلاثاء",
  Mercoledì: "الأربعاء",
  Giovedì: "الخميس",
  Venerdì: "الجمعة",
  Sabato: "السبت",
};

/** Nome del giorno nella lingua del sito (i dati sono in italiano). */
export function localizeGiorno(giorno: string, locale: string): string {
  return locale === "ar" ? (GIORNI_AR[giorno] ?? giorno) : giorno;
}

/** Forma breve per spazi stretti: "Dom", "Lun"… (in arabo il nome è già corto). */
export function shortGiorno(giorno: string, locale: string): string {
  if (locale === "ar") return GIORNI_AR[giorno] ?? giorno;
  return GIORNI_IT.includes(giorno) ? giorno.slice(0, 3) : giorno;
}

/** Gli orari salvati sono quelli di Milano, ovunque si trovi chi guarda. */
export const FUSO_CHIESA = "Europe/Rome";

export interface NextCelebration {
  giorno: string;
  tipo: string;
  orario: string;
  note?: string;
  /** Giorni da oggi (0 = oggi, 1 = domani, fino a 7). */
  traGiorni: number;
}

const MINUTI_GIORNO = 24 * 60;

/** Inizio in minuti da mezzanotte: «08:00 – 11:00», «18:30» e anche «8.30». */
export function inizioInMinuti(orario: string): number | null {
  const match = orario.trim().match(/^(\d{1,2})[:.](\d{2})(?!\d)/);
  if (!match) return null;
  const minuti = Number(match[1]) * 60 + Number(match[2]);
  return Number(match[2]) < 60 && minuti < MINUTI_GIORNO ? minuti : null;
}

/** Inizio e fine già in forma «8:30», se l'orario è scritto solo così; altrimenti null. */
export function separaOrario(orario: string): { inizio: string; fine?: string } | null {
  const match = orario.trim().match(/^(\d{1,2}[:.]\d{2})(?:\s*[-–—]\s*(\d{1,2}[:.]\d{2}))?$/);
  if (!match) return null;
  const forma = (v: string) => v.replace(".", ":");
  return { inizio: forma(match[1]), fine: match[2] && forma(match[2]) };
}

const orologioChiesa = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSO_CHIESA,
  weekday: "short",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});
const GIORNI_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Giorno della settimana (0 = domenica) e minuti da mezzanotte, a Milano. */
export function oraDellaChiesa(now: Date): { giorno: number; minuti: number } {
  const parti = orologioChiesa.formatToParts(now);
  const valore = (tipo: string) => parti.find((p) => p.type === tipo)?.value ?? "";
  return {
    giorno: GIORNI_EN.indexOf(valore("weekday")),
    minuti: Number(valore("hour")) * 60 + Number(valore("minute")),
  };
}

/** Celebrazioni in ordine di orario; quelle senza un orario leggibile restano in fondo. */
export function ordinaPerOrario<T extends { orario: string }>(celebrazioni: readonly T[]): T[] {
  const chiave = (c: T) => inizioInMinuti(c.orario) ?? MINUTI_GIORNO;
  return [...celebrazioni].sort((a, b) => chiave(a) - chiave(b));
}

/**
 * La prossima celebrazione a partire da `now`. Guarda oggi (solo ciò che deve
 * ancora cominciare) e i sette giorni dopo, così trova anche l'unica
 * celebrazione della settimana quando quella di oggi è già passata.
 */
export function getNextCelebration(
  orari: OrarioSettimanale[],
  now: Date = new Date()
): NextCelebration | null {
  const adesso = oraDellaChiesa(now);

  for (let traGiorni = 0; traGiorni <= 7; traGiorni++) {
    const giorno = GIORNI_IT[(adesso.giorno + traGiorni) % 7];
    const celebrazioni = orari.find((o) => o.giorno === giorno)?.celebrazioni ?? [];
    for (const cel of ordinaPerOrario(celebrazioni)) {
      const inizio = inizioInMinuti(cel.orario);
      if (inizio === null || (traGiorni === 0 && inizio <= adesso.minuti)) continue;
      return { giorno, tipo: cel.tipo, orario: cel.orario, note: cel.note, traGiorni };
    }
  }
  return null;
}
