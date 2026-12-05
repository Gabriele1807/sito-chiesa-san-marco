"""Dipendenze npm raggruppate per ruolo, con il numero di file che le importano."""
import json
import os
import re
from _common import ROOT, emit, src

pkg = json.load(open(os.path.join(ROOT, "package.json"), encoding="utf-8"))
deps = {**{k: ("dep", v) for k, v in pkg["dependencies"].items()}, **{k: ("dev", v) for k, v in pkg["devDependencies"].items()}}

GROUPS = {
    "Framework e interfaccia": ["next", "react", "react-dom", "next-intl", "lucide-react", "react-qr-code", "date-fns", "babel-plugin-react-compiler"],
    "Dati": ["mongodb", "@supabase/supabase-js", "@upstash/redis"],
    "Sicurezza e accesso": ["bcryptjs", "arctic"],
    "Comunicazione": ["resend", "web-push"],
    "Documenti": ["pdf-lib"],
    "Vercel": ["@vercel/analytics", "@vercel/speed-insights"],
    "Stile": ["tailwindcss", "@tailwindcss/postcss", "prettier-plugin-tailwindcss"],
    "Qualità e test": ["vitest", "@vitest/coverage-v8", "vite", "eslint", "eslint-config-next", "prettier", "typescript", "dotenv"],
    "Tipi": ["@types/node", "@types/react", "@types/react-dom", "@types/bcryptjs", "@types/web-push"],
    "Non usate dal codice": ["agentation", "thinking-orbs"],
}
ROLE = {
    "next": "App Router, route handler, cache", "react": "UI", "react-dom": "rendering (via Next)", "next-intl": "it / ar",
    "lucide-react": "icone", "react-qr-code": "QR delle icone", "date-fns": "date", "babel-plugin-react-compiler": "reactCompiler: true",
    "mongodb": "driver Atlas", "@supabase/supabase-js": "admin_users", "@upstash/redis": "rate limit, revoche",
    "bcryptjs": "hash password", "arctic": "OAuth Google/Facebook", "resend": "email", "web-push": "notifiche VAPID",
    "pdf-lib": "export iscrizioni", "@vercel/analytics": "statistiche visite", "@vercel/speed-insights": "Web Vitals",
    "tailwindcss": "CSS v4", "@tailwindcss/postcss": "PostCSS", "prettier-plugin-tailwindcss": "ordina classi",
    "vitest": "503 test", "@vitest/coverage-v8": "copertura", "vite": "per vitest", "eslint": "lint", "eslint-config-next": "regole Next",
    "prettier": "formattazione", "typescript": "tipi", "dotenv": "script locali",
    "agentation": "0 import", "thinking-orbs": "0 import",
}
files = []
for base in ("src", "scripts"):
    for dp, _d, fs in os.walk(os.path.join(ROOT, base)):
        for f in fs:
            if f.endswith((".ts", ".tsx", ".mjs", ".js")) and ".test." not in f:
                files.append(open(os.path.join(dp, f), encoding="utf-8", errors="replace").read())


def count(name):
    pat = re.compile(r"""(?:from\s+|import\(\s*|require\(\s*)["']%s(?:/[^"']*)?["']""" % re.escape(name))
    return sum(1 for t in files if pat.search(t))


seen = set()
nodes = [{"id": "root", "label": "package.json", "sublabel": f"{len(deps)} pacchetti", "sources": [src("package.json")]}]
for gi, (g, names) in enumerate(GROUPS.items()):
    gid = f"g{gi}"
    nodes.append({"id": gid, "label": g, "parent": "root"})
    for n in names:
        if n not in deps:
            raise SystemExit(f"{n} non è in package.json")
        seen.add(n)
        kind, ver = deps[n]
        c = count(n)
        sub = f"{ver} · {ROLE.get(n, 'tipi TypeScript')}" + (f" · {c} file" if c else "") + (" · dev" if kind == "dev" else "")
        nodes.append({"id": "d_" + re.sub(r"[^a-zA-Z0-9]", "_", n), "label": n, "parent": gid, "sublabel": sub,
                      "sources": [src("package.json", f'"{n}"')]})
missing = set(deps) - seen
if missing:
    raise SystemExit(f"dipendenze non classificate: {missing}")

emit("18-dipendenze", {
    "diagram_type": "tree",
    "meta": {"title": "Dipendenze del progetto"},
    "layout": {"direction": "right"},
    "nodes": nodes,
    "cards": [
        {"dot": "cyan", "title": "Versioni chiave", "items": [
            "next 16.3.6 (proxy.ts al posto di middleware.ts), react 19.2.3, Tailwind 4, Vitest 4.",
            "«N file» = file non di test in src/ e scripts/ che importano il pacchetto.",
        ]},
        {"dot": "amber", "title": "Da pulire", "items": [
            "agentation e thinking-orbs sono in dependencies ma nessun file li importa: si possono rimuovere (npm uninstall).",
            "react-dom ha 0 import diretti: è normale, lo usa Next.",
        ]},
    ],
})
