"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSidebar } from "./sidebar/SidebarContext";

export default function MobileMenuButton() {
  const t = useTranslations("common");
  const { isMobileOpen, toggleMobile } = useSidebar();

  return (
    <button
      onClick={toggleMobile}
      className="flex h-11 w-11 items-center justify-center rounded-[2px] text-foreground/75 hover:text-foreground hover:bg-surface-alt transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      aria-label={t("openMenu")}
      aria-expanded={isMobileOpen}
      aria-controls="mobile-sidebar"
    >
      <Menu className="w-5 h-5" />
    </button>
  );
}
