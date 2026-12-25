"use client";

import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, Moon, Info } from "lucide-react";
import type { LiturgicalDayInfo } from "@/lib/calendario/resolver";
import type { DayState } from "@/lib/calendario/service";
import { jdnToGregorian } from "@/lib/calendario/jdn";
import { cifre } from "@/lib/cifre";
import type { NextFeast } from "@/lib/calendario/next-feast";
import { monthLabel } from "./format";
import {
  formatCoptic,
  formatGregorian,
  formatNumber,
  formatShortGregorian,
  formatTime,
  localized,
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
    <article aria-labelledby="calendario-giorno-liturgico" className="space-y-5">
      {/* Giorno liturgico: la data in rosso, come nel Katameros */}
      <div className="velo rounded-page p-4 sm:p-6">
        <p className="text-base text-muted">{t("giornoLiturgico")}</p>
        <h2
          id="calendario-giorno-liturgico"
          className="font-display text-tono mt-0.5 text-dato"
          aria-live="polite"
        >
          {formatCoptic(info.coptic, locale, era)}
        </h2>
        <p className="font-display text-foreground mt-1 text-voce">
          {formatGregorian(info.gregorian, locale)}
        </p>
        <p className="text-muted mt-1 text-base">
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
          <p className="text-foreground mt-1 flex items-baseline gap-2 text-base">
            <Moon className="h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
            {t("dopoTramonto")}
          </p>
        )}
      </div>

      <div className="space-y-4">
        {/* Giorno civile */}
        {state && (
          <section aria-labelledby="calendario-giorno-civile">
            <h3 id="calendario-giorno-civile" className="text-base text-muted">
              {t("giornoCivile")}
            </h3>
            <p className="text-foreground text-voce">
              {formatGregorian(state.civil.gregorian, locale)}
            </p>
            <p className="text-muted text-sm">{t("giornoCivileSpiega")}</p>
          </section>
        )}

        {/* Tempo liturgico, digiuni, feste: solo le voci che ci sono */}
        {(info.season || info.fasts.length > 0 || info.feasts.length > 0) && (
          <dl className="border-border flex flex-wrap gap-x-10 gap-y-3 border-y py-3">
            {info.feasts.length > 0 && (
              <div>
                <dt className="text-base text-muted">{t("feste")}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {info.feasts.map((f) => (
                    <span key={f.id} className="badge-tipo-self">
                      {localized(f.name, locale)}
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {info.season && (
              <div>
                <dt className="text-base text-muted">{t("stagione")}</dt>
                <dd className="text-foreground text-base">{t(`stagioni.${info.season}`)}</dd>
              </div>
            )}
            {info.fasts.length > 0 && (
              <div>
                <dt className="text-base text-muted">{t("digiuni")}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {info.fasts.map((f) => (
                    <span key={f} className="badge-neutral">
                      {t(`digiuniNomi.${f}`)}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}

        <ul className="text-foreground space-y-1.5 text-base">
          {feastLine && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-tono h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {feastLine}
            </li>
          )}
          {showEasterLine && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-tono h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {easterLine}
            </li>
          )}
          {info.sundayOfMonth !== null && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-tono h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {t("domenicaDelMese", {
                n: formatNumber(info.sundayOfMonth, locale),
                mese: monthLabel(info.coptic.month, locale),
              })}
            </li>
          )}
          {info.isLeapYear && info.coptic.month === 13 && (
            <li className="flex items-baseline gap-2">
              <CalendarDays className="text-tono h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {t("annoBisestile")}
            </li>
          )}
          {info.uncertain.length > 0 && (
            <li className="flex items-baseline gap-2">
              <Info className="text-tono h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />
              {t("regoleInVerifica")}
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
