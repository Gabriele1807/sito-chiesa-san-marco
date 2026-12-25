"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { withHash } from "@/lib/url-state";

/** Chi sta dentro la sezione può chiuderla (es. dopo aver scelto una festa dall'elenco). */
const ExpandableSectionContext = createContext<{ close: () => void } | null>(null);

/** `null` fuori da una ExpandableSection. */
export function useExpandableSection() {
  return useContext(ExpandableSectionContext);
}

/**
 * Sezione che si espande al clic e scorre fino a sé.
 *
 * - Intestazione = pulsante (`aria-expanded`, `aria-controls`); il pannello
 *   è nascosto con `inert` finché è chiuso, quindi non entra nella tastiera.
 * - Il contenuto si monta alla prima apertura (utile per elenchi pesanti) e
 *   poi resta montato: richiudendo non si perde lo stato.
 * - All'apertura la sezione scorre in cima alla vista (`smooth`, `auto` con
 *   `prefers-reduced-motion`); il margine `scroll-mt-24` lascia spazio alla
 *   barra superiore.
 * - Chi sta dentro può chiuderla con `useExpandableSection().close()`: la
 *   chiusura è immediata (senza animazione) perché chi la chiede sta per
 *   scorrere altrove e non deve inseguire un contenuto che si sposta.
 * - L'indirizzo segue la sezione: `#id` mentre è aperta. Un indirizzo con
 *   `#id` (anche dopo un redirect) la apre e scorre fino a lei.
 */
export default function ExpandableSection({
  id,
  title,
  description,
  icon,
  headingLevel = 2,
  children,
}: {
  /** Frammento dell'indirizzo, ad es. "feste" per `#feste`. */
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  headingLevel?: 2 | 3;
  children: ReactNode;
}) {
  const uid = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [instant, setInstant] = useState(false);
  const Heading = headingLevel === 2 ? "h2" : "h3";

  function reveal() {
    setInstant(false);
    setMounted(true);
    setOpen(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      sectionRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    );
  }

  function close() {
    setInstant(true);
    setOpen(false);
    if (window.location.hash === `#${id}`) {
      window.history.replaceState(null, "", withHash(window.location.href, null));
    }
  }

  function toggle() {
    if (open) {
      setInstant(false);
      setOpen(false);
      if (window.location.hash === `#${id}`) {
        window.history.replaceState(null, "", withHash(window.location.href, null));
      }
    } else {
      reveal();
      window.history.replaceState(null, "", withHash(window.location.href, id));
    }
  }

  // Indirizzo con #id (apertura della pagina o cambio di frammento).
  useEffect(() => {
    const syncWithHash = () => {
      if (window.location.hash === `#${id}`) reveal();
    };
    syncWithHash();
    window.addEventListener("hashchange", syncWithHash);
    return () => window.removeEventListener("hashchange", syncWithHash);
  }, [id]);

  const headingId = `${uid}-heading`;
  const panelId = `${uid}-panel`;

  return (
    <ExpandableSectionContext.Provider value={{ close }}>
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={headingId}
      className="scroll-mt-24 border-y border-control"
    >
      <Heading id={headingId}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className="group hover:bg-surface flex w-full items-center gap-3 px-1 py-3 text-start transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {icon}
          <span className="min-w-0 flex-1">
            <span className="section-title block underline decoration-1 underline-offset-4 group-hover:decoration-2">{title}</span>
            {description && (
              <span className="text-muted mt-0.5 block text-base">
                {description}
              </span>
            )}
          </span>
          <ChevronDown
            className={`text-tono h-5 w-5 shrink-0 motion-safe:transition-transform motion-safe:duration-300 ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>
      </Heading>
      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        inert={!open}
        className={`grid ${instant ? "" : "motion-safe:transition-[grid-template-rows] motion-safe:duration-300"} ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pt-4 pb-6">{mounted ? children : null}</div>
        </div>
      </div>
    </section>
    </ExpandableSectionContext.Provider>
  );
}
