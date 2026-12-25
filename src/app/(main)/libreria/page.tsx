import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getTestiSacri } from "@/lib/db";
import { Emblema } from "@/components/ornament/Ornament";
import Testo from "@/components/Testo";
import { toGDriveImageUrl } from "@/lib/gdrive";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionHeading from "@/components/ornament/SectionHeading";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("libreria", "titolo", "sottotitolo", "/libreria");
}

export default async function LibreriaPage() {
  const [t, testi] = await Promise.all([getTranslations("libreria"), getTestiSacri()]);

  const content = (
    <div>
      <SectionHeading as="h1" emblema="libreria" title={t("titolo")} description={t("sottotitolo")} />

      <ul className="grid gap-x-10 pt-2 sm:pt-4 lg:grid-cols-2 min-[112rem]:grid-cols-3">
        {testi.map((testo) => (
          <li key={testo.id} className="border-b border-border">
            <Link
              href={`/libreria/${testo.slug}`}
              className="group flex h-full items-start gap-4 py-4 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-gold"
            >
              <span className="flex h-28 w-20 shrink-0 items-center justify-center overflow-hidden border border-border bg-tono-velo">
                {testo.copertina ? (
                  <img
                    src={toGDriveImageUrl(testo.copertina)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Emblema id="libreria" className="h-11 w-11" />
                )}
              </span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className="block text-sm text-muted">
                  <Testo>{testo.tipo}</Testo>
                </span>
                <span
                  role="heading"
                  aria-level={2}
                  className="font-display block text-voce text-foreground underline decoration-control decoration-1 underline-offset-4 group-hover:text-tono group-hover:decoration-2"
                >
                  <Testo>{testo.titolo}</Testo>
                </span>
                <span className="mt-0.5 block text-base text-foreground">
                  <Testo>{testo.autore}</Testo>
                </span>
                <span className="mt-0.5 line-clamp-2 text-base text-muted">
                  <Testo>{testo.descrizione}</Testo>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {testi.length === 0 && (
        <p className="empty-state mt-6">{t("statoVuoto")}</p>
      )}
    </div>
  );

  return (
    <SectionVisibilityGate sectionId="libreria" title={t("titolo")}>
      {content}
    </SectionVisibilityGate>
  );
}
