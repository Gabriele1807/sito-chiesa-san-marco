"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Home,
  Clock,
  BookOpen,
  BookOpenText,
  Image as ImageIcon,
  Library,
  CalendarDays,
  CalendarRange,
  Youtube,
  Info,
  Phone,
  User,
  ClipboardList,
  Megaphone,
  ShieldCheck,
  FileText,
} from "lucide-react";

// FIX [3] — Changed DASHBOARD to HOME, changed icon from LayoutDashboard to Home, added i18n
const titlesConfig: Record<string, { icon: React.ElementType; key: string }> = {
  "/": { icon: Home, key: "dashboard" },
  "/orari": { icon: Clock, key: "orari" },
  "/preghiere": { icon: BookOpen, key: "preghiere" },
  "/video-corsi": { icon: Youtube, key: "videoCorsi" },
  "/icone": { icon: ImageIcon, key: "icone" },
  "/libreria": { icon: Library, key: "libreria" },
  "/eventi": { icon: CalendarDays, key: "eventi" },
  "/calendario": { icon: CalendarRange, key: "calendario" },
  "/letture": { icon: BookOpenText, key: "letture" },
  "/chi-siamo": { icon: Info, key: "chiSiamo" },
  "/contatti": { icon: Phone, key: "contatti" },
  "/profilo": { icon: User, key: "profilo" },
  "/iscrizioni": { icon: ClipboardList, key: "iscrizioni" },
  "/avvisi": { icon: Megaphone, key: "avvisi" },
  "/privacy": { icon: ShieldCheck, key: "privacy" },
  "/termini": { icon: FileText, key: "termini" },
  "/cookie-policy": { icon: ShieldCheck, key: "cookie" },
  "/forgot-password": { icon: User, key: "accesso" },
  "/reset-password": { icon: User, key: "accesso" },
  "/verifica-email": { icon: User, key: "accesso" },
};

interface TopbarTitleProps {
  className?: string;
}

export default function TopbarTitle({ className }: TopbarTitleProps) {
  const pathname = usePathname();
  const t = useTranslations("topbar");

  // Match the most specific path first. An unknown path is a 404, not the home.
  const match =
    titlesConfig[pathname] ||
    Object.entries(titlesConfig).find(([key]) => key !== "/" && pathname.startsWith(`${key}/`))?.[1];

  return (
    <div className={`flex min-w-0 items-center ${className ?? ""}`}>
      <span className="min-w-0 truncate text-center text-base text-muted">
        {t((match?.key ?? "nonTrovata") as Parameters<typeof t>[0])}
      </span>
    </div>
  );
}
