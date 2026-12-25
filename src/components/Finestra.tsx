"use client";

import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { useScrollLock } from "@/lib/use-scroll-lock";

interface FinestraProps {
  titolo: ReactNode;
  /** Riga sotto il titolo, per esempio il passaggio in corso. */
  sottotitolo?: ReactNode;
  onChiudi: () => void;
  /** Chiude anche toccando fuori. Solo dove non si perdono dati scritti. */
  chiudiFuori?: boolean;
  larghezza?: string;
  /** Contenitore che scorre: serve a chi porta in vista un campo con errore. */
  contenitoreRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

/**
 * Finestra del sito (accesso, registrazione, iscrizione). Usa <dialog>: il
 * browser tiene il fuoco dentro, rende inerte la pagina sotto, chiude con Esc
 * e riporta il fuoco al pulsante di partenza. Si monta quando serve e si
 * smonta per chiuderla.
 */
export default function Finestra({
  titolo,
  sottotitolo,
  onChiudi,
  chiudiFuori = false,
  larghezza = "max-w-lg",
  contenitoreRef,
  children,
}: FinestraProps) {
  const tc = useTranslations("common");
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titoloRef = useRef<HTMLHeadingElement>(null);
  useScrollLock(true);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    dialog.showModal();
    // Sul titolo e non sul primo campo: su telefono la tastiera coprirebbe tutto.
    titoloRef.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={id}
      onCancel={(e) => {
        // Esc: la chiusura passa dallo stato di chi l'ha aperta.
        e.preventDefault();
        onChiudi();
      }}
      onMouseDown={(e) => {
        if (chiudiFuori && e.target === e.currentTarget) onChiudi();
      }}
      className={`dialog-panel m-auto w-[calc(100%-1rem)] ${larghezza} max-h-[calc(100dvh-1rem)] overflow-hidden p-0 text-foreground backdrop:bg-foreground/55`}
    >
      <div ref={contenitoreRef} className="max-h-[calc(100dvh-1rem-2px)] overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b-2 border-tono bg-background py-2 ps-4 pe-2 sm:ps-6">
          <div className="min-w-0 py-1.5">
            <h2 id={id} ref={titoloRef} tabIndex={-1} className="section-title outline-none">
              {titolo}
            </h2>
            {sottotitolo && <p className="text-base text-muted">{sottotitolo}</p>}
          </div>
          <button
            type="button"
            onClick={onChiudi}
            aria-label={tc("close")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-command text-foreground hover:bg-surface-alt focus-visible:-outline-offset-2"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="px-4 pt-4 pb-6 sm:px-6">{children}</div>
      </div>
    </dialog>
  );
}
