"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenuButton from "./MobileMenuButton";
import TopbarTitle from "./TopbarTitle";
import UserMenu from "./auth/UserMenu";
import { useTranslations } from "next-intl";
import { useSidebar } from "./sidebar/SidebarContext";

interface Props {
  locale: string;
}

export default function Navbar({ locale }: Props) {
  const t = useTranslations("common");
  const { isMobileOpen } = useSidebar();
  const [scrollVisible, setIsVisible] = useState(true);
  // Con il drawer aperto la navbar resta: contiene il bottone che lo chiude.
  const isVisible = scrollVisible || isMobileOpen;
  const [isAtTop, setIsAtTop] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const updateNavbarState = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      setIsAtTop(currentY < 12);

      if (currentY < 72) {
        setIsVisible(true);
      } else if (delta > 4 && currentY > 96) {
        setIsVisible(false);
      } else if (delta < -4) {
        setIsVisible(true);
      }

      lastScrollY.current = currentY;
      ticking.current = false;
    };

    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(updateNavbarState);
        ticking.current = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.topbarHidden = isVisible ? "false" : "true";
    }
  }, [isVisible]);

  // Fuori da questo layout (admin, login) l'attributo non deve restare.
  useEffect(() => () => {
    delete document.documentElement.dataset.topbarHidden;
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 print:hidden border-b border-foreground/12 bg-background transition-[opacity,transform,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3 pointer-events-none"
      } ${isAtTop ? "" : "shadow-[0_6px_18px_-14px_rgba(26,21,18,0.45)]"}`}
    >
      <div className="grid h-14 grid-cols-[auto_1fr_auto] items-center gap-1.5 px-2 sm:gap-2 sm:px-4 lg:px-6">
        {/* Left: hamburger (mobile) + logo */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <div className="lg:hidden">
            <MobileMenuButton />
          </div>
          <Link href="/" className="group flex items-center gap-2.5 shrink-0 rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            <Image
              src="/logo-san-marco.png"
              alt={t("logoAlt")}
              width={40}
              height={40}
              className="h-9 w-9 sm:h-10 sm:w-10"
            />
            <span className="hidden sm:inline font-display text-[1.0625rem] font-medium text-foreground">
              {t("sanMarco")}
            </span>
          </Link>
        </div>

        {/* Center: current section title */}
        <div className="flex min-w-0 justify-center px-1 sm:px-4">
          <div className="w-full max-w-[18rem] min-w-0">
            <TopbarTitle className="flex min-w-0 justify-center" />
          </div>
        </div>

        {/* Right: user menu + language switch */}
        <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
          <UserMenu />
          <LanguageSwitcher currentLocale={locale} />
        </div>
      </div>
    </header>
  );
}
