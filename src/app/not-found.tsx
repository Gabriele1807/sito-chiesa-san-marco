import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PaginaNonTrovata from "@/components/PaginaNonTrovata";
import MainLayout from "./(main)/layout";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nonTrovata");
  return { title: t("titolo"), robots: { index: false } };
}

/** Un indirizzo che non esiste non passa dal layout pubblico: lo si aggiunge qui. */
export default function NotFound() {
  return (
    <MainLayout>
      <PaginaNonTrovata />
    </MainLayout>
  );
}
