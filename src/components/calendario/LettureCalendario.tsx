"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { separatore } from "@/lib/cifre";
import { numeriRiferimento } from "@/lib/letture/riferimenti";
import type { VoceIndice } from "@/lib/letture/indice";

interface Indice {
  voci: VoceIndice[];
  dueSerie: boolean;
}

/** Per lingua e giorno: i versetti della traduzione araba possono avere numeri diversi. */
const cache = new Map<string, Indice>();

/**
 * Letture del giorno mostrato dal calendario: l'elenco dei riferimenti, ognuno
 * collegato al testo nella pagina /letture. Il collegamento alla pagina c'è
 * sempre, anche se l'elenco non si carica.
 */
export default function LettureCalendario({ iso, data }: { iso: string; data: string }) {
  const t = useTranslations("letture");
  const locale = useLocale();
  const [ricevuto, setRicevuto] = useState<{ chiave: string; indice: Indice | null } | null>(null);
  const sep = separatore(locale);
  const chiave = `data=${iso}&lingua=${locale}`;

  useEffect(() => {
    if (cache.has(chiave)) return;
    const controller = new AbortController();
    fetch(`/api/letture?${chiave}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<Indice>) : null))
      .catch((err: unknown) => {
        if ((err as Error)?.name === "AbortError") throw err;
        return null;
      })
      .then((indice) => {
        // Un errore di rete non resta in memoria: tornando al giorno si riprova.
        if (indice) cache.set(chiave, indice);
        setRicevuto({ chiave, indice });
      })
      .catch(() => {});
    return () => {
      controller.abort();
      setRicevuto((r) => (r?.indice ? r : null));
    };
  }, [chiave]);

  const indice = ricevuto?.chiave === chiave ? ricevuto.indice : cache.get(chiave);
  const href = `/letture?data=${iso}`;

  return (
    <div>
      {indice === undefined && (
        <p className="text-foreground/70 text-[0.9375rem]" role="status">
          {t("calendario.caricamento")}
        </p>
      )}
      {indice === null && (
        <p className="text-foreground/75 text-[0.9375rem]">{t("calendario.errore")}</p>
      )}
      {indice && (
        <ol className="divide-border divide-y">
          {indice.voci.map((v) => (
            <li key={v.id}>
              <Link
                href={`${href}#${v.id}`}
                className="text-foreground hover:text-accent flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 py-2.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
              >
                <span className="font-medium">
                  {t(`${v.gruppo}.${v.nome}`)}
                  {v.vigiliaDi && `${sep}${t(`vigilie.${v.vigiliaDi}`)}`}
                </span>
                <span className="text-foreground/75 text-[0.9375rem]">
                  <bdi>
                    {v.riferimenti
                      .map((r) => `${t(`libri.${r.libro}`)} ${numeriRiferimento(r, locale)}`)
                      .join(sep)}
                  </bdi>
                  {v.daVerificare && <span className="text-accent">{sep + t("verificaBreve")}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {indice?.dueSerie && (
        <p className="text-foreground/75 pt-3 text-[0.9375rem]">{t("verifica.giorno")}.</p>
      )}
      <Link href={href} className="btn-primary mt-4 inline-flex max-sm:w-full">
        {t("calendario.apri", { data })}
      </Link>
    </div>
  );
}
