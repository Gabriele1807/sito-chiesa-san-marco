"""Confronto dei riferimenti katameros-api con Coptic Reader (solo nomi dei file dei passi del
Katameros e tabella Psalms del DB già decriptato dall'utente; nessun file viene decriptato)."""
import json, os, re, sqlite3, sys
sys.path.insert(0, ".")

ka = sqlite3.connect("file:katameros-api/Core/KatamerosDatabase.db?mode=ro", uri=True)
BOOKNAME = {i: n for i, n in ka.execute("select Id, Name from Books")}
NAME2ID = {v: k for k, v in BOOKNAME.items()}
NAME2ID["Wisdom"] = 72
NAME2ID["Song of Songs"] = 22

def verses_of(ref):
    """'45.3:1-31*@+45.4:1' -> insieme di (book, ch, v); 'end' -> tutti i versetti fino a 200"""
    out = []
    for part in re.split(r"\*@\+|@", ref):
        b, rest = part.split(".", 1)
        b = int(b)
        ch, vs = rest.split(":", 1)
        ch = int(ch)
        if re.fullmatch(r"\d+-\d+:\d+", vs):  # 13:33-14:25
            a, rest2 = vs.split("-")
            ch2, v2 = map(int, rest2.split(":"))
            out += [(b, ch, v) for v in range(int(a), 200)]
            for c in range(ch + 1, ch2):
                out += [(b, c, v) for v in range(1, 200)]
            out += [(b, ch2, v) for v in range(1, v2 + 1)]
            continue
        for seg in vs.split(","):
            if "-" in seg:
                a, z = seg.split("-")
                out += [(b, ch, v) for v in range(int(a), int(z) + 1)]
            else:
                out.append((b, ch, int(seg)))
    return out

def span_of(vs_list):
    """[(b,c,v)...] -> (b, c_inizio, v_inizio, c_fine, v_fine)"""
    return vs_list[0] + vs_list[-1][1:]

def cr_name_to_key(fname):
    m = re.match(r"(.+?) (\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?\.cr$", fname)
    if not m:
        return None
    bid = NAME2ID.get(m.group(1))
    if bid is None:
        return None
    c, v = int(m.group(2)), int(m.group(3))
    c2 = int(m.group(4)) if m.group(4) else c
    v2 = int(m.group(5)) if m.group(5) else v
    return (bid, c, v, c2, v2)

cr_files = os.listdir("coptic_reader_katameros_files")
cr_set = set()
unk = []
for f in cr_files:
    k = cr_name_to_key(f)
    if k:
        cr_set.add(k)
    else:
        unk.append(f)

refs = json.load(open("refs.json"))
api_refs = {}
for sid, st in refs.items():
    for sec in st.get("sections", []):
        for r in sec["readings"]:
            if r["kind"] == "salmo":
                continue
            for part in re.split(r"\*@\+|@", r["ref"]):
                api_refs.setdefault(part, []).append(sid)

# confronto per passo unito: Coptic Reader ha un file per lettura intera ("Mark 8.34-9.1")
whole = {}
for sid, st in refs.items():
    for sec in st.get("sections", []):
        for r in sec["readings"]:
            if r["kind"] != "salmo":
                whole.setdefault(r["ref"], []).append(sid)

def api_to_cr_names(ref):

    # per i passi "fino alla fine del capitolo" si prende l'ultimo versetto dichiarato
    parts = re.split(r"\*@\+|@", ref)
    b, rest = parts[0].split(".", 1)
    c0, v0 = rest.split(":", 1)
    sv = int(re.split(r"[-,]", v0)[0])
    lb, lrest = parts[-1].split(".", 1)
    lc, lv = lrest.split(":", 1)
    if re.fullmatch(r"\d+-\d+:\d+", lv):
        lc, ev = lv.split("-")[1].split(":")
        return (int(b), int(c0), sv, int(lc), int(ev))
    last_v = re.split(r"[-,]", lv)[-1]
    ev = 14 if last_v == "end" else int(last_v)
    return (int(b), int(c0), sv, int(lc), ev)

found = missing = 0
miss = []
for ref, sids in whole.items():
    key = api_to_cr_names(ref)
    if key in cr_set:
        found += 1
    else:
        missing += 1
        miss.append((ref, key, sids[:3]))
print("passi (non salmi) presenti anche in Coptic Reader:", found, "assenti:", missing, "file CR non riconosciuti:", len(unk))
json.dump({"missing": miss, "unknown_cr_files": unk}, open("crosscheck_cr.json", "w"), indent=1)
for m in miss[:25]:
    print(m)
