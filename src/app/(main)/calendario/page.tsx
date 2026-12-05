import type { Metadata } from "next";
import { CalendarHeart } from "lucide-react";
import SectionHeading from "@/components/ornament/SectionHeading";
import ExpandableSection from "@/components/ExpandableSection";
import FesteAnno from "@/components/calendario/FesteAnno";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import CalendarioCopto from "@/components/calendario/CalendarioCopto";
import { getCalendarConfigSafe, CALENDARIO_TIMEOUT_MS } from "@/lib/calendario-data";
import { CALENDARIO_SECTION_ID } from "@/lib/mongo/calendario";
import { parseCopticYearParam, parseDateParam } from "@/lib/calendario/params";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("calendario", "titolo", "sottotitolo", "/calendario");
}

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Feste, regole impostate e località predefinita dal database; se non
  // risponde si usano i valori del codice: la data resta sempre corretta.
  const [t, { data: config }, params] = await Promise.all([
    getTranslations("calendario"),
    getCalendarConfigSafe(),
    searchParams,
  ]);
  // ?data=AAAA-MM-GG (es. dall'elenco delle feste): apre in Manuale su quel giorno.
  const initialDate = parseDateParam(params.data);

  return (
    <SectionVisibilityGate
      sectionId={CALENDARIO_SECTION_ID}
      title={t("titolo")}
      timeoutMs={CALENDARIO_TIMEOUT_MS}
    >
      <div className="mx-auto max-w-3xl space-y-7">
        <SectionHeading as="h1" title={t("titolo")} rubric={t("eyebrow")} description={t("sottotitolo")} />
        {/* Sottosezione del calendario copto: si espande al clic e scorre fino a sé. */}
        <ExpandableSection
          id="feste"
          title={t("festeAnno.titolo")}
          description={t("festeAnno.ctaDescrizione")}
          icon={<CalendarHeart className="text-accent h-6 w-6 shrink-0" aria-hidden />}
        >
          <FesteAnno initialConfig={config} initialYear={parseCopticYearParam(params.anno)} />
        </ExpandableSection>
        <CalendarioCopto
          key={initialDate ?? "live"}
          initialConfig={config}
          initialDate={initialDate}
        />
      </div>
    </SectionVisibilityGate>
  );
}
