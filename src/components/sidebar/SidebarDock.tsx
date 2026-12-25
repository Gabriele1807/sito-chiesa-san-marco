"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import HashLink from "@/components/HashLink";
import { CopticCross } from "@/components/ornament/Ornament";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth/AuthContext";
import { tonoDi } from "@/lib/sezioni";
import type { SidebarItem } from "./nav-config";
import type { SectionVisibility, RoleAccessType } from "@/types";
import { infoSection, modeToggleItems, primarySection, utilitySection } from "./nav-config";
import { useSidebar } from "./SidebarContext";
import { useActiveHashSection } from "./useActiveHashSection";

export default function SidebarDock() {
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const tSidebar = useTranslations("sidebar");
  const tAuth = useTranslations("auth");
  const tCommon = useTranslations("common");
  const { type, user, admin, setShowLoginModal, setShowRegisterModal } = useAuth();
  const { isMobileOpen, isDesktop, closeMobile, toggleCompact, isCompact } = useSidebar();
  const panelRef = useRef<HTMLElement>(null);
  // Sotto lg il drawer chiuso è fuori schermo: inert lo toglie anche da Tab e
  // dagli screen reader. Da lg in su il dock è la navigazione, sempre attiva.
  const drawerHidden = !isDesktop && !isMobileOpen;
  const [sectionVisibilities, setSectionVisibilities] = useState<SectionVisibility[]>([]);
  const [visibilitiesLoaded, setVisibilitiesLoaded] = useState(false);
  const [hasLinkedProvider, setHasLinkedProvider] = useState<boolean | null>(null);

  const isAdmin = type === "admin";

  // Drawer aperto: il focus entra sulla prima voce e Tab resta nel drawer.
  // Alla chiusura torna a chi l'aveva aperto (hamburger o "Menu" del dock).
  useEffect(() => {
    if (isDesktop || !isMobileOpen) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusables = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);

    focusables()[0]?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // Solo se il focus è ancora nel drawer: se l'utente l'ha già spostato
      // altrove (es. sulla navbar) non glielo togliamo.
      if (opener && opener.isConnected && panel.contains(document.activeElement)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isDesktop, isMobileOpen]);

  // Determina il ruolo dell'utente per i controlli di visibilità
  function getUserRole(): "guest" | "credente" | "madre" | "padre" | "ospite_chiesa" | "prete" | "admin" | "superadmin" {
    if (type === "admin") {
      return admin?.ruolo === "superadmin" ? "superadmin" : "admin";
    }
    if (type === "user" && user?.role) {
      return user.role;
    }
    return "guest";
  }

  // Carica le configurazioni di visibilità al mount
  useEffect(() => {
    async function loadVisibilities() {
      try {
        const res = await fetch("/api/public/section-visibility");
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setSectionVisibilities(data.data);
        }
      } catch {
        // Ignora errori, usa configurazione di default
      } finally {
        setVisibilitiesLoaded(true);
      }
    }
    
    loadVisibilities();
  }, []);

  // Suggerisce di collegare Google/Facebook agli utenti autenticati che non
  // hanno ancora nessun provider collegato (vedi §7.4 PROJECT_CONTEXT.md).
  useEffect(() => {
    if (type === "guest") {
      setHasLinkedProvider(null);
      return;
    }
    let cancelled = false;
    fetch("/api/auth/oauth/status")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.success) {
          setHasLinkedProvider(data.identities.length > 0);
        }
      })
      .catch(() => {
        // Ignora: senza risposta, nessun indizio visivo viene mostrato.
      });
    return () => {
      cancelled = true;
    };
  }, [type]);

  // Determina l'accesso di una sezione per il ruolo attuale
  function getAccessForSection(sectionId?: string): RoleAccessType {
    if (!sectionId) return "full"; // Se non ha sectionId, assume accesso completo
    
    const visibility = sectionVisibilities.find((v) => v.sectionId === sectionId);
    if (!visibility) return "full"; // Se non trovato, assume accesso completo
    
    if (!visibility.isActive) return "hidden"; // Se globalmente disattivo, nascosto
    
    const userRole = getUserRole();
    const roleAccess = visibility.roleConfig[userRole as keyof typeof visibility.roleConfig];
    
    return roleAccess || "hidden"; // Default: hidden
  }

  const sections = useMemo(() => [primarySection, infoSection], []);
  const guestAuthItems = useMemo(
    () => utilitySection.items.filter(
      (item) => item.actionId === "openLogin" || item.actionId === "openRegister"
    ),
    []
  );
  const utilityNavItems = useMemo(
    () => utilitySection.items.filter(
      (item) => item.actionId !== "openLogin" && item.actionId !== "openRegister"
    ),
    []
  );
  const mobileUtilityItems = useMemo(() => utilitySection.items, []);

  const hashSectionIds = useMemo(
    () =>
      sections
        .flatMap((s) => s.items)
        .map((item) => item.href)
        .filter((href): href is string => !!href && href.includes("#"))
        .map((href) => href.split("#")[1]),
    [sections]
  );
  const activeHashSection = useActiveHashSection(hashSectionIds);

  function isActive(item: SidebarItem) {
    if (!item.href) return false;

    const hashIndex = item.href.indexOf("#");
    if (hashIndex !== -1) {
      const targetPath = item.href.slice(0, hashIndex) || "/";
      const targetHash = item.href.slice(hashIndex + 1);
      return pathname === targetPath && activeHashSection === targetHash;
    }

    if (item.activeMatch === "exact" || item.href === "/") {
      // On "/", don't show Home as active once scroll has entered a tracked
      // section further down (e.g. #orari) — that section's own item takes over.
      return pathname === item.href && !activeHashSection;
    }
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  function getLabel(item: SidebarItem) {
    const namespace = item.labelNamespace ?? (item.type === "primary-nav" ? "nav" : "sidebar");
    switch (namespace) {
      case "nav":
        return tNav(item.labelKey as Parameters<typeof tNav>[0]);
      case "auth":
        return tAuth(item.labelKey as Parameters<typeof tAuth>[0]);
      case "common":
        return tCommon(item.labelKey as Parameters<typeof tCommon>[0]);
      default:
        return tSidebar(item.labelKey as Parameters<typeof tSidebar>[0]);
    }
  }

  function handleAction(item: SidebarItem) {
    if (item.actionId === "openLogin") {
      closeMobile();
      setShowLoginModal(true);
    }
    if (item.actionId === "openRegister") {
      closeMobile();
      setShowRegisterModal(true);
    }
    if (item.actionId === "toggleDock") {
      toggleCompact();
    }
  }

  function canShow(item: SidebarItem) {
    if (item.requiresAdmin && !isAdmin) return false;
    if (item.requiresAuth && type === "guest") return false;
    if (item.requiresGuest && type !== "guest") return false;
    return true;
  }

  function renderItem(item: SidebarItem) {
    if (!canShow(item)) return null;

    // Controlla la visibilità dinamica della sezione
    const sectionAccess = getAccessForSection(item.sectionId);
    
    // Se hidden e le visibilità sono state caricate, non renderizzare
    if (sectionAccess === "hidden" && visibilitiesLoaded) {
      return null;
    }

    const label = getLabel(item);
    const subLabel = item.subKey ? tSidebar(item.subKey as Parameters<typeof tSidebar>[0]) : null;
    // Una riga per voce, come un indice: la spiegazione è nel suggerimento.
    const title = subLabel ? `${label}: ${subLabel}` : label;
    const active = isActive(item);
    const Icon = item.icon;
    
    // Determina se mostrare coming soon solo in base al DB (section_visibility)
    const isComingSoon = sectionAccess === "coming_soon" && visibilitiesLoaded;
    
    const isToggle = item.type === "mode-toggle";
    const isSelected = isToggle && item.actionId === "toggleDock" ? isCompact : false;
    const isActiveState = active || isSelected;

    // Geometria identica nei due stati: l'icona resta al centro della
    // colonna compatta (8px del dock + 19px + 9px = 36px), le etichette
    // vengono solo tagliate dalla larghezza del dock e sfumano. Lo stato
    // compatto è nel CSS (variante dock-compact, solo da lg), non in React:
    // così il primo paint è già giusto.
    const baseClass = `sidebar-link group flex min-h-11 w-full items-center gap-2.5 overflow-hidden rounded-command py-2 ps-[19px] pe-3 text-start text-base transition-colors focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-gold`;
    const labelClass = "min-w-0 flex-1 transition-opacity duration-150 dock-compact:opacity-0";
    const badgeClass = "transition-opacity duration-150 dock-compact:opacity-0";

    if (isComingSoon) {
      return (
        <div
          key={item.id}
          className={`${baseClass} cursor-not-allowed text-muted`}
          aria-disabled="true"
          title={title}
        >
          <Icon className="h-4.5 w-4.5 shrink-0" />
          <div className={labelClass}>
            <span className="block truncate">{label}</span>
          </div>
          <span className={`shrink-0 text-xs text-muted italic rtl:not-italic ${badgeClass}`}>
            {tCommon("comingSoonTag")}
          </span>
        </div>
      );
    }

    const activeClass = isActiveState
      ? // Voce attiva: fondo rialzato, testo nel colore della sezione e una
        // piccola croce nel margine, che sta nei 19px prima dell'icona (la
        // geometria della voce non cambia).
        "relative bg-surface text-tono [-webkit-text-stroke:0.45px]"
      : "text-foreground hover:bg-binding-hover";
    // La croce segna solo la pagina in cui ci si trova, non un comando premuto.
    const mark = active && <CopticCross className="absolute start-px top-1/2 h-3 w-3 -translate-y-1/2" />;
    // Contorno discreto sulla voce "Profilo" finché l'utente non ha collegato
    // nessun provider esterno — sparisce da solo appena ne collega uno.
    const needsOAuthNudge = item.id === "profilo" && hasLinkedProvider === false;
    const nudgeClass = needsOAuthNudge && !isActiveState ? "ring-1 ring-inset ring-control" : "";

    if (item.href) {
      return (
        <HashLink
          key={item.id}
          href={item.href}
          onClick={closeMobile}
          data-tono={tonoDi(item.id)}
          aria-current={active ? "page" : undefined}
          className={`${baseClass} ${activeClass} ${nudgeClass}`}
          title={title}
        >
          {mark}
          <Icon className="text-tono h-4.5 w-4.5 shrink-0" aria-hidden />
          <div className={labelClass}>
            <span className="block truncate">{label}</span>
          </div>
        </HashLink>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleAction(item)}
        aria-pressed={isToggle ? isSelected : undefined}
        className={`${baseClass} ${activeClass}`}
        title={label}
      >
        {mark}
        <Icon className="h-4.5 w-4.5 shrink-0 rtl:-scale-x-100" aria-hidden />
        <span className={`${labelClass} truncate`}>{label}</span>
      </button>
    );
  }

  return (
    <>
      <div
        id="sidebar-overlay"
        className={`fixed inset-0 z-40 bg-foreground/35 transition-opacity duration-300 ease-out lg:hidden ${isMobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={closeMobile}
        aria-hidden="true"
      />

      <aside
        id="mobile-sidebar"
        style={{ width: "var(--dock-width)" }}
        // Altezza da top/bottom, non da 100vh: su telefono 100vh supera lo
        // schermo visibile. Il padding della navbar è costante, così il dock
        // non salta quando la navbar si nasconde scorrendo. Sotto lg il drawer
        // finisce sopra la barra in basso, che resta visibile e cliccabile.
        className={`sidebar-panel binding print:hidden fixed start-0 top-0 bottom-[calc(var(--dock-bottom-height)+env(safe-area-inset-bottom))] z-40 flex flex-col min-h-0 pt-[var(--topbar-height)] lg:bottom-0 lg:pt-[var(--topbar-offset)] border-e border-control/55 [transition-property:width,translate,opacity,padding-top] [transition-duration:220ms,220ms,220ms,300ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${isMobileOpen ? "translate-x-0 opacity-100" : "max-lg:-translate-x-full max-lg:rtl:translate-x-full max-lg:opacity-0 max-lg:pointer-events-none"}`}
        ref={panelRef}
        aria-label={tSidebar("navigazione")}
        inert={drawerHidden}
      >
        <div className="shrink-0 border-b border-control/55 px-2 py-2.5 lg:hidden">
          <div className="p-0.5">
            <p className="rubric ps-[19px] pe-3 pb-1.5">
              {tSidebar("utility")}
            </p>
            <div className="space-y-1">
              {mobileUtilityItems.map((item) => renderItem(item))}
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain px-2 py-3 pb-6 lg:pb-3">
          {sections.map((section) => {
            const sectionLabel = tSidebar(section.labelKey as Parameters<typeof tSidebar>[0]);
            return (
              <nav key={section.id} aria-label={sectionLabel} className="mb-3">
                <p className="rubric mb-1.5 ps-[19px] pe-3 whitespace-nowrap transition-opacity duration-150 dock-compact:opacity-0">
                  {sectionLabel}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => renderItem(item))}
                </div>
              </nav>
            );
          })}
        </div>

        {/* Utility desktop e toggle del compatto: sotto lg le utility sono in
            cima al drawer e il compatto non esiste. */}
        <div className="border-t border-control/55 px-2 py-3 space-y-2 max-lg:hidden">
          <nav aria-label={tSidebar(utilitySection.labelKey as Parameters<typeof tSidebar>[0])}>
            <p className="rubric hidden mb-1.5 ps-[19px] pe-3 whitespace-nowrap transition-opacity duration-150 lg:flex dock-compact:opacity-0">
              {tSidebar(utilitySection.labelKey as Parameters<typeof tSidebar>[0])}
            </p>
            <div className="hidden space-y-1 lg:block">
              {utilityNavItems.map((item) => renderItem(item))}
              <div className="hidden lg:block space-y-1">
                {guestAuthItems.map((item) => renderItem(item))}
              </div>
            </div>
          </nav>
          <div className="pt-2">
            {modeToggleItems.map((item) => renderItem(item))}
          </div>
        </div>
      </aside>
    </>
  );
}
