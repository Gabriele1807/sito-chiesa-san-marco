"use client";

import { useTranslations } from "next-intl";
import HashLink from "@/components/HashLink";
import { Emblema } from "@/components/ornament/Ornament";
import type { EmblemaId } from "@/components/ornament/emblemi";
import { primarySection } from "@/components/sidebar/nav-config";
import { useSectionAccessResolver } from "@/components/useSectionAccess";
import { useAuth } from "@/components/auth/AuthContext";
import { tonoDi } from "@/lib/sezioni";

const IDS: readonly EmblemaId[] = ["orari", "calendario", "letture", "preghiere", "libreria", "eventi"];

/**
 * Le sezioni principali in home, come l'indice in apertura di un libro.
 * Voci e visibilità sono quelle della sidebar: una sezione nascosta o in
 * arrivo non compare. `chiuseAgliOspiti` arriva dal server: così la voce non
 * lampeggia e non ricompare se la richiesta del browser scade.
 */
export default function CategorieHome({
  label,
  chiuseAgliOspiti,
}: {
  label: string;
  chiuseAgliOspiti: readonly string[];
}) {
  const tNav = useTranslations("nav");
  const accessOf = useSectionAccessResolver();
  const { type } = useAuth();

  const voci = IDS.flatMap((id) => {
    const item = primarySection.items.find((i) => i.id === id);
    if (!item?.href) return [];
    if (type === "guest" && item.sectionId && chiuseAgliOspiti.includes(item.sectionId)) return [];
    const access = item.sectionId ? accessOf(item.sectionId) : "full";
    return access === null || access === "full" ? [{ ...item, id, href: item.href }] : [];
  });

  return (
    <nav aria-label={label}>
      <ul className="grid grid-cols-2 gap-2 max-[18rem]:grid-cols-1 sm:grid-cols-3 sm:gap-3 min-[90rem]:grid-cols-6">
        {voci.map((voce) => (
          <li key={voce.id} data-tono={tonoDi(voce.id)}>
            <HashLink
              href={voce.href}
              className="category h-full rounded-command border border-control bg-surface px-3 py-2 leading-tight hover:border-tono"
            >
              <Emblema id={voce.id} className="h-9 w-9 sm:h-[46px] sm:w-[46px]" />
              <span className="min-w-0 text-base leading-tight [overflow-wrap:anywhere]">
                {tNav(voce.labelKey as Parameters<typeof tNav>[0])}
              </span>
            </HashLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
