import { useLocale } from "next-intl";
import { contieneArabo } from "@/lib/lingua-testo";

/**
 * Testo salvato nel database, che può essere nell'altra lingua del sito (il
 * nome di una celebrazione in italiano dentro la pagina araba). Dichiara la
 * lingua, isola la direzione e usa il carattere giusto alla stessa altezza
 * apparente. Un testo nella lingua della pagina resta com'è.
 */
export default function Testo({ children }: { children: string }) {
  const arabo = useLocale() === "ar";
  const inArabo = contieneArabo(children);
  if (arabo === inArabo) return children;
  return inArabo ? (
    <bdi lang="ar" className="arabo">
      {children}
    </bdi>
  ) : (
    <bdi lang="it" className="latino">
      {children}
    </bdi>
  );
}
