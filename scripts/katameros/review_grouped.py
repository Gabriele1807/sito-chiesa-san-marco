"""Revisione raggruppata per salmo: testo letto (Coptic Reader) e, per ogni versetto parziale,
le righe italiane (BdG) con quelle scelte (*). Applica già le correzioni di partial_fixes.json."""
import json, sys
sys.path.insert(0, ".")
rows = json.load(open("review_rows.json"))
try:
    fixes = json.load(open("partial_fixes.json"))
except FileNotFoundError:
    fixes = {}
groups = {}
for i, r in enumerate(rows):
    ref = r["id"].split("|")[0]
    groups.setdefault(ref, []).append((i, r))
keys = list(groups)
start = int(sys.argv[1]); n = int(sys.argv[2])
for gi, ref in enumerate(keys[start:start + n], start):
    items = groups[ref]
    print(f"== G{gi} {ref}\n   CR: {items[0][1]['cr']}")
    for i, r in items:
        sel = fixes.get(r["id"], r["auto"])
        cv = r["id"].split("|")[1]
        print(f"   [{i}] {cv}: " + " / ".join(("*" if (sel == 'all' or j in sel) else "") + f"{j}:{u}" for j, u in enumerate(r["it"])))
print("gruppi", len(keys))
