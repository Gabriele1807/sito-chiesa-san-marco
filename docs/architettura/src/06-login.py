"""Sequenza: login unificato, verifica della sessione (/api/auth/me) e logout."""
from _common import emit, src, seq_messages

L = "src/app/api/auth/login/route.ts"
participants = [
    {"id": "browser", "type": "frontend", "label": "LoginModal", "sublabel": "AuthContext", "sources": [src("src/components/auth/LoginModal.tsx"), src("src/components/auth/AuthContext.tsx", '"/api/auth/me"')]},
    {"id": "login", "type": "backend", "label": "/api/auth/login", "sublabel": "login unificato", "sources": [src(L, "export async function POST", "^}")]},
    {"id": "redis", "type": "database", "label": "Rate limit", "sublabel": "Redis o Map", "sources": [src("src/lib/auth/rate-limit.ts", "const MAX_ATTEMPTS", "const REQUEST_WINDOW_SECONDS")]},
    {"id": "supa", "type": "database", "label": "Supabase", "sublabel": "admin_users", "sources": [src(L, "async function tryAdminLogin", "^}")]},
    {"id": "mongo", "type": "database", "label": "MongoDB", "sublabel": "users, revoche", "sources": [src(L, "async function tryUserLogin", "^}")]},
    {"id": "me", "type": "backend", "label": "/api/auth/me", "sublabel": "sessione corrente", "sources": [src("src/app/api/auth/me/route.ts"), src("src/lib/mongo/sessions.ts", "export async function validateUserSession", "^}")]},
]

items = [
    ("SEG", "Login"),
    ("browser", "login", "POST identifier + password", "emphasis"),
    ("login", "redis", "isRateLimited(ip)", "security", "5 tentativi falliti in 15 min → 429"),
    ("redis", "login", "ok", "return"),
    ("login", "supa", "cerca admin per username e per email", "default", "Due query .eq() in parallelo, non .or(): evita di iniettare la sintassi PostgREST."),
    ("supa", "login", "riga admin o niente", "return", "Se trovata: attivo? bcrypt ok? → JWT admin (24 h o 7 gg) e voce «login» nel registro."),
    ("login", "mongo", "se non è admin: utente per email o username", "default"),
    ("mongo", "login", "utente", "return", "attivo + bcrypt → JWT utente, sessionType «user»."),
    ("login", "redis", "reset tentativi (o +1 se fallito)", "security"),
    ("login", "browser", "Set-Cookie admin_session o user_session", "return", "Cookie httpOnly, SameSite=Lax, Secure in produzione."),
    ("SEG", "Verifica sessione"),
    ("browser", "me", "GET /api/auth/me", "default"),
    ("me", "mongo", "token revocato? passwordChangedAt?", "security", "Un JWT emesso prima dell'ultimo cambio password viene rifiutato."),
    ("mongo", "me", "utente attivo", "return"),
    ("me", "supa", "richiesta admin approvata?", "default", "Se adminRequest = approved emette anche una sessione admin."),
    ("me", "browser", "type user|admin + dati profilo", "return"),
    ("SEG", "Logout"),
    ("browser", "me", "POST /api/auth/logout (+ /api/admin/logout)", "dashed", "Utente: hash del token in revoked_user_sessions. Admin: chiave admin_revoked in Redis."),
    ("me", "mongo", "revoca il token fino alla scadenza", "security"),
]
msgs, segs, end = seq_messages(items)

emit("06-login", {
    "diagram_type": "sequence",
    "meta": {"title": "Login, sessione e logout"},
    "participants": participants,
    "segments": segs,
    "messages": msgs,
    "cards": [
        {"dot": "cyan", "title": "Due tipi di sessione", "items": [
            "admin_session: JWT con sessionType admin; utente da Supabase, revoca in Redis (o in memoria).",
            "user_session: JWT con sessionType user; utente da MongoDB, revoca in revoked_user_sessions.",
            "Il segreto di firma è ADMIN_SESSION_SECRET per entrambi (src/lib/auth/jwt.ts).",
        ]},
        {"dot": "amber", "title": "Da notare", "items": [
            "Il logout utente è su /api/auth/logout; la freccia verso «/api/auth/me» riassume le due route di logout.",
            "Esiste anche /api/admin/login, usato solo dalla pagina /admin/login.",
            "Al commit 639c22c un account disattivato riceveva 403 prima del controllo password; ora la password è verificata prima (modifica locale).",
        ]},
    ],
})
