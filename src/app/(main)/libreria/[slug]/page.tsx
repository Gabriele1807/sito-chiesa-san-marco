import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildDetailMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";
import { getTestoSacroBySlug, getIcone } from "@/lib/db";
import { Download, FileText } from "lucide-react";
import { toGDriveImageUrl, toGDrivePreviewUrl, toGDriveDownloadUrl, isGDriveUrl } from "@/lib/gdrive";
import BackLink from "@/components/BackLink";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import RelatedResourceCard from "@/components/RelatedResourceCard";
import ConsentGate from "@/components/consent/ConsentGate";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";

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
  const [t, tIcone, testo, allIcone] = await Promise.all([
    getTranslations("libreria"),
    getTranslations("icone"),
    getTestoSacroBySlug(slug),
    getIcone(),
  ]);

  if (!testo) notFound();

  const iconeCorrelate = allIcone.filter((i) => testo.iconeCorrelate.includes(i.id));

  // Stessa visibilità della pagina elenco: una sezione nascosta o «in arrivo»
  // non deve essere raggiungibile aprendo direttamente il link di dettaglio.
  return (
    <SectionVisibilityGate sectionId="libreria" title={t("titolo")}>
    <SectionHeading
      as="h1"
      title={<Testo>{testo.titolo}</Testo>}
      rubric={<Testo>{testo.tipo}</Testo>}
    />
    {/* FIX [22] — Back navigation link */}
    <div className="mt-3">
      <BackLink href="/libreria" label={t("tornaLibreria")} />
    </div>

    <div className="mt-2 grid items-start gap-x-10 gap-y-6 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="flex gap-4 lg:block">
        {testo.copertina && (
          <img
            src={toGDriveImageUrl(testo.copertina)}
            alt=""
            className="aspect-[3/4] w-28 shrink-0 self-start rounded-page border border-border bg-surface-alt object-cover lg:mb-4 lg:w-full"
          />
        )}
        <div className="min-w-0 flex-1 text-base">
          <p className="text-voce text-foreground [overflow-wrap:anywhere]">
            <Testo>{testo.autore}</Testo>
          </p>
          <p className="mt-1 max-w-[66ch] text-muted [overflow-wrap:anywhere]">
            <Testo>{testo.descrizione}</Testo>
          </p>
          {testo.urlPDF && (
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={isGDriveUrl(testo.urlPDF) ? toGDrivePreviewUrl(testo.urlPDF) : testo.urlPDF}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <FileText className="h-5 w-5" aria-hidden />
                {t("leggiOnline")}
              </a>
              <a
                href={isGDriveUrl(testo.urlPDF) ? toGDriveDownloadUrl(testo.urlPDF) : testo.urlPDF}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Download className="h-5 w-5" aria-hidden />
                {t("scaricaPDF")}
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0">
        {/* PDF Viewer */}
        {testo.urlPDF && (
          <div className="grid h-[min(80dvh,60rem)] min-h-80 w-full overflow-hidden rounded-page border border-control bg-surface-alt">
            {/* Il visualizzatore è di Google Drive: si carica solo con il consenso. */}
            <ConsentGate
              service="Google Drive"
              href={isGDriveUrl(testo.urlPDF) ? toGDrivePreviewUrl(testo.urlPDF) : testo.urlPDF}
            >
              <iframe
                src={isGDriveUrl(testo.urlPDF) ? toGDrivePreviewUrl(testo.urlPDF) : testo.urlPDF}
                className="h-full w-full border-0"
                allow="autoplay"
                title={testo.titolo}
              />
            </ConsentGate>
          </div>
        )}

        {/* Related icons */}
        {iconeCorrelate.length > 0 && (
          <section className="mt-8">
            <SectionHeading title={t("iconeCorrelate")} />
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {iconeCorrelate.map((icona) => (
                <RelatedResourceCard
                  key={icona.id}
                  href={`/icone/${icona.slug}`}
                  tag={tIcone("icona")}
                  title={icona.nomeSanto}
                  subtitle={icona.posizione}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
    </SectionVisibilityGate>
  );
}
