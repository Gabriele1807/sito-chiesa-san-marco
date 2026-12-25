import Link from "next/link";
import { getTranslations } from "next-intl/server";
import SectionHeading from "@/components/ornament/SectionHeading";

/** Indirizzo inesistente: dice cosa è successo e porta alle pagine più cercate. */
export default async function PaginaNonTrovata() {
  const t = await getTranslations("nonTrovata");
  const tNav = await getTranslations("nav");
  const mete = [
    { href: "/#orari", nome: tNav("orari") },
    { href: "/calendario", nome: tNav("calendario") },
    { href: "/eventi", nome: tNav("eventi") },
    { href: "/contatti", nome: tNav("contatti") },
  ];

  return (
    <>
      <SectionHeading as="h1" testata={false} title={t("titolo")} description={t("testo")} />
      <div className="mt-6 max-w-lg">
        <h2 className="text-voce text-foreground">{t("cerca")}</h2>
        <ul className="mt-1 divide-y divide-border border-y border-border">
          {mete.map((meta) => (
            <li key={meta.href}>
              <Link
                href={meta.href}
                className="flex min-h-11 items-center py-2 text-base text-link underline underline-offset-4 hover:decoration-2"
              >
                {meta.nome}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/" className="btn-primary mt-6">
          {t("home")}
        </Link>
      </div>
    </>
  );
}
