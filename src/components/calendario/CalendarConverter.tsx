"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRightLeft } from "lucide-react";
import type { YMD } from "@/lib/calendario/jdn";
import TooltipIconButton from "@/components/TooltipIconButton";
import CopticToGregorian from "./CopticToGregorian";
import GregorianToCoptic from "./GregorianToCoptic";

type Direction = "copto" | "gregoriano";

interface Props {
  initialYear: number;
  locale: string;
  onShow: (date: YMD) => void;
}

/**
 * Conversione tra i due calendari, in entrambe le direzioni. Il pulsante
 * con le due frecce alterna la vista: da data copta a gregoriana (di
 * partenza) e da data gregoriana a copta. Le due viste restano montate e
 * quella non attiva è nascosta, così i valori inseriti non si perdono.
 */
export default function CalendarConverter({ initialYear, locale, onShow }: Props) {
  const t = useTranslations("calendario");
  const id = useId();
  const [from, setFrom] = useState<Direction>("copto");

  const toggle = () => setFrom((d) => (d === "copto" ? "gregoriano" : "copto"));
  const title = from === "copto" ? t("inversa.titolo") : t("inversa.titoloGregoriano");
  // Etichetta dell'azione: porta alla vista opposta a quella aperta.
  const actionLabel =
    from === "copto" ? t("inversa.convertiDaGregoriana") : t("inversa.convertiDaCopta");

  return (
    <section aria-labelledby={`${id}-title`} className="page-panel px-5 py-5 sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2
            id={`${id}-title`}
            aria-live="polite"
            className="font-display text-foreground text-[1.375rem] font-medium"
          >
            {title}
          </h2>
          <p className="text-foreground/60 mt-1 text-sm">{t("inversa.suggerimento")}</p>
        </div>
        <TooltipIconButton label={actionLabel} onClick={toggle}>
          <ArrowRightLeft className="text-accent h-5 w-5" aria-hidden />
        </TooltipIconButton>
      </div>

      <div hidden={from !== "copto"}>
        <CopticToGregorian initialYear={initialYear} locale={locale} onShow={onShow} />
      </div>
      <div hidden={from !== "gregoriano"}>
        <GregorianToCoptic locale={locale} onShow={onShow} />
      </div>
    </section>
  );
}
