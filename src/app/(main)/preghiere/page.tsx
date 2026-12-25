import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Download } from "lucide-react";
import { getPreghiere } from "@/lib/db";
import PreghieraExpand from "@/components/PreghieraExpand";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import { isGDriveUrl, toGDrivePreviewUrl } from "@/lib/gdrive";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";
import { cifre } from "@/lib/cifre";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("preghiere", "titolo", "sottotitolo", "/preghiere");
}

export default async function PreghierePage() {
  const [t, locale, preghiere] = await Promise.all([
    getTranslations("preghiere"),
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

  // Una sezione per categoria, nell'ordine in cui compaiono.
  const categorie = [...new Set(preghiere.map((p) => p.categoria))].map((nome, i) => ({
    id: `categoria-${i + 1}`,
    nome: localizeCategoria(nome),
    preghiere: preghiere.filter((p) => p.categoria === nome),
  }));

  const content = (
    <div>
      <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />

      {preghiere.length === 0 && <p className="empty-state mt-6">{t("statoVuoto")}</p>}

      <div className="gap-x-12 pt-4 lg:grid lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:pt-8">
        {categorie.length > 1 && (
          <nav
            aria-label={t("categorie")}
            className="lg:sticky lg:top-[calc(var(--topbar-height)+1.5rem)] lg:self-start"
          >
            <ul className="flex flex-wrap gap-x-5 lg:block lg:divide-y lg:divide-border lg:border-y lg:border-border">
              {categorie.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="btn-link min-h-11">
                    {c.nome}
                    <span className="text-muted no-underline">({cifre(c.preghiere.length, locale)})</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className={categorie.length > 1 ? "space-y-8 max-lg:mt-4" : "lg:col-span-2"}>
          {categorie.map((c) => (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-t`} className="scroll-mt-20">
              <h2 id={`${c.id}-t`} className="section-title border-b-2 border-tono pb-1.5">
                {c.nome}
              </h2>
              <ul className="divide-y divide-border">
                {c.preghiere.map((preghiera) => (
                  <li key={preghiera.id} className="py-4">
                    {/* Su telefono il pulsante PDF va sotto al titolo: affiancato lo schiacciava in una colonna di poche lettere. */}
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        <h3 className="font-display text-voce text-foreground">
                          <Testo>{preghiera.titolo}</Testo>
                        </h3>
                        {preghiera.descrizione ? (
                          <p className="max-w-[66ch] text-base text-muted">
                            <Testo>{preghiera.descrizione}</Testo>
                          </p>
                        ) : null}
                      </div>

                      {preghiera.urlPDF ? (
                        <a
                          href={isGDriveUrl(preghiera.urlPDF) ? toGDrivePreviewUrl(preghiera.urlPDF) : preghiera.urlPDF}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary shrink-0 px-4"
                        >
                          <Download className="h-4 w-4" aria-hidden />
                          {t("scaricaPDF")}
                        </a>
                      ) : null}
                    </div>

                    {preghiera.testoInline ? (
                      <PreghieraExpand testo={preghiera.testoInline} labelRead={t("leggiTesto")} />
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <SectionVisibilityGate sectionId="preghiere" title={t("titolo")}>
      {content}
    </SectionVisibilityGate>
  );
}
