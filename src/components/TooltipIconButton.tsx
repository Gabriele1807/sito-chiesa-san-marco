"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * Pulsante quadrato con sola icona e tooltip vero (non `title`).
 *
 * - Nome accessibile: `label` in `aria-label`; il tooltip lo ripete ed è
 *   collegato con `aria-describedby`.
 * - Il tooltip compare al passaggio del mouse e al focus da tastiera, e si
 *   chiude con Esc senza spostare il focus (WCAG 1.4.13).
 * - Area di tocco 44×44 px. Su schermi touch il tooltip non compare:
 *   chi lo usa deve affiancare una spiegazione visibile.
 * - Stile dei pulsanti secondari del sito, nessun colore nuovo.
 */
export default function TooltipIconButton({
  label,
  onClick,
  children,
  className = "",
}: {
  /** Verbo all'infinito + oggetto, nella lingua corrente. */
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  const tipId = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = (hovered || focused) && !dismissed;

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={() => {
        setHovered(true);
        setDismissed(false);
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={tipId}
        onClick={onClick}
        onFocus={() => {
          setFocused(true);
          setDismissed(false);
        }}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && visible) {
            e.stopPropagation();
            setDismissed(true);
          }
        }}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center border border-foreground/30 bg-transparent text-foreground transition-colors duration-200 hover:border-foreground/60 hover:bg-surface-alt active:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${className}`}
      >
        {children}
      </button>
      <span
        id={tipId}
        role="tooltip"
        className={`bg-foreground text-background pointer-events-none absolute end-0 top-full z-20 mt-2 w-max max-w-[min(18rem,80vw)] px-3 py-1.5 text-sm leading-snug motion-safe:transition-opacity motion-safe:duration-150 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        {label}
      </span>
    </span>
  );
}
