/**
 * SectionVisibilityGate - Server Component
 * Verifica l'accesso alla sezione e mostra:
 * - Contenuto se accesso è "full"
 * - Coming Soon se accesso è "coming_soon"  
 * - Accesso negato se accesso è "hidden"
 */

import { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { getSectionAccess } from "@/lib/section-access";
import ComingSoonPage from "@/components/ComingSoonPage";
import SectionHeading from "@/components/ornament/SectionHeading";
import Link from "next/link";

interface SectionVisibilityGateProps {
  sectionId: string;
  title: string;
  children: ReactNode;
  /**
   * Facoltativo: oltre questo tempo (database lento o irraggiungibile) si
   * applica lo stesso ripiego di getSectionAccess in caso di errore
   * ("full"), così la pagina non resta bloccata.
   */
  timeoutMs?: number;
}

export default async function SectionVisibilityGate({
  sectionId,
  title,
  children,
  timeoutMs,
}: SectionVisibilityGateProps) {
  const tCommon = await getTranslations("common");

  // Verifica l'accesso dell'utente a questa sezione
  let timer: ReturnType<typeof setTimeout> | undefined;
  const access = timeoutMs
    ? await Promise.race([
        getSectionAccess(sectionId),
        new Promise<"full">((resolve) => {
          timer = setTimeout(() => resolve("full"), timeoutMs);
        }),
      ]).finally(() => clearTimeout(timer))
    : await getSectionAccess(sectionId);

  // Se accesso negato completamente
  if (access === "hidden") {
    return (
      <>
        <SectionHeading as="h1" testata={false} title={tCommon("accessDenied")} description={tCommon("noPermission")} />
        <Link href="/" className="btn-primary mt-6 self-start">
          {tCommon("backHome")}
        </Link>
      </>
    );
  }

  // Se accesso coming soon
  if (access === "coming_soon") {
    return <ComingSoonPage title={title} description={tCommon("comingSoonDescription")} />;
  }

  // Se accesso completo, mostra il contenuto
  return <>{children}</>;
}
