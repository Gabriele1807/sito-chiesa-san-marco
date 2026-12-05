"""Albero delle pagine: ricavato dal filesystem di src/app (route App Router)."""
import os
import re
from _common import ROOT, emit, src

APP = os.path.join(ROOT, "src", "app")

# Descrizione breve di ogni pagina (verificata leggendo il file della pagina).
DESC = {
    "(main)": "Sito pubblico: Navbar, Sidebar, Footer, banner",
    "(main)/": "Home: orari, eventi, avvisi, calendario, live",
    "(main)/avvisi": "Bacheca avvisi + attiva notifiche",
    "(main)/calendario": "Calendario copto Live/Manuale",
    "(main)/calendario/feste": "Feste, digiuni e periodi dell'anno",
    "(main)/chi-siamo": "Storia e gerarchia (testo statico)",
    "(main)/contatti": "Indirizzo, mappa, contatti",
    "(main)/cookie-policy": "Informativa cookie",
    "(main)/eventi": "Eventi + modulo di iscrizione",
    "(main)/forgot-password": "Richiesta link di reset",
    "(main)/icone": "Galleria icone della chiesa",
    "(main)/icone/[slug]": "Dettaglio icona + QR",
    "(main)/iscrizioni": "Le mie iscrizioni (login)",
    "(main)/libreria": "Testi sacri (PDF Drive)",
    "(main)/libreria/[slug]": "Dettaglio testo + anteprima",
    "(main)/orari": "Redirect a /#orari",
    "(main)/preghiere": "Preghiere a schede",
    "(main)/privacy": "Informativa privacy",
    "(main)/profilo": "Profilo, password, account collegati",
    "(main)/reset-password": "Nuova password da link email",
    "(main)/richieste-preghiera": "Invio intenzione di preghiera",
    "(main)/termini": "Termini d'uso",
    "(main)/verifica-email": "Conferma indirizzo email",
    "(main)/video-corsi": "Video e corsi YouTube",
    "admin": "Pannello di amministrazione",
    "admin/login": "Accesso admin (senza sidebar)",
    "admin/(dashboard)": "Layout protetto: getAdminSession",
    "admin/(dashboard)/": "Dashboard riepilogo",
    "admin/(dashboard)/avvisi": "Avvisi e invio push",
    "admin/(dashboard)/calendario": "Contenuti, feste, regole, località",
    "admin/(dashboard)/eventi": "CRUD eventi",
    "admin/(dashboard)/gestione-admin": "Superadmin: account admin",
    "admin/(dashboard)/gestione-permessi": "Superadmin: permessi per ruolo",
    "admin/(dashboard)/gestione-sezioni": "Attiva/disattiva sezioni",
    "admin/(dashboard)/icone": "CRUD icone",
    "admin/(dashboard)/iscrizioni": "Iscrizioni, pagamenti, export PDF",
    "admin/(dashboard)/libreria": "CRUD testi sacri",
    "admin/(dashboard)/libreria-privata": "File privati (link Drive)",
    "admin/(dashboard)/orari": "CRUD orari settimanali",
    "admin/(dashboard)/preghiere": "CRUD preghiere",
    "admin/(dashboard)/registro": "Superadmin: registro attività",
    "admin/(dashboard)/richieste-preghiera": "Superadmin: intenzioni ricevute",
    "admin/(dashboard)/statistiche": "Grafici utenti e iscrizioni",
    "admin/(dashboard)/utenti": "Superadmin: utenti registrati",
    "admin/(dashboard)/video-corsi": "CRUD video e corsi",
}


def gate_of(path):
    with open(path, encoding="utf-8-sig") as fh:
        text = fh.read()
    m = re.search(r'sectionId=(?:"([a-z-]+)"|\{CALENDARIO_SECTION_ID\})', text)
    if m:
        return f"sezione «{m.group(1) or 'calendario'}»"
    if '"use client"' in text[:200]:
        return "client"
    return None


nodes = [
    {"id": "root", "label": "src/app", "sublabel": "Next.js 16 App Router", "sources": [src("src/app/layout.tsx", "export default async function RootLayout", "^}", "RootLayout")]},
    {"id": "meta", "label": "file speciali", "parent": "root", "sublabel": "manifest, robots, sitemap"},
    {"id": "m_manifest", "label": "manifest.ts", "parent": "meta", "sublabel": "PWA web manifest", "sources": [src("src/app/manifest.ts")]},
    {"id": "m_robots", "label": "robots.ts", "parent": "meta", "sublabel": "Blocca /admin e /api", "sources": [src("src/app/robots.ts")]},
    {"id": "m_sitemap", "label": "sitemap.ts", "parent": "meta", "sublabel": "Solo sezioni visibili", "sources": [src("src/app/sitemap.ts")]},
]


def node_id(rel):
    return "p_" + re.sub(r"[^a-zA-Z0-9]+", "_", rel).strip("_") + ("_indice" if rel.endswith("/") else "")


groups = {"(main)": "src/app/(main)/layout.tsx", "admin": "src/app/admin/layout.tsx",
          "admin/(dashboard)": "src/app/admin/(dashboard)/layout.tsx"}
nodes.append({"id": node_id("(main)"), "label": "(main)/", "parent": "root", "sublabel": DESC["(main)"], "sources": [src(groups["(main)"])]})
nodes.append({"id": node_id("admin"), "label": "admin/", "parent": "root", "sublabel": DESC["admin"], "sources": [src(groups["admin"])]})
nodes.append({"id": node_id("admin/(dashboard)"), "label": "(dashboard)/", "parent": node_id("admin"), "sublabel": DESC["admin/(dashboard)"], "sources": [src(groups["admin/(dashboard)"], "const adminUser = await getAdminSession", "redirect(", "redirect se non admin")]})

pages = []
for dirpath, _dirs, files in os.walk(APP):
    if "page.tsx" in files and "api" not in os.path.relpath(dirpath, APP).split(os.sep):
        rel = os.path.relpath(dirpath, APP).replace(os.sep, "/")
        pages.append(rel)

seen = set()
for rel in sorted(pages):
    parts = rel.split("/")
    if rel in ("(main)", "admin/(dashboard)"):
        key, parent, label = rel + "/", node_id(rel), "/ (indice)"
    else:
        # genitore = cartella più vicina già presente
        parent_rel = "/".join(parts[:-1])
        key, label = rel, parts[-1] + "/"
        parent = node_id(parent_rel) if parent_rel in groups or parent_rel in seen else node_id(parent_rel)
    if parent not in {n["id"] for n in nodes}:
        raise SystemExit(f"genitore mancante per {rel}: {parent}")
    path = f"src/app/{rel}/page.tsx"
    gate = gate_of(os.path.join(ROOT, path))
    sub = DESC.get(key)
    if sub is None:
        raise SystemExit(f"descrizione mancante: {key}")
    if gate and gate != "client":
        sub = f"{sub} · {gate}"
    nodes.append({"id": node_id(key), "label": label, "parent": parent, "sublabel": sub, "sources": [src(path)]})
    seen.add(rel)

emit("02-pagine", {
    "diagram_type": "tree",
    "meta": {"title": "Mappa delle pagine del sito"},
    "layout": {"direction": "right"},
    "nodes": nodes,
    "cards": [
        {"dot": "cyan", "title": "Come leggerlo", "items": [
            "Ogni foglia è una cartella con page.tsx in src/app: l'albero è generato dal filesystem, quindi è completo.",
            "«sezione X» = la pagina è avvolta da SectionVisibilityGate con quel sectionId.",
            "Le pagine admin sono protette dal layout (dashboard) che reindirizza a /admin/login.",
        ]},
        {"dot": "amber", "title": "Da notare", "items": [
            "/icone/[slug] e /libreria/[slug]: al commit 639c22c non controllavano la sezione; corretto ora (modifica locale, vedi rapporto).",
            "La sezione «orari» esiste nei permessi, ma la tabella orari in home è sempre mostrata.",
            "Le pagine «Superadmin» sono nascoste nella sidebar e protette dalle API; gestione-permessi ora reindirizza anche lato server.",
        ]},
    ],
})
