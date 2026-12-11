"""Versetti parziali dei Salmi.

Per ogni salmo del lezionario si cerca la voce corrispondente della tabella Psalms di Coptic Reader
(testo inglese effettivamente letto, con le parti di versetto estrapolate). Confrontandolo con il versetto
intero (NKJV della tabella Bible dello stesso DB) si ricava quale parte del versetto è letta
(intervallo [inizio, fine] in frazione di parole). La stessa porzione viene poi riportata sulle righe
poetiche del versetto italiano della Bibbia di Gerusalemme.

Output partials.json: { api_ref: { "cr_ref": str, "verses": [ {"c":..,"v":..,"span":[a,b]} ] } }
"""
import json, re, sqlite3, sys, difflib
sys.path.insert(0, ".")
from ps_compare import api_ps_norm, cr_norm, refs

cr = sqlite3.connect("file:copticreader.db?mode=ro", uri=True)
crb = {(c, v): t for c, v, t in cr.execute("select Chapter,Verse,English from Bible where Book='Psalms'")}
entries = [(r, cr_norm(r), t) for r, t in cr.execute("select Reference, English from Psalms")]


def words(s):
    return re.findall(r"[a-z0-9']+", s.lower().replace("’", "'"))


def best_entry(api_vs):
    target = set(api_vs)
    best = None
    for r, vs, t in entries:
        s = set(vs)
        if not s & target:
            continue
        j = len(s & target) / len(s | target)
        # stesso ordine dei versetti: piccolo bonus
        if list(vs) == list(api_vs):
            j += 0.01
        if best is None or j > best[0]:
            best = (j, r, vs, t)
    return best


def spans(vs, text):
    """per ciascun versetto (in ordine di lettura) la porzione letta [a,b] (frazioni di parole)"""
    tw = words(text)
    out = []
    pos = 0
    for cv in vs:
        full = words(crb.get(cv, ""))
        if not full:
            out.append((cv, None))
            continue
        sm = difflib.SequenceMatcher(None, full, tw[pos:], autojunk=False)
        blocks = [b for b in sm.get_matching_blocks() if b.size >= 2]
        if not blocks:
            out.append((cv, (0.0, 0.0, 0.0)))
            continue
        # tiene solo blocchi vicini fra loro nel testo letto (stesso versetto)
        first = blocks[0]
        sel = [first]
        for b in blocks[1:]:
            if b.b - (sel[-1].b + sel[-1].size) <= 3:
                sel.append(b)
        a = sel[0].a
        z = sel[-1].a + sel[-1].size
        covered = sum(b.size for b in sel)
        pos += sel[-1].b + sel[-1].size
        out.append((cv, (round(a / len(full), 3), round(z / len(full), 3), round(covered / len(full), 3))))
    return out


diffs = []
res = {}
stats = {"full": 0, "partial": 0, "noentry": 0, "weak": 0}
for sid, st in refs.items():
    for sec in st.get("sections", []):
        for r in sec["readings"]:
            if r["kind"] != "salmo" or r["ref"] in res:
                continue
            api_vs = api_ps_norm(r["ref"])
            be = best_entry(api_vs)
            if not be or be[0] < 0.5:
                stats["noentry"] += 1
                res[r["ref"]] = {"cr_ref": None, "verses": [{"c": c, "v": v, "span": [0, 1]} for c, v in api_vs]}
                continue
            j, cref, cvs, text = be
            sp = spans(cvs, text)
            spmap = dict(sp)
            if set(api_vs) <= set(cvs):
                # ordine del lezionario; i versetti in più di Coptic Reader (parti di versetto) si
                # inseriscono dopo il versetto che li precede in Coptic Reader
                order = list(dict.fromkeys(api_vs))
                for i, x in enumerate(cvs):
                    if x in order:
                        continue
                    prev = next((cvs[k] for k in range(i - 1, -1, -1) if cvs[k] in order), None)
                    order.insert(order.index(prev) + 1 if prev else 0, x)
            else:
                order = list(api_vs)  # si seguono i versetti del lezionario, con le parti note da CR
            if list(order) != list(api_vs):
                diffs.append((r["ref"], cref))
            vlist = []
            for (c, v) in order:
                s = spmap.get((c, v))
                if s is None:
                    vlist.append({"c": c, "v": v, "span": [0, 1]})
                    continue
                a, z, cov = s
                if a <= 0.05 and z >= 0.95:
                    vlist.append({"c": c, "v": v, "span": [0, 1], "cov": cov})
                    stats["full"] += 1
                    if cov < 0.9:
                        stats["weak"] += 1
                else:
                    vlist.append({"c": c, "v": v, "span": [a, z]})
                    stats["partial"] += 1
                    if cov < (z - a) * 0.8:
                        stats["weak"] += 1
            res[r["ref"]] = {"cr_ref": cref, "jaccard": round(j, 2), "verses": vlist}

json.dump(res, open("partials.json", "w"), indent=1)
print(stats, len(res), "versetti diversi da API:", len(diffs))
json.dump(diffs, open("psalm_diffs.json", "w"), indent=0)
