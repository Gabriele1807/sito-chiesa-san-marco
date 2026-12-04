import type { ReactNode } from "react";

/**
 * Titolo di sezione come la testata di un libro: il titolo a inizio riga,
 * la rubrica (in rosso) in fondo alla stessa riga, un filetto sotto.
 * Sostituisce l'etichetta maiuscola sopra ogni titolo.
 */
export default function SectionHeading({
  id,
  title,
  rubric,
  description,
  action,
  as: Tag = "h2",
  className = "",
}: {
  id?: string;
  title: ReactNode;
  rubric?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const size =
    Tag === "h1" ? "text-[2rem] leading-[1.1] sm:text-[2.75rem]" : "text-[1.625rem] leading-tight sm:text-[2rem]";
  return (
    <header className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-foreground/15 pb-2.5">
        <Tag id={id} className={`font-display font-medium text-foreground ${size}`}>
          {title}
        </Tag>
        {(rubric || action) && (
          <div className="flex items-baseline gap-4">
            {rubric && <p className="rubric">{rubric}</p>}
            {action}
          </div>
        )}
      </div>
      {description && (
        <p className="mt-3 max-w-[60ch] text-pretty text-[0.9375rem] leading-relaxed text-foreground/70 sm:text-base">
          {description}
        </p>
      )}
    </header>
  );
}
