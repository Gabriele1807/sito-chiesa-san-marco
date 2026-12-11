"use client";

import { useTranslations } from "next-intl";
import { ChevronDown, Loader2 } from "lucide-react";
import type { KatamerosDay } from "@/lib/katameros/select";
import type { KatamerosReading, KatamerosSet } from "@/lib/katameros/types";

/** Testo di una lettura: numeri di versetto in apice; i Salmi mantengono le righe poetiche. */
function ReadingText({ reading, partialLabel }: { reading: KatamerosReading; partialLabel: string }) {
  const poetic = reading.kind === "salmo";
  return (
    <div
      className={`font-text text-foreground/90 max-w-[68ch] text-[1.0625rem] leading-[1.7] ${
        poetic ? "space-y-1.5" : ""
      }`}
    >
      {poetic ? (
        reading.verses.map((v) => (
          <p key={`${v.c}-${v.v}`} className="whitespace-pre-line">
            <VerseNumber verse={v.v} partial={v.partial} label={partialLabel} />
            {v.text}
            {v.partial ? " …" : ""}
          </p>
        ))
      ) : (
        <p>
          {reading.verses.map((v, i) => (
            <span key={`${v.c}-${v.v}`}>
              {i > 0 && reading.verses[i - 1].c !== v.c ? (
                <span className="text-accent/80 font-medium"> {v.c},</span>
              ) : null}
              <VerseNumber verse={v.v} partial={v.partial} label={partialLabel} />
              {v.text.replace(/\n/g, " ")}{" "}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

function VerseNumber({ verse, partial, label }: { verse: number; partial: boolean; label: string }) {
  return (
    <sup
      className={`text-accent/80 me-0.5 text-[0.7em] font-semibold ${partial ? "underline decoration-dotted" : ""}`}
      title={partial ? label : undefined}
    >
      {verse}
    </sup>
  );
}

export default function KatamerosReadings({
  day,
  data,
  loading,
}: {
  day: KatamerosDay | null;
  data: KatamerosSet | null;
  loading: boolean;
}) {
  const t = useTranslations("calendario.katameros");

  if (loading) {
    return (
      <div className="empty-state flex items-center justify-center gap-2" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        {t("caricamento")}
      </div>
    );
  }
  if (!day || !data || data.sections.length === 0) return null;

  const period =
    day.period === "domenica" && day.sunday
      ? t("periodo.domenica", { n: day.sunday })
      : day.period === "quaresima" && day.week
        ? t("periodo.quaresima", { n: day.week })
        : day.period === "cinquantina" && day.week
          ? t("periodo.cinquantina", { n: day.week })
          : null;

  return (
    <div className="space-y-6">
      {(period || day.feast) && (
        <p className="text-foreground/70 text-sm">
          {[day.feast ? t(`feste.${day.feast}`) : null, period].filter(Boolean).join(" · ")}
        </p>
      )}
      {data.sections.map((section) => (
        <section key={section.type} className="space-y-2">
          <h3 className="rubric text-base">{t(`sezioni.${section.type}`)}</h3>
          <div className="divide-foreground/10 border-foreground/10 divide-y border-y">
            {section.readings.map((reading, i) => (
              <details key={`${reading.kind}-${i}`} className="group py-3">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="text-foreground font-medium">{t(`tipi.${reading.kind}`)}</span>
                    <span className="text-foreground/60 ms-2 text-sm whitespace-nowrap" dir="ltr">
                      {reading.ref}
                    </span>
                  </span>
                  <ChevronDown
                    className="text-foreground/50 h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <div className="pt-3" lang="it" dir="ltr">
                  <ReadingText reading={reading} partialLabel={t("versettoParziale")} />
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
      <p className="text-foreground/55 text-xs">{t("fonte")}</p>
    </div>
  );
}
