"use client";

import { useLocale } from "next-intl";
import type { OrarioSettimanale } from "@/types";
import { getNextCelebration, localizeGiorno } from "@/lib/next-celebration";
import { useMinuteClock } from "./useMinuteClock";

interface NextCelebrationCardProps {
  orari: OrarioSettimanale[];
  title: string;
  emptyLabel: string;
}

export default function NextCelebrationCard({ orari, title, emptyLabel }: NextCelebrationCardProps) {
  const locale = useLocale();
  // Calcolata solo nel browser, con l'ora del dispositivo (vedi useMinuteClock).
  const now = useMinuteClock();
  const celebration = now ? getNextCelebration(orari, now) : null;

  const description = !now
    ? "\u00a0"
    : celebration
    ? `${localizeGiorno(celebration.giorno, locale)} · ${celebration.tipo} – ${celebration.orario}`
    : emptyLabel;

  return (
    <div className="flex min-h-[7rem] flex-col justify-center px-1 py-5 sm:justify-start sm:ps-8 sm:pt-4">
      <h2 className="rubric">{title}</h2>
      <p className="font-display mt-1 text-[1.375rem] leading-snug text-foreground sm:text-[1.5rem]">{description}</p>
    </div>
  );
}
