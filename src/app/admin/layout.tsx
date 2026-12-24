// FIX [9] — Simplified admin layout: sidebar/topbar moved to (dashboard)/layout.tsx
// so /admin/login renders without sidebar
import { Alegreya_Sans } from "next/font/google";

// Il pannello tiene il suo carattere senza grazie, caricato solo qui.
const adminFont = Alegreya_Sans({
  variable: "--font-admin",
  subsets: ["latin", "latin-ext", "greek"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // L'admin resta sempre da sinistra a destra, anche con la lingua araba
    // (il sito pubblico è RTL in arabo): il suo layout usa posizioni fisse a sinistra.
    <div dir="ltr" className={`${adminFont.variable} admin-shell min-h-screen`}>
      {children}
    </div>
  );
}
