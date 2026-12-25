"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CopticCross } from "@/components/ornament/Ornament";
import { useLocale } from "next-intl";
import type { OrarioSettimanale } from "@/types";
import {
  GIORNI_IT,
  getNextCelebration,
  localizeGiorno,
  oraDellaChiesa,
  ordinaPerOrario,
  separaOrario,
  shortGiorno,
} from "@/lib/next-celebration";
import { cifre } from "@/lib/cifre";
import Testo from "@/components/Testo";
import { useMinuteClock } from "./useMinuteClock";

interface OrariTableProps {
  orari: OrarioSettimanale[];
  /** Ora del server, in millisecondi: "oggi" e "prossima" ci sono già nel primo HTML. */
  adesso: number;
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
 * Orari settimanali, da consultare: in ogni riga prima l'ora, poi il nome, e
 * sotto le note.
 *
 * Colonna stretta (telefono, tablet): fila di giorni a schede e sotto solo le
 * celebrazioni del giorno scelto, che si apre sul giorno della prossima
 * celebrazione; nome del giorno breve ("Mer") o intero da @lg.
 * Colonna larga (@xl, da 576px): tutta la settimana, un giorno per riga.
 *
 * Giorni senza celebrazioni non compaiono. Prossima celebrazione e "Oggi"
 * seguono l'ora di Milano.
 */
export default function OrariTable({ orari, adesso, labels }: OrariTableProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const now = useMinuteClock() ?? new Date(adesso);
  const [picked, setPicked] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Una riga senza nome né orario (lasciata vuota nell'admin) non si mostra.
  const giorni = useMemo(
    () =>
      orari
        .map((g) => ({
          ...g,
          celebrazioni: ordinaPerOrario(
            g.celebrazioni.filter((c) => c.tipo?.trim() || c.orario?.trim()).map((c) => ({ ...c, orario: c.orario ?? "" }))
          ),
        }))
        .filter((g) => g.celebrazioni.length > 0),
    [orari]
  );
  const next = getNextCelebration(giorni, now);
  const nextKey = next ? `${next.giorno}__${next.tipo}__${next.orario}` : null;
  const today = GIORNI_IT[oraDellaChiesa(now).giorno];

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
    <ul className="min-w-0 divide-y divide-border">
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
    // schermo. Stretta: schede (nome breve, poi intero da @lg). Larga (@xl):
    // tutta la settimana, un giorno per riga.
    <div dir={isAr ? "rtl" : "ltr"} className="@container">
      <div className="@xl:hidden">
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="flex gap-1 overflow-x-auto [scrollbar-width:none]"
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
                className={`flex min-h-12 min-w-11 flex-1 flex-col items-center justify-center rounded-command border px-1 text-base transition-colors focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
                  isSelected
                    ? "border-tono bg-tono-velo text-tono underline decoration-2 underline-offset-4"
                    : "border-control bg-surface text-foreground hover:border-foreground"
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
                  className={`mt-1 h-1.5 w-1.5 rotate-45 ${hasNext ? "bg-tono" : "bg-transparent"}`}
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
          <div className="mb-1 flex items-baseline gap-3">
            <h3 className="font-display text-voce text-foreground">
              {localizeGiorno(selected.giorno, locale)}
            </h3>
            {selected.giorno === today && <TodayBadge label={labels.oggi} />}
          </div>
          {rows(selected)}
        </div>
      </div>

      {/* ── Colonna larga: settimana intera, un giorno per riga ── */}
      <div className="hidden divide-y divide-border @xl:block">
        {giorni.map((giorno) => (
          <section
            key={giorno.giorno}
            aria-label={localizeGiorno(giorno.giorno, locale)}
            className="grid grid-cols-[7rem_minmax(0,1fr)] gap-5 rtl:grid-cols-[8rem_minmax(0,1fr)] max-[18rem]:grid-cols-1 rtl:max-[18rem]:grid-cols-1 py-1.5"
          >
            <div className="py-2">
              <h3 className="font-display text-voce text-foreground">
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
  return <span className="text-base font-bold text-tono">{label}</span>;
}

/** Una celebrazione: ora, nome, note. La prossima è su un velo di indaco. */
function CelebrationRow({
  cel,
  isNext,
  nextLabel,
}: {
  cel: Celebrazione;
  isNext: boolean;
  nextLabel: string;
}) {
  const locale = useLocale();
  const orario = separaOrario(cel.orario);
  return (
    <li
      className={`grid grid-cols-[8.75rem_minmax(0,1fr)] items-baseline gap-x-4 py-2.5 rtl:grid-cols-[11rem_minmax(0,1fr)] max-[18rem]:grid-cols-1 rtl:max-[18rem]:grid-cols-1 ${
        isNext ? "-mx-3 bg-tono-velo px-3" : ""
      }`}
    >
      <p className={orario ? "whitespace-nowrap text-voce tabular-nums text-tono" : "text-base text-tono"}>
        {orario
          ? cifre([orario.inizio, orario.fine].filter(Boolean).join(" – "), locale)
          : cifre(cel.orario, locale)}
      </p>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="text-voce text-foreground">
          {isNext && <CopticCross className="me-2 inline-block h-3.5 w-3.5 align-[-0.05em] text-tono" />}
          <Testo>{cel.tipo}</Testo>
        </p>
        {isNext && <p className="text-base font-bold text-tono">{nextLabel}</p>}
        {cel.note && (
          <p className="text-base text-muted">
            <Testo>{cel.note}</Testo>
          </p>
        )}
      </div>
    </li>
  );
}
