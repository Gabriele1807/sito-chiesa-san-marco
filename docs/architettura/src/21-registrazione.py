"""Sequenza: registrazione con quiz, accesso automatico e verifica dell'email."""
from _common import emit, src, seq_messages

RG = "src/app/api/auth/register/route.ts"
VT = "src/lib/mongo/email-verification-tokens.ts"
participants = [
    {"id": "modal", "type": "frontend", "label": "RegisterModal", "sublabel": "quiz: ruolo, età", "sources": [src("src/components/auth/RegisterModal.tsx", 'fetch("/api/auth/register"', 'fetch("/api/auth/login"')]},
    {"id": "reg", "type": "backend", "label": "/api/auth/register", "sublabel": "validazione completa", "sources": [src(RG, "export async function POST", "^}")]},
    {"id": "db", "type": "database", "label": "MongoDB", "sublabel": "users, token email", "sources": [src("src/lib/mongo/users.ts", "export async function createUser"), src(VT, "export const EMAIL_VERIFICATION_HOURS")]},
    {"id": "mail", "type": "external", "label": "Resend", "sublabel": "email di verifica", "sources": [src("src/lib/auth/email-verification.ts", "export async function startEmailVerification")]},
    {"id": "login", "type": "backend", "label": "/api/auth/login", "sublabel": "accesso subito", "sources": [src("src/app/api/auth/login/route.ts", "export async function POST")]},
    {"id": "verify", "type": "backend", "label": "/api/auth/verify-email", "sublabel": "clic esplicito", "sources": [src("src/app/api/auth/verify-email/route.ts"), src("src/components/auth/VerifyEmailPanel.tsx")]},
]
items = [
    ("SEG", "Registrazione"),
    ("modal", "reg", "POST dati + quiz", "emphasis", "Nome, username, email, password, ruolo, fascia d'età, chiesa, richiesta admin."),
    ("reg", "db", "email o username già usati?", "default", "Username unico senza distinzione di maiuscole, anche rispetto agli admin."),
    ("db", "reg", "liberi", "return"),
    ("reg", "db", "limite 5 registrazioni/ora per IP, poi crea", "security", "Hash bcrypt; adminRequest = pending se richiesto."),
    ("reg", "mail", "link di verifica (dopo la risposta)", "dashed", "Token valido 48 ore, salvato come hash."),
    ("reg", "modal", "201 utente creato", "return"),
    ("modal", "login", "accesso automatico", "default"),
    ("login", "modal", "cookie user_session", "return"),
    ("SEG", "Verifica"),
    ("modal", "verify", "dal link: POST token", "emphasis", "La pagina /verifica-email chiede un clic: i client di posta che aprono i link non la confermano."),
    ("verify", "db", "consuma token, emailVerificata = true", "security", "Se nel frattempo l'email è cambiata: 409."),
    ("verify", "modal", "email confermata", "return", "Fino ad allora EmailVerifyBanner propone il reinvio (con attesa minima)."),
]
msgs, segs, _ = seq_messages(items)
emit("21-registrazione", {
    "diagram_type": "sequence",
    "meta": {"title": "Registrazione e verifica dell'email"},
    "participants": participants,
    "segments": segs,
    "messages": msgs,
    "cards": [
        {"dot": "cyan", "title": "Ruoli dei fedeli", "items": [
            "credente, madre, padre, ospite_chiesa (con chiesa di provenienza), prete.",
            "Il ruolo decide cosa vede nelle sezioni (vedi «Visibilità delle sezioni»).",
        ]},
        {"dot": "amber", "title": "Da notare", "items": [
            "Il limite per IP sulle registrazioni si applica dopo i controlli «email/username già usati»: questi restano interrogabili fino al limite generale di 60 richieste/min.",
            "La registrazione con Google/Facebook usa lo stesso quiz (vedi «Accesso con Google o Facebook»).",
        ]},
    ],
})
