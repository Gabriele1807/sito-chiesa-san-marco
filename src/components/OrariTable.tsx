"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CopticCross } from "@/components/ornament/Ornament";
import { useLocale } from "next-intl";
import type { OrarioSettimanale } from "@/types";
import { GIORNI_IT, getNextCelebration, localizeGiorno, shortGiorno } from "@/lib/next-celebration";
import { useMinuteClock } from "./useMinuteClock";

interface OrariTableProps {
  orari: OrarioSettimanale[];
  labels: {
    oggi: string;
    prossima: string;
    vuoto: string;
  };
}

type Celebrazione = OrarioSettimanale["celebrazioni"][number];

const celebrationKey = (giorno: string, cel: Celebrazione) =>
  `${giorno}__${cel.tipo}__${cel.orario}`;

/**
 * Orari settimanali.
 *
 * Colonna stretta (telefono, tablet): fila di giorni a schede e sotto solo le
 * celebrazioni del giorno scelto, che si apre sul giorno della prossima
 * celebrazione; nome del giorno breve ("Mer") o intero da @lg.
 * Colonna larga (@2xl, da ~670px): griglia settimanale con un giorno per
 * colonna, così lo spazio orizzontale non resta vuoto; la colonna del giorno
 * della prossima celebrazione ha l'intestazione in evidenza.
 *
 * Giorni senza celebrazioni non compaiono. Prossima celebrazione e "Oggi"
 * sono calcolati solo nel browser (useMinuteClock).
 */
export default function OrariTable({ orari, labels }: OrariTableProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const now = useMinuteClock();
  const [picked, setPicked] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const giorni = useMemo(() => orari.filter((g) => g.celebrazioni.length > 0), [orari]);
  const next = useMemo(() => (now ? getNextCelebration(giorni, now) : null), [giorni, now]);
  const nextKey = next ? `${next.giorno}__${next.tipo}__${next.orario}` : null;
  const today = now ? GIORNI_IT[now.getDay()] : null;

  if (giorni.length === 0) {
    return <p className="text-foreground/60 px-5 py-8 text-center text-sm">{labels.vuoto}</p>;
  }

  // Scelta dell'utente, altrimenti il giorno della prossima celebrazione.
  const selected =
    giorni.find((g) => g.giorno === picked) ??
    giorni.find((g) => g.giorno === next?.giorno) ??
    giorni[0];

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const forward = isAr ? "ArrowLeft" : "ArrowRight";
    const backward = isAr ? "ArrowRight" : "ArrowLeft";
    let target: number | null = null;
    if (event.key === forward) target = (index + 1) % giorni.length;
    else if (event.key === backward) target = (index - 1 + giorni.length) % giorni.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = giorni.length - 1;
    if (target === null) return;
    event.preventDefault();
    setPicked(giorni[target].giorno);
    tabRefs.current[target]?.focus();
  }

  const rows = (giorno: OrarioSettimanale) => (
    <ul className="-mx-3 max-w-2xl divide-y divide-foreground/8">
      {giorno.celebrazioni.map((cel, ci) => (
        <CelebrationRow
          key={`${ci}-${cel.orario}`}
          cel={cel}
          isNext={nextKey === celebrationKey(giorno.giorno, cel)}
          nextLabel={labels.prossima}
        />
      ))}
    </ul>
  );

  return (
    // @container: il layout dipende dalla larghezza della colonna, non dello
    // schermo. Stretta: schede (nome breve, poi intero da @lg). Larga (@2xl):
    // griglia settimanale, un giorno per colonna, tutto visibile.
    <div dir={isAr ? "rtl" : "ltr"} className="@container">
      <div className="@2xl:hidden">
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="flex gap-0.5 overflow-x-auto border-b border-foreground/12 px-2 [scrollbar-width:none]"
        >
          {giorni.map((giorno, index) => {
            const isSelected = giorno.giorno === selected.giorno;
            const hasNext = giorno.giorno === next?.giorno;
            return (
              <button
                key={giorno.giorno}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`orari-tab-${index}`}
                aria-selected={isSelected}
                aria-controls="orari-panel"
                aria-label={localizeGiorno(giorno.giorno, locale)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setPicked(giorno.giorno)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                className={`relative flex min-h-12 min-w-11 flex-1 flex-col items-center justify-center rounded-[2px] px-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold @lg:text-[0.9375rem] ${
                  isSelected
                    ? "text-accent after:absolute after:inset-x-1.5 after:bottom-0 after:h-[2px] after:bg-accent"
                    : giorno.giorno === today
                      ? "text-foreground font-semibold hover:bg-surface-alt"
                      : "text-foreground/60 hover:bg-surface-alt hover:text-foreground"
                }`}
              >
                <span aria-hidden className="@lg:hidden">
                  {shortGiorno(giorno.giorno, locale)}
                </span>
                <span aria-hidden className="hidden @lg:inline">
                  {localizeGiorno(giorno.giorno, locale)}
                </span>
                <span
                  aria-hidden
                  className={`mt-1 h-1.5 w-1.5 rotate-45 ${hasNext ? "bg-accent" : "bg-transparent"}`}
                />
              </button>
            );
          })}
        </div>

        <div
          id="orari-panel"
          role="tabpanel"
          aria-labelledby={`orari-tab-${giorni.indexOf(selected)}`}
          className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6"
        >
          <div className="mb-2 flex items-baseline gap-3">
            <h3 className="font-display text-foreground text-xl font-medium">
              {localizeGiorno(selected.giorno, locale)}
            </h3>
            {selected.giorno === today && <TodayBadge label={labels.oggi} />}
          </div>
          {rows(selected)}
        </div>
      </div>

      {/* ── Colonna larga: settimana intera, un giorno per colonna ── */}
      <div
        className="hidden @2xl:grid"
        style={{ gridTemplateColumns: `repeat(${giorni.length}, minmax(0, 1fr))` }}
      >
        {giorni.map((giorno) => {
          const hasNext = giorno.giorno === next?.giorno;
          const isToday = giorno.giorno === today;
          return (
            <section
              key={giorno.giorno}
              aria-label={localizeGiorno(giorno.giorno, locale)}
              className={`flex min-w-0 flex-col border-foreground/10 [&:not(:first-child)]:border-s ${isToday ? "bg-surface-alt/70" : ""}`}
            >
              <div className="border-b border-foreground/12 px-2 py-2.5">
                <div className="flex min-h-12 flex-col items-center justify-center text-center">
                  <h3
                    className={`font-display text-[1.0625rem] ${
                      hasNext ? "text-accent" : isToday ? "text-foreground font-semibold" : "text-foreground/75"
                    }`}
                  >
                    {localizeGiorno(giorno.giorno, locale)}
                  </h3>
                  {isToday && <span className="rubric text-[0.8125rem]">{labels.oggi}</span>}
                </div>
              </div>
              <ul className="flex-1 space-y-0.5 p-2">
                {giorno.celebrazioni.map((cel, ci) => {
                  const isNext = nextKey === celebrationKey(giorno.giorno, cel);
                  return (
                    <li
                      key={`${ci}-${cel.orario}`}
                      className={`rounded-[2px] px-2.5 py-2.5 ${
                        isNext ? "bg-accent/[0.07] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_22%,transparent)]" : ""
                      }`}
                    >
                      <time
                        className={`font-display block text-[1.125rem] font-medium tabular-nums lining-nums ${
                          isNext ? "text-accent" : "text-foreground"
                        }`}
                      >
                        {cel.orario}
                      </time>
                      <p
                        className={`mt-0.5 text-sm leading-snug ${
                          isNext ? "text-foreground font-semibold" : "text-foreground/85"
                        }`}
                      >
                        {cel.tipo}
                      </p>
                      {cel.note && (
                        <p className="text-foreground/60 mt-1 text-xs leading-relaxed">
                          {cel.note}
                        </p>
                      )}
                      {isNext && (
                        <span className="rubric mt-1.5 text-[0.8125rem]">
                          <CopticCross className="h-3 w-3 self-center" />
                          {labels.prossima}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function TodayBadge({ label }: { label: string }) {
  return (
    <span className="rubric text-sm">{label}</span>
  );
}

function CelebrationRow({
  cel,
  isNext,
  nextLabel,
}: {
  cel: Celebrazione;
  isNext: boolean;
  nextLabel: string;
}) {
  return (
    <li
      className={`flex items-baseline gap-4 rounded-[2px] px-3 py-3 ${
        isNext ? "bg-accent/[0.07] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_22%,transparent)]" : ""
      }`}
    >
      <time
        className={`font-display w-14 shrink-0 text-[1.1875rem] font-medium tabular-nums lining-nums ${
          isNext ? "text-accent" : "text-foreground"
        }`}
      >
        {cel.orario}
      </time>
      <div className="min-w-0 flex-1">
        <p
          className={`text-base ${
            isNext ? "text-foreground font-medium" : "text-foreground/85"
          }`}
        >
          {cel.tipo}
        </p>
        {cel.note && (
          <p className="text-foreground/60 mt-0.5 text-xs leading-relaxed">{cel.note}</p>
        )}
      </div>
      {isNext && (
        <span className="rubric shrink-0 self-center text-sm">
          <CopticCross className="h-3 w-3 self-center" />
          {nextLabel}
        </span>
      )}
    </li>
  );
}
