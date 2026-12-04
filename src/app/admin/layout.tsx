// FIX [9] — Simplified admin layout: sidebar/topbar moved to (dashboard)/layout.tsx
// so /admin/login renders without sidebar
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // L'admin resta sempre da sinistra a destra, anche con la lingua araba
    // (il sito pubblico è RTL in arabo): il suo layout usa posizioni fisse a sinistra.
    <div dir="ltr" className="min-h-screen bg-surface-alt">
      {children}
    </div>
  );
}
