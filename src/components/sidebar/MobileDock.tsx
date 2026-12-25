"use client";

import { usePathname } from "next/navigation";
import HashLink from "@/components/HashLink";
import { tonoDi } from "@/lib/sezioni";
import { CopticCross } from "@/components/ornament/Ornament";
import { useTranslations } from "next-intl";
import { useSectionAccessResolver } from "@/components/useSectionAccess";
import type { SidebarItem } from "./nav-config";
import { mobileDockMenuItem } from "./nav-config";
import { dockCandidates, pickDockItems } from "./dock-items";
import { useSidebar } from "./SidebarContext";
import { useActiveHashSection } from "./useActiveHashSection";

const CANDIDATES = dockCandidates();
const HASH_SECTION_IDS = CANDIDATES.map((item) => item.href)
  .filter((href): href is string => !!href && href.includes("#"))
  .map((href) => href.split("#")[1]);

export default function MobileDock() {
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const tSidebar = useTranslations("sidebar");
  const tDock = useTranslations("dock");
  const { isMobileOpen, toggleMobile } = useSidebar();
  const activeHashSection = useActiveHashSection(HASH_SECTION_IDS);

  // Sezioni aperte per il visitatore, in ordine di priorità, più "Menu".
  const accessOf = useSectionAccessResolver();
  const items = [...pickDockItems(CANDIDATES, accessOf), mobileDockMenuItem];

  function isActive(item: SidebarItem) {
    if (!item.href) return false;

    const hashIndex = item.href.indexOf("#");
    if (hashIndex !== -1) {
      const targetPath = item.href.slice(0, hashIndex) || "/";
      const targetHash = item.href.slice(hashIndex + 1);
      return pathname === targetPath && activeHashSection === targetHash;
    }

    if (item.href === "/") {
      return pathname === item.href && !activeHashSection;
    }
    // Nel dock una voce copre anche le sue sotto-pagine.
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  // Etichetta breve visibile sotto l'icona ("Orari" invece di "Orari settimanali").
  function getShortLabel(item: SidebarItem) {
    const key = item.labelKey as Parameters<typeof tDock>[0];
    return tDock.has(key) ? tDock(key) : getLabel(item);
  }

  function getLabel(item: SidebarItem) {
    const namespace = item.labelNamespace ?? "nav";
    if (namespace === "sidebar") {
      return tSidebar(item.labelKey as Parameters<typeof tSidebar>[0]);
    }
    return tNav(item.labelKey as Parameters<typeof tNav>[0]);
  }

  return (
    <nav
      aria-label={tSidebar("navigazione")}
      className="binding fixed right-0 bottom-0 left-0 z-40 border-t border-control/55 pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
    >
      {/* Altezza esatta (--dock-bottom-height, bordo incluso): il drawer e il
          padding del contenuto la usano per finire proprio sopra il dock. */}
      <div
        className="grid h-[calc(var(--dock-bottom-height)-1px)] gap-[2px] px-[6px] py-[6px]"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const label = getLabel(item);
          const active = isActive(item);
          const shortLabel = getShortLabel(item);
          const baseClass = `relative flex h-full min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-command px-0 py-1.5 text-[12px] leading-tight transition min-[390px]:text-[13px] focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
            active
              ? "text-tono [-webkit-text-stroke:0.4px]"
              : "text-foreground hover:text-tono"
          }`;

          if (item.actionId === "openMobileMenu") {
            return (
              <button
                key={item.id}
                type="button"
                onClick={toggleMobile}
                className={baseClass}
                aria-label={label}
                aria-expanded={isMobileOpen}
                aria-controls="mobile-sidebar"
              >
                <Icon className="h-[clamp(20px,1.25rem,28px)] w-[clamp(20px,1.25rem,28px)] shrink-0" aria-hidden />
                <span aria-hidden className="max-w-full truncate rtl:leading-normal">
                  {shortLabel}
                </span>
              </button>
            );
          }

          if (!item.href) return null;

          return (
            <HashLink
              key={item.id}
              href={item.href}
              data-tono={tonoDi(item.id)}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={baseClass}
            >
              {active && <CopticCross className="absolute start-1/2 top-0 h-2.5 w-2.5 -translate-x-[22px] rtl:translate-x-[22px]" />}
              <Icon className="h-[clamp(20px,1.25rem,28px)] w-[clamp(20px,1.25rem,28px)] shrink-0" aria-hidden />
              <span aria-hidden className="max-w-full truncate rtl:leading-normal">
                {shortLabel}
              </span>
            </HashLink>
          );
        })}
      </div>
    </nav>
  );
}
