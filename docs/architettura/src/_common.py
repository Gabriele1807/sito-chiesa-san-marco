"""Helper condiviso per generare i candidati Archify della documentazione.

Ogni script `NN-*.py` costruisce un dizionario Python e chiama `emit()`, che
aggiunge lingua italiana, traduzioni dell'interfaccia del Viewer, identità del
repository e percorso di output, poi scrive `src/NN-nome.json`.
"""

import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SKILL = os.path.expanduser("~/.claude/skills/archify")

REPOSITORY = {
    "url": "https://github.com/Gabriele1807/sito-chiesa-san-marco.git",
    "provider": "github",
    "link_mode": "web",
    "revision": "639c22c94e8036783c855c7f63bde3718f289c56",
}

with open(os.path.join(SKILL, "examples", "locales", "it.json"), encoding="utf-8") as fh:
    IT = json.load(fh)

# Chiavi del Viewer non presenti nel catalogo italiano di esempio.
IT.update({
    "viewer.export.svg.auto": "SVG · Automatico",
    "viewer.export.svg.auto.hint": "Segue il tema della pagina",
    "viewer.export.svg.light": "SVG · Chiaro",
    "viewer.export.svg.light.hint": "Sempre chiaro",
    "viewer.export.svg.dark": "SVG · Scuro",
    "viewer.export.svg.dark.hint": "Sempre scuro",
    "viewer.guide.title": "Esplora questo sistema",
    "viewer.focus.selectedNodes": "{count} nodi selezionati",
    "viewer.guide.credit": "Archify ti è utile? Una stella su GitHub aiuta",
    "viewer.guide.star": "Stella",
    "viewer.passport.move": "Sposta la scheda del nodo. Trascina, usa le frecce o premi Home per ripristinare.",
    "viewer.outline.title": "Indice dei nodi",
    "viewer.rail.show": "Note e indice",
    "viewer.rail.controls": "Pannello laterale",
    "viewer.rail.collapse": "Comprimi il pannello laterale",
    "viewer.rail.bottom": "Sposta il pannello sotto il diagramma",
    "viewer.rail.right": "Sposta il pannello accanto al diagramma",
    "diagram.description.erd": "Un diagramma entità-relazione generato da Archify.",
    "node.context.erd": "Entità",
    "legend.erd.pk": "Chiave primaria",
    "legend.erd.fk": "Chiave esterna",
    "legend.erd.uk": "Chiave univoca",
    "legend.erd.one": "Uno",
    "legend.erd.many": "Molti",
    "legend.erd.optional": "Facoltativo",
})

_CACHE = {}


def _lines(path):
    """Righe del file al commit fissato (non la copia di lavoro)."""
    if path not in _CACHE:
        rev = "639c22c94e8036783c855c7f63bde3718f289c56"
        out = subprocess.run(["git", "-C", ROOT, "show", f"{rev}:{path}"], capture_output=True)
        if out.returncode != 0:
            raise SystemExit(f"file assente al commit: {path}")
        _CACHE[path] = out.stdout.decode("utf-8", "replace").splitlines()
    return _CACHE[path]


def src(path, line=None, end=None, label=None):
    """Riferimento a un file. `line` può essere un intero o un testo da cercare."""
    lines = _lines(path)
    if isinstance(line, str):
        hits = [i + 1 for i, l in enumerate(lines) if line in l]
        if not hits:
            raise SystemExit(f"testo «{line}» non trovato in {path}")
        line = hits[0]
    if isinstance(end, str):
        match = (lambda l: l.startswith(end[1:])) if end.startswith("^") else (lambda l: end in l)
        hits = [i + 1 for i, l in enumerate(lines) if match(l) and i + 1 >= line]
        if not hits:
            raise SystemExit(f"testo finale «{end}» non trovato in {path}")
        end = hits[0]
    elif isinstance(end, int) and line and end < 200 and end < line:
        end = line + end  # end come offset
    ref = {"path": path}
    if line:
        ref["line"] = line
    if end:
        ref["end_line"] = min(end, len(lines))
    if label:
        ref["label"] = label[:48]
    return ref


def emit(name, doc, quality="showcase"):
    meta = doc.setdefault("meta", {})
    meta["output"] = f"docs/architettura/{name}.html"
    meta["locale"] = "it"
    meta["translations"] = IT
    meta["quality_profile"] = quality
    meta.setdefault("repository", REPOSITORY)
    ordered = {"schema_version": doc.pop("schema_version", 1), "diagram_type": doc.pop("diagram_type")}
    ordered["meta"] = doc.pop("meta")
    ordered.update(doc)
    out = os.path.join(HERE, f"{name}.json")
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(ordered, fh, ensure_ascii=False, indent=2)
    print("scritto", out)


CHARS_PER_NOTE_LINE = 18


def seq_messages(items, start=170):
    """items: (from, to, label, variant[, note]) oppure ("SEG", etichetta).
    Assegna y con lo spazio necessario alle note; restituisce (messages, segments, end)."""
    msgs, segs, y = [], [], start
    seg_start, seg_label = None, None
    for it in items:
        if it[0] == "SEG":
            if seg_label is not None:
                segs.append({"from": seg_start - 14, "to": y - 16, "label": seg_label})
            seg_start, seg_label = y, it[1]
            y += 12
            continue
        f, t, label, variant, *rest = it
        m = {"id": f"m{len(msgs) + 1}", "from": f, "to": t, "y": y, "label": label, "variant": variant}
        step = 34
        if rest and rest[0]:
            m["note"] = rest[0]
            lines = max(1, -(-len(rest[0]) // CHARS_PER_NOTE_LINE))
            step = 40 + 14 * lines
        msgs.append(m)
        y += step
    if seg_label is not None:
        segs.append({"from": seg_start - 14, "to": y - 16, "label": seg_label})
    return msgs, segs, y
