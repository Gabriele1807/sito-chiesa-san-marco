/**
 * Content-Security-Policy con nonce per richiesta (Snyk #5).
 *
 * Il nonce è generato in src/proxy.ts e messo sia sull'header della
 * richiesta (Next.js lo estrae da lì e lo applica ai propri script) sia
 * sulla risposta. Vedi node_modules/next/dist/docs/01-app/02-guides/
 * content-security-policy.md.
 *
 * - script-src: niente 'unsafe-inline'. 'strict-dynamic' lascia passare gli
 *   script caricati da uno script con nonce (bundle di Next, Vercel
 *   Analytics dopo il consenso). 'unsafe-eval' solo in sviluppo (HMR).
 * - style-src-elem con nonce: gli elementi <style> inline di Next ricevono il
 *   nonce automaticamente. Una direttiva con nonce ignora 'unsafe-inline',
 *   quindi gli attributi style="…" (React style={{}}, next/image con fill)
 *   sono ammessi a parte con style-src-attr 'unsafe-inline': non eseguono
 *   codice. Rischio residuo documentato in COMPLIANCE.md.
 */

export interface CspOptions {
  nonce: string;
  isDev: boolean;
  supabaseOrigin?: string | null;
}

// Immagini: thumbnail YouTube (solo dopo il consenso), avatar Google, Drive.
const IMG_SRC = [
  "'self'",
  "data:",
  "blob:",
  "https://i.ytimg.com",
  "https://img.youtube.com",
  "https://yt3.ggpht.com",
  "https://yt3.googleusercontent.com",
  "https://lh3.googleusercontent.com",
  "https://drive.google.com",
];

// Vercel Analytics/Speed Insights inviano a /_vercel/* (stesso dominio);
// i domini vercel-insights/vercel-scripts servono alla modalità debug in dev.
const CONNECT_SRC = [
  "'self'",
  "https://www.googleapis.com",
  "https://vitals.vercel-insights.com",
  "https://*.vercel-insights.com",
  "https://va.vercel-scripts.com",
  "https://*.vercel-scripts.com",
];

// Embed caricati solo dopo il consenso (ConsentGate).
const FRAME_SRC = [
  "https://www.youtube.com",
  "https://www.youtube-nocookie.com",
  "https://drive.google.com",
  "https://docs.google.com",
  "https://maps.google.com",
  "https://www.google.com",
];

export function buildCsp({ nonce, isDev, supabaseOrigin }: CspOptions): string {
  const connectSrc = supabaseOrigin ? [...CONNECT_SRC, supabaseOrigin] : CONNECT_SRC;
  const scriptSrc = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(isDev ? ["'unsafe-eval'"] : [])];

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `style-src-elem 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    `img-src ${IMG_SRC.join(" ")}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc.join(" ")}`,
    `frame-src ${FRAME_SRC.join(" ")}`,
    "media-src 'self' blob:",
    "manifest-src 'self'",
    "worker-src 'self' blob:",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ];

  return directives.join("; ");
}

/** Nonce casuale per richiesta, base64 di un UUID v4 (come la guida Next.js). */
export function generateNonce(): string {
  return btoa(crypto.randomUUID());
}
