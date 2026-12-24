import type { ReactNode } from "react";
import { Testata } from "./Ornament";

/**
 * Titolo di pagina (h1): testata ornamentale, titolo centrato, rubrica e
 * spiegazione sotto. Nelle pagine di servizio (password, iscrizioni) la
 * testata si toglie con `testata={false}`.
 *
 * Titolo di sezione (h2, h3): in minio a inizio riga, con la rubrica o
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
  className = "",
}: {
  id?: string;
  title: ReactNode;
  rubric?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  testata?: boolean;
  className?: string;
}) {
  if (Tag === "h1") {
    return (
      <header className={`text-center ${className}`}>
        {testata && <Testata className="mb-3 sm:mb-4" />}
        <h1 id={id} className="font-display text-[2rem] leading-[1.15] text-foreground rtl:leading-[1.5] sm:text-[2.625rem]">
          {title}
        </h1>
        {rubric && <p className="rubric mt-1 justify-center">{rubric}</p>}
        {description && <p className="mx-auto mt-2 max-w-[62ch] text-base text-muted">{description}</p>}
        {action && <div className="mt-3">{action}</div>}
      </header>
    );
  }
  return (
    <header className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border pb-2.5">
        <Tag id={id} className="section-title">
          {title}
        </Tag>
        {(rubric || action) && (
          <div className="flex items-baseline gap-4">
            {rubric && <p className="rubric">{rubric}</p>}
            {action}
          </div>
        )}
      </div>
      {description && <p className="mt-3 max-w-[62ch] text-base text-muted">{description}</p>}
    </header>
  );
}
