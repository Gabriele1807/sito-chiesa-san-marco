import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ExternalLink, Play } from "lucide-react";
import { getVideoCorsi } from "@/lib/db";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("preghiere", "sezioneVideoTitolo", "sezioneVideoDescrizione", "/video-corsi");
}

export default async function VideoCorsiPage() {
  const [t, videoCorsi] = await Promise.all([
    getTranslations("preghiere"),
    getVideoCorsi(),
  ]);

  return (
    <SectionVisibilityGate sectionId="video-corsi" title={t("sezioneVideoTitolo")}>
      <div className="space-y-5 sm:space-y-6">
        <SectionHeading as="h1" title={t("sezioneVideoTitolo")} description={t("sezioneVideoDescrizione")} />

        {videoCorsi.length === 0 && <p className="empty-state">{t("sezioneVideoStatoVuoto")}</p>}

        <ul className="grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {videoCorsi.map((video) => (
            <li key={video.id}>
              <a
                href={video.urlVideo}
                target="_blank"
                rel="noopener noreferrer"
                className="group block focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                <span className="relative flex aspect-video items-center justify-center border border-control bg-tono-velo">
                  {video.thumbnail ? (
                    <span
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url(${video.thumbnail})` }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-tono text-on-accent">
                    <Play className="h-5 w-5 fill-current rtl:-scale-x-100" aria-hidden />
                  </span>
                </span>
                <span className="mt-2 block [overflow-wrap:anywhere]">
                  <span className="block text-sm text-muted">
                    <Testo>{video.categoria}</Testo>
                  </span>
                  <span
                    role="heading"
                    aria-level={2}
                    className="font-display block text-voce text-foreground underline decoration-control decoration-1 underline-offset-4 group-hover:text-tono group-hover:decoration-2"
                  >
                    <Testo>{video.titolo}</Testo>
                    <ExternalLink className="ms-1.5 inline h-4 w-4 text-tono" aria-hidden />
                    <span className="sr-only"> ({t("videoApri")})</span>
                  </span>
                  {video.descrizione ? (
                    <span className="mt-0.5 line-clamp-3 text-base text-muted">
                      <Testo>{video.descrizione}</Testo>
                    </span>
                  ) : null}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </SectionVisibilityGate>
  );
}
