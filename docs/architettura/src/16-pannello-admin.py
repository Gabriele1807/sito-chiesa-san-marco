"""Pannello admin: ogni pagina con le API che chiama davvero (fetch/adminFetch nel
codice della pagina e dei suoi componenti) e la protezione di ciascuna API."""
import os
import re
from _common import ROOT, emit, src

SRC = os.path.join(ROOT, "src")
DASH = os.path.join(SRC, "app", "admin", "(dashboard)")
SUPER_IN_SIDEBAR = {"gestione-permessi", "utenti", "gestione-admin", "registro", "richieste-preghiera"}
# Componenti usati dalle pagine che fanno a loro volta fetch (import verificati).
EXTRA = {
    "avvisi": ["components/admin/PushSendButton.tsx"],
    "calendario": ["components/admin/calendario/ContenutiTab.tsx", "components/admin/calendario/FesteTab.tsx",
                   "components/admin/calendario/ImpostazioniTab.tsx", "components/admin/calendario/RegoleTab.tsx",
                   "components/admin/calendario/ContentEditor.tsx"],
    "gestione-sezioni": ["components/admin/AdminSectionVisibilityManager.tsx"],
    "gestione-permessi": ["components/admin/SuperAdminSectionVisibilityManager.tsx"],
}
URL_RE = re.compile(r"""[`"'](/api/[^`"'?$]*)""")


def guard_of(api):
    path = os.path.join(SRC, "app", api.lstrip("/").replace("/", os.sep), "route.ts")
    if not os.path.isfile(path):
        # segmento dinamico
        base = os.path.dirname(path)
        for d in os.listdir(base) if os.path.isdir(base) else []:
            if d.startswith("["):
                path = os.path.join(base, d, "route.ts")
    text = open(path, encoding="utf-8").read() if os.path.isfile(path) else ""
    if "requireSuperAdminSession" in text:
        return "superadmin", path
    if "requireCalendarioAdmin" in text:
        return "admin + permesso calendario", path
    if "hasPermission(" in text:
        return "admin + permesso iscrizioni", path
    if "requireAdminSession" in text:
        return "admin", path
    return "?", path


nodes = [{"id": "root", "label": "/admin", "sublabel": "layout: getAdminSession o redirect", "sources": [src("src/app/admin/(dashboard)/layout.tsx", "const adminUser = await getAdminSession", "redirect(")]}]
for page in sorted(os.listdir(DASH)):
    pfile = os.path.join(DASH, page, "page.tsx")
    if not os.path.isfile(pfile):
        continue
    rel = f"src/app/admin/(dashboard)/{page}/page.tsx"
    files = [pfile] + [os.path.join(SRC, f) for f in EXTRA.get(page, [])]
    apis = []
    for f in files:
        for u in URL_RE.findall(open(f, encoding="utf-8").read()):
            u = u.rstrip("/")
            if u not in apis:
                apis.append(u)
    pid = "pg_" + re.sub(r"[^a-zA-Z0-9]", "_", page)
    sub = "voce solo per superadmin" if page in SUPER_IN_SIDEBAR else "voce per tutti gli admin"
    if not apis:
        text = open(pfile, encoding="utf-8").read()
        sub += " · legge MongoDB lato server" if "getAllSectionVisibilities" in text else ""
    nodes.append({"id": pid, "label": page, "parent": "root", "sublabel": sub, "sources": [src(rel)]})
    for u in apis:
        g, gpath = guard_of(u)
        relg = os.path.relpath(gpath, ROOT).replace(os.sep, "/")
        nodes.append({"id": pid + "_" + re.sub(r"[^a-zA-Z0-9]", "_", u), "label": u.replace("/api/admin/", "api/admin/"),
                      "parent": pid, "sublabel": f"protezione: {g}", "sources": [src(relg)] if os.path.isfile(gpath) else None})
        if nodes[-1]["sources"] is None:
            nodes[-1].pop("sources")
# dashboard index
nodes.append({"id": "pg_index", "label": "(indice)", "parent": "root", "sublabel": "dashboard: link e riepilogo", "sources": [src("src/app/admin/(dashboard)/page.tsx")]})

emit("16-pannello-admin", {
    "diagram_type": "tree",
    "meta": {"title": "Pannello admin: pagine, API e permessi"},
    "layout": {"direction": "right"},
    "nodes": nodes,
    "cards": [
        {"dot": "cyan", "title": "Come leggerlo", "items": [
            "Primo livello: le pagine in src/app/admin/(dashboard). Secondo: le API che chiamano (adminFetch), estratte dal codice.",
            "«protezione» è la guardia che la route applica davvero, dopo il filtro di proxy.ts.",
        ]},
        {"dot": "rose", "title": "Ruoli", "items": [
            "admin: contenuti, eventi, iscrizioni, avvisi, calendario, statistiche, sezioni (on/off).",
            "superadmin: in più utenti, account admin, permessi per ruolo, registro, richieste di preghiera.",
            "La sidebar nasconde le voci superadmin; la vera protezione è nelle API. gestione-permessi ora reindirizza anche lato server.",
        ]},
        {"dot": "amber", "title": "Da notare", "items": [
            "Solo calendario e iscrizioni usano i permessi fini di permissions.ts; le altre API controllano solo «è admin».",
            "La pagina utenti legge il ruolo da localStorage solo per l'interfaccia.", "gestione-admin chiama anche /api/admin/users/[id] e /api/admin/users/[id]/toggle (superadmin), con URL costruiti a runtime.",
        ]},
    ],
})
