import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildDetailMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";
import { getIconaBySlug, getIcone, getTestiSacri } from "@/lib/db";
import { MapPin, Palette, User, CalendarDays, ImageIcon } from "lucide-react";
import IconaQRSection from "@/components/IconaQRSection";
import BackLink from "@/components/BackLink";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import RelatedResourceCard from "@/components/RelatedResourceCard";
import { toGDriveImageUrl } from "@/lib/gdrive";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const icona = await getIconaBySlug(slug);
  if (!icona) return { title: "Icona non trovata", robots: { index: false } };
  return buildDetailMetadata(
    icona.nomeSanto || icona.nome,
    icona.descrizione,
    `/icone/${slug}`
  );
}

export default async function IconaDetailPage({ params }: Props) {
  const { slug } = await params;
  const [t, icona, testiSacri, allIcone] = await Promise.all([
    getTranslations("icone"),
    getIconaBySlug(slug),
    getTestiSacri(),
    getIcone(),
  ]);

  if (!icona) notFound();

  const tCorrelati = testiSacri.filter((ts) => icona.testiCorrelati.includes(ts.id));

  const iconeCorrelate = allIcone.filter((i) => icona.iconeCorrelate.includes(i.id));

  // Stessa visibilità della pagina elenco: una sezione nascosta o «in arrivo»
  // non deve essere raggiungibile aprendo direttamente il link di dettaglio.
  return (
    <SectionVisibilityGate sectionId="icone" title={t("titolo")}>
    <div className="space-y-12">
      {/* FIX [22] — Back navigation link */}
      <BackLink href="/icone" label={t("tornaGalleria")} />

      {/* Top section: 2 columns */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left: Image */}
        <div className="page-panel bg-surface-alt flex aspect-square items-center justify-center overflow-hidden">
          {icona.immagini?.[0] ? (
            <img
              src={toGDriveImageUrl(icona.immagini[0])}
              alt={icona.nomeSanto}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="h-20 w-20 text-foreground/25" aria-hidden />
          )}
        </div>

        {/* Right: Info */}
        <div className="space-y-6">
          <div>
            <span className="rubric">{icona.categoria}</span>
            <h1 className="font-display text-foreground mt-1 text-4xl leading-tight font-medium">
              {icona.nomeSanto}
            </h1>
            {/* FIX [17] — Removed redundant subtitle "Icona di [nome]", position already shown below */}
          </div>

          <div className="flex items-center gap-2 text-foreground/70">
            <MapPin className="text-accent h-4 w-4" aria-hidden />
            <span className="text-sm">{t("posizione")}: {icona.posizione}</span>
          </div>

          <p className="text-foreground/70 leading-relaxed">
            {icona.descrizione}
          </p>

          {/* QR Code section */}
          <IconaQRSection slug={icona.slug} />
        </div>
      </div>

      {/* Story section */}
      <section className="page-panel p-5 sm:p-8">
        <h2 className="font-display text-foreground mb-4 text-2xl font-medium">
          {t("storiaSanto")}
        </h2>
        <p className="text-foreground/70 leading-relaxed whitespace-pre-line">
          {icona.descrizioneEstesa}
        </p>
      </section>

      {/* Technical details */}
      <section className="page-panel p-5 sm:p-8">
        <h2 className="font-display text-foreground mb-6 text-2xl font-medium">
          {t("dettagliTecnici")}
        </h2>
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Palette className="text-accent mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <div>
              <p className="rubric text-sm">{t("tecnica")}</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{icona.tecnica}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <User className="text-accent mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <div>
              <p className="rubric text-sm">{t("autore")}</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{icona.autore}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CalendarDays className="text-accent mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <div>
              <p className="rubric text-sm">{t("anno")}</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{icona.anno}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Related resources */}
      {(tCorrelati.length > 0 || iconeCorrelate.length > 0) && (
        <section>
          <h2 className="font-display text-foreground mb-6 text-2xl font-medium">
            {t("risorseCollegate")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tCorrelati.map((testo) => (
              <RelatedResourceCard
                key={testo.id}
                href={`/libreria/${testo.slug}`}
                tag={testo.tipo}
                tagColor="primary"
                title={testo.titolo}
                subtitle={testo.descrizione}
              />
            ))}
            {iconeCorrelate.map((ic) => (
              <RelatedResourceCard
                key={ic.id}
                href={`/icone/${ic.slug}`}
                tag="Icona"
                tagColor="accent"
                title={ic.nomeSanto}
                subtitle={ic.posizione}
              />
            ))}
          </div>
        </section>
      )}
    </div>
    </SectionVisibilityGate>
  );
}
