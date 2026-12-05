import { revalidateTag } from "next/cache";

export type PublicContentTag = "icone" | "libreria" | "preghiere" | "video-corsi" | "eventi" | "orari" | "avvisi" | "calendario" | "site-content";

export function revalidatePublicContent(tag: PublicContentTag) {
  revalidateTag("content", "max");
  revalidateTag(tag, "max");
}

/**
 * Dopo una modifica di Personalizzazione: scadenza immediata (non
 * "stale-while-revalidate"), così chi ha appena salvato rivede subito la
 * pagina aggiornata invece del testo vecchio al primo ricaricamento.
 */
export function revalidateSiteContent() {
  revalidateTag("site-content", { expire: 0 });
}
