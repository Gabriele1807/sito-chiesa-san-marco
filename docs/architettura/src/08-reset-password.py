"""Sequenza: password dimenticata → email → nuova password."""
from _common import emit, src, seq_messages

FP = "src/app/api/auth/forgot-password/route.ts"
RP = "src/app/api/auth/reset-password/route.ts"
TK = "src/lib/mongo/password-reset-tokens.ts"
participants = [
    {"id": "ui", "type": "frontend", "label": "Pagine reset", "sublabel": "forgot + reset", "sources": [src("src/app/(main)/forgot-password/page.tsx"), src("src/app/(main)/reset-password/page.tsx")]},
    {"id": "forgot", "type": "backend", "label": "forgot-password", "sublabel": "risposta sempre uguale", "sources": [src(FP, "export async function POST", "^}")]},
    {"id": "tokens", "type": "database", "label": "MongoDB", "sublabel": "users, reset_tokens", "sources": [src(TK, "export async function createPasswordResetToken"), src(TK, "{ tokenHash: hashToken(rawToken), usedAt: null")]},
    {"id": "mail", "type": "external", "label": "Resend", "sublabel": "EMAIL_FROM_AUTH", "sources": [src("src/lib/email/send-email.ts", "export async function sendPasswordResetEmail")]},
    {"id": "reset", "type": "backend", "label": "reset-password", "sublabel": "consuma il token", "sources": [src(RP, "export async function POST", "^}")]},
    {"id": "supa", "type": "database", "label": "Supabase", "sublabel": "admin_users", "sources": [src(RP, "await supabaseAdmin")]},
]
items = [
    ("SEG", "Richiesta"),
    ("ui", "forgot", "POST email", "emphasis"),
    ("forgot", "tokens", "rate limit email+IP, cerca utente", "security", "Limiti per minuto e per giorno, per email e per IP."),
    ("tokens", "forgot", "utente (o nessuno)", "return"),
    ("forgot", "tokens", "nuovo token, invalida i precedenti", "default", "Salvato solo lo SHA-256; scade in 5-60 min (predefinito 60)."),
    ("forgot", "mail", "email con link ?token=", "dashed"),
    ("forgot", "ui", "messaggio generico", "return", "Stessa risposta se l'email non esiste: nessuna enumerazione."),
    ("SEG", "Nuova password"),
    ("ui", "reset", "POST token + nuova password", "emphasis", "Regole: password-rules.ts."),
    ("reset", "tokens", "consuma token (usedAt = ora)", "security", "findOneAndUpdate atomico: un token vale una volta sola."),
    ("reset", "tokens", "passwordChangedAt = ora, poi nuovo hash", "default", "Prima chiude tutte le sessioni, poi salva la password."),
    ("reset", "supa", "se l'utente è anche admin: stesso hash", "default", "E segna il cambio in admin_password_changes."),
    ("reset", "ui", "ok → vai al login", "return", "Se il salvataggio fallisce il token viene rilasciato."),
]
msgs, segs, end = seq_messages(items)
emit("08-reset-password", {
    "diagram_type": "sequence",
    "meta": {"title": "Password dimenticata e reset"},
    "participants": participants,
    "segments": segs,
    "messages": msgs,
    "cards": [
        {"dot": "rose", "title": "Garanzie", "items": [
            "Nel database c'è solo l'hash del token; il token in chiaro esiste solo nell'email.",
            "Un nuovo token rende inutilizzabili i precedenti (supersededAt).",
            "Tutte le sessioni aperte, anche di un eventuale intruso, vengono chiuse.",
        ]},
        {"dot": "amber", "title": "Da notare", "items": [
            "Al commit 639c22c PASSWORD_RESET_TOKEN_EXPIRATION_MINUTES vuota dava 5 minuti; ora vale il predefinito di 60 (modifica locale).",
            "Il cambio password da profilo (/api/auth/change-password) segue lo stesso schema ma mantiene la sessione corrente.",
        ]},
    ],
})
