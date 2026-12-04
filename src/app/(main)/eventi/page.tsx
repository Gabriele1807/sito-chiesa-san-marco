import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getEventi, countIscrizioniPerEvento } from "@/lib/db";
import EventiList from "@/components/EventiList";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionHeading from "@/components/ornament/SectionHeading";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("eventi", "titolo", "sottotitolo", "/eventi");
}

export default async function EventiPage() {
  const [t, eventi, iscrittiCount] = await Promise.all([
    getTranslations("eventi"),
    getEventi(),
    countIscrizioniPerEvento(),
  ]);

  const content = (
    <div className="space-y-8">
      <div>
        <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />
      </div>

      <EventiList eventi={eventi} iscrittiCount={iscrittiCount} />
    </div>
  );

  return (
    <SectionVisibilityGate sectionId="eventi" title={t("titolo")}>
      {content}
    </SectionVisibilityGate>
  );
}
