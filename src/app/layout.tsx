import type { Metadata, Viewport } from "next";
import {
  Alegreya,
  Alegreya_SC,
  Alegreya_Sans,
  Amiri,
  Noto_Naskh_Arabic,
  Noto_Sans_Coptic,
} from "next/font/google";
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
import { DOCK_COMPACT_SCRIPT } from "@/components/sidebar/dock-compact-script";
import { getHiddenKeys, getLegalEntity } from "@/lib/site-content/data";
import "./globals.css";

export const dynamic = "force-dynamic";

// Tipografia «Rubrica»: Alegreya (testo e titoli, con il greco), Alegreya SC
// per le rubriche, Alegreya Sans per l'interfaccia; Amiri e Noto Naskh Arabic
// per l'arabo; Noto Sans Coptic come ripiego per i caratteri copti
// (scaricato solo se compaiono, grazie a unicode-range).
const bodyFont = Alegreya_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext", "greek"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const displayFont = Alegreya({
  variable: "--font-display",
  subsets: ["latin", "latin-ext", "greek"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const rubricFont = Alegreya_SC({
  variable: "--font-rubric",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  display: "swap",
});

const arabicFont = Noto_Naskh_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

const arabicDisplayFont = Amiri({
  variable: "--font-arabic-display",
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
  themeColor: "#F8F2E9",
  colorScheme: "light",
};

// JSON-LD (schema.org) per la scheda locale/religiosa: aiuta i motori di
// ricerca a mostrare indirizzo e orari nella ricerca senza dover fare
// scraping del testo della pagina.
const buildStructuredData = (sameAs: string[]) => ({
  "@context": "https://schema.org",
  "@type": "PlaceOfWorship",
  name: SITE_NAME,
  url: SITE_URL,
  image: `${SITE_URL}/logo-san-marco.png`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Via Senato, 4",
    addressLocality: "Milano",
    postalCode: "20121",
    addressCountry: "IT",
  },
  sameAs,
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const [entity, hiddenKeys] = await Promise.all([getLegalEntity(), getHiddenKeys()]);
  const structuredData = buildStructuredData(
    [
      hiddenKeys.has("ente.facebookUrl") ? "" : entity.facebookUrl,
      hiddenKeys.has("ente.youtubeUrl") ? "" : entity.youtubeUrl,
    ].filter(Boolean)
  );
  // Nonce della CSP generato in src/proxy.ts: gli script inline qui sotto
  // non sono di Next.js e vanno marcati a mano.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-locale={locale} suppressHydrationWarning>
      <body
        className={`${bodyFont.variable} ${displayFont.variable} ${rubricFont.variable} ${arabicFont.variable} ${arabicDisplayFont.variable} ${copticFont.variable} force-motion antialiased`}
        suppressHydrationWarning
      >
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: DOCK_COMPACT_SCRIPT }} />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: EARLY_INSTALL_PROMPT_SCRIPT }} />
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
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
