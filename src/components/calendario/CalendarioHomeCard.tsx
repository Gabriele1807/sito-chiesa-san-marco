"use client";

import Link from "next/link";
import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { copticToday, nextLocalMidnight } from "@/lib/calendario/today";
import { useSectionAccess } from "@/components/useSectionAccess";
import { useLiveClock, type ClockSnapshot } from "./useLiveClock";
import { formatCoptic } from "./format";

/** Id della sezione in `section_visibility` (come in sidebar/nav-config.ts). */
const SECTION_ID = "calendario";

/**
 * Altezza fissa in ogni stato (caricamento, visibile, nascosta): la card è
 * nell'hero e non deve spostare ciò che sta sotto.
 */
const SLOT = "h-[9.5rem]";
/** Voce della "prima pagina" della home: niente riquadro, solo carta. */
const FRAME = "";

/** "30 Baba 1743 A.M." del giorno civile, o null se il calcolo non riesce. */
function todayLabel(clock: ClockSnapshot, locale: string, era: string): string | null {
  try {
    return formatCoptic(copticToday(clock.now, clock.timeZone).coptic, locale, era);
  } catch {
    return null;
  }
}

/**
 * Collegamento compatto al calendario copto, con la data copta di oggi.
 * La data è calcolata solo nel browser (sul server c'è lo scheletro) e non
 * dipende dal database; l'orologio programma un solo timer, a mezzanotte.
 */
export default function CalendarioHomeCard() {
  const t = useTranslations("calendario");
  const locale = useLocale();
  const id = useId();
  const access = useSectionAccess(SECTION_ID);
  const clock = useLiveClock(true, nextLocalMidnight);

  if (access === null) {
    return (
      <div className={`${SLOT} ${FRAME} flex flex-col justify-center gap-2.5 px-1 sm:ps-0 sm:pe-6`} aria-hidden>
        <div className="bg-surface-2 h-3.5 w-28 animate-pulse" />
        <div className="bg-surface-2 h-7 w-52 animate-pulse" />
        <div className="bg-surface-2 h-3 w-40 animate-pulse" />
      </div>
    );
  }

  // Sezione nascosta dalle impostazioni: si tiene lo spazio, senza contenuto.
  if (access !== "full") return <div className={SLOT} aria-hidden />;

  const today = clock ? todayLabel(clock, locale, t("annoMartiri")) : undefined;

  return (
    <div
      className={`${SLOT} ${FRAME} group relative flex items-start gap-4 pt-4 px-1 transition-colors sm:ps-0 sm:pe-6`}
    >
      <div className="min-w-0 flex-1">
        <h2 className="rubric">
          <Link
            href="/calendario"
            aria-describedby={`${id}-desc`}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-gold"
          >
            {t("home.titolo")}
          </Link>
        </h2>
        <div id={`${id}-desc`}>
          {today === undefined ? (
            <div className="bg-surface-2 mt-2 h-7 w-52 animate-pulse" aria-hidden />
          ) : (
            today && (
              <p className="font-display text-foreground mt-1 truncate text-[1.375rem] leading-tight rtl:leading-normal min-[390px]:text-[1.5rem] sm:text-[1.75rem]">
                {t("home.oggi", { data: today })}
              </p>
            )
          )}
          <p className="text-muted mt-1 truncate text-sm">{t("home.descrizione")}</p>
        </div>
        {/* Secondo collegamento sopra il link "esteso" della card. */}
        <Link
          href="/calendario#feste"
          className="text-link relative z-10 mt-2 inline-flex min-h-8 items-center gap-1 text-sm underline underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {t("festeAnno.titolo")}
          <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>
      <ArrowRight
        className="text-accent h-5 w-5 shrink-0 self-center transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
        aria-hidden
      />
    </div>
  );
}
