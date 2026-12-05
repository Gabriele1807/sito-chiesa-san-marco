"""Architettura della sicurezza: i livelli che una richiesta attraversa."""
from _common import emit, src

W, H = 140, 66
X = [40, 305, 570, 835, 1100]


def c(id_, typ, label, sub, x, y, sources, tag=None):
    d = {"id": id_, "type": typ, "label": label, "sublabel": sub, "pos": [X[x], y], "size": [W, H], "sources": sources}
    if tag:
        d["tag"] = tag
    return d


components = [
    c("req", "external", "Richiesta", "browser, cookie httpOnly", 0, 200, [src("src/app/api/auth/login/route.ts", 'cookieStore.set("admin_session"', "expires: expiresAt,")]),
    c("headers", "security", "Intestazioni HTTP", "CSP, HSTS, DENY frame", 1, 200, [src("next.config.js", "const contentSecurityPolicy", "media-src"), src("next.config.js", '"Strict-Transport-Security"')]),
    c("proxy", "security", "proxy.ts", "JWT admin valido?", 2, 200, [src("src/proxy.ts", "export async function proxy", "return NextResponse.next();")]),
    c("guard", "security", "Guardia della route", "admin / superadmin", 3, 200, [src("src/lib/auth/session.ts", "export async function requireAdminSession", "export async function requireSuperAdminSession"), src("src/lib/admin/calendario-route.ts", "export async function requireCalendarioAdmin")]),
    c("sessione", "security", "Stato dal database", "attivo, ruolo, password", 4, 200, [src("src/lib/auth/session.ts", "export async function validateSession", "return getAdminUserById(payload.sub);"), src("src/lib/mongo/sessions.ts", "export async function validateUserSession", "^}")]),
    c("jwt", "security", "Firma JWT HS256", "ADMIN_SESSION_SECRET", 2, 40, [src("src/lib/auth/jwt.ts", "export async function verifyJwt", 'if (header.alg !== "HS256"')]),
    c("revoche", "database", "Revoche", "Redis + MongoDB", 4, 40, [src("src/lib/auth/session.ts", "async function revokeToken", "async function isTokenRevoked"), src("src/lib/mongo/revoked-sessions.ts")]),
    c("limiti", "database", "Rate limit", "IP, account, email", 3, 380, [src("src/lib/auth/rate-limit.ts", "const MAX_ATTEMPTS", "const REQUEST_WINDOW_SECONDS"), src("src/lib/auth/action-limit.ts", "export const LIMITS"), src("src/lib/auth/password-reset-rate-limit.ts")]),
    c("valida", "backend", "Validazione input", "testi, URL, redirect", 2, 380, [src("src/lib/admin/content-validation.ts", "export function isSafeUrl"), src("src/lib/oauth/safe-redirect.ts")]),
    c("dati", "database", "Dati", "MongoDB, Supabase", 4, 380, [src("src/lib/supabase/server.ts", "export const supabaseAdmin"), src("src/lib/mongo/client.ts", "export async function getDb")]),
    c("audit", "database", "Registro attività", "admin_audit_log", 1, 380, [src("src/lib/mongo/audit-log.ts", "export async function logAdminAction")]),
]
connections = [
    {"id": "r_h", "from": "req", "to": "headers", "label": "HTTPS", "variant": "emphasis"},
    {"id": "h_p", "from": "headers", "to": "proxy", "label": "/api/admin/*", "variant": "emphasis"},
    {"id": "p_g", "from": "proxy", "to": "guard", "label": "token ok", "variant": "emphasis"},
    {"id": "g_s", "from": "guard", "to": "sessione", "label": "rilegge", "variant": "emphasis"},
    {"id": "p_j", "from": "proxy", "to": "jwt", "label": "verifica firma", "variant": "security"},
    {"id": "s_r", "from": "sessione", "to": "revoche", "label": "revocato?", "variant": "security"},
    {"id": "g_l", "from": "guard", "to": "limiti", "label": "conta", "variant": "security"},
    {"id": "g_v", "from": "guard", "to": "valida", "label": "corpo", "variant": "security"},
    {"id": "s_d", "from": "sessione", "to": "dati", "label": "ruolo attuale"},
    {"id": "v_a", "from": "valida", "to": "audit", "label": "registra", "variant": "dashed"},
]
emit("15-sicurezza", {
    "diagram_type": "architecture",
    "meta": {"title": "Livelli di sicurezza di una richiesta"},
    "components": components,
    "connections": connections,
    "cards": [
        {"dot": "rose", "title": "Sessioni", "items": [
            "JWT HS256 firmato con ADMIN_SESSION_SECRET (Web Crypto); header alg verificato.",
            "Lo stato reale (attivo, ruolo) è riletto dal database a ogni richiesta: un admin disattivato perde subito l'accesso.",
            "Cambio password: passwordChangedAt invalida i token emessi prima (utenti e admin).",
        ]},
        {"dot": "amber", "title": "Rate limit", "items": [
            "Login: 5 errori/15 min per IP. Richieste pubbliche: 60/min per IP (Redis, ripiego Map in memoria).",
            "Per azione (MongoDB): registrazione 5/h, preghiera 5/h, push 10/h, iscrizioni 20/h per account.",
            "Password dimenticata: limiti per minuto e giorno, per email e per IP.",
        ]},
        {"dot": "cyan", "title": "Altre difese", "items": [
            "CSP con 'unsafe-inline' sugli script (richiesto da Next.js senza nonce, commentato in next.config.js).",
            "Cron protetto da CRON_SECRET; OAuth con state + PKCE; redirect solo interni.",
            "Contenuti di terze parti (Maps, YouTube, Drive) solo dopo consenso (ConsentGate).",
        ]},
        {"dot": "slate", "title": "Lettura", "items": [
            "Il flusso mostrato è quello di /api/admin/*: le route pubbliche saltano proxy.ts ma usano guardie e limiti propri.",
            "Il registro attività è scritto dalle route admin dopo ogni modifica, non dal validatore: la freccia è semplificata.",
        ]},
    ],
})
