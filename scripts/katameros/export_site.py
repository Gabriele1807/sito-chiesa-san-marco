"""Esporta il Katameros italiano nel formato usato dal sito:

src/data/katameros/sets.json      { setId: [[sezione, [idLettura...]], ...] | "->altroSetId" }
src/data/katameros/readings.json  { idLettura: [tipo, etichetta, [[cap, vers, testo, parziale?], ...]] }

Il testo di ogni versetto conserva le righe poetiche separate da "\n".
"""
import json, os, sys

SRC = "katameros-it.json"
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
data = json.load(open(SRC))["sets"]

readings = {}
index = {}
sets = {}


def rid(r):
    key = (r["kind"], r["src"])
    if key not in index:
        i = f"r{len(index)}"
        index[key] = i
        verses = []
        for v in r["verses"]:
            row = [v["c"], v["v"], "\n".join(v["lines"])]
            if v["partial"]:
                row.append(1)
            verses.append(row)
        readings[i] = [r["kind"], r["ref"], verses]
    return index[key]


import re
VALID = re.compile(r"^(annual:(0[1-9]|1[0-3])-(0[1-9]|[12]\d|30)|sunday:(0[1-9]|1[0-3])-[1-5]|lent:[1-8]-[0-6]|pentecost:[1-8]-[0-6]|feast:[A-Za-z0-9]{1,48})$")
for sid, st in sorted(data.items()):
    if not VALID.match(sid):
        continue  # righe segnaposto del DB d'origine (es. lent:99-0), mai usate
    if "delegate" in st:
        sets[sid] = "->" + st["delegate"]
        continue
    sets[sid] = [[sec["type"], [rid(r) for r in sec["readings"] if r["verses"]]] for sec in st["sections"]]

json.dump(sets, open(f"{OUT}/sets.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(readings, open(f"{OUT}/readings.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(sets), "insiemi", len(readings), "letture",
      os.path.getsize(f"{OUT}/sets.json"), os.path.getsize(f"{OUT}/readings.json"), "byte")
