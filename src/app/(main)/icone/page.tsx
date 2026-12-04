import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getIcone } from "@/lib/db";
import IconeGrid from "@/components/IconeGrid";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionHeading from "@/components/ornament/SectionHeading";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("icone", "titolo", "sottotitolo", "/icone");
}

export default async function IconePage() {
  const [t, icone] = await Promise.all([getTranslations("icone"), getIcone()]);

  const content = (
    <div className="space-y-8">
      <div>
        <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />
      </div>

      <IconeGrid icone={icone} />
    </div>
  );

  return (
    <SectionVisibilityGate sectionId="icone" title={t("titolo")}>
      {content}
    </SectionVisibilityGate>
  );
}
