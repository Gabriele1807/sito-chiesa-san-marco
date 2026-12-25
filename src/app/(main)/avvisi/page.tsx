import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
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
    <div className="space-y-5 sm:space-y-6">
      <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-10">
        {views.length === 0 ? (
          <p className="empty-state">{t("nessuno")}</p>
        ) : (
          <div className="grid gap-3 2xl:grid-cols-2">
            {views.map((view) => (
              <AvvisoItem key={view.id} avviso={view} />
            ))}
          </div>
        )}

        <PushToggle />
      </div>
    </div>
  );
}
