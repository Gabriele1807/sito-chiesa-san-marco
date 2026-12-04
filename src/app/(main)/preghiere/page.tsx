import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Download, HandHeart } from "lucide-react";
import { CopticCross } from "@/components/ornament/Ornament";
import { getPreghiere } from "@/lib/db";
import PreghieraExpand from "@/components/PreghieraExpand";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import { isGDriveUrl, toGDrivePreviewUrl } from "@/lib/gdrive";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionHeading from "@/components/ornament/SectionHeading";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("preghiere", "titolo", "sottotitolo", "/preghiere");
}

export default async function PreghierePage() {
  const [t, tRichieste, locale, preghiere] = await Promise.all([
    getTranslations("preghiere"),
    getTranslations("richiestePreghiera"),
    getLocale(),
    getPreghiere(),
  ]);

  function localizeCategoria(categoria: string) {
    if (locale !== "ar") return categoria;

    const categoryMap: Record<string, string> = {
      "Preghiere fondamentali": "صلوات أساسية",
      Agpeya: "الأجبية",
      "Preghiere liturgiche": "صلوات ليتورجية",
      "Preghiere mariane": "صلوات مريمية",
      Altro: "متفرقات",
    };

    return categoryMap[categoria] ?? categoria;
  }

  const content = (
    <div className="space-y-8">
      <div>
        <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />
      </div>

      <section className="space-y-5">
        <h2 className="sr-only">{t("sezionePreghiereTitolo")}</h2>
        <div className="divide-y divide-foreground/10 border-y border-foreground/15">
          {preghiere.map((preghiera) => {
            return (
            <article
              key={preghiera.id}
              className="py-5 sm:px-2"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <CopticCross className="mt-1.5 h-4 w-4 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  {/* Su telefono il pulsante PDF va sotto al titolo: affiancato lo schiacciava in una colonna di poche lettere. */}
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <span className="rubric text-sm">
                        {localizeCategoria(preghiera.categoria)}
                      </span>
                      <h3 className="mt-0.5 font-display text-[1.375rem] leading-snug text-foreground">
                        {preghiera.titolo}
                      </h3>
                      {preghiera.descrizione ? (
                        <p className="mt-1 text-[0.9375rem] text-foreground/65">{preghiera.descrizione}</p>
                      ) : null}
                    </div>

                    {preghiera.urlPDF ? (
                      <a
                        href={isGDriveUrl(preghiera.urlPDF) ? toGDrivePreviewUrl(preghiera.urlPDF) : preghiera.urlPDF}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary shrink-0 gap-1.5 px-3"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {t("scaricaPDF")}
                      </a>
                    ) : null}
                  </div>

                  {preghiera.testoInline ? (
                    <PreghieraExpand testo={preghiera.testoInline} labelRead={t("leggiTesto")} />
                  ) : null}
                </div>
              </div>
            </article>
            );
          })}

          {preghiere.length === 0 && (
            <div className="empty-state">{t("statoVuoto")}</div>
          )}
        </div>
      </section>

      <aside className="flex flex-col items-start gap-4 border-b border-foreground/15 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-3 font-display text-lg text-foreground">
          <HandHeart className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          {tRichieste("ctaTesto")}
        </p>
        <Link href="/richieste-preghiera" className="btn-primary">
          {tRichieste("cta")}
        </Link>
      </aside>
    </div>
  );

  return (
    <SectionVisibilityGate sectionId="preghiere" title={t("titolo")}>
      {content}
    </SectionVisibilityGate>
  );
}
