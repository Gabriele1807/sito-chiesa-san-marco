"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { separatore } from "@/lib/cifre";
import { ChevronLeft, ChevronRight, CalendarCheck, Loader2, AlertCircle } from "lucide-react";
import type { PublicCalendarConfig } from "@/lib/mongo/calendario";
import type { CalendarConfig } from "@/lib/calendario/resolver";
import { NATIVITY_NAME } from "@/lib/calendario/rules";
import { isoKeyOfJdn } from "@/lib/calendario/jdn";
import { localJdn } from "@/lib/calendario/tz";
import { jdnToCoptic } from "@/lib/calendario/coptic";
import { nextLocalMidnight } from "@/lib/calendario/today";
import { withSearchParam } from "@/lib/url-state";
import { useExpandableSection } from "@/components/ExpandableSection";
import { COPTIC_YEAR_MAX, COPTIC_YEAR_MIN, parseCopticYearParam } from "@/lib/calendario/params";
import {
  buildCopticYearCalendar,
  markTimeline,
  type DayRef,
  type EntryStatus,
  type YearEntry,
  type YearEntryKind,
} from "@/lib/calendario/year";
import { useLiveClock } from "./useLiveClock";
import { CopticCross } from "@/components/ornament/Ornament";
import {
  formatGregorian,
  formatGregorianWith,
  formatNumber,
  localized,
  monthLabel,
} from "./format";

/** Colore della data e badge del tipo: le feste in rosso, come nei calendari liturgici. */
const KIND_STYLE: Record<YearEntryKind, { date: string; badge: string }> = {
  fissa: { date: "text-accent", badge: "badge-tipo-self" },
  mobile: { date: "text-accent", badge: "badge-tipo-altro" },
  digiuno: { date: "text-foreground", badge: "badge-neutral" },
  periodo: { date: "text-foreground/60", badge: "badge-neutral" },
};

const dayHref = (day: DayRef) => `/calendario?data=${isoKeyOfJdn(day.jdn)}`;

/** Clic normale (non in nuova scheda o finestra): serve a chiudere l'elenco. */
const isPlainClick = (e: React.MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/**
 * Elenco di feste, digiuni e periodi di un anno copto, con selettore
 * dell'anno. Il calcolo è nel browser e non dipende dal database (la
 * configurazione arriva dal server, con i valori predefiniti se il DB non
 * risponde). "Oggi" usa il giorno civile del dispositivo.
 */
export default function FesteAnno({
  initialConfig,
  initialYear,
}: {
  initialConfig: PublicCalendarConfig;
  initialYear: number | null;
}) {
  const t = useTranslations("calendario");
  const locale = useLocale();
  const id = useId();
  const section = useExpandableSection();

  const config = useMemo<CalendarConfig>(
    () => ({ feasts: initialConfig.feasts, rules: initialConfig.rules }),
    [initialConfig]
  );

  const clock = useLiveClock(true, nextLocalMidnight);
  const todayJdn = clock ? localJdn(clock.now, clock.timeZone) : null;
  const currentYear = todayJdn !== null ? jdnToCoptic(todayJdn).year : null;

  const [chosen, setChosen] = useState<number | null>(initialYear);
  const [draft, setDraft] = useState<string | null>(null);
  const year = chosen ?? currentYear;

  // Già memoizzato per configurazione e anno in buildCopticYearCalendar.
  const cal = year !== null ? buildCopticYearCalendar(year, config) : null;
  const timeline = cal && todayJdn !== null ? markTimeline(cal, todayJdn) : null;

  function selectYear(next: number | null) {
    setChosen(next);
    setDraft(null);
    // Cambia solo `anno`: restano gli altri parametri (es. ?data=) e il frammento (#feste).
    window.history.replaceState(
      null,
      "",
      withSearchParam(window.location.href, "anno", next === null ? null : String(next))
    );
  }

  const era = t("annoMartiri");
  const fmtCoptic = (d: DayRef) =>
    `${formatNumber(d.coptic.day, locale)} ${monthLabel(d.coptic.month, locale)}`;
  const fmtShort = (d: DayRef) =>
    formatGregorianWith(d.gregorian, locale, { day: "numeric", month: "short", year: "numeric" });
  const fmtLong = (d: DayRef) => formatGregorian(d.gregorian, locale);

  function entryName(e: YearEntry): string {
    if (e.kind === "digiuno") return t(`digiuniNomi.${e.id}` as Parameters<typeof t>[0]);
    if (e.kind === "periodo") return t(`stagioni.${e.id}` as Parameters<typeof t>[0]);
    return localized(e.name, locale) || e.id;
  }

  const statusLabel = (status: EntryStatus | undefined, isNext: boolean, single: boolean) => {
    if (isNext) return status === "in-corso" ? t("festeAnno.oggi") : t("festeAnno.prossima");
    if (status === "in-corso") return single ? t("festeAnno.oggi") : t("festeAnno.inCorso");
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Selettore dell'anno */}
      <section
        aria-labelledby={`${id}-anno`}
        className="page-panel space-y-3 px-5 py-5"
      >
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label
              id={`${id}-anno`}
              htmlFor={`${id}-input`}
              className="text-foreground/75 mb-1.5 block text-sm font-medium"
            >
              {t("festeAnno.anno")}
            </label>
            <input
              id={`${id}-input`}
              type="number"
              inputMode="numeric"
              min={COPTIC_YEAR_MIN}
              max={COPTIC_YEAR_MAX}
              className="input-field w-32"
              value={draft ?? (year !== null ? String(year) : "")}
              disabled={year === null}
              onChange={(e) => {
                setDraft(e.target.value);
                const y = parseCopticYearParam(e.target.value);
                if (y !== null) {
                  setChosen(y);
                  window.history.replaceState(
                    null,
                    "",
                    withSearchParam(window.location.href, "anno", String(y))
                  );
                }
              }}
              onBlur={() => setDraft(null)}
            />
          </div>
          <button
            type="button"
            className="btn-secondary px-3"
            disabled={year === null || year <= COPTIC_YEAR_MIN}
            onClick={() => year !== null && selectYear(year - 1)}
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {t("festeAnno.annoPrecedente")}
          </button>
          <button
            type="button"
            className="btn-secondary px-3"
            disabled={year === null || year >= COPTIC_YEAR_MAX}
            onClick={() => year !== null && selectYear(year + 1)}
          >
            {t("festeAnno.annoSuccessivo")}
            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </button>
          <button
            type="button"
            className="btn-secondary px-3"
            disabled={currentYear === null || year === currentYear}
            onClick={() => selectYear(null)}
          >
            <CalendarCheck className="h-4 w-4" aria-hidden />
            {t("festeAnno.annoCorrente")}
          </button>
        </div>

        {cal && (
          <p className="text-foreground/70 text-[0.9375rem]" aria-live="polite">
            <span className="text-foreground font-semibold">
              {formatNumber(cal.year, locale)} {era}
            </span>
            {separatore(locale)}
            {t("festeAnno.intervallo", { inizio: fmtShort(cal.start), fine: fmtShort(cal.end) })}
            {cal.isLeapYear && (
              <>
                {separatore(locale)}
                {t("annoBisestile")}
              </>
            )}
          </p>
        )}
      </section>

      {!cal ? (
        <div className="empty-state flex items-center justify-center gap-2" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          {t("caricamento")}
        </div>
      ) : (
        <>
          <section aria-labelledby={`${id}-elenco`} className="space-y-3">
            <h3 id={`${id}-elenco`} className="font-display text-foreground text-[1.625rem] leading-tight font-medium sm:text-[2rem]">
              {t("festeAnno.elenco", { anno: `${formatNumber(cal.year, locale)} ${era}` })}
            </h3>
            <ol className="border-foreground/15 divide-foreground/10 divide-y border-y">
              {cal.entries.map((e) => {
                const status = timeline?.status[e.key];
                const isNext = timeline?.nextFeastKey === e.key;
                const single = e.start.jdn === e.end.jdn;
                const label = statusLabel(status, isNext, single);
                const style = KIND_STYLE[e.kind];
                return (
                  <li key={e.key}>
                    <Link
                      href={dayHref(e.start)}
                      scroll={false}
                      onClick={(ev) => isPlainClick(ev) && section?.close()}
                      className={`flex items-start gap-4 px-2 py-3.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
                        isNext ? "bg-accent/[0.06] hover:bg-accent/[0.1]" : "hover:bg-surface-alt"
                      } ${status === "passata" ? "grayscale" : ""}`}
                    >
                      <span className="w-14 shrink-0 text-center" aria-hidden>
                        <span className={`font-display block text-[1.75rem] leading-none lining-nums ${style.date}`}>
                          {formatGregorianWith(e.start.gregorian, locale, { day: "numeric" })}
                        </span>
                        <span className="text-foreground/60 mt-1 block text-sm">
                          {formatGregorianWith(e.start.gregorian, locale, { month: "short" })}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span className="font-display text-foreground text-lg leading-snug">{entryName(e)}</span>
                          <span
                            className={style.badge}
                          >
                            {t(`festeAnno.tipi.${e.kind}`)}
                          </span>
                          {label && (
                            <span className="rubric text-sm">
                              <CopticCross className="h-3 w-3 self-center" />
                              {label}
                            </span>
                          )}
                          {status === "passata" && (
                            <span className="sr-only">{t("festeAnno.passata")}</span>
                          )}
                        </span>
                        <span className="text-foreground/65 mt-1 block text-sm leading-relaxed">
                          {single
                            ? `${fmtLong(e.start)}${separatore(locale)}${fmtCoptic(e.start)}`
                            : `${t("festeAnno.intervallo", {
                                inizio: fmtShort(e.start),
                                fine: fmtShort(e.end),
                              })}${separatore(locale)}${fmtCoptic(e.start)} – ${fmtCoptic(e.end)}`}
                        </span>
                        {e.uncertain.length > 0 && (
                          <span className="text-foreground/70 mt-1 flex items-center gap-1 text-sm">
                            <AlertCircle className="text-accent h-3.5 w-3.5 shrink-0" aria-hidden />
                            {t("festeAnno.concomitanza")}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          {cal.pending.length > 0 && (
            <section aria-labelledby={`${id}-verifica`} className="space-y-2">
              <h3 id={`${id}-verifica`} className="font-display text-foreground text-[1.375rem] font-medium">
                {t("festeAnno.inVerificaTitolo")}
              </h3>
              <ul className="space-y-2">
                {cal.pending.map((p) => (
                  <li
                    key={p.id}
                    className="border-foreground/20 rounded-[2px] border border-dashed px-4 py-3 text-[0.9375rem]"
                  >
                    {p.id === "natale" ? (
                      <>
                        <span className="text-foreground font-semibold">
                          {localized(NATIVITY_NAME, locale)}
                        </span>
                        <span className="text-foreground/65 block text-sm">
                          {t("festeAnno.natalePending")}
                        </span>
                      </>
                    ) : (
                      p.day && (
                        <Link
                          href={dayHref(p.day)}
                          scroll={false}
                          onClick={(ev) => isPlainClick(ev) && section?.close()}
                          className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                        >
                          <span className="text-foreground font-semibold">
                            {fmtCoptic(p.day) + separatore(locale) + fmtLong(p.day)}
                          </span>
                          <span className="text-foreground/65 block text-sm">
                            {t("festeAnno.nasi6Pending")}
                          </span>
                        </Link>
                      )
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
