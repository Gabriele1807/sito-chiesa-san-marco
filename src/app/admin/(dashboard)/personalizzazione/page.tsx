import type { Metadata } from "next";
import PersonalizzazioneEditor from "@/components/admin/personalizzazione/PersonalizzazioneEditor";

export const metadata: Metadata = {
  title: "Personalizzazione | Admin",
  description: "Modifica i testi del sito senza toccare il codice",
};

export default function AdminPersonalizzazionePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-foreground text-2xl font-bold">Personalizzazione</h1>
        <p className="text-foreground/70 mt-2 max-w-3xl text-sm">
          Cambia i testi del sito senza toccare il codice: contatti, home, chi siamo, titoli delle pagine e dati
          dell&apos;ente nel piè di pagina. Ciò che non modifichi resta com&apos;è. Ogni modifica è pubblica subito,
          è registrata nella cronologia e si può annullare.
        </p>
      </div>
      <PersonalizzazioneEditor />
    </div>
  );
}
