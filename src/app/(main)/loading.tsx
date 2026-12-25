import { getTranslations } from "next-intl/server";

/** La forma della pagina in arrivo: fascia del titolo e righe, alle stesse misure. */
export default async function MainLoading() {
  const t = await getTranslations("common");
  return (
    <div role="status">
      <span className="sr-only">{t("caricamento")}</span>
      <div className="fascia pt-4 pb-4 sm:pt-6 sm:pb-6" aria-hidden>
        <div className="h-[2.1rem] w-1/2 max-w-sm rounded-page bg-surface-2 sm:h-[2.7rem]" />
        <div className="mt-2 h-5 w-4/5 max-w-xl rounded-page bg-surface-2" />
      </div>
      <div className="mt-6 divide-y divide-border border-y border-border" aria-hidden>
        {[0, 1, 2, 3].map((riga) => (
          <div key={riga} className="flex gap-4 py-5">
            <div className="h-6 w-16 shrink-0 rounded-page bg-surface-2" />
            <div className="h-6 w-2/3 rounded-page bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
