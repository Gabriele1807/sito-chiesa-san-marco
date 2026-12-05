import { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireSuperAdminSession } from "@/lib/auth/session";
import SuperAdminSectionVisibilityManager from "@/components/admin/SuperAdminSectionVisibilityManager";
import { getAllSectionVisibilities } from "@/lib/mongo/visibility";
import type { SectionVisibility } from "@/types";

export const metadata: Metadata = {
  title: "Gestione Permessi Sezioni | Admin",
  description: "Gestione avanzata dei permessi di accesso per sezione e ruolo",
};

export default async function SuperAdminPermissionsPage() {
  // La voce è nascosta agli admin nella sidebar, ma la pagina era raggiungibile
  // da URL: le modifiche erano già bloccate dall'API, ora anche la vista.
  if (!(await requireSuperAdminSession())) {
    redirect("/admin");
  }

  // Carica i dati lato server
  let sections: SectionVisibility[] = [];
  try {
    sections = await getAllSectionVisibilities();
  } catch (error) {
    console.error("Errore nel caricamento sezioni:", error);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Gestione Permessi Sezioni</h1>
        <p className="text-foreground/70 mt-2">
          Configura i permessi di accesso per ogni sezione e ruolo. Puoi decidere quale ruolo avrà accesso completo, visualizzerà &quot;Coming Soon&quot; o non avrà accesso.
        </p>
      </div>

      {/* Manager Component */}
      <div>
        <SuperAdminSectionVisibilityManager sections={sections} />
      </div>
    </div>
  );
}
