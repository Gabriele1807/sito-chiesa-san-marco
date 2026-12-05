/**
 * Difesa CSRF per le route handler /api/* che modificano dati.
 *
 * I cookie di sessione sono già SameSite=Lax, che blocca i cookie sulle POST
 * cross-site. Questo controllo aggiunge un secondo livello indipendente dal
 * browser: una richiesta mutante con Origin di un altro sito viene rifiutata.
 * Le Server Actions di Next.js hanno già un controllo dell'origine; le route
 * handler no.
 *
 * Regole:
 * - metodi sicuri (GET, HEAD, OPTIONS): sempre ammessi;
 * - Origin presente: deve coincidere con l'host della richiesta;
 * - Origin "null" (iframe sandbox, redirect opachi): rifiutato;
 * - Origin assente: si guarda Sec-Fetch-Site; "cross-site" è rifiutato.
 *   Senza nessuno dei due header la richiesta non viene da un browser
 *   moderno (curl, server-to-server) e non è un vettore CSRF: ammessa.
 */

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface OriginCheckInput {
  method: string;
  origin: string | null;
  secFetchSite: string | null;
  /** Host pubblici della richiesta (Host e X-Forwarded-Host). */
  hosts: Array<string | null>;
}

export function isSameOriginRequest({ method, origin, secFetchSite, hosts }: OriginCheckInput): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) return true;

  if (origin !== null) {
    if (origin === "null") return false;
    let originHost: string;
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      return false;
    }
    return hosts
      .flatMap((h) => (h ? h.split(",") : []))
      .some((h) => h.trim().toLowerCase() === originHost);
  }

  if (secFetchSite !== null) {
    return secFetchSite !== "cross-site";
  }

  return true;
}
