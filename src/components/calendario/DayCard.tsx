"use client";

import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, Moon, Sunset, Info } from "lucide-react";
import { Filetto } from "@/components/ornament/Ornament";
import type { LiturgicalDayInfo } from "@/lib/calendario/resolver";
import type { DayState } from "@/lib/calendario/service";
import { jdnToGregorian } from "@/lib/calendario/jdn";
import { cifre, separatore } from "@/lib/cifre";
import type { NextFeast } from "@/lib/calendario/next-feast";
import { monthLabel } from "./format";
import {
  formatCoptic,
  formatGregorian,
  formatNumber,
  formatShortGregorian,
  formatTime,
  localized,
  weekdayName,
} from "./format";

interface DayCardProps {
  info: LiturgicalDayInfo;
  /** Stato completo (live o manuale): se assente (anteprima admin) si mostra solo il giorno liturgico. */
  state?: DayState;
  /** Tramonti che delimitano il giorno liturgico (dal precedente all'attuale). */
  bounds?: { start: number; end: number };
  /**
   * Festività più vicina alla data CORRENTE (non al giorno mostrato). Se
   * assente (anteprima admin) resta la riga storica sulla Pasqua.
   */
  nextFeast?: NextFeast | null;
}

export default function DayCard({ info, state, bounds, nextFeast }: DayCardProps) {
  const t = useTranslations("calendario");
  const locale = useLocale();
  const era = t("annoMartiri");
  const tz = state?.timeZone ?? "UTC";
  const eve = jdnToGregorian(info.jdn - 1);
  const easterDate = formatGregorian(jdnToGregorian(info.easter.jdn), locale, false);

  // Con la festività più vicina nota, "mancano n giorni a …" riguarda quella
  // festa; la riga sulla Pasqua resta solo per il giorno di Pasqua e dopo.
  const feastLine = nextFeast
    ? nextFeast.daysAway === 0
      ? t("festaOggi", { festa: localized(nextFeast.name, locale) || nextFeast.id })
      : cifre(
          t("festaTra", {
            n: nextFeast.daysAway,
            festa: localized(nextFeast.name, locale) || nextFeast.id,
            data: formatGregorian(nextFeast.start.gregorian, locale, false),
          }),
          locale
        )
    : null;

  const easterToday = info.daysFromEaster === 0;
  const easterLine = easterToday
    ? t("pasquaOggi")
    : info.daysFromEaster < 0
      ? cifre(t("pasquaTra", { n: -info.daysFromEaster, data: easterDate }), locale)
      : cifre(t("pasquaDa", { n: info.daysFromEaster, data: easterDate }), locale);
  // Niente doppione "Oggi è Pasqua" quando la festa del conto è la Pasqua di oggi.
  const showEasterLine =
    nextFeast === undefined ||
    (info.daysFromEaster >= 0 &&
      !(easterToday && nextFeast?.key === "mobile:pasqua" && nextFeast.daysAway === 0));

  return (
    <article
      className="page-panel overflow-hidden"
      aria-labelledby="calendario-giorno-liturgico"
    >
      {/* Giorno liturgico: la pagina del giorno, la data in rosso come nel Katameros */}
      <div>
        <div className="space-y-2.5 px-5 pt-5 pb-6 sm:px-8 sm:pt-7 sm:pb-7">
          <p className="rubric">
            <Sunset className="h-4 w-4 self-center" aria-hidden />
            {t("giornoLiturgico")}
          </p>
          <h2
            id="calendario-giorno-liturgico"
            className="font-display text-accent text-[2.25rem] leading-[1.15] rtl:leading-[1.45] sm:text-[3.25rem]"
            aria-live="polite"
          >
            {formatCoptic(info.coptic, locale, era)}
          </h2>
          <p className="font-display text-foreground text-xl">
            {weekdayName(info.weekday, locale) +
              separatore(locale) +
              formatGregorian(info.gregorian, locale, false)}
          </p>
          <p className="text-muted max-w-[62ch] text-base leading-relaxed">
            {bounds
              ? t("giornoLiturgicoSpiega", {
                  inizio: `${formatShortGregorian(eve, locale)} (${formatTime(bounds.start, tz, locale)})`,
                  fine: `${formatShortGregorian(info.gregorian, locale)} (${formatTime(bounds.end, tz, locale)})`,
                })
              : t("giornoLiturgicoSpiega", {
                  inizio: formatShortGregorian(eve, locale),
                  fine: formatShortGregorian(info.gregorian, locale),
                })}
          </p>
          {state?.isAfterSunset && (
            <p className="text-foreground inline-flex items-center gap-2 text-base italic rtl:not-italic">
              <Moon className="h-3.5 w-3.5" aria-hidden />
              {t("dopoTramonto")}
            </p>
          )}
        </div>
      </div>

      <Filetto className="mx-5 sm:mx-8" />

      <div className="space-y-6 px-5 pt-5 pb-6 sm:px-8 sm:pb-7">
        {/* Giorno civile */}
        {state && (
          <section aria-labelledby="calendario-giorno-civile">
            <div>
              <h3
                id="calendario-giorno-civile"
                className="rubric"
              >
                {t("giornoCivile")}
              </h3>
              <p className="text-foreground mt-0.5 text-lg font-medium">
                {formatGregorian(state.civil.gregorian, locale)}
              </p>
              <p className="text-muted text-sm">{t("giornoCivileSpiega")}</p>
            </div>
          </section>
        )}

        {/* Tempo liturgico, digiuni, feste */}
        <dl className="border-border grid gap-4 border-y py-4 sm:grid-cols-3 sm:gap-6">
          <div>
            <dt className="rubric">
              {t("stagione")}
            </dt>
            <dd className="text-foreground mt-1 text-base">
              {info.season ? t(`stagioni.${info.season}`) : "—"}
            </dd>
          </div>
          <div>
            <dt className="rubric">
              {t("digiuni")}
            </dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {info.fasts.length === 0 ? (
                <span className="text-foreground text-base">—</span>
              ) : (
                info.fasts.map((f) => (
                  <span key={f} className="badge-neutral">
                    {t(`digiuniNomi.${f}`)}
                  </span>
                ))
              )}
            </dd>
          </div>
          <div>
            <dt className="rubric">
              {t("feste")}
            </dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {info.feasts.length === 0 ? (
                <span className="text-foreground text-base">—</span>
              ) : (
                info.feasts.map((f) => (
                  <span key={f.id} className="badge-tipo-self">
                    {localized(f.name, locale)}
                  </span>
                ))
              )}
            </dd>
          </div>
        </dl>

        <ul className="text-muted space-y-2 text-base">
          {feastLine && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-accent h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {feastLine}
            </li>
          )}
          {showEasterLine && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-accent h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {easterLine}
            </li>
          )}
          {info.sundayOfMonth !== null && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-accent h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {t("domenicaDelMese", {
                n: formatNumber(info.sundayOfMonth, locale),
                mese: monthLabel(info.coptic.month, locale),
              })}
            </li>
          )}
          {info.isLeapYear && info.coptic.month === 13 && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-accent h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {t("annoBisestile")}
            </li>
          )}
          {info.uncertain.length > 0 && (
            <li className="flex items-baseline gap-2">
              <Info className="text-accent h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {t("regoleInVerifica")}
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
