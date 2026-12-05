"""Workflow: dallo sviluppo locale alla produzione su Vercel."""
from _common import emit, src

nodes = [
    {"id": "codice", "lane": "dev", "col": 0, "type": "frontend", "label": "Sviluppo locale", "sublabel": "npm run dev, .env.local", "sources": [src("package.json", '"dev"', '"generate-vapid-keys"'), src(".env.example")]},
    {"id": "test", "lane": "dev", "col": 1, "type": "backend", "label": "Controlli", "sublabel": "vitest, eslint, prettier", "sources": [src("vitest.config.ts"), src("eslint.config.mjs"), src(".prettierrc.json")]},
    {"id": "push", "lane": "git", "col": 2, "type": "external", "label": "git push", "sublabel": "GitHub", "sources": [src("README.md")]},
    {"id": "preview", "lane": "vercel", "col": 3, "type": "cloud", "label": "Deploy di anteprima", "sublabel": "ogni branch", "sources": [src("VERCEL_DEPLOYMENT_GUIDE.md")]},
    {"id": "build", "lane": "vercel", "col": 2, "type": "cloud", "label": "next build", "sublabel": "React Compiler, next-intl", "sources": [src("vercel.json", '"buildCommand"'), src("next.config.js", "reactCompiler: true")]},
    {"id": "prod", "lane": "vercel", "col": 4, "type": "cloud", "label": "Produzione", "sublabel": "branch main", "sources": [src("vercel.json")]},
    {"id": "funzioni", "lane": "run", "col": 4, "type": "backend", "label": "Funzioni Node.js", "sublabel": "API max 60 s", "sources": [src("vercel.json", '"functions"', "maxDuration")]},
    {"id": "cron", "lane": "run", "col": 5, "type": "cloud", "label": "Cron 16:00 UTC", "sublabel": "/api/cron/event-reminders", "sources": [src("vercel.json", '"crons"', '"schedule"')]},
    {"id": "env", "lane": "cfg", "col": 2, "type": "security", "label": "Variabili d'ambiente", "sublabel": "MongoDB, Supabase, segreti", "sources": [src(".env.example")]},
    {"id": "servizi", "lane": "cfg", "col": 4, "type": "database", "label": "Servizi collegati", "sublabel": "Atlas, Supabase, Upstash", "sources": [src("src/lib/mongo/client.ts", "const MONGODB_URI"), src("src/lib/redis/client.ts", "export function getRedis")]},
    {"id": "script", "lane": "cfg", "col": 0, "type": "backend", "label": "Script una tantum", "sublabel": "seed, hash, icone, VAPID", "sources": [src("package.json", '"generate-hash"', '"generate-vapid-keys"'), src("src/scripts/seed-calendario.ts")]},
]
edges = [
    {"from": "codice", "to": "test", "variant": "emphasis"},
    {"from": "test", "to": "push", "label": "manuale", "variant": "emphasis"},
    {"from": "push", "to": "build", "label": "webhook", "variant": "emphasis"},
    {"from": "build", "to": "preview", "label": "altri branch", "role": "branch"},
    {"from": "build", "to": "prod", "label": "main", "variant": "emphasis"},
    {"from": "prod", "to": "funzioni", "variant": "emphasis"},
    {"from": "funzioni", "to": "cron", "label": "ogni giorno", "variant": "dashed", "role": "async"},
    {"from": "env", "to": "build", "label": "iniettate", "variant": "security"},
    {"from": "servizi", "to": "funzioni", "label": "a runtime"},
    {"from": "script", "to": "codice", "label": "npx tsx", "variant": "dashed"},
]
emit("17-deploy", {
    "schema_version": 2,
    "diagram_type": "workflow",
    "meta": {"title": "Sviluppo e deploy su Vercel"},
    "lanes": [
        {"id": "dev", "label": "Computer dello sviluppatore"},
        {"id": "git", "label": "GitHub"},
        {"id": "vercel", "label": "Vercel build"},
        {"id": "run", "label": "Vercel runtime"},
        {"id": "cfg", "label": "Configurazione"},
    ],
    "mainPath": ["codice", "test", "push", "build", "prod", "funzioni", "cron"],
    "nodes": nodes,
    "edges": edges,
    "cards": [
        {"dot": "cyan", "title": "Variabili necessarie", "items": [
            "Obbligatorie: MONGODB_URI, ADMIN_SESSION_SECRET, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL.",
            "Facoltative: UPSTASH_REDIS_* (o KV_*), RESEND_API_KEY, BREVO_API_KEY, GOOGLE_*/FACEBOOK_*, YOUTUBE_API_KEY, VAPID_*, CRON_SECRET.",
            "EMAIL_FROM_NEWSLETTER è in .env.example ma il codice non la legge.",
        ]},
        {"dot": "amber", "title": "Cosa manca", "items": [
            "Nessuna CI: .github contiene solo prompt, test e lint non girano automaticamente prima del deploy.",
            "In produzione senza Redis il client segnala un avviso: rate limit e revoche restano per istanza.",
            "Il deploy parte a ogni push su main (vedi commit «riavvia il deploy di produzione»).",
        ]},
        {"dot": "slate", "title": "Script", "items": [
            "seed-calendario (feste predefinite), generate-hash (password admin), backfill-has-password, generate-pwa-icons, generate-vapid-keys.",
        ]},
    ],
})
