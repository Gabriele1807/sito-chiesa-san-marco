"use client";

import { useEffect } from "react";

/**
 * Blocca lo scorrimento della pagina sotto una finestra modale o un drawer.
 *
 * Più elementi possono chiedere il blocco insieme (ad esempio il drawer
 * mobile e un modale): un contatore tiene il blocco finché ne resta uno solo
 * attivo, e ripristina lo stato originale all'ultimo rilascio.
 *
 * Il blocco è sull'elemento radice, perché su <body> Safari iOS continua a
 * scorrere. Se la pagina ha la barra di scorrimento, si riserva il suo spazio
 * (`scrollbar-gutter`): senza, il contenuto si allargherebbe di qualche pixel
 * ogni volta che il modale si apre.
 */
let activeLocks = 0;
let saved: { overflow: string; scrollbarGutter: string } | null = null;

function acquire() {
  if (activeLocks === 0) {
    const root = document.documentElement;
    saved = { overflow: root.style.overflow, scrollbarGutter: root.style.scrollbarGutter };
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
  }
  activeLocks += 1;
}

function release() {
  activeLocks = Math.max(0, activeLocks - 1);
  if (activeLocks === 0 && saved) {
    const root = document.documentElement;
    root.style.overflow = saved.overflow;
    root.style.scrollbarGutter = saved.scrollbarGutter;
    saved = null;
  }
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return undefined;
    acquire();
    return release;
  }, [active]);
}
