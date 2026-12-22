"use client";

import { useLocale, useTranslations } from "next-intl";
import { BookOpen, Loader2 } from "lucide-react";
import {
  READING_IDS,
  type DayContent,
  type DayContentBundle,
  type LocalizedText,
} from "@/lib/calendario/content";
import { localized } from "./format";

interface Section {
  id: string;
  label: string;
  text: string;
}

/** Unisce i livelli (fisso, mobile, stagionale) in un elenco di sezioni nell'ordine liturgico. */
function sectionsOf(bundle: DayContentBundle, locale: string, label: (k: string) => string) {
  const levels = [bundle.movable, bundle.seasonal, bundle.fixed].filter(Boolean) as DayContent[];
  const pick = (get: (c: DayContent) => LocalizedText | undefined) =>
    levels
      .map((c) => localized(get(c), locale))
      .filter(Boolean)
      .join("\n\n");

  const sections: Section[] = [];
  const push = (id: string, text: string) => {
    if (text) sections.push({ id, label: label(id), text });
  };
  push(
    "sinassario",
    pick((c) => c.sinassario)
  );
  for (const id of READING_IDS)
    push(
      id,
      pick((c) => c.letture?.[id])
    );
  push(
    "note",
    pick((c) => c.note)
  );
  return sections;
}

export default function DayReadings({
  bundle,
  loading,
  hideWhenEmpty = false,
}: {
  bundle: DayContentBundle | null;
  loading?: boolean;
  /** Senza contenuti non mostra nulla: le letture del giorno sono già nell'elenco del Katamares. */
  hideWhenEmpty?: boolean;
}) {
  const t = useTranslations("calendario.letture");
  const locale = useLocale();

  if (hideWhenEmpty && (loading || !bundle?.available)) return null;

  if (loading) {
    return (
      <div className="empty-state flex items-center justify-center gap-2" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        {t("caricamento")}
      </div>
    );
  }

  const sections = bundle?.available ? sectionsOf(bundle, locale, (k) => t(k)) : [];

  if (sections.length === 0) {
    if (hideWhenEmpty) return null;
    return (
      <div className="empty-state border-t-0">
        <BookOpen className="text-accent/70 mx-auto mb-3 h-7 w-7" aria-hidden />
        <p className="font-display text-foreground text-xl">{t("inArrivo")}</p>
        <p className="mt-1">{t("inArrivoSpiega")}</p>
      </div>
    );
  }

  return (
    <div className="divide-foreground/10 divide-y">
      {sections.map((s) => (
        <section key={s.id} className="py-5 first:pt-1">
          <h3 className="rubric text-base">{s.label}</h3>
          <p className="font-text text-foreground/90 mt-2 max-w-[68ch] text-[1.0625rem] leading-[1.7] whitespace-pre-line">
            {s.text}
          </p>
        </section>
      ))}
    </div>
  );
}
