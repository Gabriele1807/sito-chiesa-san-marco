"""Elenco per la revisione a mano dei versetti parziali dei Salmi: parte inglese letta (Coptic Reader),
righe del versetto italiano (BdG) numerate e righe scelte automaticamente."""
import json, re, sqlite3, sys, difflib
sys.path.insert(0, ".")
from render import it_key, split_units, pick, bdg, BOOKS, partials

cr = sqlite3.connect("file:copticreader.db?mode=ro", uri=True)
crb = {(c, v): t for c, v, t in cr.execute("select Chapter,Verse,English from Bible where Book='Psalms'")}

rows = []
for ref, p in partials.items():
    for it in p["verses"]:
        if it["span"] == [0, 1]:
            continue
        k = it_key(19, it["c"], it["v"])
        if not k:
            continue
        data = bdg["Salmi"][str(k[0])][str(k[1])]
        units = split_units(data)
        idx = pick(units, *it["span"])
        full = crb.get((it["c"], it["v"]), "")
        w = full.split()
        a, b = it["span"]
        portion = " ".join(w[int(round(a * len(w))): int(round(b * len(w)))])
        crtext = cr.execute("select English from Psalms where Reference=?", (p["cr_ref"],)).fetchone()
        rows.append({"id": f"{ref}|{it['c']},{it['v']}", "en_full": full, "en_read": portion,
                     "cr": crtext[0] if crtext else "",
                     "it": units, "auto": idx})

json.dump(rows, open("review_rows.json", "w"), ensure_ascii=False, indent=0)
start = int(sys.argv[1]) if len(sys.argv) > 1 else 0
n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
for i, r in enumerate(rows[start:start + n], start):
    print(f"#{i} {r['id']}\n  EN  : {r['en_full']}\n  READ: {r['en_read']}")
    if len(sys.argv) > 3:
        print(f"  CR  : {r['cr']}")
    for j, u in enumerate(r["it"]):
        print(f"   {'*' if j in r['auto'] else ' '}{j} {u}")
print("totale", len(rows))
