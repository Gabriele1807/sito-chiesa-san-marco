import { getLocale } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import Pagina from "@/components/Pagina";
import { SidebarProvider } from "@/components/sidebar/SidebarContext";
import UrgentAvvisiBanner from "@/components/avvisi/UrgentAvvisiBanner";
import EmailVerifyBanner from "@/components/auth/EmailVerifyBanner";
import OAuthNoticeBanner from "@/components/auth/OAuthNoticeBanner";
import AvvisoOffline from "@/components/pwa/AvvisoOffline";
import { getActiveAvvisi } from "@/lib/db";
import { localizeAvviso } from "@/lib/mongo/announcements";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, avvisi] = await Promise.all([getLocale(), getActiveAvvisi()]);
  const urgenti = avvisi
    .filter((a) => a.livello === "urgente")
    .map((a) => ({ key: `${a.id}:${a.updatedAt}`, link: a.link || undefined, ...localizeAvviso(a, locale) }));

  return (
    <SidebarProvider>
      <div className="min-h-screen flex flex-col overflow-x-clip">
        <Navbar locale={locale} />
        <div className="main-shell flex flex-1 min-w-0 pt-[var(--topbar-height)]">
          <Sidebar />
          <main className="tavolo flex-1 min-w-0 flex flex-col w-0 overflow-x-clip">
            <Pagina>
              <AvvisoOffline />
              {urgenti.length > 0 && <UrgentAvvisiBanner avvisi={urgenti} />}
              <OAuthNoticeBanner />
              <EmailVerifyBanner />
              {children}
            </Pagina>
            <Footer />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
