"use client";

import { useEffect, useId } from "react";

interface Props {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  /** Testo del pulsante di conferma (predefinito "Elimina"). */
  confirmLabel?: string;
  loadingLabel?: string;
  /** "danger" (rosso, predefinito) per eliminazioni, "primary" per altre azioni. */
  tone?: "danger" | "primary";
}

export default function ConfirmModal({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  loading,
  confirmLabel = "Elimina",
  loadingLabel = "Eliminazione in corso",
  tone = "danger",
}: Props) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="animate-fade-in fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-scale-in w-full max-w-md rounded-xl border border-border bg-surface p-6"
      >
        <h3 id={titleId} className="mb-2 text-lg font-medium text-foreground">
          {title}
        </h3>
        <p className="mb-6 text-sm text-foreground/70">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="adm-btn adm-btn-secondary"
          >
            Annulla
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`adm-btn ${tone === "danger" ? "adm-btn-danger" : "adm-btn-primary"}`}
          >
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
