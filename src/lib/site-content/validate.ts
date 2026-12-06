/**
 * Validazione dei testi inseriti dall'amministrazione. Puro e condiviso da
 * route admin (che rifiuta), pagina (che segnala) e merge (che non applica mai
 * un valore non valido letto dal database).
 *
 * Perché così rigida: i testi passano dal formatter dei messaggi (next-intl),
 * quindi `{`, `}`, `<`, `>` romperebbero ogni pagina che li mostra, e gli
 * indirizzi web diventano `href` (mai `javascript:`).
 */
import type { FieldDef } from "./registry";

export type TextResult = { ok: true; value: string } | { ok: false; error: string };

export type InputResult =
  | { ok: true; value: { it?: string; ar?: string } }
  | { ok: false; field: "it" | "ar" | "both"; error: string };

// Caratteri di controllo (tranne a-capo gestiti a parte) e quelli che invertono
// la direzione del testo (falsificano ciò che si legge).
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/;
const ICU_OR_HTML = /[{}<>]/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9 ()./-]{5,29}$/;
const CODICE_FISCALE = /^([A-Z0-9]{16}|[0-9]{11})$/;
const PARTITA_IVA = /^[0-9]{11}$/;

export function validateText(def: Pick<FieldDef, "type" | "maxLen">, raw: unknown): TextResult {
  if (typeof raw !== "string") return { ok: false, error: "Il valore deve essere un testo." };

  let value = def.type === "textarea" ? raw.replace(/\r\n?/g, "\n") : raw;
  value = value.trim();

  if (value.length > def.maxLen) {
    return { ok: false, error: `Troppo lungo: al massimo ${def.maxLen} caratteri (sono ${value.length}).` };
  }
  if (CONTROL.test(value)) return { ok: false, error: "Contiene caratteri non ammessi." };
  if (def.type !== "textarea" && /[\n\t]/.test(value)) {
    return { ok: false, error: "Deve stare su una sola riga." };
  }
  if (ICU_OR_HTML.test(value)) {
    return { ok: false, error: "Non può contenere { } < >: scrivi solo testo semplice." };
  }

  switch (def.type) {
    case "email":
      if (!EMAIL.test(value)) return { ok: false, error: "Indirizzo email non valido." };
      break;
    case "phone":
      if (!PHONE.test(value)) return { ok: false, error: "Numero di telefono non valido (cifre, spazi e + iniziale)." };
      break;
    case "codice-fiscale": {
      value = value.toUpperCase();
      if (!CODICE_FISCALE.test(value)) {
        return { ok: false, error: "Codice fiscale non valido: 11 cifre oppure 16 caratteri." };
      }
      break;
    }
    case "partita-iva":
      if (!PARTITA_IVA.test(value)) return { ok: false, error: "Partita IVA non valida: 11 cifre." };
      break;
    case "url": {
      let parsed: URL;
      try {
        parsed = new URL(value);
      } catch {
        return { ok: false, error: "Indirizzo web non valido." };
      }
      if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
        return { ok: false, error: "L'indirizzo deve iniziare con https:// e non contenere credenziali." };
      }
      break;
    }
    default:
      break;
  }
  return { ok: true, value };
}

/**
 * Valida i testi in entrata {it, ar}. Un testo vuoto significa "nessuna
 * modifica per quella lingua" (resta il predefinito). Almeno uno dev'esserci.
 * Nei campi non bilingui conta solo l'italiano.
 */
export function validateInput(
  def: Pick<FieldDef, "type" | "maxLen" | "bilingual">,
  input: { it?: unknown; ar?: unknown }
): InputResult {
  const out: { it?: string; ar?: string } = {};
  const langs: Array<"it" | "ar"> = def.bilingual ? ["it", "ar"] : ["it"];
  for (const lang of langs) {
    const raw = input[lang];
    if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) continue;
    const res = validateText(def, raw);
    if (!res.ok) return { ok: false, field: lang, error: res.error };
    out[lang] = res.value;
  }
  if (out.it === undefined && out.ar === undefined) {
    return { ok: false, field: "both", error: "Scrivi almeno un testo, oppure usa \"Ripristina predefinito\"." };
  }
  return { ok: true, value: out };
}
