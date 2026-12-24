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
 * Colonna larga (@2xl, da ~670px): tutta la settimana, un giorno per riga, con
 * i puntini di guida tra la celebrazione e l'orario; il giorno della prossima
 * celebrazione è in minio.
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

  // Una riga senza nome né orario (lasciata vuota nell'admin) non si mostra.
  const giorni = useMemo(
    () =>
      orari
        .map((g) => ({ ...g, celebrazioni: g.celebrazioni.filter((c) => c.tipo?.trim() || c.orario?.trim()) }))
        .filter((g) => g.celebrazioni.length > 0),
    [orari]
  );
  const next = useMemo(() => (now ? getNextCelebration(giorni, now) : null), [giorni, now]);
  const nextKey = next ? `${next.giorno}__${next.tipo}__${next.orario}` : null;
  const today = now ? GIORNI_IT[now.getDay()] : null;

  if (giorni.length === 0) {
    return <p className="text-muted px-5 py-8 text-center text-sm">{labels.vuoto}</p>;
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
    <ul className="min-w-0">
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
    // tutta la settimana, un giorno per riga.
    <div dir={isAr ? "rtl" : "ltr"} className="@container">
      <div className="@2xl:hidden">
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="flex gap-0.5 overflow-x-auto border-b border-border [scrollbar-width:none]"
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
                className={`relative flex min-h-12 min-w-11 flex-1 flex-col items-center justify-center rounded-command px-1.5 text-sm font-medium transition-colors focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-gold @lg:text-base ${
                  isSelected
                    ? "text-accent after:absolute after:inset-x-1.5 after:bottom-0 after:h-[2px] after:bg-accent"
                    : giorno.giorno === today
                      ? "text-foreground font-semibold hover:bg-surface-alt"
                      : "text-muted hover:bg-surface-alt hover:text-foreground"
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
          className="pt-4"
        >
          <div className="mb-2 flex items-baseline gap-3">
            <h3 className="font-display text-foreground text-[1.375rem]">
              {localizeGiorno(selected.giorno, locale)}
            </h3>
            {selected.giorno === today && <TodayBadge label={labels.oggi} />}
          </div>
          {rows(selected)}
        </div>
      </div>

      {/* ── Colonna larga: settimana intera, un giorno per riga ── */}
      <div className="hidden divide-y divide-border @2xl:block">
        {giorni.map((giorno) => (
          <section
            key={giorno.giorno}
            aria-label={localizeGiorno(giorno.giorno, locale)}
            className="grid grid-cols-[11rem_minmax(0,1fr)] gap-8 py-3"
          >
            <div className="py-2">
              <h3
                className={`font-display text-[1.375rem] leading-8 ${
                  giorno.giorno === next?.giorno ? "text-accent" : "text-foreground"
                }`}
              >
                {localizeGiorno(giorno.giorno, locale)}
              </h3>
              {giorno.giorno === today && <TodayBadge label={labels.oggi} />}
            </div>
            {rows(giorno)}
          </section>
        ))}
      </div>
    </div>
  );
}

function TodayBadge({ label }: { label: string }) {
  return <span className="rubric">{label}</span>;
}

/** Una celebrazione: nome, puntini di guida, orario. La prossima è in minio. */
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
    <li className="py-2">
      <div className={`flex items-baseline gap-3 text-[1.1875rem] leading-8 ${isNext ? "text-accent" : "text-foreground"}`}>
        <p className="min-w-0">
          {isNext && <CopticCross className="me-2 inline-block h-3.5 w-3.5 align-[-0.05em]" />}
          {cel.tipo}
        </p>
        <span className="leader" aria-hidden />
        <time className="shrink-0 tabular-nums">{cel.orario}</time>
      </div>
      {isNext && <p className="rubric block">{nextLabel}</p>}
      {cel.note && <p className="text-base text-muted">{cel.note}</p>}
    </li>
  );
}
