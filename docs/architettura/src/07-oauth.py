"""Sequenza: accesso / registrazione / collegamento con Google o Facebook."""
from _common import emit, src, seq_messages

CB = "src/app/api/auth/oauth/[provider]/callback/route.ts"
ST = "src/app/api/auth/oauth/[provider]/start/route.ts"
CR = "src/app/api/auth/oauth/complete-registration/route.ts"
participants = [
    {"id": "ui", "type": "frontend", "label": "RegisterModal", "sublabel": "o profilo (collega)", "sources": [src("src/components/auth/RegisterModal.tsx", "/api/auth/oauth/pending"), src("src/components/profile/LinkedAccountsSection.tsx")]},
    {"id": "start", "type": "backend", "label": "oauth/start", "sublabel": "state + PKCE", "sources": [src(ST, "const state = generateState();", "signOAuthFlowCookie")]},
    {"id": "prov", "type": "external", "label": "Google / Facebook", "sublabel": "arctic", "sources": [src("src/lib/oauth/providers.ts", 'import { Google, Facebook')]},
    {"id": "cb", "type": "backend", "label": "oauth/callback", "sublabel": "idempotente", "sources": [src(CB, "async function handleGet", "return response;"), src(CB, "async function resolveCallback")]},
    {"id": "db", "type": "database", "label": "MongoDB", "sublabel": "identities, pending", "sources": [src("src/lib/mongo/oauth-identities.ts"), src("src/lib/mongo/pending-oauth-registrations.ts")]},
    {"id": "fine", "type": "backend", "label": "complete-registration", "sublabel": "quiz obbligatorio", "sources": [src(CR, "async function handlePost")]},
]

items = [
    ("SEG", "Avvio"),
    ("ui", "start", "GET ?intent=login|register|link", "emphasis", "Per «link» lega il flusso all'hash della sessione corrente."),
    ("start", "ui", "cookie oauth_flow + redirect", "return", "Cookie firmato: state, code verifier, intent, returnTo sicuro."),
    ("ui", "prov", "consenso dell'utente", "default"),
    ("prov", "cb", "redirect con code + state", "emphasis"),
    ("SEG", "Callback"),
    ("cb", "db", "claim chiave callback", "security", "oauth_callback_results: un doppio clic riceve lo stesso redirect."),
    ("cb", "prov", "scambia code (PKCE) → profilo", "security"),
    ("cb", "db", "identità già collegata?", "default", "Le identità orfane (account eliminato) vengono rimosse."),
    ("db", "cb", "sì: accesso / no: nuova", "return", "Se esiste: sessione user o admin e redirect a returnTo."),
    ("cb", "db", "nuova: crea registrazione provvisoria", "default", "pending_oauth_registrations con TTL; cookie oauth_pending."),
    ("cb", "ui", "redirect: apri il quiz", "return"),
    ("SEG", "Completamento"),
    ("ui", "fine", "ruolo, fascia d'età, email", "emphasis", "Il quiz di registrazione è obbligatorio anche con OAuth."),
    ("fine", "db", "crea utente + identità, elimina pending", "default", "Se l'identità è già presa annulla l'utente creato (409)."),
    ("fine", "ui", "201 + cookie user_session", "return"),
]
msgs, segs, end = seq_messages(items)

emit("07-oauth", {
    "diagram_type": "sequence",
    "meta": {"title": "Accesso con Google o Facebook"},
    "participants": participants,
    "segments": segs,
    "messages": msgs,
    "cards": [
        {"dot": "cyan", "title": "Tre intenti", "items": [
            "login: entra se l'identità è collegata, altrimenti avvia la registrazione.",
            "register: come login, ma segnala «già registrato» se l'identità esiste.",
            "link: collega il provider all'account in sessione (da /profilo).",
        ]},
        {"dot": "rose", "title": "Protezioni", "items": [
            "state + PKCE in un cookie firmato, returnTo accetta solo percorsi interni (safe-redirect.ts).",
            "Rate limit per IP su start; Cache-Control no-store su tutte le risposte OAuth.",
            "unlink rifiuta di togliere l'ultimo metodo di accesso di un utente senza password.",
        ]},
    ],
})
