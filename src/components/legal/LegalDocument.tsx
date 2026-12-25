import Link from "next/link";
import SectionHeading from "@/components/ornament/SectionHeading";
import { cifre } from "@/lib/cifre";
import { formattaDataEvento } from "@/lib/events/date";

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
    <div dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <SectionHeading as="h1" title={copy.title} rubric={copy.eyebrow} />

      <div className="grid items-start gap-x-10 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,50rem)]">
        <nav
          aria-label={copy.tocTitle}
          className="mt-4 text-base sm:mt-6 lg:sticky lg:top-[calc(var(--topbar-height)+1rem)] lg:max-h-[calc(100dvh-var(--topbar-height)-2rem)] lg:overflow-y-auto"
        >
          <h2 className="rubric">{copy.tocTitle}</h2>
          <ol className="divide-y divide-border border-y border-border">
            {copy.sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex min-h-11 items-center gap-2 py-2 text-foreground hover:text-accent hover:underline"
                >
                  <span className="min-w-6 text-muted tabular-nums">{cifre(index + 1, locale)}.</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="foglio mt-6 pt-6 pb-10 sm:px-10 sm:pt-8">
          <p className="text-base text-muted">
            {copy.updatedLabel}: <time dateTime={updatedAt}>{formattaDataEvento(updatedAt, locale, { day: "numeric", month: "long", year: "numeric" })}</time>
          </p>
          <p className="font-text mt-3 max-w-[66ch] text-foreground">{copy.intro}</p>
          {copy.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="mt-9 scroll-mt-[calc(var(--topbar-height)+1rem)]"
            >
              <h2 className="section-title">
                {cifre(index + 1, locale)}. {section.title}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 max-w-[68ch] text-base text-foreground [overflow-wrap:anywhere]">
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className="mt-3 max-w-[68ch] list-disc space-y-2 ps-5 text-base text-foreground [overflow-wrap:anywhere] marker:text-accent">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {copy.languageNotice && (
            <p className="velo mt-9 rounded-page px-4 py-3 text-base text-foreground">{copy.languageNotice}</p>
          )}

          <Link href={copy.related.href} className="btn-secondary mt-8">
            {copy.related.label}
          </Link>
        </article>
      </div>
    </div>
  );
}
