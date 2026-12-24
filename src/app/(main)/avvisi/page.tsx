import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Megaphone } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getActiveAvvisi } from "@/lib/db";
import AvvisoItem from "@/components/avvisi/AvvisoItem";
import { toAvvisoViews } from "@/components/avvisi/avvisi-view";
import PushToggle from "@/components/pwa/PushToggle";
import SectionHeading from "@/components/ornament/SectionHeading";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("avvisi", "titolo", "sottotitolo", "/avvisi");
}

export default async function AvvisiPage() {
  const [t, avvisi] = await Promise.all([getTranslations("avvisi"), getActiveAvvisi()]);
  const views = await toAvvisoViews(avvisi);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <SectionHeading as="h1" title={t("titolo")} rubric={t("eyebrow")} description={t("sottotitolo")} />
      </header>

      <PushToggle />

      {views.length === 0 ? (
        <div className="border-border border-y px-6 py-12 text-center">
          <Megaphone className="text-muted mx-auto mb-3 h-8 w-8" aria-hidden />
          <p className="text-muted text-sm">{t("nessuno")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {views.map((view) => (
            <AvvisoItem key={view.id} avviso={view} />
          ))}
        </div>
      )}
    </div>
  );
}
