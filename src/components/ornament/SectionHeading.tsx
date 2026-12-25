"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { eLettura } from "@/lib/sezioni";
import type { EmblemaId } from "./emblemi";
import { Emblema, Testata, TestataPiccola } from "./Ornament";

/**
 * Titolo di pagina (h1), dentro una fascia di tavolo da bordo a bordo.
 * Consultazione: emblema, titolo e una riga di spiegazione a inizio riga,
 * testata piccola in fondo (da 768px). Lettura: testata completa e titolo al
 * centro. Nelle pagine di servizio la testata si toglie con `testata={false}`.
 *
 * Titolo di sezione (h2, h3): nel colore della sezione, con la rubrica o
 * l'azione in fondo alla stessa riga e un filetto sotto.
 */
export default function SectionHeading({
  id,
  title,
  rubric,
  description,
  action,
  as: Tag = "h2",
  testata = true,
  emblema,
  className = "",
}: {
  id?: string;
  title: ReactNode;
  rubric?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  testata?: boolean;
  emblema?: EmblemaId;
  className?: string;
}) {
  const lettura = eLettura(usePathname());

  if (Tag === "h1" && lettura) {
    return (
      <header className={`fascia pt-5 pb-4 text-center sm:pt-7 sm:pb-6 ${className}`}>
        {testata && <Testata className="mb-3 max-w-[22rem] sm:max-w-[35rem]" />}
        <h1 id={id} className="font-display text-titolo text-foreground">
          {title}
        </h1>
        {rubric && <p className="rubric mt-0.5 justify-center">{rubric}</p>}
        {description && <p className="mx-auto mt-1.5 max-w-[62ch] text-base text-muted">{description}</p>}
        {action && <div className="mt-3">{action}</div>}
      </header>
    );
  }

  if (Tag === "h1") {
    return (
      <header className={`fascia flex items-center justify-between gap-6 pt-4 pb-4 sm:pt-6 sm:pb-6 ${className}`}>
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          {emblema && <Emblema id={emblema} className="cede-al-testo h-11 w-11 sm:h-16 sm:w-16" />}
          <div className="min-w-0">
            <h1 id={id} className="font-display text-titolo text-foreground">
              {title}
            </h1>
            {description ? (
              <p className="mt-1 max-w-[62ch] text-base text-muted">{description}</p>
            ) : (
              rubric && <p className="mt-0.5 text-base text-muted">{rubric}</p>
            )}
            {action && <div className="mt-3">{action}</div>}
          </div>
        </div>
        {testata && <TestataPiccola className="hidden shrink-0 md:block md:w-[13rem] xl:w-[18.75rem]" />}
      </header>
    );
  }

  return (
    <header className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-tono pb-1.5">
        <Tag id={id} className="section-title">
          {title}
        </Tag>
        {(rubric || action) && (
          <div className="flex items-baseline gap-4">
            {rubric && <p className="text-base text-muted">{rubric}</p>}
            {action}
          </div>
        )}
      </div>
      {description && <p className="mt-2 max-w-[62ch] text-base text-muted">{description}</p>}
    </header>
  );
}
