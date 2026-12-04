import Link from "next/link";
import SectionHeading from "@/components/ornament/SectionHeading";
import { getTranslations } from "next-intl/server";
import { getActiveAvvisi } from "@/lib/db";
import AvvisoItem from "./AvvisoItem";
import { toAvvisoViews } from "./avvisi-view";

const HOME_LIMIT = 3;

/** Bacheca avvisi in home: compare solo se c'è almeno un avviso attivo. */
export default async function AvvisiHomeSection() {
  const avvisi = await getActiveAvvisi();
  if (avvisi.length === 0) return null;

  const [t, views] = await Promise.all([
    getTranslations("avvisi"),
    toAvvisoViews(avvisi.slice(0, HOME_LIMIT)),
  ]);

  return (
    <section
      id="avvisi"
      aria-labelledby="avvisi-title"
      className="mt-12 sm:mt-16"
    >
      <SectionHeading
        id="avvisi-title"
        title={t("titolo")}
        rubric={t("eyebrow")}
        action={
          <Link
            href="/avvisi"
            className="text-accent decoration-accent/30 hover:decoration-accent inline-flex min-h-10 items-center text-sm font-medium underline underline-offset-4"
          >
            {t("vediTutti")}
            {avvisi.length > HOME_LIMIT ? ` (${avvisi.length})` : ""}
          </Link>
        }
        className="mb-5"
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {views.map((view) => (
          <AvvisoItem key={view.id} avviso={view} />
        ))}
      </div>
    </section>
  );
}
