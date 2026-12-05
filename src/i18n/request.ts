import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { applyMessageOverrides } from "@/lib/site-content/merge";
import { getOverridesSafe } from "@/lib/site-content/data";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  // Solo le lingue con un file di messaggi: un cookie con un valore diverso
  // farebbe fallire l'import dinamico qui sotto e quindi ogni pagina.
  const requested = cookieStore.get("locale")?.value;
  const locale = requested === "ar" ? "ar" : "it";

  const defaults = (await import(`../messages/${locale}.json`)).default;
  // Testi modificati dal pannello Personalizzazione, sopra i predefiniti.
  // Mai un errore qui: senza database restano i testi del codice.
  const { data: overrides } = await getOverridesSafe();

  return {
    locale,
    messages: applyMessageOverrides(defaults, overrides, locale),
  };
});
