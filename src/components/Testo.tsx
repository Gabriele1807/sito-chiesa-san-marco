import { useLocale } from "next-intl";

const ARABO = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC]/;

/**
 * Testo salvato nel database, che può essere nell'altra lingua del sito (il
 * nome di una celebrazione in italiano dentro la pagina araba). Dichiara la
 * lingua, isola la direzione e usa il carattere giusto alla stessa altezza
 * apparente. Un testo nella lingua della pagina resta com'è.
 */
export default function Testo({ children }: { children: string }) {
  const arabo = useLocale() === "ar";
  const contieneArabo = ARABO.test(children);
  if (arabo === contieneArabo) return children;
  return contieneArabo ? (
    <bdi lang="ar" className="arabo">
      {children}
    </bdi>
  ) : (
    <bdi lang="it" className="latino">
      {children}
    </bdi>
  );
}
