/**
 * Dati identificativi del titolare del trattamento / dell'ente.
 *
 * Questi sono i valori PREDEFINITI. Codice fiscale, partita IVA, PEC e legale
 * rappresentante si compilano dal pannello admin (Personalizzazione, solo
 * superamministratori) senza toccare il codice: le pagine leggono i dati
 * attuali con getLegalEntity() (src/lib/site-content/data.ts). I campi vuoti
 * non vengono mostrati da nessuna parte (footer, informativa privacy), quindi
 * non compaiono segnaposto sul sito.
 */
export const LEGAL_ENTITY = {
  name: "Chiesa Copta Ortodossa di San Marco – Milano",
  address: "Via Senato 4, 20121 Milano (MI)",
  email: "info@sanmarcocopti.it",
  /** Codice fiscale dell'ente */
  taxCode: "",
  /** Partita IVA, se presente */
  vatNumber: "",
  /** Posta elettronica certificata */
  pec: "",
  /** Legale rappresentante (es. parroco pro tempore) */
  legalRepresentative: "",
  /** Collegamenti pubblici (modificabili dal pannello Personalizzazione) */
  facebookUrl: "https://www.facebook.com/people/Chiesa-di-San-Marco/61556571205312/",
  youtubeUrl: "https://www.youtube.com/@SanMarco-Milano",
  mapsUrl: "https://maps.app.goo.gl/fUqwmy5ZGXMidqWf8",
} as const;

/** Dati dell'ente nella forma usata dalle pagine (valori predefiniti o modificati dal pannello). */
export type LegalEntity = { [K in keyof typeof LEGAL_ENTITY]: string };

/** Righe di identificazione fiscale, solo per i campi compilati. */
export function legalIdentifiers(entity: LegalEntity = LEGAL_ENTITY): string[] {
  const out: string[] = [];
  if (entity.taxCode) out.push(`C.F. ${entity.taxCode}`);
  if (entity.vatNumber) out.push(`P.IVA ${entity.vatNumber}`);
  if (entity.pec) out.push(`PEC ${entity.pec}`);
  return out;
}
