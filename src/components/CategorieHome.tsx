"use client";

import { useTranslations } from "next-intl";
import HashLink from "@/components/HashLink";
import { Emblema } from "@/components/ornament/Ornament";
import type { EmblemaId } from "@/components/ornament/emblemi";
import { primarySection } from "@/components/sidebar/nav-config";
import { useSectionAccessResolver } from "@/components/useSectionAccess";

const IDS: readonly EmblemaId[] = ["orari", "calendario", "letture", "preghiere", "libreria", "eventi"];

/**
 * Le sezioni principali in home, come l'indice in apertura di un libro.
 * Voci e visibilità sono quelle della sidebar: una sezione nascosta o in
 * arrivo non compare; finché l'accesso non è noto la voce resta.
 */
export default function CategorieHome({ label }: { label: string }) {
  const tNav = useTranslations("nav");
  const tSidebar = useTranslations("sidebar");
  const accessOf = useSectionAccessResolver();

  const voci = IDS.flatMap((id) => {
    const item = primarySection.items.find((i) => i.id === id);
    if (!item?.href) return [];
    const access = item.sectionId ? accessOf(item.sectionId) : "full";
    return access === null || access === "full" ? [{ ...item, id, href: item.href }] : [];
  });

  return (
    <nav aria-label={label}>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-2 min-[360px]:grid-cols-2 sm:gap-y-4 lg:grid-cols-3 lg:gap-x-10">
        {voci.map((voce) => (
          <li key={voce.id}>
            <HashLink href={voce.href} className="category">
              <Emblema id={voce.id} />
              <span className="min-w-0">
                <span className="category-name block text-[1.0625rem] leading-snug rtl:leading-normal sm:text-[1.375rem]">
                  {tNav(voce.labelKey as Parameters<typeof tNav>[0])}
                </span>
                {voce.subKey && (
                  <span className="hidden text-sm text-muted sm:block">
                    {tSidebar(voce.subKey as Parameters<typeof tSidebar>[0])}
                  </span>
                )}
              </span>
            </HashLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
