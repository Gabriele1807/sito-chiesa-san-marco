"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

/** Messaggio d'errore di un campo o di un modulo: icona, testo e annuncio. */
export function Errore({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-2 text-base text-danger">
      <AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Riquadro d'errore per l'intero modulo (risposta del server, rete). */
export function ErroreModulo({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-page border-s-4 border-danger bg-velo-danger px-3 py-2 text-base text-danger">
      <AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden />
      <p className="min-w-0">{children}</p>
    </div>
  );
}

interface CampoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  etichetta: ReactNode;
  errore?: string;
  /** Riga di aiuto sotto il campo. */
  aiuto?: ReactNode;
  /** Testo accanto all'etichetta, per esempio «(opzionale)». */
  nota?: ReactNode;
}

/**
 * Campo con etichetta sempre visibile, errore accanto al campo e collegato
 * (aria-invalid, aria-describedby). Una password ha il pulsante per vederla.
 */
export default function Campo({ etichetta, errore, aiuto, nota, type = "text", ...input }: CampoProps) {
  const t = useTranslations("auth");
  const auto = useId();
  const id = input.id ?? auto;
  const [visibile, setVisibile] = useState(false);
  const password = type === "password";
  const descrizioni = [errore && `${id}-errore`, aiuto && `${id}-aiuto`, input["aria-describedby"]]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-base text-foreground">
        {etichetta}
        {nota && <span className="text-muted"> {nota}</span>}
      </label>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={password && visibile ? "text" : type}
          aria-invalid={errore ? true : undefined}
          aria-describedby={descrizioni || undefined}
          className={`input-field min-h-11 aria-invalid:border-2 aria-invalid:border-danger ${password ? "pe-12" : ""}`}
        />
        {password && (
          <button
            type="button"
            onClick={() => setVisibile((v) => !v)}
            aria-label={visibile ? t("nascondiPassword") : t("mostraPassword")}
            aria-pressed={visibile}
            className="absolute end-0 top-0 flex h-full w-11 items-center justify-center rounded-command text-muted hover:text-foreground"
          >
            {visibile ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        )}
      </div>
      {errore && <Errore id={`${id}-errore`}>{errore}</Errore>}
      {aiuto && (
        <div id={`${id}-aiuto`} className="mt-1 text-sm text-muted">
          {aiuto}
        </div>
      )}
    </div>
  );
}

/** Regole da rispettare, con segno e testo: il colore da solo non basta. */
export function Regole({ voci }: { voci: { ok: boolean; testo: string }[] }) {
  const t = useTranslations("auth");
  return (
    <ul className="space-y-0.5">
      {voci.map((v) => (
        <li key={v.testo} className={`flex gap-2 ${v.ok ? "text-success" : ""}`}>
          <span aria-hidden className="w-4 shrink-0 text-center">
            {v.ok ? "✓" : "–"}
          </span>
          <span>
            {v.testo}
            {v.ok && <span className="sr-only"> ({t("regolaOk")})</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
