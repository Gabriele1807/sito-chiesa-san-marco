import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth/jwt";
import { getRedis } from "@/lib/redis/client";
import { buildCsp, generateNonce } from "@/lib/security/csp";
import { isSameOriginRequest } from "@/lib/security/same-origin";

/**
 * Proxy (ex middleware, convenzione Next.js 16) con tre compiti:
 *
 * 1. Pagine: genera un nonce per richiesta e imposta la Content-Security-
 *    Policy sull'header della richiesta (Next.js ne estrae il nonce e lo
 *    applica ai propri script) e su quello della risposta. Vedi
 *    src/lib/security/csp.ts. Il root layout è già force-dynamic, quindi il
 *    nonce non toglie cache statica che prima esisteva.
 *
 * 2. /api/*: rifiuta le richieste mutanti (POST, PUT, PATCH, DELETE) con
 *    Origin di un altro sito (src/lib/security/same-origin.ts).
 *
 * 3. /api/admin/*: rete di sicurezza che rifiuta le richieste senza una
 *    sessione admin valida e non revocata prima che arrivino alla route.
 *    Non sostituisce i controlli requireAdminSession()/requireSuperAdminSession()
 *    presenti in ogni route (vedi PROJECT_CONTEXT.md §6.4.1), che restano e
 *    applicano i permessi per ruolo: copre solo il caso di una futura route
 *    admin aggiunta senza quel controllo.
 *
 *    Limite noto: la revoca (logout) è applicata qui solo se Redis è
 *    configurato (src/lib/redis/client.ts). Il Set in memoria di session.ts
 *    vive in un'istanza di modulo diversa da questo proxy, quindi senza Redis
 *    un token appena revocato passa questo controllo fino al
 *    requireAdminSession() della route o alla scadenza naturale.
 */

const PUBLIC_ADMIN_PATHS = ["/api/admin/login", "/api/admin/logout"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    const sameOrigin = isSameOriginRequest({
      method: request.method,
      origin: request.headers.get("origin"),
      secFetchSite: request.headers.get("sec-fetch-site"),
      hosts: [request.headers.get("host"), request.headers.get("x-forwarded-host")],
    });
    if (!sameOrigin) {
      return NextResponse.json({ success: false, error: "Richiesta non consentita" }, { status: 403 });
    }

    if (pathname.startsWith("/api/admin/")) {
      return adminGuard(request);
    }
    return NextResponse.next();
  }

  return withNonceCsp(request);
}

function withNonceCsp(request: NextRequest) {
  const nonce = generateNonce();
  const csp = buildCsp({
    nonce,
    isDev: process.env.NODE_ENV === "development",
    supabaseOrigin: supabaseOrigin(),
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

function supabaseOrigin(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

async function adminGuard(request: NextRequest) {
  if (PUBLIC_ADMIN_PATHS.includes(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get("admin_session")?.value;
  if (!token) {
    return unauthorized();
  }

  const payload = await verifyJwt<{ sub: string; sessionType?: string; attivo?: boolean }>(token);
  if (!payload || payload.sessionType !== "admin" || payload.attivo === false) {
    return unauthorized();
  }

  const redis = getRedis();
  if (redis) {
    const revoked = await redis.get(`admin_revoked:${token}`);
    if (revoked !== null) {
      return unauthorized();
    }
  }

  return NextResponse.next();
}

function unauthorized() {
  return NextResponse.json({ success: false, error: "Non autorizzato" }, { status: 401 });
}

export const config = {
  matcher: [
    // Tutte le API: controllo dell'origine sulle richieste mutanti, e
    // sessione admin su /api/admin/*.
    "/api/:path*",
    // Pagine: CSP con nonce. Esclusi asset statici, ottimizzazione immagini,
    // script di Vercel (/_vercel), file di public/ con estensione (sw.js,
    // offline.html, icone, manifest, robots, sitemap) e i prefetch, che non
    // sono documenti e non hanno bisogno della CSP.
    {
      source:
        "/((?!api/|_next/static|_next/image|_vercel|favicon\\.ico|.*\\.(?:js|css|map|json|txt|xml|webmanifest|html|png|jpe?g|gif|webp|avif|svg|ico|woff2?|pdf)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
