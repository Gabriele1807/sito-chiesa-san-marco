"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import FieldCard from "./FieldCard";
import type { PersonalizzazioneData } from "./types";

/** Pagina pubblica dove si vede il risultato di ciascun gruppo. */
const GROUP_PAGE: Record<string, string> = {
  ente: "/privacy",
  contatti: "/contatti",
  home: "/",
  "chi-siamo": "/chi-siamo",
  pagine: "/",
  app: "/",
};

export default function PersonalizzazioneEditor() {
  const [data, setData] = useState<PersonalizzazioneData | null>(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState("contatti");

  const load = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/personalizzazione");
      if (!res.ok) throw new Error();
      setData((await res.json()) as PersonalizzazioneData);
      setError("");
    } catch {
      setError("Non riesco a caricare i contenuti. Controlla la connessione e ricarica la pagina.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const byGroup = useMemo(() => {
    const map = new Map<string, PersonalizzazioneData["fields"]>();
    for (const f of data?.fields ?? []) map.set(f.group, [...(map.get(f.group) ?? []), f]);
    return map;
  }, [data]);

  if (error) {
    return (
      <p role="alert" className="text-danger text-sm">
        {error}
      </p>
    );
  }
  if (!data) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="text-foreground/40 h-6 w-6 animate-spin" aria-label="Caricamento" />
      </div>
    );
  }

  const group = data.groups.find((g) => g.id === active) ?? data.groups[0];
  const fields = byGroup.get(group.id) ?? [];
  const canEditGroup = fields.some((f) => f.canEdit);

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Gruppi di contenuti" className="flex flex-wrap gap-2">
        {data.groups.map((g) => {
          const list = byGroup.get(g.id) ?? [];
          const changed = list.filter((f) => f.override).length;
          const selected = g.id === group.id;
          return (
            <button
              key={g.id}
              role="tab"
              type="button"
              id={`tab-${g.id}`}
              aria-selected={selected}
              aria-controls="panel-personalizzazione"
              onClick={() => setActive(g.id)}
              className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                selected
                  ? "border-gold bg-gold/10 text-foreground"
                  : "border-border text-foreground/70 hover:bg-surface-2"
              }`}
            >
              {g.label}
              {changed > 0 && (
                <span className="bg-gold/20 text-gold ml-2 rounded-full px-2 py-0.5 text-xs">{changed}</span>
              )}
            </button>
          );
        })}
      </div>

      <section id="panel-personalizzazione" role="tabpanel" aria-labelledby={`tab-${group.id}`} className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-foreground/70 max-w-2xl text-sm">{group.description}</p>
          <a
            href={GROUP_PAGE[group.id] ?? "/"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-2"
          >
            Vedi sul sito
            <ExternalLink className="h-4 w-4" aria-hidden />
            <span className="sr-only">(si apre in una nuova scheda)</span>
          </a>
        </div>

        {group.sensitive && !canEditGroup && (
          <p className="border-border bg-surface-2 rounded-lg border p-3 text-sm">
            Questi dati sono modificabili solo da un superamministratore. Qui li puoi consultare.
          </p>
        )}

        <div className="space-y-4">
          {fields.map((f) => (
            // La chiave cambia quando cambia la modifica salvata: la scheda riparte dai valori nuovi.
            <FieldCard key={`${f.key}:${JSON.stringify(f.override)}`} field={f} onSaved={load} />
          ))}
        </div>
      </section>
    </div>
  );
}
