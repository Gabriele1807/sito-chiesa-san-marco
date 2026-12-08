"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import {
  mainNav,
  visibilityNav,
  permissionsNav,
  superAdminNav,
  type AdminNavItem,
} from "./admin-nav";

const rowBase =
  "relative flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150";
const rowIdle =
  "text-adm-side-text hover:bg-adm-side-raised/60 hover:text-adm-side-bright";
const rowActive =
  "bg-adm-side-raised text-adm-side-bright font-medium before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-adm-side-accent";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-5 mb-1.5 px-3 text-xs font-medium text-adm-side-text/80">
      {children}
    </p>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout: authLogout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [adminInfo, setAdminInfo] = useState<{
    nome: string;
    cognome: string;
    ruolo: string;
  } | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("admin_info");
      if (stored) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reading from localStorage on mount
        setAdminInfo(JSON.parse(stored));
      }
    } catch {
      // ignora
    }
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    await authLogout();
    router.push("/");
  }

  function closeMobile() {
    const sidebar = document.getElementById("admin-mobile-sidebar");
    const overlay = document.getElementById("admin-sidebar-overlay");
    if (sidebar && overlay) {
      sidebar.classList.add("-translate-x-full");
      sidebar.classList.remove("translate-x-0");
      overlay.classList.add("hidden");
    }
  }

  const isSuperAdmin = adminInfo?.ruolo === "superadmin";

  function renderItem(item: AdminNavItem) {
    const isActive = pathname === item.href;
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={closeMobile}
        aria-current={isActive ? "page" : undefined}
        className={`${rowBase} ${isActive ? rowActive : rowIdle}`}
      >
        <Icon className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        {item.label}
      </Link>
    );
  }

  return (
    <>
      {/* Mobile overlay */}
      <div
        id="admin-sidebar-overlay"
        className="fixed inset-0 z-40 bg-black/50 hidden lg:hidden"
        onClick={closeMobile}
      />

      <aside
        id="admin-mobile-sidebar"
        className="adm-side fixed top-0 left-0 bottom-0 z-50 flex w-[260px] -translate-x-full transform flex-col bg-adm-side text-adm-side-bright transition-transform duration-200 ease-out lg:translate-x-0 print:hidden"
      >
        {/* Intestazione: logo originale e nome del pannello */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <Image
            src="/logo-san-marco.png"
            alt="Logo Chiesa Copta San Marco"
            width={32}
            height={31}
          />
          <div className="min-w-0">
            <p className="text-sm font-medium leading-tight text-adm-side-bright">
              Pannello admin
            </p>
            <p className="text-xs leading-tight text-adm-side-text">San Marco – Milano</p>
          </div>
        </div>

        {/* Voci */}
        <nav aria-label="Navigazione admin" className="adm-side-nav flex-1 space-y-0.5 overflow-y-auto px-3 pt-3 pb-8">
          {mainNav.map(renderItem)}

          <SectionLabel>Visibilità</SectionLabel>
          {renderItem(visibilityNav)}
          {isSuperAdmin && renderItem(permissionsNav)}

          {isSuperAdmin && (
            <>
              <SectionLabel>Amministrazione</SectionLabel>
              {superAdminNav.map(renderItem)}
            </>
          )}
        </nav>

        {/* Utente e azioni */}
        <div className="shrink-0 border-t border-white/10 px-3 py-3">
          {adminInfo && (
            <div className="mb-2 flex items-center gap-3 px-2 py-1">
              <div
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-adm-side-raised text-xs font-medium text-adm-side-bright"
              >
                {adminInfo.nome[0]}
                {adminInfo.cognome[0]}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-adm-side-bright">
                  {adminInfo.nome} {adminInfo.cognome}
                </p>
                <p className="text-xs text-adm-side-text">
                  {isSuperAdmin ? "Super admin" : "Admin"}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1">
            <Link href="/" onClick={closeMobile} aria-label="Torna al sito" className={`${rowBase} ${rowIdle} px-2`}>
              <ArrowLeft className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              Al sito
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className={`${rowBase} ${rowIdle} cursor-pointer px-2 disabled:opacity-60`}
            >
              <LogOut className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              {loggingOut ? "Uscita…" : "Esci"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
