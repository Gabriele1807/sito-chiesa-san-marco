"""Architettura generale: chi parla con chi, verificato sulle chiamate reali."""
from _common import emit, src

W, H = 156, 64
X = [40, 250, 460, 670, 880, 1090]
Y = [40, 170, 300, 430, 560]


def c(id_, typ, label, sub, col, row, sources, tag=None, icon=None):
    d = {"id": id_, "type": typ, "label": label, "sublabel": sub, "pos": [X[col], Y[row]], "size": [W, H], "sources": sources}
    if tag:
        d["tag"] = tag
    if icon:
        d["icon"] = icon
    return d


LIB_SIZE = [156, 190]
components = [
    c("sw", "frontend", "Service worker", "cache offline + push", 0, 0, [src("public/sw.js", "const CACHE_VERSION"), src("src/components/pwa/PwaManager.tsx", "serviceWorker")]),
    c("fedele", "external", "Fedele / visitatore", "browser o PWA, it/ar", 0, 1, [src("src/app/layout.tsx", "export default async function RootLayout", "^}")], icon="person"),
    c("admin", "external", "Admin / superadmin", "browser", 0, 3, [src("src/app/admin/login/page.tsx")], icon="person"),
    c("pagine", "frontend", "Pagine pubbliche", "Server Components (main)", 1, 1, [src("src/app/(main)/layout.tsx"), src("src/app/(main)/page.tsx")]),
    c("pannello", "frontend", "Pannello /admin", "client + adminFetch", 1, 3, [src("src/app/admin/(dashboard)/layout.tsx"), src("src/lib/admin/fetch-with-auth-redirect.ts")]),
    c("api", "backend", "API route handler", "src/app/api (55 route)", 2, 2, [src("vercel.json", '"functions"', "maxDuration")]),
    c("proxy", "security", "proxy.ts", "filtro /api/admin/*", 2, 3, [src("src/proxy.ts", "export async function proxy", "return NextResponse.next();")]),
    c("lib", "backend", "Librerie server", "db.ts, auth, calendario", 3, 1, [src("src/lib/db.ts", "const CONTENT_REVALIDATE_SECONDS"), src("src/lib/auth/session.ts", "export async function validateSession")]),
    c("redis", "database", "Upstash Redis", "rate limit, revoche", 4, 3, [src("src/lib/redis/client.ts", "export function getRedis")]),
    c("mongo", "database", "MongoDB Atlas", "27 collezioni", 3, 0, [src("src/lib/mongo/client.ts", "const MONGODB_URI", "export async function getDb")]),
    c("supabase", "database", "Supabase", "solo admin_users", 4, 1, [src("src/lib/supabase/server.ts", "export const supabaseAdmin")]),
    c("email", "external", "Resend / Brevo", "email transazionali", 4, 2, [src("src/lib/email/send-email.ts", 'if (category === "events" && process.env.BREVO_API_KEY')]),
    c("webpush", "external", "Web Push", "VAPID (web-push)", 5, 2, [src("src/lib/push/send.ts", "export async function sendPushToAll")]),
    c("oauth", "external", "Google / Facebook", "OAuth 2 + PKCE (arctic)", 5, 0, [src("src/lib/oauth/providers.ts")]),
    c("youtube", "external", "YouTube Data API", "live e ultimi video", 1, 0, [src("src/app/api/youtube/channel/route.ts")]),
    c("cron", "cloud", "Vercel Cron", "ogni giorno 16:00 UTC", 3, 4, [src("vercel.json", '"crons"', '"schedule"')], icon="clock"),
]

for comp in components:
    if comp["id"] == "lib":
        comp["size"] = LIB_SIZE
    if comp["id"] == "youtube":
        comp["pos"] = [X[1] + 105, Y[0]]

connections = [
    {"id": "f_pag", "from": "fedele", "to": "pagine", "label": "HTTPS", "variant": "emphasis"},
    {"id": "f_sw", "from": "fedele", "to": "sw", "label": "registra"},
    {"id": "a_pan", "from": "admin", "to": "pannello", "label": "HTTPS", "variant": "emphasis"},
    {"id": "pag_lib", "from": "pagine", "to": "lib", "label": "render server"},
    {"id": "pag_api", "from": "pagine", "to": "api", "label": "fetch JSON"},
    {"id": "pan_proxy", "from": "pannello", "to": "proxy", "label": "/api/admin", "variant": "security"},
    {"id": "proxy_api", "from": "proxy", "to": "api", "label": "JWT ok"},
    {"id": "proxy_redis", "from": "proxy", "to": "redis", "label": "revocato?", "variant": "security"},
    {"id": "api_lib", "from": "api", "to": "lib", "label": "chiama"},
    {"id": "lib_mongo", "from": "lib", "to": "mongo", "label": "driver"},
    {"id": "lib_supa", "from": "lib", "to": "supabase", "label": "service role"},
    {"id": "lib_redis", "from": "lib", "to": "redis", "label": "REST"},
    {"id": "lib_email", "from": "lib", "to": "email", "label": "API"},
    {"id": "lib_push", "from": "lib", "to": "webpush", "label": "invia"},
    {"id": "lib_oauth", "from": "lib", "to": "oauth", "label": "token"},
    {"id": "api_yt", "from": "api", "to": "youtube", "label": "API key"},
    {"id": "cron_api", "from": "cron", "to": "api", "label": "Bearer", "variant": "dashed"},
]

emit("01-architettura", {
    "diagram_type": "architecture",
    "meta": {
        "title": "Architettura del sito San Marco",
        "views": [
            {"id": "v_pubblico", "label": "Visita pubblica", "focus": ["fedele", "pagine", "lib", "mongo"], "note": "Le pagine leggono MongoDB lato server, con cache di 60 secondi."},
            {"id": "v_admin", "label": "Pannello admin", "focus": ["admin", "pannello", "proxy", "api", "supabase"], "note": "Ogni chiamata /api/admin passa da proxy.ts e poi dalla guardia della route."},
            {"id": "v_esterni", "label": "Servizi esterni", "focus": ["email", "webpush", "oauth", "youtube", "cron"], "note": "Tutti chiamati dal server; nessuna chiave è esposta al browser."},
        ],
    },
    "components": components,
    "boundaries": [
        {"kind": "region", "label": "Vercel (Next.js 16, Node.js)", "wraps": ["pagine", "pannello", "api", "proxy", "lib"]},
        {"kind": "region", "label": "Browser", "wraps": ["sw"]},
    ],
    "connections": connections,
    "cards": [
        {"dot": "cyan", "title": "Pagine e dati", "items": [
            "Le pagine pubbliche sono Server Components: leggono MongoDB tramite src/lib/db.ts (unstable_cache 60 s, tag per sezione).",
            "Le scritture admin invalidano la cache con revalidatePublicContent(tag).",
            "Lingua it/ar dal cookie «locale» (next-intl), senza prefisso nell'URL.",
        ]},
        {"dot": "rose", "title": "Sicurezza", "items": [
            "Sessioni JWT HS256 in cookie httpOnly (admin_session, user_session).",
            "proxy.ts filtra /api/admin/*; ogni route ricontrolla ruolo e stato dal database.",
            "CSP, HSTS, X-Frame-Options DENY da next.config.js.",
        ]},
        {"dot": "amber", "title": "Da sapere", "items": [
            "Gli admin stanno su Supabase, tutto il resto su MongoDB: due database da tenere configurati.",
            "Senza Redis la revoca del logout admin vale solo dentro la stessa istanza (limite dichiarato in proxy.ts).",
            "Vercel Analytics e Speed Insights sono inclusi nel layout radice.",
        ]},
    ],
})
