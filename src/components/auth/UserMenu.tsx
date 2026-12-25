"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, Shield, ChevronDown, UserCircle } from "lucide-react";
import { useAuth } from "./AuthContext";
import { useTranslations } from "next-intl";

export default function UserMenu() {
  const t = useTranslations("auth");
  const { type, loading, user, admin, logout, setShowLoginModal } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Chiudi menu quando si clicca fuori
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen((aperto) => {
        if (aperto) menuRef.current?.querySelector("button")?.focus();
        return false;
      });
    }
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  if (loading) {
    return (
      <div className="h-11 w-[5.5rem]" aria-hidden />
    );
  }

  // Ospite: accesso raggiungibile dall'header (prima solo dal menu laterale).
  if (type === "guest") {
    return (
      <button
        type="button"
        onClick={() => setShowLoginModal(true)}
        className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-command px-2.5 text-base text-accent transition-colors hover:bg-surface-alt focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
        aria-label={t("userMenuLogin")}
      >
        <LogIn className="cede-al-testo h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden />
        <span className="hidden min-[360px]:inline">{t("userMenuLogin")}</span>
      </button>
    );
  }

  // Utente autenticato (normale o admin)
  const displayName = type === "admin" && admin
    ? `${admin.nome} ${admin.cognome}`
    : type === "user" && user
    ? `${user.nome} ${user.cognome}`
    : t("userMenuUser");

  const initials = type === "admin" && admin
    ? `${admin.nome[0]}${admin.cognome[0]}`
    : type === "user" && user
    ? `${user.nome[0]}${user.cognome[0]}`
    : "U";

  const isAdmin = type === "admin";

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.push("/");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-11 items-center gap-1 rounded-command transition-colors hover:bg-surface-alt active:bg-surface-2 px-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
        aria-expanded={open}
        aria-label={displayName}
      >
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center text-on-accent text-xs font-bold ${
            isAdmin ? "bg-link" : "bg-primary"
          }`}
        >
          {initials}
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute end-0 top-full mt-2 w-60 bg-surface rounded-command border border-control py-1.5 z-50">
          <div className="px-4 py-2 border-b border-border">
            <p className="text-base font-bold text-foreground break-words">{displayName}</p>
            <p className="text-xs text-muted">
              {isAdmin && admin
                ? admin.ruolo === "superadmin" ? t("userMenuRoleSuperAdmin") : t("userMenuRoleAdmin")
                : user?.role === "credente" ? t("userMenuRoleCredente")
                : user?.role === "madre" ? t("userMenuRoleMadre")
                : user?.role === "padre" ? t("userMenuRolePadre")
                : user?.role === "ospite_chiesa" ? t("userMenuRoleOspite")
                : user?.role === "prete" ? t("userMenuRolePrete")
                : t("userMenuUser")}
            </p>
          </div>

          <Link
            href="/profilo"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 min-h-11 text-base text-foreground hover:bg-surface-2 transition-colors"
          >
            <UserCircle className="w-4 h-4" />
            {t("userMenuProfile")}
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 min-h-11 text-base text-link hover:bg-surface-2 transition-colors"
            >
              <Shield className="w-4 h-4" />
              {t("userMenuAdminPanel")}
            </Link>
          )}

          <div className="border-t border-border mt-1 pt-1">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2.5 min-h-11 text-base text-danger hover:bg-danger/10 transition-colors w-full text-start"
          >
            <LogOut className="w-4 h-4" />
            {t("userMenuLogout")}
          </button>
          </div>
        </div>
      )}
    </div>
  );
}
