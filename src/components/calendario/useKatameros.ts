"use client";

import { useEffect, useState } from "react";
import type { KatamerosSet } from "@/lib/katameros/types";

const cache = new Map<string, KatamerosSet | null>();
const MAX_CACHE = 60;

/**
 * Letture del Katameros di un insieme (id da `selectKatameros`), chieste
 * all'API pubblica e tenute in memoria: si scarica solo il giorno mostrato.
 * In caso di errore: `null` (nessuna lettura).
 */
export function useKatameros(setId: string | null): { data: KatamerosSet | null; loading: boolean } {
  const [fetched, setFetched] = useState<{ id: string; data: KatamerosSet | null } | null>(null);

  useEffect(() => {
    if (!setId || cache.has(setId)) return;
    const controller = new AbortController();
    fetch(`/api/katameros?${new URLSearchParams({ set: setId })}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<KatamerosSet>) : null))
      .catch((err: unknown) => {
        if ((err as Error)?.name === "AbortError") throw err;
        return null;
      })
      .then((data) => {
        if (cache.size >= MAX_CACHE) cache.clear();
        cache.set(setId, data);
        setFetched({ id: setId, data });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [setId]);

  if (!setId) return { data: null, loading: false };
  if (cache.has(setId)) return { data: cache.get(setId) ?? null, loading: false };
  if (fetched?.id === setId) return { data: fetched.data, loading: false };
  return { data: null, loading: true };
}
