import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildDetailMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";
import { getIconaBySlug, getIcone, getTestiSacri } from "@/lib/db";
import { CopticCross } from "@/components/ornament/Ornament";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";
import IconaQRSection from "@/components/IconaQRSection";
import BackLink from "@/components/BackLink";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import RelatedResourceCard from "@/components/RelatedResourceCard";
import { toGDriveImageUrl } from "@/lib/gdrive";
import { linguaTesto } from "@/lib/lingua-testo";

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

  // Solo le voci compilate: una riga vuota non dice niente.
  const dettagli = [
    [t("posizione"), icona.posizione],
    [t("tecnica"), icona.tecnica],
    [t("autore"), icona.autore],
    [t("anno"), icona.anno],
  ].filter((voce) => voce[1]);

  // Stessa visibilità della pagina elenco: una sezione nascosta o «in arrivo»
  // non deve essere raggiungibile aprendo direttamente il link di dettaglio.
  return (
    <SectionVisibilityGate sectionId="icone" title={t("titolo")}>
    <SectionHeading
      as="h1"
      title={<Testo>{icona.nomeSanto || icona.nome}</Testo>}
      rubric={<Testo>{icona.categoria}</Testo>}
    />
    {/* FIX [22] — Back navigation link */}
    <div className="mt-3">
      <BackLink href="/icone" label={t("tornaGalleria")} />
    </div>
    {/* FIX [17] — Removed redundant subtitle "Icona di [nome]", position already shown below */}

    {/* Icona e scheda da un lato, il racconto sul foglio dall'altro */}
    <div className="mt-2 grid items-start gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,28rem)_minmax(0,46rem)]">
      <div>
        {/* Intera, non ritagliata: le icone sono quasi sempre verticali. */}
        <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-page border border-control bg-surface-alt">
          {icona.immagini?.[0] ? (
            <img
              src={toGDriveImageUrl(icona.immagini[0])}
              alt={icona.nomeSanto}
              className="h-full w-full object-contain"
            />
          ) : (
            <CopticCross className="h-16 w-16 text-tono" />
          )}
        </div>
        <dl className="mt-3 divide-y divide-border border-y border-border text-base">
          {dettagli.map(([nome, valore]) => (
            <div key={nome} className="flex justify-between gap-4 py-2">
              <dt className="text-muted">{nome}</dt>
              <dd className="min-w-0 text-end text-foreground [overflow-wrap:anywhere]">
                <Testo>{valore}</Testo>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="min-w-0 space-y-8">
      <section className="foglio pt-6 pb-8 sm:px-10 sm:pt-8">
        <h2 className="section-title">{t("storiaSanto")}</h2>
        {[icona.descrizione, icona.descrizioneEstesa].filter(Boolean).map((testo) => (
          <p
            key={testo}
            lang={linguaTesto(testo)}
            dir="auto"
            className="font-text mt-2 max-w-[66ch] whitespace-pre-line text-foreground [overflow-wrap:anywhere]"
          >
            {testo}
          </p>
        ))}
      </section>

        {/* Related resources */}
        {(tCorrelati.length > 0 || iconeCorrelate.length > 0) && (
          <section>
            <SectionHeading title={t("risorseCollegate")} />
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {tCorrelati.map((testo) => (
                <RelatedResourceCard
                  key={testo.id}
                  href={`/libreria/${testo.slug}`}
                  tag={testo.tipo}
                  title={testo.titolo}
                  subtitle={testo.descrizione}
                />
              ))}
              {iconeCorrelate.map((ic) => (
                <RelatedResourceCard
                  key={ic.id}
                  href={`/icone/${ic.slug}`}
                  tag={t("icona")}
                  title={ic.nomeSanto}
                  subtitle={ic.posizione}
                />
              ))}
            </ul>
          </section>
        )}

        {/* QR Code section */}
        <IconaQRSection slug={icona.slug} />
      </div>
    </div>
    </SectionVisibilityGate>
  );
}
