"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { DOCK_COMPACT_KEY } from "./dock-compact-script";

const DESKTOP_QUERY = "(min-width: 1024px)";

interface SidebarContextValue {
  isMobileOpen: boolean;
  /** true da lg in su, dove il dock è fisso e il drawer non si usa. */
  isDesktop: boolean;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
  isCompact: boolean;
  toggleCompact: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    // Lo script inline (dock-compact-script.ts) ha già messo l'attributo prima
    // del primo paint: qui lo stato React si allinea, senza riscrivere nulla.
    // Leggerlo nello stato iniziale renderebbe il client diverso dall'HTML del
    // server (hydration mismatch); l'aspetto dipende comunque solo dal CSS.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsCompact(document.documentElement.dataset.dock === "compact");
  }, []);

  // Desktop (≥ lg): il dock è sempre visibile e il drawer non esiste.
  // Prima dell'idratazione vale false: il drawer chiuso è comunque fuori schermo.
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const sync = () => {
      setIsDesktop(mq.matches);
      // Allargando la finestra il drawer aperto non deve restare "aperto"
      // (con lo scroll bloccato) senza essere visibile.
      if (mq.matches) setIsMobileOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Qualunque cambio di pagina (link, indietro/avanti) chiude il drawer.
  const pathname = usePathname();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileOpen || isDesktop) return undefined;

    // Blocco sull'elemento radice: su <body> Safari iOS continua a scorrere.
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileOpen, isDesktop]);

  const openMobile = useCallback(() => setIsMobileOpen(true), []);
  const closeMobile = useCallback(() => setIsMobileOpen(false), []);
  const toggleMobile = useCallback(() => setIsMobileOpen((prev) => !prev), []);
  // Attributo e preferenza si scrivono nel gestore del click, non in un
  // effetto: un effetto al montaggio sovrascriveva il valore salvato prima
  // di averlo letto, e il dock tornava largo a ogni ricarica.
  const toggleCompact = useCallback(() => {
    const root = document.documentElement;
    const next = root.dataset.dock !== "compact";
    if (next) root.dataset.dock = "compact";
    else delete root.dataset.dock;
    try {
      window.localStorage.setItem(DOCK_COMPACT_KEY, next ? "true" : "false");
    } catch {
      // Storage non disponibile (es. navigazione privata): vale per la visita.
    }
    setIsCompact(next);
  }, []);

  const value = useMemo<SidebarContextValue>(
    () => ({
      isMobileOpen,
      isDesktop,
      openMobile,
      closeMobile,
      toggleMobile,
      isCompact,
      toggleCompact,
    }),
    [closeMobile, isCompact, isDesktop, isMobileOpen, openMobile, toggleCompact, toggleMobile]
  );

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used inside a SidebarProvider");
  }
  return context;
}
