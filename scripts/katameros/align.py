"""Allinea ogni versetto citato dal lezionario (numerazione inglese/NKJV) al versetto corrispondente
della Bibbia di Gerusalemme (numerazione CEI/ebraica).

Ponte: il testo CEI 1974 del DB katameros, che il DB stesso tiene nella numerazione del lezionario
(con gli scarti dei titoli dei Salmi in VerseRefMappings). Serve SOLO a trovare il versetto: il testo
mostrato sul sito è sempre quello estratto dal PDF.

Output align.json: { "b.c.v": {"it": [cap, vers], "score": float} }
"""
import json, re, sqlite3, sys, difflib
sys.path.insert(0, ".")
from books import BOOKS

refs = json.load(open("refs.json"))
bdg = json.load(open("bdg.json"))["books"]
ka = sqlite3.connect("file:katameros-api/Core/KatamerosDatabase.db?mode=ro", uri=True)

offsets = {(b, c): o for _, b, c, o in ka.execute("select * from VerseRefMappings where VersificationSchemeId=1")}
cei = {}
for b, c, n, t in ka.execute("select BookId,Chapter,Number,Text from Verses where BibleId=4"):
    cei[(b, c, n)] = t
nkjv_max = {}
for b, c, n in ka.execute("select BookId,Chapter,max(Number) from Verses where BibleId=2 group by BookId,Chapter"):
    nkjv_max[(b, c)] = n


def expand(ref):
    """riferimento del lezionario -> lista ordinata di (b, c, v) nella numerazione del lezionario"""
    out = []
    for part in re.split(r"\*@\+|@", ref):
        b, rest = part.split(".", 1)
        b = int(b)
        c, vs = rest.split(":", 1)
        c = int(c)
        m = re.fullmatch(r"(\d+)-(\d+):(\d+)", vs)
        if m:  # 13:33-14:25
            a, c2, z = map(int, m.groups())
            out += [(b, c, v) for v in range(a, nkjv_max.get((b, c), a) + 1)]
            for cc in range(c + 1, c2):
                out += [(b, cc, v) for v in range(1, nkjv_max.get((b, cc), 0) + 1)]
            out += [(b, c2, v) for v in range(1, z + 1)]
            continue
        for seg in vs.split(","):
            if "-" in seg:
                a, z = seg.split("-")
                z = nkjv_max.get((b, c), int(a)) if z == "end" else int(z)
                out += [(b, c, v) for v in range(int(a), z + 1)]
            else:
                out.append((b, c, int(seg)))
    return out


def norm(s):
    s = s.lower().replace("’", "'")
    return re.sub(r"[^a-zàèéìòóù' ]", " ", re.sub(r"\s+", " ", s)).split()


def main():
    needed = set()
    for st in refs.values():
        for sec in st.get("sections", []):
            for r in sec["readings"]:
                needed.update(expand(r["ref"]))

    def _main():
        pass


    result = {}
    low = []
    for (b, c, v) in sorted(needed):
        name = BOOKS[b][0]
        book = bdg[name]
        off = offsets.get((b, c), 0)
        bridge = cei.get((b, c, v + off))
        default = (c, v + off)
        if not bridge:
            ok = str(default[1]) in book.get(str(default[0]), {})
            result[f"{b}.{c}.{v}"] = {"it": list(default), "score": None if ok else -1}
            if not ok:
                low.append((b, c, v, "senza ponte e senza versetto"))
            continue
        bt = norm(bridge)
        best = (0, default)
        for cc in (c - 1, c, c + 1):
            for vv, data in book.get(str(cc), {}).items():
                vv = int(vv)
                if abs((cc - c) * 40 + vv - v - off) > 45:
                    continue
                ratio = difflib.SequenceMatcher(None, bt, norm(data["text"]), autojunk=False).ratio()
                # a parità di somiglianza preferisce la numerazione attesa
                if (cc, vv) == default:
                    ratio += 0.02
                if ratio > best[0]:
                    best = (ratio, (cc, vv))
        result[f"{b}.{c}.{v}"] = {"it": list(best[1]), "score": round(best[0], 3)}
        if best[0] < 0.75:
            low.append((b, c, v, round(best[0], 2), best[1]))

    json.dump(result, open("align.json", "w"))
    print("versetti", len(result), "deboli", len(low))
    moved = sum(1 for k, x in result.items() if x["it"] != [int(k.split(".")[1]), int(k.split(".")[2]) + offsets.get((int(k.split('.')[0]), int(k.split('.')[1])), 0)])
    print("con numerazione diversa", moved)
    for x in low[:60]:
        print(x)


if __name__ == "__main__":
    main()
