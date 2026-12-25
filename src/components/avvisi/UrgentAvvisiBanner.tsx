"use client";

import Testo from "@/components/Testo";
import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { AvvisoLink } from "./AvvisoItem";

export interface UrgentAvviso {
  /** id + data di modifica: un avviso nascosto ricompare se viene aggiornato. */
  key: string;
  titolo: string;
  messaggio: string;
  link?: string;
}

const STORAGE_KEY = "avvisi_nascosti";

function readDismissed(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/**
 * Striscia in cima a tutte le pagine pubbliche per gli avvisi "urgenti".
 * Ogni visitatore può nasconderla; la scelta resta nel browser.
 */
export default function UrgentAvvisiBanner({ avvisi }: { avvisi: UrgentAvviso[] }) {
  const t = useTranslations("avvisi");
  // null = non ancora letto (prima dell'idratazione): nessun banner, così
  // server e client producono lo stesso HTML e non c'è "lampeggio" per chi
  // l'aveva già nascosto.
  const [dismissed, setDismissed] = useState<string[] | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lettura da localStorage dopo l'idratazione
    setDismissed(readDismissed());
  }, []);

  if (dismissed === null) return null;
  const visible = avvisi.filter((a) => !dismissed.includes(a.key));
  if (visible.length === 0) return null;

  function dismiss(key: string) {
    // Tiene solo le chiavi degli avvisi ancora attivi: la lista non cresce all'infinito.
    const next = [...(dismissed ?? []).filter((k) => avvisi.some((a) => a.key === k)), key];
    setDismissed(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage non disponibile (navigazione privata): resta nascosto solo in questa pagina
    }
  }

  return (
    <div className="mt-3 space-y-2" role="region" aria-label={t("titolo")}>
      {visible.map((avviso) => (
        <div
          key={avviso.key}
          role="alert"
          className="border-danger bg-velo-danger flex items-start gap-3 rounded-page border-s-4 px-3 py-2 text-base"
        >
          <AlertTriangle className="text-danger mt-1 h-5 w-5 shrink-0" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-foreground font-bold">
              <Testo>{avviso.titolo}</Testo>
            </p>
            <p className="text-muted line-clamp-3 whitespace-pre-line">
              <Testo>{avviso.messaggio}</Testo>
            </p>
            {avviso.link && (
              <AvvisoLink
                href={avviso.link}
                className="btn-link min-h-11"
              >
                {t("apri")}
              </AvvisoLink>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismiss(avviso.key)}
            className="text-muted hover:bg-danger/10 hover:text-foreground -me-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-command transition-colors"
            aria-label={t("chiudi")}
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
