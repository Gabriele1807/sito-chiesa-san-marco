/**
 * Unisce le modifiche dell'amministrazione ai testi predefiniti.
 *
 * Regole che non si devono rompere:
 * - gli oggetti dei messaggi sono condivisi da tutte le richieste (import del
 *   JSON): qui non si modifica MAI l'originale, si copiano solo i rami toccati;
 * - si applicano solo chiavi del registro e solo valori che passano la
 *   validazione (un documento sbagliato nel database non deve rompere le pagine);
 * - senza modifiche si restituisce lo stesso oggetto (nessun costo).
 *
 * Puro: nessun accesso al database.
 */
import { getField } from "./registry";
import { validateText } from "./validate";

export interface StoredValue {
  it?: string;
  ar?: string;
  /** true: il dato non si mostra sul sito (il testo resta salvato). */
  hidden?: boolean;
}

/** chiave del registro → testi modificati. */
export type Overrides = Record<string, StoredValue>;

function setPathCopy<T>(obj: T, parts: string[], value: string): T {
  if (parts.length === 0) return obj;
  const [head, ...rest] = parts;
  const source = (obj ?? {}) as Record<string, unknown>;
  const next: Record<string, unknown> = { ...source };
  next[head] = rest.length === 0 ? value : setPathCopy(source[head], rest, value);
  return next as T;
}

/** Il testo da usare per una lingua: gli ambiti non bilingui valgono per entrambe. */
function pick(bilingual: boolean, stored: StoredValue, locale: "it" | "ar"): string | undefined {
  const v = bilingual ? stored[locale] : stored.it;
  return typeof v === "string" ? v : undefined;
}

export function applyMessageOverrides<T extends Record<string, unknown>>(
  messages: T,
  overrides: Overrides,
  locale: "it" | "ar"
): T {
  let result = messages;
  for (const [key, stored] of Object.entries(overrides)) {
    const def = getField(key);
    if (!def || def.source.kind !== "message" || !stored || typeof stored !== "object") continue;
    const raw = pick(def.bilingual, stored, locale);
    if (raw === undefined) continue;
    const checked = validateText(def, raw);
    if (!checked.ok) continue;
    result = setPathCopy(result, def.source.path.split("."), checked.value);
  }
  return result;
}

/** Chiavi nascoste dall'amministrazione: solo campi che il registro dichiara nascondibili. */
export function hiddenKeys(overrides: Overrides): ReadonlySet<string> {
  const out = new Set<string>();
  for (const [key, stored] of Object.entries(overrides)) {
    if (stored && stored.hidden === true && getField(key)?.hideable) out.add(key);
  }
  return out;
}

/** Valore di un dato dell'ente (non è un messaggio): modificato oppure predefinito del codice. */
export function resolveEntityValue(key: string, overrides: Overrides, fallback: string): string {
  const def = getField(key);
  const stored = overrides[key];
  if (!def || def.source.kind !== "entity" || !stored || typeof stored.it !== "string") return fallback;
  const checked = validateText(def, stored.it);
  return checked.ok ? checked.value : fallback;
}
