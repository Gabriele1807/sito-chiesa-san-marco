import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SectionHeading from "@/components/ornament/SectionHeading";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import FesteAnno from "@/components/calendario/FesteAnno";
import { getCalendarConfigSafe, CALENDARIO_TIMEOUT_MS } from "@/lib/calendario-data";
import { CALENDARIO_SECTION_ID } from "@/lib/mongo/calendario";
import { parseCopticYearParam } from "@/lib/calendario/params";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata(
    "calendario",
    "festeAnno.titolo",
    "festeAnno.sottotitolo",
    "/calendario/feste"
  );
}

export default async function FesteAnnoPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Feste fisse e regole dal database; se non risponde, i valori del codice.
  const [t, { data: config }, params] = await Promise.all([
    getTranslations("calendario"),
    getCalendarConfigSafe(),
    searchParams,
  ]);

  return (
    <SectionVisibilityGate
      sectionId={CALENDARIO_SECTION_ID}
      title={t("festeAnno.titolo")}
      timeoutMs={CALENDARIO_TIMEOUT_MS}
    >
      <div className="mx-auto max-w-3xl space-y-7">
        <SectionHeading
          as="h1"
          title={t("festeAnno.titolo")}
          rubric={t("eyebrow")}
          description={t("festeAnno.sottotitolo")}
        />
        <Link
          href="/calendario"
          className="text-accent decoration-accent/30 hover:decoration-accent -mt-3 inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          {t("festeAnno.vaiCalendario")}
        </Link>
        <FesteAnno initialConfig={config} initialYear={parseCopticYearParam(params.anno)} />
      </div>
    </SectionVisibilityGate>
  );
}
