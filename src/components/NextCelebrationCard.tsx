"use client";

import { useLocale, useTranslations } from "next-intl";
import type { OrarioSettimanale } from "@/types";
import HashLink from "@/components/HashLink";
import Testo from "@/components/Testo";
import { formatGregorianWith } from "@/components/calendario/format";
import { jdnToGregorian } from "@/lib/calendario/jdn";
import { localJdn } from "@/lib/calendario/tz";
import { cifre } from "@/lib/cifre";
import { FUSO_CHIESA, getNextCelebration, separaOrario } from "@/lib/next-celebration";
import { useMinuteClock } from "./useMinuteClock";

/**
 * La risposta che si cerca aprendo il sito: quando è la prossima celebrazione.
 * Ora, giorno e nome in quest'ordine, nel solo blocco pieno della schermata.
 * `adesso` è l'ora del server: la risposta c'è già nel primo HTML, poi la
 * tiene aggiornata l'orologio del browser. L'ora è sempre quella di Milano.
 */
export default function NextCelebrationCard({
  orari,
  adesso,
}: {
  orari: OrarioSettimanale[];
  adesso: number;
}) {
  const t = useTranslations("home");
  const locale = useLocale();
  const now = useMinuteClock() ?? new Date(adesso);
  const prossima = getNextCelebration(orari, now);
  const orario = prossima && separaOrario(prossima.orario);

  const giorno =
    prossima &&
    formatGregorianWith(
      jdnToGregorian(localJdn(now.getTime(), FUSO_CHIESA) + prossima.traGiorni),
      locale,
      { weekday: "long", day: "numeric", month: "long" }
    );
  const vicino =
    prossima?.traGiorni === 0 ? t("oggi") : prossima?.traGiorni === 1 ? t("domani") : null;

  return (
    <section
      data-tono="indaco"
      aria-labelledby="prossima-titolo"
      className="blocco-pieno flex flex-col items-start rounded-page p-4 sm:p-6"
    >
      <h2 id="prossima-titolo" className="text-base">
        {t("quickProssima")}
      </h2>
      {prossima ? (
        <>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-4">
            <p className={`tabular-nums ${orario ? "text-dato" : "text-sezione"}`}>
              {cifre(orario?.inizio ?? prossima.orario, locale)}
            </p>
            <p className="text-voce">
              {vicino && <strong>{vicino}</strong>}
              {vicino && (locale === "ar" ? "، " : ", ")}
              <span className={vicino ? "" : "inline-block first-letter:uppercase"}>{giorno}</span>
            </p>
          </div>
          <p className="font-display mt-1 text-sezione [overflow-wrap:anywhere]">
            <Testo>{prossima.tipo}</Testo>
          </p>
          {(orario?.fine || prossima.note) && (
            <p className="text-base [overflow-wrap:anywhere]">
              {orario?.fine && t("finoAlle", { ora: cifre(orario.fine, locale) })}
              {orario?.fine && prossima.note && (locale === "ar" ? "، " : ", ")}
              {prossima.note && <Testo>{prossima.note}</Testo>}
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-voce">{t("noCelebration")}</p>
      )}
      <div className="mt-auto pt-4 max-sm:w-full">
        <HashLink href="/#orari" className="btn-chiaro max-sm:w-full">
          {t("tuttiOrari")}
        </HashLink>
      </div>
    </section>
  );
}
