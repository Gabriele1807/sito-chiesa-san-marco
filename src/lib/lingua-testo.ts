const ARABO = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC]/g;
const LATINO = /[A-Za-z\u00C0-\u024F]/g;

export const contieneArabo = (testo: string): boolean => testo.search(ARABO) !== -1;

/**
 * Lingua di un testo lungo salvato nel database (una preghiera, la storia di
 * un santo): vince la scrittura con più lettere, così una citazione nell'altra
 * lingua non cambia il carattere di tutta la pagina.
 */
export const linguaTesto = (testo: string): "it" | "ar" =>
  (testo.match(ARABO)?.length ?? 0) > (testo.match(LATINO)?.length ?? 0) ? "ar" : "it";
