import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarHeart } from "lucide-react";
import SectionHeading from "@/components/ornament/SectionHeading";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo/metadata";
import SectionVisibilityGate from "@/components/SectionVisibilityGate";
import CalendarioCopto from "@/components/calendario/CalendarioCopto";
import { getCalendarConfigSafe, CALENDARIO_TIMEOUT_MS } from "@/lib/calendario-data";
import { CALENDARIO_SECTION_ID } from "@/lib/mongo/calendario";
import { parseDateParam } from "@/lib/calendario/params";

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
        {/* Accesso ben visibile all'elenco delle feste, per chi apre il calendario. */}
        <Link
          href="/calendario/feste"
          className="group border-foreground/15 hover:bg-surface-alt/70 flex items-center gap-4 border-b px-1 py-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <CalendarHeart className="text-accent h-6 w-6 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="font-display text-foreground block text-xl">{t("festeAnno.cta")}</span>
            <span className="text-foreground/60 mt-0.5 block text-sm leading-relaxed">
              {t("festeAnno.ctaDescrizione")}
            </span>
          </span>
          <ArrowRight
            className="text-accent h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
            aria-hidden
          />
        </Link>
        <CalendarioCopto
          key={initialDate ?? "live"}
          initialConfig={config}
          initialDate={initialDate}
        />
      </div>
    </SectionVisibilityGate>
  );
}
