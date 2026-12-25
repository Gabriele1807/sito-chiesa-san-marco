import Link from "next/link";
import SectionHeading from "@/components/ornament/SectionHeading";
import { getLocale, getTranslations } from "next-intl/server";
import { getActiveAvvisi } from "@/lib/db";
import { cifre } from "@/lib/cifre";
import AvvisoItem from "./AvvisoItem";
import { toAvvisoViews } from "./avvisi-view";

const HOME_LIMIT = 3;

/** Bacheca avvisi in home: compare solo se c'è almeno un avviso attivo. */
export default async function AvvisiHomeSection() {
  const avvisi = await getActiveAvvisi();
  if (avvisi.length === 0) return null;

  const [locale, t, views] = await Promise.all([
    getLocale(),
    getTranslations("avvisi"),
    toAvvisoViews(avvisi.slice(0, HOME_LIMIT)),
  ]);

  return (
    <section
      id="avvisi"
      aria-labelledby="avvisi-title"
      className="mt-8 sm:mt-10"
    >
      <SectionHeading
        id="avvisi-title"
        title={t("titolo")}
        action={
          <Link
            href="/avvisi"
            className="btn-link min-h-11"
          >
            {t("vediTutti")}
            {avvisi.length > HOME_LIMIT ? ` (${cifre(avvisi.length, locale)})` : ""}
          </Link>
        }
        className="mb-3"
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-3">
        {views.map((view) => (
          <AvvisoItem key={view.id} avviso={view} />
        ))}
      </div>
    </section>
  );
}
