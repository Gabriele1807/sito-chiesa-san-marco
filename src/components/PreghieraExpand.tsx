"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, ChevronUp } from "lucide-react";
import { linguaTesto } from "@/lib/lingua-testo";

interface Props {
  testo: string;
  labelRead: string;
}

export default function PreghieraExpand({ testo, labelRead }: Props) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const t = useTranslations("preghiere");
  const comando = useRef<HTMLButtonElement>(null);

  // Dal fondo di un testo lungo: si torna al titolo della preghiera appena letta.
  function chiudiDalFondo() {
    setExpanded(false);
    requestAnimationFrame(() => {
      comando.current?.scrollIntoView({ block: "center" });
      comando.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="mt-3">
      <button
        ref={comando}
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
        className="btn-secondary px-4"
      >
        {expanded ? t("chiudiTesto") : labelRead}
        {expanded ? <ChevronUp className="w-4 h-4" aria-hidden /> : <ChevronDown className="w-4 h-4" aria-hidden />}
      </button>
      {expanded && (
        <div id={id} className="foglio mt-4 py-5 sm:px-8 sm:py-7">
          <p
            lang={linguaTesto(testo)}
            dir="auto"
            className="font-text mx-auto max-w-[66ch] text-foreground whitespace-pre-line [overflow-wrap:anywhere]"
          >
            {testo}
          </p>
          <div className="mx-auto mt-6 max-w-[66ch] border-t border-border pt-4">
            <button type="button" onClick={chiudiDalFondo} className="btn-secondary px-4">
              {t("chiudiTesto")}
              <ChevronUp className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
