"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertCircle } from "lucide-react";
import Testo from "@/components/Testo";
import { formattaDataEvento, oraEvento } from "@/lib/events/date";
import { cifre } from "@/lib/cifre";

export interface IscrizioneArricchita {
  _id?: string;
  eventoId: string;
  eventoTitolo: string;
  eventoData: string | null;
  eventoLuogo: string | null;
  eventoReferente?: string | null;
  nome: string;
  cognome: string;
  padreNome: string;
  padreCognome: string;
  telefono: string;
  email?: string;
  note?: string;
  registrationType?: "self" | "other" | "family";
  familyMembers?: Array<{ role: "madre" | "padre" | "figlio"; fullName: string }>;
  createdAt?: string;
}

type Stato = { stato: "attesa" } | { stato: "errore" } | { stato: "pronto"; iscrizioni: IscrizioneArricchita[] };

/** Le iscrizioni dell'account; `attivo` diventa vero quando la sessione è nota. */
export function useIscrizioni(attivo: boolean): Stato {
  const [stato, setStato] = useState<Stato>({ stato: "attesa" });

  useEffect(() => {
    if (!attivo) return;
    let annullato = false;
    fetch("/api/auth/iscrizioni")
      .then((res) => res.json())
      .then((data) => {
        if (annullato) return;
        setStato(data.success ? { stato: "pronto", iscrizioni: data.iscrizioni ?? [] } : { stato: "errore" });
      })
      .catch(() => {
        if (!annullato) setStato({ stato: "errore" });
      });
    return () => {
      annullato = true;
    };
  }, [attivo]);

  return stato;
}

const RUOLI = { madre: "ruoloMadre", padre: "ruoloPadre", figlio: "ruoloFiglio" } as const;

/**
 * Elenco delle iscrizioni: data, evento e persona su ogni riga. Con `completo`
 * ogni riga aggiunge contatti, referente e note.
 */
export default function ElencoIscrizioni({
  iscrizioni,
  completo = false,
}: {
  iscrizioni: IscrizioneArricchita[];
  completo?: boolean;
}) {
  const t = useTranslations("iscrizioni");
  const tEventi = useTranslations("eventi");
  const locale = useLocale();
  const tipi = { self: "iscrizionePerMe", other: "iscrizionePerAltro", family: "iscrizionePerFamiglia" } as const;

  return (
    <ul className={completo ? "grid gap-x-12 xl:grid-cols-2" : ""}>
      {iscrizioni.map((isc, indice) => {
        // Senza data l'evento è stato cancellato: l'API manda un titolo di ripiego.
        const data = isc.eventoData || undefined;
        const ora = oraEvento(data);
        const persona = [isc.nome, isc.cognome].filter(Boolean).join(" ");
        const padre = [isc.padreNome, isc.padreCognome].filter(Boolean).join(" ");
        const voci = completo
          ? [
              [t("padre"), padre],
              [t("telefono"), isc.telefono],
              [t("email"), isc.email],
              [t("note"), isc.note],
              [
                t("iscrittoIl"),
                formattaDataEvento(isc.createdAt, locale, { day: "numeric", month: "long", year: "numeric" }),
              ],
            ].filter((voce): voce is [string, string] => Boolean(voce[1]))
          : [];

        return (
          <li key={isc._id ?? indice} className="flex gap-4 border-b border-border py-4">
            {data && (
              <span
                aria-hidden
                className="flex w-16 shrink-0 flex-col items-center self-start rounded-page bg-tono-velo py-1.5 text-tono"
              >
                <span className="font-display text-titolo">{formattaDataEvento(data, locale, { day: "numeric" })}</span>
                <span className="text-base">{formattaDataEvento(data, locale, { month: "short" })}</span>
              </span>
            )}
            <div className="min-w-0 flex-1 text-base [overflow-wrap:anywhere]">
              <h3 className="font-display text-voce text-foreground">
                {data ? <Testo>{isc.eventoTitolo}</Testo> : t("eventoRimosso")}
              </h3>
              {data && (
                <p className="text-muted first-letter:uppercase">
                  {formattaDataEvento(data, locale, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  {ora && `, ${tEventi("raccoglimentoOrarioDisplay", { orario: cifre(ora, locale) })}`}
                </p>
              )}
              {isc.eventoLuogo && (
                <p className="text-muted">
                  <Testo>{isc.eventoLuogo}</Testo>
                </p>
              )}
              <p className="mt-1 text-foreground">
                <Testo>{persona}</Testo> <span className="text-muted">({t(tipi[isc.registrationType ?? "self"])})</span>
              </p>
              {isc.registrationType === "family" && isc.familyMembers && isc.familyMembers.length > 0 && (
                <ul className="text-foreground">
                  {isc.familyMembers.map((membro, i) => (
                    <li key={i}>
                      <Testo>{membro.fullName}</Testo>{" "}
                      <span className="text-muted">({tEventi(RUOLI[membro.role] ?? "ruoloFiglio")})</span>
                    </li>
                  ))}
                </ul>
              )}
              {voci.length > 0 && (
                <dl className="mt-2 grid gap-x-3 sm:grid-cols-[max-content_minmax(0,1fr)]">
                  {voci.map(([nome, valore]) => (
                    <div key={nome} className="flex flex-wrap gap-x-2 sm:contents">
                      <dt className="text-muted">{nome}</dt>
                      <dd className="min-w-0 text-foreground">
                        <Testo>{valore}</Testo>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {completo && isc.eventoReferente && (
                <p className="mt-3 flex items-start gap-2 rounded-page bg-velo-warning px-3 py-2 text-foreground">
                  <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-warning" aria-hidden />
                  <span>{t("referentePagamentoInfo", { referente: isc.eventoReferente })}</span>
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
