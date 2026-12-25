"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, ChevronDown, Lock, MapPin, Users } from "lucide-react";
import type { Evento } from "@/types";
import { toGDriveImageUrl } from "@/lib/gdrive";
import { eventoPassato, formattaDataEvento, oraEvento } from "@/lib/events/date";
import { cifre } from "@/lib/cifre";
import { useAuth } from "@/components/auth/AuthContext";
import ModuloIscrizione from "@/components/eventi/ModuloIscrizione";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";

interface Props {
  eventi: Evento[];
  /** Conteggio iscrizioni per evento: { [eventoId]: count } */
  iscrittiCount?: Record<string, number>;
  /** L'istante del server: così browser e server dividono gli eventi allo stesso modo. */
  adesso: number;
}

const perData = (a: Evento, b: Evento) => a.data.localeCompare(b.data);

export default function EventiList({ eventi, iscrittiCount = {}, adesso }: Props) {
  const t = useTranslations("eventi");
  const tAuth = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const { type, loading, setShowLoginModal, setShowRegisterModal } = useAuth();
  const [aperto, setAperto] = useState<Evento | null>(null);

  if (loading) {
    return (
      <p role="status" className="py-10 text-base text-muted">
        {t("caricamentoAccesso")}
      </p>
    );
  }

  if (type === "guest") {
    return (
      <section aria-labelledby="eventi-accesso" className="velo mt-6 max-w-[44rem] rounded-page p-4 sm:p-6">
        <h2 id="eventi-accesso" className="section-title flex items-start gap-3">
          <Lock className="mt-1 h-5 w-5 shrink-0" aria-hidden />
          {t("guestTitle")}
        </h2>
        <p className="mt-2 text-base text-foreground">{t("guestDescription")}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => setShowLoginModal(true)} className="btn-primary">
            {tAuth("loginButton")}
          </button>
          <button type="button" onClick={() => setShowRegisterModal(true)} className="btn-secondary">
            {tAuth("registerTitle")}
          </button>
        </div>
      </section>
    );
  }

  const istante = new Date(adesso);
  const futuri = eventi.filter((e) => !eventoPassato(e, istante)).sort(perData);
  const passati = eventi.filter((e) => eventoPassato(e, istante)).sort((a, b) => perData(b, a));
  const [prossimo, ...altri] = futuri;

  /** Posti rimasti; null se illimitati. */
  const rimasti = (evento: Evento): number | null =>
    typeof evento.postiDisponibili === "number" && evento.postiDisponibili > 0
      ? Math.max(0, evento.postiDisponibili - (iscrittiCount[evento.id] ?? 0))
      : null;

  const data = (valore: string | undefined, opzioni: Intl.DateTimeFormatOptions) =>
    formattaDataEvento(valore, locale, opzioni);

  function quando(evento: Evento): string {
    const giorno = { weekday: "long", day: "numeric", month: "long", year: "numeric" } as const;
    const inizio = data(evento.data, giorno);
    const fine = evento.dataFine ? data(evento.dataFine, giorno) : "";
    if (fine && fine !== inizio) return `${inizio} – ${fine}`;
    const ora = oraEvento(evento.data);
    return ora ? `${inizio}, ${t("raccoglimentoOrarioDisplay", { orario: cifre(ora, locale) })}` : inizio;
  }

  function dettagli(evento: Evento) {
    const posti = rimasti(evento);
    const riga = "flex items-start gap-2 [overflow-wrap:anywhere]";
    const icona = "mt-1 h-4 w-4 shrink-0";
    return (
      <ul className="space-y-0.5 text-base">
        <li className={riga}>
          <CalendarDays className={icona} aria-hidden />
          <span className="first-letter:uppercase">{quando(evento)}</span>
        </li>
        {evento.luogo && (
          <li className={riga}>
            <MapPin className={icona} aria-hidden />
            <Testo>{evento.luogo}</Testo>
          </li>
        )}
        {posti !== null && (
          <li className={riga}>
            <Users className={icona} aria-hidden />
            {posti === 0 ? <strong>{t("postiEsauriti")}</strong> : t("postiRimasti", { posti: cifre(posti, locale) })}
          </li>
        )}
      </ul>
    );
  }

  const blocco = (evento: Evento, classe: string) => (
    <span aria-hidden className={`flex w-18 shrink-0 flex-col items-center rounded-page py-2 ${classe}`}>
      <span className="font-display text-dato">{data(evento.data, { day: "numeric" })}</span>
      <span className="text-base">{data(evento.data, { month: "short" })}</span>
    </span>
  );

  const immagine = (evento: Evento, classe: string) =>
    evento.immagine && (
      // eslint-disable-next-line @next/next/no-img-element -- immagini su Google Drive, senza dimensioni note
      <img
        src={toGDriveImageUrl(evento.immagine)}
        alt=""
        loading="lazy"
        className={`rounded-page bg-surface-alt object-cover ${classe}`}
      />
    );

  return (
    <>
      {prossimo ? (
        <section
          data-tono="verderame"
          aria-labelledby="prossimo-evento"
          className="blocco-pieno mt-4 rounded-page p-4 sm:mt-6 sm:p-6"
        >
          <p className="text-base">{t("prossimo")}</p>
          <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:gap-8">
            <div className="flex min-w-0 flex-1 gap-4 sm:gap-6">
              {blocco(prossimo, "self-start border border-[#F7F0E0]")}
              <div className="min-w-0 flex-1">
                <h2 id="prossimo-evento" className="font-display text-sezione [overflow-wrap:anywhere]">
                  <Testo>{prossimo.titolo}</Testo>
                </h2>
                <div className="mt-2">{dettagli(prossimo)}</div>
                {prossimo.descrizione && (
                  <p className="mt-3 max-w-[66ch] text-base whitespace-pre-line [overflow-wrap:anywhere]">
                    <Testo>{prossimo.descrizione}</Testo>
                  </p>
                )}
                {rimasti(prossimo) !== 0 && (
                  <button type="button" onClick={() => setAperto(prossimo)} className="btn-chiaro mt-4 max-sm:w-full">
                    {t("iscriviti")}
                  </button>
                )}
              </div>
            </div>
            {immagine(prossimo, "h-48 w-full lg:h-auto lg:max-h-72 lg:w-[34%]")}
          </div>
        </section>
      ) : (
        <div className="py-8">
          <h2 className="text-voce text-foreground">{t("nessuno")}</h2>
          <p className="mt-1 text-base text-muted">{t("nessunoTesto")}</p>
        </div>
      )}

      {altri.length > 0 && (
        <section aria-labelledby="eventi-altri" className="mt-10">
          <SectionHeading id="eventi-altri" title={t("inProgramma")} />
          <ul className="grid gap-x-12 xl:grid-cols-2">
            {altri.map((evento) => (
              <li key={evento.id} className="flex gap-4 border-b border-border py-5 sm:gap-6">
                {blocco(evento, "self-start bg-tono-velo text-tono")}
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-voce text-foreground [overflow-wrap:anywhere]">
                    <Testo>{evento.titolo}</Testo>
                  </h3>
                  <div className="mt-1 text-muted">{dettagli(evento)}</div>
                  {immagine(evento, "mt-3 h-40 w-full sm:w-72")}
                  {evento.descrizione && (
                    <p className="mt-2 max-w-[66ch] text-base whitespace-pre-line text-foreground [overflow-wrap:anywhere]">
                      <Testo>{evento.descrizione}</Testo>
                    </p>
                  )}
                  {rimasti(evento) !== 0 && (
                    <button type="button" onClick={() => setAperto(evento)} className="btn-secondary mt-3">
                      {t("iscriviti")}
                      <span className="sr-only">: {evento.titolo}</span>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {passati.length > 0 && (
        <details className="group mt-10">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-voce text-foreground hover:underline [&::-webkit-details-marker]:hidden">
            <ChevronDown className="h-5 w-5 shrink-0 text-tono group-open:rotate-180" aria-hidden />
            {t("passati")} ({cifre(passati.length, locale)})
          </summary>
          <ul className="grid gap-x-12 pb-2 md:grid-cols-2">
            {passati.map((evento) => (
              <li key={evento.id} className="flex flex-wrap items-baseline gap-x-4 border-b border-border py-2 text-base">
                <span className="w-40 shrink-0 text-muted">
                  {data(evento.data, { day: "numeric", month: "long", year: "numeric" })}
                </span>
                <span className="min-w-0 flex-1 basis-48 text-foreground [overflow-wrap:anywhere]">
                  <Testo>{evento.titolo}</Testo>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {aperto && (
        <ModuloIscrizione
          evento={aperto}
          onChiudi={() => setAperto(null)}
          onIscritto={() => router.refresh()}
        />
      )}
    </>
  );
}
