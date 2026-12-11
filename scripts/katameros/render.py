"""Costruisce il Katameros italiano: per ogni insieme di letture il testo preso SOLO dalla Bibbia di
Gerusalemme (bdg.json), con i versetti dei Salmi ridotti alle parti effettivamente lette.

Output: katameros-it.json  { "sets": {...}, "books": {...} }
"""
import json, re, sys
sys.path.insert(0, ".")
from books import BOOKS
from align import expand  # noqa: E402  (riusa l'espansione dei riferimenti)

bdg = json.load(open("bdg.json"))["books"]
al = json.load(open("align.json"))
partials = json.load(open("partials.json"))
refs = json.load(open("refs.json"))
def _load(path):
    try:
        return json.load(open(path))
    except FileNotFoundError:
        return {}


overrides = _load("partial_overrides.json")  # per lettura, numerazione BdG
fixes = _load("partial_fixes.json")  # per versetto (rif. lezionario|cap,vers)

TITLE = re.compile(
    r"^(Salmo|Al maestro del coro|Di Davide|Canto|Maskil|Miktam|Preghiera|Lodi|Inno|Supplica|Dei figli di Core"
    r"|Di Asaf|Di Salomone|Cantico|Lamento|Lamentazione|Per la|Per il|Per ricordare|Di Mosè|Di Etan|Di Eman)\b[^.]*\.(\s.*\.)?$"
)
ACROSTIC = re.compile(
    r"^(Alef|Bet|Ghimel|Dalet|He|Vau|Zain|Het|Tet|Iod|Caf|Lamed|Mem|Nun|Samech|Ain|Pe|Sade|Zade|Kof|Qof|Res|Sin|Scin|Shin|Tau|Taw)\.\s+"
)

ABSENT = 0.42  # sotto questa somiglianza il versetto non esiste nel testo italiano (es. Mc 9,44)


def it_key(b, c, v):
    x = al.get(f"{b}.{c}.{v}")
    if not x:
        return None
    if x["score"] is not None and 0 <= x["score"] < ABSENT:
        return None
    ic, iv = x["it"]
    book = bdg[BOOKS[b][0]]
    if str(iv) not in book.get(str(ic), {}):
        # versetto assente: si usa l'ultimo del capitolo (es. Sal 13,6 inglese = 13,6 CEI)
        ch = book.get(str(ic), {})
        if not ch:
            return None
        iv = max(map(int, ch))
    return ic, iv


def split_units(data):
    """unità minime di un versetto: righe poetiche; se una sola riga, le frasi separate da ; : ."""
    lines = [ACROSTIC.sub("", l) for l in data["lines"]]  # titoletti acrostici (Sal 112, 119, 145...)
    # titolo del salmo fuso nel v. 1 ("Salmo. Di Davide."): non fa parte della lettura
    while len(lines) > 1 and TITLE.match(lines[0]):
        lines = lines[1:]
    lines = [l[0].upper() + l[1:] if i == 0 and l and data["lines"][0] != l else l for i, l in enumerate(lines)]
    if len(lines) > 1:
        return lines
    parts = re.split(r"(?<=[;:.!?])\s+", lines[0])
    if len(parts) > 1:
        return parts
    return lines


def pick(units, a, b):
    n = [len(u.split()) for u in units]
    tot = sum(n) or 1
    chosen = []
    pos = 0
    for i, w in enumerate(n):
        s, e = pos / tot, (pos + w) / tot
        mid = (s + e) / 2
        if a - 0.02 <= mid <= b + 0.02:
            chosen.append(i)
        pos += w
    if not chosen:  # almeno l'unità più vicina
        mids = [((sum(n[:i]) + n[i] / 2) / tot) for i in range(len(n))]
        target = (a + b) / 2
        chosen = [min(range(len(n)), key=lambda i: abs(mids[i] - target))]
    return chosen


def label(b, segs):
    """segs: lista di (cap, [versetti]) -> 'Rm 3,1-31' / 'Sal 32,11; 33,1'"""
    ab = BOOKS[b][1]
    out = []
    last_c = None
    for c, vs in segs:
        rng = []
        i = 0
        while i < len(vs):
            j = i
            while j + 1 < len(vs) and vs[j + 1] == vs[j] + 1:
                j += 1
            rng.append(f"{vs[i]}" if i == j else f"{vs[i]}-{vs[j]}")
            i = j + 1
        out.append(f"{c},{'.'.join(rng)}")
    return f"{ab} " + "; ".join(out)


def render_reading(kind, ref):
    b = int(ref.split(".")[0])
    verses = []  # {c, v, text, lines?, partial}
    seen = set()
    if kind == "salmo" and ref in overrides:
        for c, v, sel in overrides[ref]["it"]:
            data = bdg["Salmi"][str(c)][str(v)]
            units = split_units(data)
            lines = units if sel == "all" else select_units(units, data, sel, ref)
            verses.append({"c": c, "v": v, "lines": lines, "partial": sel != "all"})
        return finish(kind, b, ref, verses)
    if kind == "salmo":
        p = partials.get(ref)
        items = [(it["c"], it["v"], it.get("span", [0, 1]), fixes.get(f"{ref}|{it['c']},{it['v']}"))
                 for it in p["verses"]]
    else:
        items = [(c, v, [0, 1], None) for (_, c, v) in expand(ref)]
    for c, v, span, units_sel in items:
        k = it_key(b, c, v)
        if not k or k in seen:
            continue
        seen.add(k)
        data = bdg[BOOKS[b][0]][str(k[0])][str(k[1])]
        if kind == "salmo":
            units = split_units(data)
            if units_sel == "all":
                lines = units
            elif units_sel is not None:
                lines = select_units(units, data, units_sel, ref)
            elif span == [0, 1]:
                lines = units
            else:
                lines = [units[i] for i in pick(units, span[0], span[1])]
            verses.append({"c": k[0], "v": k[1], "lines": lines, "partial": lines != units})
        else:
            verses.append({"c": k[0], "v": k[1], "lines": data["lines"], "partial": False})
    return finish(kind, b, ref, verses)


def select_units(units, data, sel, ref):
    out = []
    for s in sel:
        if isinstance(s, int):
            out.append(units[s])
        else:
            if s not in data["text"]:
                raise ValueError(f"{ref}: frammento non presente nel testo BdG: {s!r}")
            out.append(s)
    return out


def finish(kind, b, ref, verses):
    # etichetta: segmenti per capitolo nell'ordine di lettura
    segs = []
    for x in verses:
        if segs and segs[-1][0] == x["c"]:
            segs[-1][1].append(x["v"])
        else:
            segs.append((x["c"], [x["v"]]))
    return {"kind": kind, "book": b, "ref": label(b, segs) if verses else None, "src": ref, "verses": verses}


cache = {}
out_sets = {}
for sid, st in refs.items():
    if "delegate" in st:
        out_sets[sid] = {"delegate": st["delegate"]}
        continue
    secs = []
    for sec in st["sections"]:
        rs = []
        for r in sec["readings"]:
            key = (r["kind"], r["ref"])
            if key not in cache:
                cache[key] = render_reading(*key)
            rs.append(cache[key])
        secs.append({"type": sec["type"], "readings": rs})
    out_sets[sid] = {"sections": secs}

json.dump({"sets": out_sets}, open("katameros-it.json", "w"), ensure_ascii=False)
empty = [k for k, v in cache.items() if not v["verses"]]
print("letture", len(cache), "vuote", empty[:10])
