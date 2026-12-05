const createNextIntlPlugin = require("next-intl/plugin");

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// La Content-Security-Policy delle pagine non è qui: è generata per ogni
// richiesta con un nonce in src/proxy.ts (vedi src/lib/security/csp.ts).
// Un header CSP statico in più verrebbe applicato insieme a quello del
// proxy e rimetterebbe 'unsafe-inline' nella risposta.

// Funzioni del browser che il sito non usa: disattivate per tutti i frame
// (la posizione resta al solo dominio del sito, vedi sotto).
const permissionsPolicy = [
  "camera=()",
  "microphone=()",
  // Il pannello Luogo e sole del calendario chiede la posizione: solo il sito stesso.
  "geolocation=(self)",
  "payment=()",
  "usb=()",
  "serial=()",
  "bluetooth=()",
  "hid=()",
  "midi=()",
  "magnetometer=()",
  "gyroscope=()",
  "accelerometer=()",
  "browsing-topics=()",
].join(", ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Solo i test end-to-end (scripts/e2e/test-env.mjs) impostano NEXT_DIST_DIR,
  // così la build di test non si mescola con quella di sviluppo o produzione.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
      {
        protocol: "https",
        hostname: "yt3.ggpht.com",
      },
      {
        protocol: "https",
        hostname: "yt3.googleusercontent.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        // "Feste dell'anno" è ora una sottosezione del calendario copto. I
        // vecchi collegamenti (anche con ?anno=, che passa alla destinazione)
        // aprono /calendario con la sezione già espansa.
        source: "/calendario/feste",
        destination: "/calendario#feste",
        permanent: true,
      },
      {
        // Il modulo delle richieste di preghiera è stato rimosso dal sito.
        source: "/richieste-preghiera",
        destination: "/preghiere",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Service worker: mai in cache HTTP, altrimenti il browser non vede
        // gli aggiornamenti (vedi public/sw.js e src/components/pwa/PwaManager.tsx).
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/offline.html",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          }, // Referrer Policy: riduce i dati inviati verso domini esterni.
          {
            key: "X-Frame-Options",
            value: "DENY",
          }, // Clickjacking protection: impedisce l'embedding del sito in iframe altrui.
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          }, // MIME sniffing protection: forza il browser a rispettare i content type dichiarati.
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          }, // HSTS: forza l'uso di HTTPS su dominio e sottodomini.
          {
            key: "X-XSS-Protection",
            value: "0",
          }, // Legacy header: disabilita i vecchi filtri XSS del browser.
          {
            key: "Permissions-Policy",
            value: permissionsPolicy,
          }, // Disattiva le API del browser non usate (fotocamera, microfono, posizione...).
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          }, // Isola la finestra da quelle aperte da altri siti. Il login OAuth usa un redirect, non un popup.
        ],
      },
      {
        // Le risposte JSON delle API non devono mai eseguire nulla né essere
        // incorniciate: CSP minima solo per /api (le pagine hanno quella del proxy).
        source: "/api/(.*)",
        headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }],
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);
