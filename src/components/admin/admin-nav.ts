import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Library,
  Image as ImageIcon,
  Clock,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  BookOpen,
  Youtube,
  FolderLock,
  Users,
  UsersRound,
  Eye,
  Lock,
  Megaphone,
  BarChart3,
  History,
  PenLine,
} from "lucide-react";

export interface AdminNavItem {
  href: string;
  label: string;
  /** Titolo in alto, se diverso dall'etichetta del menu. */
  title?: string;
  icon: LucideIcon;
}

/** Voci del menu per tutti gli admin, nell'ordine in cui compaiono. */
export const mainNav: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/libreria", label: "Gestione libreria", icon: Library },
  { href: "/admin/icone", label: "Gestione icone", icon: ImageIcon },
  { href: "/admin/orari", label: "Gestione orari", icon: Clock },
  { href: "/admin/eventi", label: "Gestione eventi", icon: CalendarDays },
  { href: "/admin/iscrizioni", label: "Iscrizioni eventi", icon: ClipboardList },
  { href: "/admin/preghiere", label: "Gestione preghiere", icon: BookOpen },
  { href: "/admin/video-corsi", label: "Video e corsi", icon: Youtube },
  { href: "/admin/libreria-privata", label: "Libreria privata", icon: FolderLock },
  { href: "/admin/avvisi", label: "Avvisi e notifiche", icon: Megaphone },
  { href: "/admin/calendario", label: "Calendario liturgico", icon: CalendarRange },
  { href: "/admin/personalizzazione", label: "Personalizzazione", icon: PenLine },
  { href: "/admin/statistiche", label: "Statistiche", icon: BarChart3 },
];

/** Gruppo «Visibilità»: la prima voce è per tutti, la seconda solo per i superadmin. */
export const visibilityNav: AdminNavItem = {
  href: "/admin/gestione-sezioni",
  label: "Gestione sezioni",
  icon: Eye,
};
export const permissionsNav: AdminNavItem = {
  href: "/admin/gestione-permessi",
  label: "Gestione permessi",
  icon: Lock,
};

/** Gruppo «Amministrazione»: solo superadmin. */
export const superAdminNav: AdminNavItem[] = [
  { href: "/admin/utenti", label: "Gestione utenti", icon: UsersRound },
  {
    href: "/admin/gestione-admin",
    label: "Gestione admin",
    title: "Gestione amministratori",
    icon: Users,
  },
  { href: "/admin/registro", label: "Registro attività", icon: History },
];

const allItems = [
  ...mainNav,
  visibilityNav,
  permissionsNav,
  ...superAdminNav,
];

/** Titolo mostrato nella barra in alto per un percorso. */
export function adminTitleFor(pathname: string): string {
  const item = allItems.find((entry) => entry.href === pathname);
  return item ? (item.title ?? item.label) : "Admin";
}
