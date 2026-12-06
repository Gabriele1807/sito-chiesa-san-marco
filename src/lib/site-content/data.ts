/**
 * Lettura delle modifiche di Personalizzazione per le pagine pubbliche.
 *
 * Questa lettura sta sul percorso di OGNI pagina (src/i18n/request.ts), quindi:
 * - passa da una cache a tag (come db.ts e calendario-data.ts): la maggior parte
 *   delle richieste non tocca il database;
 * - ha un tempo massimo breve e non lancia mai: se MongoDB non risponde si usano
 *   i testi predefiniti del codice;
 * - dopo un errore salta le letture per una pausa, così un database spento non
 *   rallenta tutte le pagine per il tempo massimo a ogni richiesta;
 * - il modulo del database si importa solo qui dentro: senza MONGODB_URI il sito
 *   continua a funzionare con i testi predefiniti.
 *
 * ⚠️ Solo lato server.
 */
import { unstable_cache } from "next/cache";
import { getField } from "./registry";
import { buildLegalEntity } from "./entity";
import { LEGAL_ENTITY, type LegalEntity } from "@/lib/legal-entity";
import { hiddenKeys, type Overrides } from "./merge";

export const SITE_CONTENT_TAG = "site-content";
const REVALIDATE_SECONDS = 300;
export const SITE_CONTENT_TIMEOUT_MS = 700;
const BREAKER_PAUSE_MS = 30_000;

async function readFromDb(): Promise<Overrides> {
  const { readAllOverrides } = await import("@/lib/mongo/site-content");
  return readAllOverrides();
}

const readCached = unstable_cache(readFromDb, ["site-content-overrides"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["content", SITE_CONTENT_TAG],
});

let pausedUntil = 0;

/** Solo per i test. */
export function resetOverridesBreaker() {
  pausedUntil = 0;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`timeout ${ms} ms`)), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** Tiene solo voci ben formate del registro: un documento sbagliato non rompe le pagine. */
function sanitize(raw: unknown): Overrides {
  const out: Overrides = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!getField(key) || !value || typeof value !== "object") continue;
    const v = value as Record<string, unknown>;
    const entry: { it?: string; ar?: string; hidden?: boolean } = {};
    if (typeof v.it === "string") entry.it = v.it;
    if (typeof v.ar === "string") entry.ar = v.ar;
    if (v.hidden === true && getField(key)?.hideable) entry.hidden = true;
    if (entry.it !== undefined || entry.ar !== undefined || entry.hidden) out[key] = entry;
  }
  return out;
}

export interface SafeOverrides {
  data: Overrides;
  /** true se il database non ha risposto e si usano i testi predefiniti. */
  fallback: boolean;
}

export async function getOverridesSafe(
  read: () => Promise<Overrides> = readCached,
  opts: { timeoutMs?: number; now?: () => number } = {}
): Promise<SafeOverrides> {
  const now = (opts.now ?? Date.now)();
  if (now < pausedUntil) return { data: {}, fallback: true };
  try {
    const data = sanitize(await withTimeout(read(), opts.timeoutMs ?? SITE_CONTENT_TIMEOUT_MS));
    return { data, fallback: false };
  } catch (err) {
    pausedUntil = now + BREAKER_PAUSE_MS;
    console.error(
      "[personalizzazione] modifiche non leggibili, uso i testi predefiniti:",
      err instanceof Error ? err.message : err
    );
    return { data: {}, fallback: true };
  }
}

/** Chiavi nascoste dal pannello Personalizzazione (vuoto se il database non risponde). */
export async function getHiddenKeys(): Promise<ReadonlySet<string>> {
  const { data } = await getOverridesSafe();
  return hiddenKeys(data);
}

/** Dati dell'ente attuali (predefiniti + modifiche): per footer e informativa privacy. */
export async function getLegalEntity(): Promise<LegalEntity> {
  const [{ data }, it] = await Promise.all([getOverridesSafe(), import("@/messages/it.json")]);
  return buildLegalEntity(LEGAL_ENTITY, data, it.default);
}
