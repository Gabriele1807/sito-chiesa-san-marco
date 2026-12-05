"""Cronologia: tappe del progetto prese dalla storia git (orari dei commit)."""
from _common import emit, src

E = [
    # (id, at, title, lane, kind, detail, sources)
    ("init", "2026-02-28T16:17:04+01:00", "Primo commit", "infra", "change", "8c0bae6", [src("README.md")]),
    ("admin1", "2026-03-06T23:17:32+01:00", "Dashboard admin", "funz", "change", "c32c2e9 (#2)", [src("src/app/admin/(dashboard)/page.tsx")]),
    ("utenti", "2026-04-10T02:07:53+02:00", "Utenti su MongoDB", "funz", "change", "52184ee", [src("src/lib/mongo/users.ts")]),
    ("sezioni", "2026-05-14T22:30:17+02:00", "Visibilità sezioni e «coming soon»", "funz", "change", "7aa00f3", [src("src/lib/mongo/visibility.ts")]),
    ("iscr", "2026-06-26T11:19:27+02:00", "Iscrizioni agli eventi", "funz", "change", "5a6933c", [src("src/lib/mongo/registrations.ts")]),
    ("pdf", "2026-06-27T14:48:09+02:00", "Export PDF iscrizioni", "funz", "default", "65ad9af", [src("src/app/api/admin/iscrizioni/export/route.ts")]),
    ("famiglie", "2026-07-04T02:04:33+02:00", "Iscrizioni per famiglie", "funz", "default", "272a5b0", [src("src/types/index.ts", "Logica famiglia / duplicati")]),
    ("audit1", "2026-09-12T00:24:24+02:00", "Audit: API admin protette", "sic", "alert", "a524e39", [src("docs/superpowers/plans/2026-09-12-security-ux-graphics-audit.md")]),
    ("oauth", "2026-09-14T19:59:01+02:00", "Login Google e Facebook", "funz", "change", "95f0024 merge", [src("docs/superpowers/plans/2026-09-14-oauth-providers.md")]),
    ("reset", "2026-09-15T12:31:03+02:00", "Reset password + email", "funz", "change", "aa7a159", [src("docs/superpowers/plans/2026-09-15-password-reset-email-service.md")]),
    ("audit2", "2026-09-27T18:40:10Z", "Correzioni audit H-01…M-07", "sic", "recovery", "c0417f3 e seguenti", [src("SECURITY-BUG-AUDIT.md")]),
    ("pwa", "2026-09-27T20:43:30Z", "PWA, offline e push", "funz", "change", "767f400", [src("public/sw.js")]),
    ("avvisi", "2026-09-27T20:32:35Z", "Avvisi della comunità", "funz", "change", "ce3de25", [src("src/lib/mongo/announcements.ts")]),
    ("preghiere", "2026-09-27T20:46:51Z", "Richieste di preghiera", "funz", "change", "c490e52", [src("src/lib/mongo/prayer-requests.ts")]),
    ("cron", "2026-09-27T20:53:19Z", "Promemoria eventi (cron)", "infra", "action", "e65d462", [src("src/lib/events/reminders.ts")]),
    ("stat", "2026-09-27T21:01:00Z", "Statistiche admin", "funz", "default", "ac4ce1c", [src("src/lib/admin/statistics.ts")]),
    ("abuse", "2026-09-28T07:09:06Z", "Chiusi percorsi di abuso", "sic", "recovery", "60ddc24", [src("src/lib/auth/action-limit.ts")]),
    ("cookie", "2026-10-26T23:45:33+01:00", "Cookie, SEO, sitemap", "infra", "default", "81d74f8, c9eed37", [src("src/app/(main)/cookie-policy/page.tsx"), src("src/app/sitemap.ts")]),
    ("cal1", "2026-11-07T16:30:51+01:00", "Motore calendario copto", "cal", "change", "a5fd51d", [src("docs/calendario-stato.md", "Fasi completate")]),
    ("cal2", "2026-11-07T16:48:52+01:00", "Calendario nel pannello admin", "cal", "default", "54bfe3d", [src("docs/calendario.md")]),
    ("cal3", "2026-11-09T02:13:48+01:00", "Feste dell'anno + card home", "cal", "change", "7d40132 merge", [src("docs/calendario-stato.md", "## Fasi su")]),
    ("dock", "2026-11-09T11:10:47+01:00", "Dock dinamico su telefono", "funz", "default", "e1c4b9e merge", [src("src/components/sidebar/dock-items.ts")]),
    ("redeploy", "2026-11-09T11:31:10+01:00", "Riavvio deploy produzione", "infra", "action", "639c22c (HEAD)", [src("vercel.json")]),
]
events = []
for id_, at, title, lane, kind, detail, sources in E:
    events.append({"id": id_, "at": at, "title": title, "lane": lane, "kind": kind, "detail": f"commit {detail}", "sources": sources})

emit("19-cronologia", {
    "diagram_type": "timeline",
    "meta": {"title": "Cronologia del progetto (febbraio-novembre 2026)", "evidence": "observed", "timezone": "Europe/Rome"},
    "layout": {"width": 1400},
    "lanes": [
        {"id": "funz", "label": "Funzionalità"},
        {"id": "cal", "label": "Calendario copto"},
        {"id": "sic", "label": "Sicurezza"},
        {"id": "infra", "label": "Infrastruttura"},
    ],
    "events": events,
    "cards": [
        {"dot": "cyan", "title": "Fonte", "items": [
            "Orari = data autore dei commit su main (git log), 249 commit in tutto.",
            "Le tappe sono scelte fra commit «feat», merge e correzioni di sicurezza; i commit minori non sono mostrati.",
        ]},
        {"dot": "emerald", "title": "Stato oggi (HEAD 639c22c)", "items": [
            "503 test Vitest su 76 file: tutti passano.",
            "Completo: contenuti, eventi e iscrizioni, account e OAuth, avvisi e push, PWA, calendario con feste dell'anno.",
            "Aperto: contenuti del giorno del calendario da caricare, regole di Natale e Nassi «in verifica», newsletter non implementata.",
        ]},
    ],
})
