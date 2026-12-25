"use client";

import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { FacebookIcon, GoogleIcon } from "./ProviderIcons";

export type NomeProvider = "google" | "facebook";

const PROVIDER = [
  { nome: "google", Icona: GoogleIcon, testo: "oauthContinueWithGoogle" },
  { nome: "facebook", Icona: FacebookIcon, testo: "oauthContinueWithFacebook" },
] as const;

/** «Continua con Google / Facebook», uguale in accesso e registrazione. */
export default function Provider({
  inCorso,
  onScegli,
}: {
  inCorso: NomeProvider | null;
  onScegli: (provider: NomeProvider) => void;
}) {
  const t = useTranslations("auth");
  return (
    <div className="mt-4">
      <p className="mb-3 flex items-center gap-3 text-base text-muted">
        <span className="h-px flex-1 bg-border" aria-hidden />
        {t("oauthDivider")}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </p>
      <div className="space-y-2">
        {PROVIDER.map(({ nome, Icona, testo }) => (
          <button
            key={nome}
            type="button"
            onClick={() => onScegli(nome)}
            disabled={inCorso !== null}
            className="btn-secondary w-full"
          >
            {inCorso === nome ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            ) : (
              <Icona className="h-5 w-5" />
            )}
            {t(testo)}
          </button>
        ))}
      </div>
    </div>
  );
}
