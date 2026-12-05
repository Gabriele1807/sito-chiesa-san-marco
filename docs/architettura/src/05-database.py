"""ERD: collezioni MongoDB (database chiesa_san_marco) + tabella Supabase admin_users.

Campi presi dalle interfacce TypeScript e dagli insert/update reali. MongoDB non
impone chiavi esterne: le relazioni sono riferimenti applicativi (tratteggiati).
"""
from _common import emit, src

T = "src/types/index.ts"
E = []


def ent(id_, label, tag, row, col, attrs, sources, sub=None):
    e = {"id": id_, "label": label, "tag": tag, "row": row, "col": col, "attributes": [], "sources": sources}
    if sub:
        e["sublabel"] = sub
    for a in attrs:
        name, typ, *rest = a
        at = {"name": name, "type": typ}
        if rest:
            key = rest[0]
            at["key"] = key
            if len(rest) > 1:
                at["references"] = rest[1]
        e["attributes"].append(at)
    E.append(e)


# --- Contenuti (colonna 0) ---
ent("icone", "icone", "Contenuti", 0, 0, [
    ("id", "string", "uk"), ("slug", "string", "uk"), ("nome", "string"), ("nomeSanto", "string"),
    ("descrizione", "string"), ("descrizioneEstesa", "string"), ("posizione", "string"), ("categoria", "string"),
    ("immagini", "string[] (Drive)"), ("tecnica / autore / anno", "string"),
    ("testiCorrelati", "string[]", "fk", "testi_sacri.id"), ("iconeCorrelate", "string[]")],
    [src(T, "export interface Icona", "^}"), src("src/lib/mongo/content.ts", 'collection("icone").insertOne')])
ent("testi_sacri", "testi_sacri", "Contenuti", 1, 0, [
    ("id", "string", "uk"), ("slug", "string", "uk"), ("titolo", "string"), ("autore", "string"),
    ("tipo", "Sinassario|Omelia|…"), ("descrizione", "string"), ("urlPDF", "string (Drive)"), ("copertina", "string"),
    ("iconeCorrelate", "string[]", "fk", "icone.id")],
    [src(T, "export interface TestoSacro", "^}"), src("src/lib/mongo/content.ts", 'collection("testi_sacri").insertOne')])
ent("preghiere", "preghiere", "Contenuti", 2, 0, [
    ("id", "string", "uk"), ("slug", "string", "uk"), ("titolo", "string"), ("descrizione", "string"),
    ("urlPDF", "string?"), ("testoInline", "string?"), ("categoria", "string")],
    [src(T, "export interface Preghiera", "^}")])
ent("video_corsi", "video_corsi", "Contenuti", 3, 0, [
    ("id", "string", "uk"), ("titolo", "string"), ("descrizione", "string"), ("urlVideo", "string"),
    ("categoria", "string"), ("thumbnail", "string?")],
    [src(T, "export interface VideoCorso", "^}")])
ent("orari", "orari_settimanali", "Orari e file", 0, 1, [
    ("giorno", "string (it)", "uk"), ("celebrazioni[].tipo", "string"), ("celebrazioni[].orario", "string"),
    ("celebrazioni[].note", "string?")],
    [src(T, "export interface OrarioSettimanale", "^}")])
ent("file_privati", "file_privati", "Orari e file", 1, 1, [
    ("id", "string", "uk"), ("nome", "string"), ("descrizione", "string"), ("tipo", "PDF|Immagine|Altro"),
    ("url", "string"), ("dataCaricamento", "ISO date")],
    [src("src/lib/data/store.ts", "export interface FilePrivato", "^}"), src("src/lib/mongo/content.ts", "export async function getFilePrivati")])
ent("counters", "content_counters", "Orari e file", 2, 1, [
    ("_id", "nome collezione", "pk"), ("seq", "number ($inc)")],
    [src("src/lib/mongo/content.ts", 'const COUNTERS = "content_counters"')], "id progressivi atomici")

# --- Eventi (colonna 1) ---
ent("eventi", "eventi", "Eventi", 0, 2, [
    ("id", "string", "uk"), ("slug", "string", "uk"), ("titolo", "string"), ("data / dataFine", "ISO date"),
    ("descrizione", "string"), ("luogo", "string"), ("referente", "string?"), ("postiDisponibili", "number?"),
    ("immagine", "string?"), ("showRaccoglimento", "boolean?"), ("raccoglimento[]", "{label, orario}"),
    ("paymentDeadline", "string?")],
    [src(T, "export interface Evento", "paymentDeadline")])
ent("iscrizioni", "event_registrations", "Eventi", 1, 2, [
    ("_id", "ObjectId", "pk"), ("eventoId", "string", ["fk", "uk"], "eventi.id"),
    ("_familyKey", "padre normalizzato", "uk"), ("_personKey", "persona normalizzata", "uk"),
    ("nome / cognome", "string"), ("padreNome / padreCognome", "string"), ("telefono", "string"), ("email", "string?"),
    ("registrationType", "self|other|family"), ("familyMembers[]", "{role, fullName}"),
    ("raccoglimento", "chiesa|luogo"), ("ha_pagato", "boolean"),
    ("createdByUserId", "string", "fk", "users._id"), ("createdByAccountType", "user|admin"),
    ("emailLocale", "it|ar"), ("reminderSentAt", "ISO date?"), ("createdAt", "ISO date")],
    [src(T, "export interface IscrizioneEvento", "createdAt?:"), src("src/lib/mongo/registrations.ts", "export async function ensureIndexes", "indexesEnsured = true")],
    "indice unico (eventoId, _familyKey, _personKey)")

# --- Utenti (colonna 2) ---
ent("users", "users", "Utenti", 0, 0, [
    ("_id", "ObjectId", "pk"), ("email", "string", "uk"), ("username", "string (ci)", "uk"), ("passwordHash", "bcrypt"),
    ("hasPassword", "boolean?"), ("passwordChangedAt", "ISO date?"), ("nome / cognome", "string"),
    ("role", "credente|madre|padre|…"), ("ageGroup", "0-11 … 65+"), ("chiesa", "string?"),
    ("attivo", "boolean"), ("emailVerificata", "boolean"), ("adminRequest", "none|pending|…"),
    ("superAdminRequest", "none|pending|…"), ("createdAt / updatedAt", "ISO date"), ("ultimoAccesso", "ISO date?")],
    [src(T, "export interface UserProfile", "ultimoAccesso"), src("src/lib/mongo/users.ts", "export async function ensureIndexes", "indexesEnsured = true")])
ent("reset_tokens", "password_reset_tokens", "Utenti", 1, 0, [
    ("_id", "ObjectId", "pk"), ("userId", "string", "fk", "users._id"), ("tokenHash", "sha-256", "uk"),
    ("expiresAt", "Date (TTL)"), ("usedAt", "Date|null"), ("supersededAt", "Date|null"), ("createdAt", "Date")],
    [src("src/lib/mongo/password-reset-tokens.ts", "await c.insertOne({", "createdAt: now")])
ent("verify_tokens", "email_verification_tokens", "Utenti", 2, 0, [
    ("_id", "ObjectId", "pk"), ("userId", "string", "fk", "users._id"), ("email", "string"), ("tokenHash", "sha-256", "uk"),
    ("createdAt", "Date"), ("expiresAt", "Date (TTL)"), ("usedAt", "Date|null")],
    [src("src/lib/mongo/email-verification-tokens.ts", "await c.insertOne({", "usedAt: null")])
ent("revoked", "revoked_user_sessions", "Utenti", 3, 0, [
    ("tokenHash", "sha-256", "uk"), ("userId", "string", "fk", "users._id"), ("expiresAt", "Date (TTL)"), ("revokedAt", "Date")],
    [src("src/lib/mongo/revoked-sessions.ts", "$setOnInsert: {", "revokedAt")], "deny-list logout")
ent("action_limits", "action_rate_limits", "Utenti", 4, 0, [
    ("_id", "azione:chiave", "pk"), ("count", "number"), ("expiresAt", "Date (TTL)")],
    [src("src/lib/auth/action-limit.ts", 'const COLLECTION = "action_rate_limits"', "export const LIMITS")])

# --- OAuth (colonna 3) ---
ent("oauth_id", "oauth_identities", "OAuth", 0, 1, [
    ("_id", "string", "pk"), ("provider", "google|facebook", "uk"), ("providerAccountId", "string", "uk"),
    ("userId", "string", "fk", "users._id"), ("accountType", "user|admin"), ("providerEmail", "string?"),
    ("providerEmailVerified", "boolean?"), ("linkedAt / lastLoginAt", "ISO date")],
    [src("src/lib/mongo/oauth-identities.ts", "export interface OAuthIdentity", "^}")], "userId → users o admin_users")
ent("oauth_pending", "pending_oauth_registrations", "OAuth", 1, 1, [
    ("_id", "string", "pk"), ("provider", "google|facebook"), ("providerAccountId", "string"), ("providerEmail", "string?"),
    ("nome / cognome", "string?"), ("pictureUrl", "string?"), ("createdAt", "ISO date"), ("expiresAt", "Date (TTL)")],
    [src("src/lib/mongo/pending-oauth-registrations.ts", "export interface PendingOAuthRegistration", "^}")])
ent("oauth_results", "oauth_callback_results", "OAuth", 2, 1, [
    ("_id", "chiave callback", "pk"), ("status", "processing|done"), ("redirect", "string?"), ("expiresAt", "Date (TTL)")],
    [src("src/lib/mongo/oauth-callback-results.ts", "interface CallbackResultDoc", "^}")], "callback idempotente")

# --- Admin (colonna 4) ---
ent("admin_users", "admin_users (Supabase)", "Admin", 0, 2, [
    ("id", "uuid", "pk"), ("username", "text", "uk"), ("email", "text", "uk"), ("password_hash", "text (bcrypt)"),
    ("nome / cognome", "text"), ("ruolo", "superadmin|admin"), ("attivo", "boolean"),
    ("created_at / updated_at", "timestamptz"), ("ultimo_accesso", "timestamptz")],
    [src("src/lib/supabase/schema.sql", "CREATE TABLE IF NOT EXISTS admin_users", ");"), src("src/lib/auth/session.ts", "export async function getAdminUserById")],
    "PostgreSQL, unica tabella usata")
ent("admin_pwd", "admin_password_changes", "Admin", 1, 2, [
    ("_id", "string", ["pk", "fk"], "admin_users.id"), ("changedAt", "Date")],
    [src("src/lib/mongo/admin-password-changes.ts", 'const COLLECTION = "admin_password_changes"')])
ent("audit", "admin_audit_log", "Admin", 2, 2, [
    ("_id", "ObjectId", "pk"), ("at", "Date (TTL)"), ("adminId", "string", "fk", "admin_users.id"), ("adminUsername", "string"),
    ("adminNome", "string"), ("action", "create|update|delete|login|…"), ("entity", "string"), ("entityId", "string?"),
    ("summary", "string ≤300")],
    [src("src/lib/mongo/audit-log.ts", "export async function logAdminAction", "summary: clip")])
ent("visibility", "section_visibility", "Admin", 3, 2, [
    ("id", "string"), ("sectionId", "string", "uk"), ("sectionLabel", "string"), ("isActive", "boolean"),
    ("roleConfig", "{ruolo: accesso}"), ("createdAt / updatedAt", "ISO date")],
    [src(T, "export interface SectionVisibility", "^}"), src("src/lib/mongo/visibility.ts", "export const DEFAULT_SECTIONS")])

# --- Calendario (colonna 5) ---
CAL = "src/lib/mongo/calendario.ts"
ent("cal_cont", "calendario_contenuti", "Calendario", 0, 3, [
    ("id", "string", "uk"), ("livello", "fixed|movable|seasonal"), ("chiave", "MM-GG | E±n | MM-Sn-d"),
    ("stato", "bozza|pubblicato"), ("sinassario", "{it, ar}"), ("letture", "{vespri…vangelo}"), ("note", "{it, ar}"),
    ("audit", "createdAt, updatedBy…")],
    [src(CAL, "export interface CalendarioContenuto", "^}"), src("src/lib/calendario/content.ts", "export const KEY_PATTERNS")])
ent("cal_feste", "calendario_feste", "Calendario", 1, 3, [
    ("id", "string", "uk"), ("mese / giorno", "number"), ("nome", "{it, ar}"), ("attiva", "boolean"),
    ("origine", "predefinita|admin"), ("audit", "createdAt…")],
    [src(CAL, "export interface FestaFissa", "^}")])
ent("cal_regole", "calendario_regole", "Calendario", 2, 3, [
    ("id", "RuleId", "pk"), ("attiva", "boolean"), ("valore", "string|null"), ("audit", "createdAt…")],
    [src(CAL, "export interface RegolaImpostata", "^}")])
ent("cal_imp", "calendario_impostazioni", "Calendario", 3, 3, [
    ("id", '"generale"', "pk"), ("localita", "{name, lat, lon}"), ("audit", "createdAt…")],
    [src(CAL, "export interface ImpostazioniCalendario", "^}")])

# --- Comunità (colonna 6) ---
ent("avvisi", "avvisi", "Comunità", 0, 4, [
    ("id", "string", "uk"), ("titolo / messaggio", "string (it)"), ("titoloAr / messaggioAr", "string?"),
    ("livello", "info|importante|urgente"), ("link", "string?"), ("inizio / scadenza", "ISO date?"),
    ("pubblicato", "boolean"), ("pushSentAt / pushRunId", "string?"), ("pushRemaining", "number?"),
    ("createdAt / updatedAt", "ISO date")],
    [src("src/lib/mongo/announcements.ts", "export interface Avviso", "^}")])
ent("push_subs", "push_subscriptions", "Comunità", 1, 4, [
    ("endpoint", "URL", "uk"), ("keys", "{p256dh, auth}"), ("locale", "it|ar"), ("lastRunId", "string?"),
    ("createdAt / updatedAt", "Date")],
    [src("src/lib/mongo/push-subscriptions.ts", "export interface PushSubscriptionRecord", "^}"), src("src/lib/mongo/push-subscriptions.ts", "$set: { keys")])
ent("prayer", "prayer_requests", "Comunità", 2, 4, [
    ("id", "string", "uk"), ("tipo", "malati|defunti|famiglia|…"), ("intenzione", "3–1500 caratteri"), ("nome / email", "string?"),
    ("leggibileInLiturgia", "boolean"), ("stato", "nuova|letta|archiviata"), ("locale", "it|ar"),
    ("createdAt / updatedAt", "ISO date"), ("deleteAfter", "Date (TTL)")],
    [src("src/lib/mongo/prayer-requests.ts", "export interface PrayerRequest", "^}"), src("src/lib/mongo/prayer-requests.ts", "deleteAfter: 1")])

R = [
    ("iscrizioni", "eventi", "per evento", "many", "one", False),
    ("iscrizioni", "users", "creata da", "many", "one", True),
    ("reset_tokens", "users", "reset di", "many", "one", False),
    ("verify_tokens", "users", "verifica di", "many", "one", False),
    ("revoked", "users", "revoca di", "many", "one", False),
    ("oauth_id", "users", "collegata a", "many", "one", True),
    ("admin_pwd", "admin_users", "cambio di", "one", "one", False),
    ("audit", "admin_users", "azione di", "many", "one", False),
    ("icone", "testi_sacri", "testi correlati", "many", "many", True),
    ("testi_sacri", "icone", "icone correlate", "many", "many", True),
]
rels = []
for f, t, label, fc, tc, opt in R:
    r = {"id": f"{f}_{t}", "from": f, "to": t, "label": label, "fromCardinality": fc, "toCardinality": tc,
         "identifying": False, "variant": "dashed"}
    if opt:
        r["fromOptional"] = True
    rels.append(r)

A_IDS = {"users", "reset_tokens", "verify_tokens", "revoked", "action_limits", "oauth_id", "oauth_pending", "oauth_results", "admin_users", "admin_pwd", "audit", "visibility"}
TTL = {"dot": "violet", "title": "Pulizia automatica (TTL)", "items": [
    "Token di reset e di verifica, sessioni revocate, rate limit, OAuth in sospeso e callback: indice TTL su expiresAt.",
    "admin_audit_log: TTL sul campo at; prayer_requests: TTL su deleteAfter dopo l'archiviazione.",
]}
REF = {"dot": "amber", "title": "Riferimenti, non vincoli", "items": [
    "MongoDB non impone chiavi esterne: le linee tratteggiate sono riferimenti tenuti dal codice.",
    "Eliminare un evento elimina le sue iscrizioni nel codice (deleteIscrizioniByEvento), non nel database.",
    "oauth_identities.userId punta a users o ad admin_users secondo accountType.",
]}


def part(ids):
    import copy
    ents = [copy.deepcopy(e) for e in E if e["id"] in ids]
    labels = {e["id"] for e in ents}
    for e in ents:
        for a in e["attributes"]:
            ref = a.get("references")
            if ref and ref.split(".")[0] not in labels:
                # entità nell'altro diagramma: resta il campo, senza chiave esterna disegnata
                a.pop("references")
                a["key"] = [k for k in (a["key"] if isinstance(a["key"], list) else [a["key"]]) if k != "fk"] or None
                if a["key"] is None:
                    a.pop("key")
                a["type"] += f" → {ref}"
        if e["id"] == "iscrizioni":
            e["width"] = 310
    return ents, [r for r in rels if r["from"] in ids and r["to"] in ids]


ea, ra = part(A_IDS)
emit("05a-dati-utenti", {
    "diagram_type": "erd",
    "meta": {"title": "Dati: utenti, accesso e admin",
             "views": [
                 {"id": "v_utenti", "label": "Utenti e token", "focus": ["users", "reset_tokens", "verify_tokens", "revoked", "oauth_id"], "note": "Tutto ciò che dipende da users._id."},
                 {"id": "v_admin", "label": "Admin", "focus": ["admin_users", "admin_pwd", "audit", "visibility"], "note": "Gli account admin vivono su Supabase, il resto su MongoDB."},
             ]},
    "layout": {"mode": "grid", "gapX": 64, "gapY": 34, "entityW": 300},
    "entities": ea,
    "relationships": ra,
    "cards": [
        {"dot": "cyan", "title": "Due database", "items": [
            "MongoDB Atlas (database chiesa_san_marco): utenti, token, OAuth, registro, visibilità.",
            "Supabase PostgreSQL: solo admin_users (login admin, ruoli).",
            "Redis Upstash: chiavi effimere, non tabelle (ratelimit:*, admin_revoked:<token>).",
        ]},
        REF, TTL,
        {"dot": "slate", "title": "Collegamenti con l'altro diagramma", "items": [
            "event_registrations.createdByUserId → users._id (vedi «Dati: contenuti ed eventi»).",
            "Residui legacy: schema.sql crea anche admin_sessions e tabelle di contenuti che il sito non usa più.",
        ]},
    ],
}, quality="standard")

eb, rb = part({e["id"] for e in E} - A_IDS)
emit("05b-dati-contenuti", {
    "diagram_type": "erd",
    "meta": {"title": "Dati: contenuti, eventi, calendario, comunità",
             "views": [
                 {"id": "v_eventi", "label": "Eventi e iscrizioni", "focus": ["eventi", "iscrizioni"], "note": "Indice unico contro i duplicati della stessa famiglia."},
                 {"id": "v_cal", "label": "Calendario", "focus": ["cal_cont", "cal_feste", "cal_regole", "cal_imp"], "note": "Configurazione modificabile dal pannello admin."},
             ]},
    "layout": {"mode": "grid", "gapX": 48, "gapY": 34, "entityW": 270},
    "entities": eb,
    "relationships": rb,
    "cards": [
        {"dot": "cyan", "title": "Dove stanno", "items": [
            "Tutte su MongoDB Atlas, lette dal sito tramite src/lib/db.ts (cache 60 s, tag per sezione).",
            "Immagini e PDF non sono nel database: sono link Google Drive convertiti da src/lib/gdrive.ts.",
        ]},
        REF, TTL,
        {"dot": "slate", "title": "Collegamenti con l'altro diagramma", "items": [
            "event_registrations.createdByUserId → users._id o admin_users.id secondo createdByAccountType.",
        ]},
    ],
}, quality="standard")
