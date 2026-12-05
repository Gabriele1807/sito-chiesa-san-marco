"""Workflow: iscrizione a un evento, dal modulo all'email di conferma."""
from _common import emit, src

R = "src/app/api/eventi/iscrizione/route.ts"
G = "src/lib/mongo/registrations.ts"

nodes = [
    {"id": "modulo", "lane": "ui", "col": 0, "type": "frontend", "label": "Modulo evento", "sublabel": "self, altro, famiglia", "sources": [src("src/components/EventiList.tsx", "/api/eventi/iscrizione")]},
    {"id": "ip", "lane": "api", "col": 1, "type": "security", "label": "Limite per IP", "sublabel": "60 richieste/min", "sources": [src(R, "if (await isIpRateLimited(ip))", "await recordIpRequest(ip);")]},
    {"id": "chi", "lane": "api", "col": 2, "type": "security", "label": "Chi si iscrive?", "sublabel": "admin o utente da cookie", "sources": [src(R, "let createdByUserId", "if (!createdByUserId || !createdByAccountType)")]},
    {"id": "account", "lane": "api", "col": 3, "type": "security", "label": "Limite per account", "sublabel": "20 iscrizioni/ora", "sources": [src(R, "const accountLimit = await consumeActionLimit("), src("src/lib/auth/action-limit.ts", "eventRegistration:")]},
    {"id": "valida", "lane": "db", "col": 3, "type": "backend", "label": "Valida dati", "sublabel": "evento esiste, famiglia ≤ 20", "sources": [src(G, "export async function createIscrizione"), src("src/lib/events/limits.ts")]},
    {"id": "doppione", "lane": "db", "col": 4, "type": "backend", "label": "Duplicato? Posti?", "sublabel": "_familyKey + _personKey", "sources": [src(G, "const existing = await c.findOne({ eventoId: data.eventoId, _familyKey: fKey, _personKey: pKey });", "errorCode: \"full\", sameFamily };")]},
    {"id": "salva", "lane": "db", "col": 5, "type": "database", "label": "Salva e ricontrolla", "sublabel": "insert, poi ricalcola posti", "sources": [src(G, "const result = await c.insertOne(doc);", "await c.deleteOne({ _id: result.insertedId });")]},
    {"id": "ok", "lane": "ui", "col": 5, "type": "frontend", "label": "201 Iscritto", "sublabel": "sameFamily se parente", "sources": [src(R, "{ status: 201 }")]},
    {"id": "email", "lane": "after", "col": 5, "type": "external", "label": "Email di conferma", "sublabel": "after(): Brevo o Resend", "sources": [src(R, "after(async () => {"), src("src/lib/events/registration-emails.ts", "export async function sendRegistrationConfirmation")]},
    {"id": "e429", "lane": "err", "col": 1, "type": "security", "label": "429 Troppe richieste", "sources": [src(R, "{ status: 429 }")]},
    {"id": "e401", "lane": "err", "col": 2, "type": "security", "label": "401 Accedi prima", "sources": [src(R, "{ status: 401 }")]},
    {"id": "e400", "lane": "err", "col": 3, "type": "security", "label": "400 Dati non validi", "sources": [src(R, 'case "validation":')]},
    {"id": "e409", "lane": "err", "col": 4, "type": "security", "label": "409 Doppione o pieno", "sources": [src(R, "{ status: 409 }")]},
]
edges = [
    {"from": "modulo", "to": "ip", "label": "POST", "variant": "emphasis"},
    {"from": "ip", "to": "chi", "variant": "emphasis"},
    {"from": "chi", "to": "account", "label": "sessione ok", "variant": "emphasis"},
    {"from": "account", "to": "valida", "variant": "emphasis"},
    {"from": "valida", "to": "doppione", "variant": "emphasis"},
    {"from": "doppione", "to": "salva", "label": "libero", "variant": "emphasis"},
    {"from": "salva", "to": "ok", "variant": "emphasis", "role": "return"},
    {"from": "salva", "to": "email", "label": "dopo la risposta", "variant": "dashed", "role": "async"},
    {"from": "ip", "to": "e429", "label": "superato", "variant": "security", "role": "error"},
    {"from": "chi", "to": "e401", "label": "nessuna sessione", "variant": "security", "role": "error"},
    {"from": "valida", "to": "e400", "label": "invalido", "variant": "security", "role": "error"},
    {"from": "doppione", "to": "e409", "label": "esiste / pieno", "variant": "security", "role": "error"},
]
emit("09-iscrizione-evento", {
    "schema_version": 2,
    "diagram_type": "workflow",
    "meta": {"title": "Iscrizione a un evento"},
    "lanes": [
        {"id": "ui", "label": "Browser"},
        {"id": "api", "label": "/api/eventi/iscrizione"},
        {"id": "db", "label": "registrations.ts + MongoDB"},
        {"id": "after", "label": "Dopo la risposta"},
        {"id": "err", "label": "Risposte di errore", "variant": "exception"},
    ],
    "mainPath": ["modulo", "ip", "chi", "account", "valida", "doppione", "salva", "ok"],
    "nodes": nodes,
    "edges": edges,
    "cards": [
        {"dot": "cyan", "title": "Regole delle famiglie", "items": [
            "Stesso padre + stessa persona → duplicato (anche indice unico su MongoDB).",
            "Stesso padre, persona diversa → stessa famiglia: iscrizione accettata con sameFamily.",
            "I posti contano le persone (membri della famiglia inclusi), non le iscrizioni.",
        ]},
        {"dot": "rose", "title": "Sicurezza", "items": [
            "I campi createdBy* arrivano solo dalla sessione, mai dal body.",
            "L'email va solo all'indirizzo dell'account, mai a uno scritto nel modulo.",
            "Errori di connessione MongoDB → 503 con retry (withDbRetry).",
        ]},
        {"dot": "amber", "title": "Corsa sui posti", "items": [
            "Il controllo capienza è ripetuto dopo l'insert: se due iscrizioni arrivano insieme l'ultima viene annullata.",
            "Non è una transazione: in un caso raro entrambe le iscrizioni possono essere annullate (dedotto dal codice).",
        ]},
    ],
})
