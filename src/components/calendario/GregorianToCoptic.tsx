"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { jdnToGregorian, type YMD } from "@/lib/calendario/jdn";
import { gregorianDateToCoptic, type GregorianToCopticResult } from "./convert";
import { formatCoptic, formatGregorian, parseDateInput } from "./format";

interface Props {
  locale: string;
  onShow: (date: YMD) => void;
}

type Problem = "empty" | "invalid";

/**
 * Da data gregoriana a data copta. Controllo alla conferma (mai mentre si
 * digita) e il pulsante resta sempre attivo: se manca la data, l'errore
 * compare accanto al campo e si toglie appena si corregge.
 */
export default function GregorianToCoptic({ locale, onShow }: Props) {
  const t = useTranslations("calendario");
  const id = useId();
  const [value, setValue] = useState("");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [result, setResult] = useState<GregorianToCopticResult | null>(null);

  function convert(e: React.FormEvent) {
    e.preventDefault();
    const date = parseDateInput(value);
    if (!date) {
      setResult(null);
      setProblem("empty");
      return;
    }
    const res = gregorianDateToCoptic(date);
    if (res === "invalid") {
      setResult(null);
      setProblem("invalid");
      return;
    }
    setProblem(null);
    setResult(res);
  }

  const era = t("annoMartiri");

  return (
    <>
      <form onSubmit={convert} className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end" noValidate>
        <div>
          <label htmlFor={`${id}-date`} className="text-foreground/75 mb-1.5 block text-sm font-medium">
            {t("inversa.dataGregoriana")}
          </label>
          <input
            id={`${id}-date`}
            type="date"
            className="input-field"
            value={value}
            min="0001-01-01"
            max="9999-12-31"
            aria-invalid={problem ? true : undefined}
            aria-describedby={problem ? `${id}-err` : undefined}
            onChange={(e) => {
              setValue(e.target.value);
              if (problem) setProblem(null);
            }}
          />
        </div>
        <button type="submit" className="btn-secondary">
          {t("inversa.calcola")}
        </button>
      </form>

      <div aria-live="polite" className="mt-3 text-[0.9375rem]">
        {problem && (
          <p id={`${id}-err`} className="text-danger">
            {problem === "empty" ? t("inversa.dataVuota") : t("inversa.dataNonValida")}
          </p>
        )}
        {result && (
          <div className="space-y-2">
            <p className="text-foreground">
              {t("inversa.risultatoGregoriano", {
                gregoriano: formatGregorian(result.gregorian, locale),
                copto: formatCoptic(result.coptic, locale, era),
              })}
            </p>
            <p className="text-foreground/60">
              {t("inversa.vigilia", {
                vigilia: formatGregorian(jdnToGregorian(result.jdn - 1), locale),
              })}
            </p>
            <button type="button" className="btn-link" onClick={() => onShow(result.gregorian)}>
              {t("inversa.mostra")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
