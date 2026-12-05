import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  // Solo le lingue con un file di messaggi: un cookie con un valore diverso
  // farebbe fallire l'import dinamico qui sotto e quindi ogni pagina.
  const requested = cookieStore.get("locale")?.value;
  const locale = requested === "ar" ? "ar" : "it";

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
