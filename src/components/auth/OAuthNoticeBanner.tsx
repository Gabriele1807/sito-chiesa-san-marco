"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Info, X } from "lucide-react";

const NOTICES: Record<string, "oauthNoticeAlreadyRegistered"> = {
  already_registered: "oauthNoticeAlreadyRegistered",
};

/**
 * Avviso dopo un accesso con Google/Facebook (?oauthNotice=<codice>), per
 * ora solo "eri già registrato": chi sceglie "Registrati con Google" con un
 * account già registrato entra nell'account esistente e deve capire perché
 * non vede il modulo di registrazione. Il parametro viene tolto dall'URL.
 */
export default function OAuthNoticeBanner() {
  const t = useTranslations("auth");
  const pathname = usePathname();
  const [notice, setNotice] = useState<(typeof NOTICES)[string] | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("oauthNotice");
    if (!code) return;
    url.searchParams.delete("oauthNotice");
    window.history.replaceState(window.history.state, "", url.toString());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- parametro letto una volta dall'URL
    setNotice(NOTICES[code] ?? null);
  }, [pathname]);

  if (!notice) return null;

  return (
    <div
      role="status"
      className="velo mt-3 flex items-start gap-3 rounded-page px-4 py-3 text-base"
    >
      <Info className="text-tono mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <p className="text-foreground min-w-0 flex-1">{t(notice)}</p>
      <button
        type="button"
        onClick={() => setNotice(null)}
        aria-label={t("oauthNoticeClose")}
        className="-me-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-command text-foreground hover:bg-surface-alt"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}
