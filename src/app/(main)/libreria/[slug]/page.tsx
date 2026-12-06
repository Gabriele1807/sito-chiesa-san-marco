import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildDetailMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";
import { getTestoSacroBySlug, getIcone } from "@/lib/db";
import { BookOpen, Download, User, FileText } from "lucide-react";
import { toGDriveImageUrl, toGDrivePreviewUrl, toGDriveDownloadUrl, isGDriveUrl } from "@/lib/gdrive";
import BackLink from "@/components/BackLink";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import RelatedResourceCard from "@/components/RelatedResourceCard";
import ConsentGate from "@/components/consent/ConsentGate";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const testo = await getTestoSacroBySlug(slug);
  if (!testo) return { title: "Testo non trovato", robots: { index: false } };
  return buildDetailMetadata(testo.titolo, testo.descrizione, `/libreria/${slug}`);
}

export default async function TestoSacroDetailPage({ params }: Props) {
  const { slug } = await params;
  const [t, testo, allIcone] = await Promise.all([
    getTranslations("libreria"),
    getTestoSacroBySlug(slug),
    getIcone(),
  ]);

  if (!testo) notFound();

  const iconeCorrelate = allIcone.filter((i) => testo.iconeCorrelate.includes(i.id));

  // Stessa visibilità della pagina elenco: una sezione nascosta o «in arrivo»
  // non deve essere raggiungibile aprendo direttamente il link di dettaglio.
  return (
    <SectionVisibilityGate sectionId="libreria" title={t("titolo")}>
    <div className="space-y-10">
      {/* FIX [22] — Back navigation link */}
      <BackLink href="/libreria" label={t("tornaLibreria")} />

      {/* Header */}
      <div className="page-panel p-5 sm:p-8">
        <div className="flex flex-col gap-8 md:flex-row">
          {/* Cover */}
          <div className="w-full md:w-56 h-64 bg-surface-alt border border-border flex items-center justify-center shrink-0 overflow-hidden">
            {testo.copertina ? (
              <img
                src={toGDriveImageUrl(testo.copertina)}
                alt={testo.titolo}
                className="w-full h-full object-cover"
              />
            ) : (
              <BookOpen className="h-16 w-16 text-foreground/25" aria-hidden />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <div>
              <span className="rubric">{testo.tipo}</span>
              <h1 className="font-display text-foreground mt-1 text-4xl leading-tight font-medium">{testo.titolo}</h1>
            </div>

            <div className="flex items-center gap-2 text-foreground/70">
              <User className="text-accent h-4 w-4" aria-hidden />
              <span className="text-sm">{t("autore")}: {testo.autore}</span>
            </div>

            <p className="text-foreground/70 leading-relaxed">{testo.descrizione}</p>

            <div className="flex flex-wrap gap-3 pt-2">
              {testo.urlPDF && (
                <>
                  <a
                    href={isGDriveUrl(testo.urlPDF) ? toGDrivePreviewUrl(testo.urlPDF) : testo.urlPDF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <FileText className="w-4 h-4" />
                    {t("leggiOnline")}
                  </a>
                  <a
                    href={isGDriveUrl(testo.urlPDF) ? toGDriveDownloadUrl(testo.urlPDF) : testo.urlPDF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <Download className="w-4 h-4" />
                    {t("scaricaPDF")}
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PDF Viewer */}
      {testo.urlPDF && (
        <section className="page-panel overflow-hidden">
          <div className="border-border bg-surface-alt flex items-center gap-2 border-b px-5 py-3">
            <FileText className="text-accent h-4 w-4" aria-hidden />
            <span className="text-foreground/70 text-sm">PDF</span>
          </div>
          <div className="aspect-[3/4] max-h-[700px]">
            {/* Il visualizzatore è di Google Drive: si carica solo con il consenso. */}
            <ConsentGate
              service="Google Drive"
              href={isGDriveUrl(testo.urlPDF) ? toGDrivePreviewUrl(testo.urlPDF) : testo.urlPDF}
            >
              <iframe
                src={isGDriveUrl(testo.urlPDF) ? toGDrivePreviewUrl(testo.urlPDF) : testo.urlPDF}
                className="w-full h-full border-0"
                allow="autoplay"
                title={testo.titolo}
              />
            </ConsentGate>
          </div>
        </section>
      )}

      {/* Related icons */}
      {iconeCorrelate.length > 0 && (
        <section>
          <h2 className="font-display text-foreground mb-4 text-2xl font-medium">{t("iconeCorrelate")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {iconeCorrelate.map((icona) => (
              <RelatedResourceCard
                key={icona.id}
                href={`/icone/${icona.slug}`}
                tag="Icona"
                tagColor="accent"
                title={icona.nomeSanto}
                subtitle={icona.posizione}
              />
            ))}
          </div>
        </section>
      )}
    </div>
    </SectionVisibilityGate>
  );
}
