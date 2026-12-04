import Link from "next/link";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalDocumentCopy {
  eyebrow: string;
  title: string;
  updatedLabel: string;
  intro: string;
  tocTitle: string;
  sections: LegalSection[];
  languageNotice?: string;
  related: { href: string; label: string };
}

/** Layout condiviso delle pagine Privacy e Termini (testi IT/AR passati dalla pagina). */
export default function LegalDocument({
  copy,
  updatedAt,
  locale,
}: {
  copy: LegalDocumentCopy;
  updatedAt: string;
  locale: string;
}) {
  // Il layout radice imposta già dir in base alla lingua; il dir esplicito resta per i testi lunghi in
  // arabo serve la direzione nativa, altrimenti numerazione e punteggiatura
  // finiscono sul lato sbagliato della riga.
  return (
    <div className="space-y-8" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <header>
        <div className="border-foreground/15 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b pb-2.5">
          <h1 className="font-display text-foreground text-[2rem] leading-[1.1] font-medium sm:text-[2.75rem]">{copy.title}</h1>
          <p className="rubric">{copy.eyebrow}</p>
        </div>
        <div>
          <p className="text-foreground/60 mt-2 text-sm">
            {copy.updatedLabel}: <time dateTime={updatedAt}>{updatedAt}</time>
          </p>
          <p className="text-foreground/75 mt-4 max-w-[56ch] text-pretty text-base leading-relaxed">
            {copy.intro}
          </p>
        </div>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
        <nav
          aria-label={copy.tocTitle}
          className="border-foreground/15 border-y py-4 text-[0.9375rem] lg:sticky lg:top-[calc(var(--topbar-height)+1rem)]"
        >
          <p className="rubric mb-3 text-sm">
            {copy.tocTitle}
          </p>
          <ol className="space-y-0.5 lg:space-y-2">
            {copy.sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-foreground/70 hover:text-accent focus-visible:ring-gold/40 block rounded py-2 focus-visible:ring-2 focus-visible:outline-none lg:py-0"
                >
                  {index + 1}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-3xl space-y-8">
          {copy.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-[calc(var(--topbar-height)+1rem)]"
            >
              <h2 className="font-display text-foreground text-xl">
                {index + 1}. {section.title}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="text-foreground/75 mt-3 max-w-[56ch] text-pretty text-[0.9375rem] leading-relaxed sm:text-base">
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className="text-foreground/75 marker:text-accent mt-3 max-w-[56ch] text-pretty list-disc space-y-2 ps-5 text-[0.9375rem] leading-relaxed sm:text-base">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {copy.languageNotice && (
            <p className="border-accent/40 text-foreground/60 border-s-2 ps-4 text-xs leading-relaxed">
              {copy.languageNotice}
            </p>
          )}

          <Link href={copy.related.href} className="btn-secondary inline-flex">
            {copy.related.label}
          </Link>
        </article>
      </div>
    </div>
  );
}
