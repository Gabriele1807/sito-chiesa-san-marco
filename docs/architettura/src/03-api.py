"""Albero delle API: ogni route.ts sotto src/app/api, con metodi e protezioni
rilevati leggendo il file (non dedotti dal nome)."""
import os
import re
from _common import ROOT, emit, src

API = os.path.join(ROOT, "src", "app", "api")

DESC = {
    "admin/avvisi": "CRUD avvisi",
    "admin/avvisi/push": "Invia push di un avviso",
    "admin/calendario/contenuti": "Testi del giorno (bozza/pubblicato)",
    "admin/calendario/feste": "Feste fisse",
    "admin/calendario/impostazioni": "Località per il tramonto",
    "admin/calendario/regole": "Regole liturgiche",
    "admin/eventi": "CRUD eventi",
    "admin/icone": "CRUD icone",
    "admin/iscrizioni": "Elenco, pagamento, eliminazione",
    "admin/iscrizioni/export": "Export PDF (pdf-lib)",
    "admin/libreria": "CRUD testi sacri",
    "admin/libreria-privata": "File privati",
    "admin/login": "Login solo admin",
    "admin/logout": "Revoca token admin",
    "admin/orari": "CRUD orari",
    "admin/preghiere": "CRUD preghiere",
    "admin/push": "Stato VAPID e iscritti push",
    "admin/registro": "Registro attività admin",
    "admin/richieste-admin": "Approva richieste admin",
    "admin/richieste-preghiera": "Gestione intenzioni",
    "admin/richieste-superadmin": "Approva richieste superadmin",
    "admin/section-visibility": "Elenco sezioni",
    "admin/section-visibility/[sectionId]": "Attiva sezione / permessi ruolo",
    "admin/statistiche": "Statistiche aggregate",
    "admin/users": "Account admin (Supabase)",
    "admin/users/[id]": "Modifica/elimina admin",
    "admin/users/[id]/toggle": "Attiva/disattiva admin",
    "admin/utenti": "Utenti registrati (MongoDB)",
    "admin/video-corsi": "CRUD video e corsi",
    "auth/change-password": "Cambio password",
    "auth/forgot-password": "Email con link di reset",
    "auth/iscrizioni": "Le mie iscrizioni",
    "auth/login": "Login unificato admin+utente",
    "auth/logout": "Revoca token utente",
    "auth/me": "Sessione corrente",
    "auth/oauth/[provider]/callback": "Ritorno da Google/Facebook",
    "auth/oauth/[provider]/start": "Avvio OAuth (PKCE)",
    "auth/oauth/complete-registration": "Completa registrazione OAuth",
    "auth/oauth/pending": "Dati registrazione in sospeso",
    "auth/oauth/status": "Provider collegati",
    "auth/oauth/unlink": "Scollega un provider",
    "auth/register": "Registrazione con quiz",
    "auth/reset-password": "Imposta nuova password",
    "auth/update-profile": "Modifica profilo",
    "auth/verify-email": "Conferma token email",
    "auth/verify-email/resend": "Reinvia email di verifica",
    "calendario/giorno": "Contenuti pubblicati di un giorno",
    "cron/event-reminders": "Cron: promemoria + archiviazione",
    "eventi/iscrizione": "Iscrizione a un evento",
    "iscrizioni": "Duplicato non usato (vedi rapporto)",
    "public/section-visibility": "Visibilità sezioni (pubblica)",
    "push/subscribe": "Registra iscrizione push",
    "push/unsubscribe": "Rimuove iscrizione push",
    "richieste-preghiera": "Invio intenzione di preghiera",
    "youtube/channel": "Live/ultimi video (YouTube API)",
}

GUARDS = [
    (r"requireSuperAdminSession", "superadmin"),
    (r"requireCalendarioAdmin", "admin+permesso"),
    (r"requireAdminSession", "admin"),
    (r"CRON_SECRET", "Bearer CRON_SECRET"),
    (r"validateUserSession|resolveUserSessionToken|resolveAccountSession", "sessione"),
    (r"verifyOAuthPendingCookie", "cookie oauth_pending"),
    (r"verifyOAuthFlowCookie", "cookie di flusso firmato"),
    (r"getSectionAccess", "visibilità sezione"),
    (r"isRateLimited|isIpRateLimited|consumeActionLimit|RateLimited", "rate limit"),
]


def describe(path):
    text = open(path, encoding="utf-8").read()
    methods = re.findall(r"export (?:async )?function (GET|POST|PUT|PATCH|DELETE)", text)
    guards = []
    for pat, name in GUARDS:
        if re.search(pat, text) and name not in guards:
            if name == "admin" and "admin+permesso" in guards:
                continue
            guards.append(name)
    first = re.search(r"export (?:async )?function (GET|POST|PUT|PATCH|DELETE)", text)
    line = text[: first.start()].count("\n") + 1 if first else None
    return methods, guards, line


routes = []
for dirpath, _d, files in os.walk(API):
    if "route.ts" in files:
        routes.append(os.path.relpath(dirpath, API).replace(os.sep, "/"))
routes.sort()


def nid(rel):
    return "a_" + re.sub(r"[^a-zA-Z0-9]+", "_", rel).strip("_")


nodes = [{"id": "a_root", "label": "src/app/api", "sublabel": "Route Handler (Node.js)", "sources": [src("vercel.json", '"functions"', "maxDuration", "maxDuration 60 s")]}]
ids = {"a_root"}
for rel in routes:
    parts = rel.split("/")
    for i in range(1, len(parts)):
        folder = "/".join(parts[:i])
        if nid(folder) not in ids:
            parent = nid("/".join(parts[: i - 1])) if i > 1 else "a_root"
            node = {"id": nid(folder), "label": parts[i - 1] + "/", "parent": parent}
            if folder == "admin":
                node["sublabel"] = "Filtro proxy.ts: admin_session"
                node["sources"] = [src("src/proxy.ts", "export async function proxy", "return NextResponse.next();")]
            nodes.append(node)
            ids.add(nid(folder))
    path = f"src/app/api/{rel}/route.ts"
    methods, guards, line = describe(os.path.join(ROOT, path))
    if rel not in DESC:
        raise SystemExit(f"descrizione mancante per {rel}")
    sub = f"{' '.join(methods)} · {DESC[rel]}"
    if guards:
        sub += f" · {', '.join(guards)}"
    parent = nid("/".join(parts[:-1])) if len(parts) > 1 else "a_root"
    me = nid(rel)
    if me in ids:  # la cartella esiste già come contenitore: la route è il nodo stesso
        for n in nodes:
            if n["id"] == me:
                n["sublabel"] = sub if "sublabel" not in n else n["sublabel"] + " · " + sub
                n["sources"] = n.get("sources", []) + [src(path, line)]
    else:
        nodes.append({"id": me, "label": parts[-1], "parent": parent, "sublabel": sub, "sources": [src(path, line)]})
        ids.add(me)

emit("03-api", {
    "diagram_type": "tree",
    "meta": {"title": "Mappa delle API (route handler)"},
    "layout": {"direction": "right"},
    "nodes": nodes,
    "cards": [
        {"dot": "cyan", "title": "Come leggerlo", "items": [
            f"{len(routes)} file route.ts trovati in src/app/api; l'albero è generato dal filesystem.",
            "Metodi e protezioni sono rilevati nel testo di ogni route (requireAdminSession, rate limit, CRON_SECRET...).",
            "«sessione» = richiede user_session o admin_session; le route OAuth la risolvono con session-resolver.",
        ]},
        {"dot": "rose", "title": "Protezione a due livelli", "items": [
            "proxy.ts rifiuta ogni /api/admin/* senza JWT admin valido (tranne login/logout).",
            "Ogni route admin ricontrolla la sessione e il ruolo (admin o superadmin) dal database.",
            "vercel.json: maxDuration 60 s e Cache-Control no-store su /api/*.",
        ]},
        {"dot": "amber", "title": "Da notare", "items": [
            "GET /api/iscrizioni duplica /api/auth/iscrizioni e nessun client lo chiama.",
            "/api/push/unsubscribe non ha rate limit (basta conoscere l'endpoint).",
        ]},
    ],
})
