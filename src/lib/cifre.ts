/**
 * Cifre nella lingua dell'interfaccia: ٠-٩ in arabo, 0-9 in italiano. Le date
 * escono già così da Intl («ar-EG»); questa serve a tutto il resto: riferimenti,
 * numeri di versetto e i numeri che next-intl mette nei messaggi.
 */
export const cifre = (testo: string | number, locale: string): string =>
  locale === "ar"
    ? String(testo).replace(/[0-9]/g, (c) => String.fromCharCode(0x0660 + Number(c)))
    : String(testo);

/**
 * Separatore tra voci sulla stessa riga. In arabo il punto a mezza altezza si
 * confonde con lo zero («٠»): «١٩ · » si leggerebbe 190.
 */
export const separatore = (locale: string): string => (locale === "ar" ? " | " : " · ");

/** Il contrario, per i campi in cui si può scrivere con una tastiera araba. */
export const cifreOccidentali = (testo: string): string =>
  testo.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/٫/g, ".");
