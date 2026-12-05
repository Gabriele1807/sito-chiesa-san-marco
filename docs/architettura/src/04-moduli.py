"""Albero dei moduli di src/lib, src/components, src/i18n, src/scripts, src/types.

Per ogni file: descrizione = primo commento del sorgente (o export principali),
più il numero di file che lo importano (alias @/...). I moduli con 0 import
sono segnalati: sono candidati a codice morto (verificato a mano nel rapporto).
"""
import os
import re
from _common import ROOT, emit, src

SRC = os.path.join(ROOT, "src")
FOLDERS = ["lib", "components", "i18n", "scripts", "types"]
EXT = (".ts", ".tsx", ".mjs", ".sql")

IMPORT_RE = re.compile(r"""(?:from\s+|import\(\s*|import\s+)["']([^"']+)["']""")


def _resolve(spec, from_file):
    if spec.startswith("@/"):
        base = os.path.join(SRC, spec[2:])
    elif spec.startswith("."):
        base = os.path.join(os.path.dirname(from_file), spec)
    else:
        return None
    base = os.path.normpath(base)
    for cand in (base, base + ".ts", base + ".tsx", base + ".mjs", os.path.join(base, "index.ts")):
        if os.path.isfile(cand):
            return os.path.normcase(cand)
    return None


IMPORTED = {}
for dp, _d, fs in os.walk(SRC):
    for f in fs:
        if f.endswith((".ts", ".tsx", ".mjs")) and ".test." not in f:
            p = os.path.join(dp, f)
            text = open(p, encoding="utf-8", errors="replace").read()
            for spec in set(IMPORT_RE.findall(text)):
                target = _resolve(spec, p)
                if target and target != os.path.normcase(p):
                    IMPORTED.setdefault(target, set()).add(p)


def importers(rel_with_ext):
    return len(IMPORTED.get(os.path.normcase(os.path.normpath(os.path.join(SRC, rel_with_ext))), ()))


def summary(path):
    text = open(path, encoding="utf-8-sig", errors="replace").read()
    m = re.search(r"/\*\*?\s*\n?\s*\*?\s*([^\n*][^\n]*)", text)
    line = None
    if m and m.start() < 400:
        line = m.group(1).strip(" *-")
    else:
        m = re.search(r"^\s*//\s*(.+)$", text, re.M)
        if m and m.start() < 300:
            line = m.group(1).strip()
    if not line or len(line) < 6:
        ex = re.findall(r"export (?:default )?(?:async )?(?:function|const|class|interface|type) (\w+)", text)
        line = ", ".join(ex[:3]) if ex else os.path.basename(path)
    line = re.sub(r"\s+", " ", line)
    return (line[:58] + "…") if len(line) > 59 else line


nodes = [{"id": "m_root", "label": "src/", "sublabel": "Codice dell'applicazione"}]
ids = {"m_root"}
unused = []


def nid(rel):
    return "m_" + re.sub(r"[^a-zA-Z0-9]+", "_", rel).strip("_")


for top in FOLDERS:
    for dp, dirs, fs in sorted(os.walk(os.path.join(SRC, top))):
        dirs.sort()
        rel_dir = os.path.relpath(dp, SRC).replace(os.sep, "/")
        files = sorted(f for f in fs if f.endswith(EXT) and ".test." not in f and "testing" not in rel_dir)
        if not files:
            continue
        parts = rel_dir.split("/")
        for i in range(1, len(parts) + 1):
            folder = "/".join(parts[:i])
            if nid(folder) not in ids:
                parent = nid("/".join(parts[: i - 1])) if i > 1 else "m_root"
                nodes.append({"id": nid(folder), "label": parts[i - 1] + "/", "parent": parent,
                              "collapsed": folder in ("components", "lib/calendario", "lib/mongo", "lib/email", "lib/oauth", "components/admin", "components/pwa")})
                ids.add(nid(folder))
        for f in files:
            rel = f"{rel_dir}/{f}"
            stem = re.sub(r"\.(tsx?|mjs|sql)$", "", rel)
            sub = summary(os.path.join(SRC, rel))
            if top in ("lib", "components", "i18n", "types"):
                n = importers(rel)
                if rel == "i18n/request.ts":
                    sub += " · caricato da next-intl"
                elif n == 0 and not f.endswith(".sql") and "templates" not in rel:
                    sub += " · MAI importato"
                    unused.append(rel)
                else:
                    sub += f" · {n} import"
            me = nid(stem)
            nodes.append({"id": me, "label": f, "parent": nid(rel_dir), "sublabel": sub, "sources": [src("src/" + rel)]})
            ids.add(me)

# Cartelle e strumenti fuori da src/ (presenti nel grafo Graphify come comunità
# separate): non fanno parte del sito servito, ma vanno conosciuti.
TOOLS = [
    ("t_scripts", "scripts/confronto-algoritmi/", "Python + mjs: confronto calendario copto", "scripts/confronto-algoritmi/README.md"),
    ("t_i18n", ".i18n-audit*.js, .translation-compare.js", "audit traduzioni it/ar (manuali)", ".i18n-audit.js"),
    ("t_ds", "ds-bundle/, dist/", "design system esportato (React incluso)", "ds-bundle/README.md"),
    ("t_ps", "deployment-checklist.ps1, test-mongo*", "verifiche manuali MongoDB/deploy", "deployment-checklist.ps1"),
    ("t_prompts", ".github/prompts/", "prompt di audit e debug (non CI)", ".github/prompts/security-assessment.prompt.md"),
    ("t_docs", "docs/, *.md in radice", "spec, piani, guide di setup", "README.md"),
    ("t_note", "note/", "appunti di migrazione", "note/iscrizioni-ha-pagato.md"),
]
nodes.append({"id": "t_root", "label": "fuori da src/", "parent": "m_root", "sublabel": "strumenti e materiali di supporto", "collapsed": True})
for tid, label, sub, path in TOOLS:
    nodes.append({"id": tid, "label": label, "parent": "t_root", "sublabel": sub, "sources": [src(path)]})

print("non importati:", unused)
emit("04-moduli", {
    "diagram_type": "tree",
    "meta": {"title": "Mappa dei moduli (src/)"},
    "layout": {"direction": "right"},
    "nodes": nodes,
    "cards": [
        {"dot": "cyan", "title": "Come leggerlo", "items": [
            "Generato dal filesystem: tutti i file non di test sotto src/lib, components, i18n, scripts, types.",
            "La descrizione è il primo commento del file; «N import» = file che lo importano con @/ o ./ (test esclusi).",
            "Cartelle grandi partono chiuse: clic per espandere.",
        ]},
        {"dot": "amber", "title": "Moduli mai importati dall'app", "items": [", ".join(unused) or "nessuno", "Alcuni (PreghiereTabs, QuickAccessCard, AdminGate) restano usati solo da ds-bundle (design system).", "lib/data/store.ts è importato solo per il tipo FilePrivato."]},
        {"dot": "violet", "title": "Nodi centrali (Graphify)", "items": [
            "adminFetch() 110 collegamenti, getDb() 92, showToast() 79, requireAdminSession() 65.",
            "Sono il client fetch dell'admin, la connessione MongoDB, i toast admin e la guardia di sessione.",
        ]},
    ],
})
