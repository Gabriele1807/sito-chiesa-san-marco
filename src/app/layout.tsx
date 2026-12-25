import type { Metadata, Viewport } from "next";
import { Gentium_Book_Plus, Noto_Naskh_Arabic, Noto_Sans_Coptic, Scheherazade_New } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AuthProvider } from "@/components/auth/AuthContext";
import LoginModal from "@/components/auth/LoginModal";
import RegisterModal from "@/components/auth/RegisterModal";
import PwaManager from "@/components/pwa/PwaManager";
import CookieBanner from "@/components/consent/CookieBanner";
import { EARLY_INSTALL_PROMPT_SCRIPT } from "@/components/pwa/early-install-script";
import { CORPO_SCRIPT } from "@/components/letture/preferenze";
import { DOCK_COMPACT_SCRIPT } from "@/components/sidebar/dock-compact-script";
import { STORAGE_SHIM_SCRIPT } from "@/lib/storage-shim-script";
import "./globals.css";

export const dynamic = "force-dynamic";

// Tipografia del design system Saint Mark: una famiglia per scrittura.
// Gentium Book Plus per italiano e greco, Scheherazade New per l'arabo. Noto
// Naskh Arabic resta solo come riserva per i segni che a Scheherazade mancano e
// Noto Sans Coptic per i caratteri copti: il browser li scarica solo se servono.
// L'area admin ha il suo font in src/app/admin/layout.tsx.
const latinFont = Gentium_Book_Plus({
  variable: "--font-latin",
  subsets: ["latin", "latin-ext", "greek"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const arabicFont = Scheherazade_New({
  variable: "--font-scheherazade",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

const arabicFallbackFont = Noto_Naskh_Arabic({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

const copticFont = Noto_Sans_Coptic({
  variable: "--font-coptic",
  subsets: ["coptic"],
  weight: "400",
  display: "swap",
  preload: false,
});

const SITE_NAME = "Chiesa Copta Ortodossa di San Marco – Milano";
const SITE_DESCRIPTION =
  "Sito ufficiale della Chiesa Copta Ortodossa di San Marco di Milano. Scopri le nostre icone sacre, testi liturgici, preghiere e gli eventi della comunità.";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://sito-chiesa-san-marco.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s – ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  verification: {
    google: "LxVneJq7smXaO5tzW9XtBiCi4MtKmVPOvO-7zP3R6L4",
  },
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/icons/icon-512.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  applicationName: "San Marco",
  // iOS: apertura a schermo intero dopo "Aggiungi alla schermata Home".
  appleWebApp: {
    capable: true,
    title: "San Marco",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#DCCEB1",
  colorScheme: "light",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  // Nonce della CSP generato in src/proxy.ts: gli script inline qui sotto
  // non sono di Next.js e vanno marcati a mano.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-locale={locale} suppressHydrationWarning>
      <body
        className={`${latinFont.variable} ${arabicFont.variable} ${arabicFallbackFont.variable} ${copticFont.variable} force-motion antialiased`}
        suppressHydrationWarning
      >
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: STORAGE_SHIM_SCRIPT }} />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: DOCK_COMPACT_SCRIPT }} />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: CORPO_SCRIPT }} />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: EARLY_INSTALL_PROMPT_SCRIPT }} />
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            {children}
            <LoginModal />
            <RegisterModal />
            <PwaManager />
            <CookieBanner />
          </AuthProvider>
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
