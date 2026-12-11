"""Genera la struttura delle letture (solo riferimenti) dal lezionario katameros-api (MIT).

Output refs.json: { setId: { "title": feastId|None, "sections": [ {"type": str, "readings": [ {"kind", "ref"} ]} ] } }
Si tengono solo Paolino, Cattolico, Atti, Salmi e Vangeli (niente profezie AT, niente Sinassario).
"""
import json, re, sqlite3, glob, os

KA = "katameros-api/Core"
db = sqlite3.connect(f"file:{KA}/KatamerosDatabase.db?mode=ro", uri=True)
db.row_factory = sqlite3.Row

FEAST_IDS = {
    "Christmas": "natale", "Ascension": "ascensione", "LazarusSaturday": "sabato-lazzaro",
    "PalmSunday": "palme", "PaschaMonday": "lunedi-santo", "PaschaTuesday": "martedi-santo",
    "PaschaWednesday": "mercoledi-santo", "PaschaThursday": "giovedi-santo", "PaschaFriday": "venerdi-santo",
    "TempleEntrance": "ingresso-tempio", "EgyptEntrance": "ingresso-egitto", "Annunciation": "annunciazione",
    "Cross": "croce", "FastOfNinevah": "digiuno-ninive", "Jonas": "pasqua-giona",
    "NativityParamoun": "paramoun-natale", "TheophanyParamoun": "paramoun-teofania", "Theophany": "teofania",
    "WeddingOfCana": "nozze-cana", "GreatLentPreparationSaturday": "sabato-prima-quaresima",
    "GreatLentPreparationSunday": "domenica-prima-quaresima", "Easter": "pasqua", "Nayrouz": "nayrouz",
    "PaschaSaturday": "sabato-santo", "Pentecost": "pentecoste", "Circumcision": "circoncisione",
    "Transfiguration": "trasfigurazione", "ThomasSunday": "domenica-tommaso", "Apostles": "apostoli",
    "StMaryAssumption": "assunzione",
}

SECTION = {
    "Vespers": "vespri", "Matins": "mattutino", "Liturgy": "liturgia",
    "FirstHour": "ora-1", "ThirdHour": "ora-3", "SixthHour": "ora-6", "NinthHour": "ora-9",
    "EleventhHour": "ora-11", "TwelfthHour": "ora-12",
    "EveFirstHour": "vigilia-ora-1", "EveThirdHour": "vigilia-ora-3", "EveSixthHour": "vigilia-ora-6",
    "EveNinthHour": "vigilia-ora-9", "EveEleventhHour": "vigilia-ora-11",
}


def pg(psalm, gospel):
    out = []
    if psalm:
        out.append({"kind": "salmo", "ref": psalm})
    if gospel:
        out.append({"kind": "vangelo", "ref": gospel})
    return out


def from_row(r):
    sections = []
    if r["V_Psalm_Ref"] or r["V_Gospel_Ref"]:
        sections.append({"type": "vespri", "readings": pg(r["V_Psalm_Ref"], r["V_Gospel_Ref"])})
    sections.append({"type": "mattutino", "readings": pg(r["M_Psalm_Ref"], r["M_Gospel_Ref"])})
    lit = [
        {"kind": "paolino", "ref": r["P_Gospel_Ref"]},
        {"kind": "cattolico", "ref": r["C_Gospel_Ref"]},
        {"kind": "atti", "ref": r["X_Gospel_Ref"]},
    ] + pg(r["L_Psalm_Ref"], r["L_Gospel_Ref"])
    sections.append({"type": "liturgia", "readings": [x for x in lit if x["ref"]]})
    return {"title": None, "sections": sections}


sets = {}
for r in db.execute("select * from AnnualReadings"):
    sets[f"annual:{r['Month_Number']:02d}-{r['Day']:02d}"] = from_row(r)
for r in db.execute("select * from SundayReadings"):
    sets[f"sunday:{r['Month_Number']:02d}-{r['Day']}"] = from_row(r)
for r in db.execute("select * from GreatLentReadings"):
    sets[f"lent:{r['Week']}-{r['DayOfWeek']}"] = from_row(r)
for r in db.execute("select * from PentecostReadings"):
    sets[f"pentecost:{r['Week']}-{r['DayOfWeek']}"] = from_row(r)

# --- Feste: parsing del codice C# dei costruttori ---
STR = r'(null|"[^"]*")'


def s(x):
    return None if x is None or x == "null" else x.strip('"')


def parse_method(body):
    sections = []
    cur = None
    delegate = None
    # sostituisce le variabili stringa (Easter.cs)
    vars_ = dict(re.findall(r'var (\w+) = "([^"]*)";', body))
    for v, val in vars_.items():
        body = re.sub(rf"\b{v}\b(?!\s*=)", f'"{val}"', body)
    pat = re.compile(
        r"new Section\(SectionType\.(\w+)\)|"
        r"MakeVespers\(" + STR + r",\s*" + STR + r"\)|"
        r"MakeMatins\(" + STR + r",\s*" + STR + r"(?:,\s*" + STR + r")?\)|"
        r"MakeLitugy\(" + STR + r",\s*" + STR + r",\s*" + STR + r",\s*" + STR + r",\s*" + STR + r"\)|"
        r"MakePsalmAndGospel(?:Lent)?\(" + STR + r",\s*" + STR + r"(?:,\s*" + STR + r")?\)|"
        r"MakePsalmsAndGospels\(Tk\.A\(([^)]*)\),\s*Tk\.A\(([^)]*)\)\)|"
        r"Make(Pauline|Catholic|Acts)\(" + STR + r"\)|"
        r"GetReadingsFor(Annual|Sunday)\(([^;]*)\);|"
        r"(MakeLiturgy)\(\)"
    )
    # rimuove i commenti
    body = re.sub(r"//.*", "", body)
    for m in pat.finditer(body):
        g = m.groups()
        if g[0]:
            cur = {"type": SECTION[g[0]], "readings": []}
            sections.append(cur)
        elif m.group(0).startswith("MakeVespers"):
            sections.append({"type": "vespri", "readings": pg(s(g[1]), s(g[2]))})
            cur = None
        elif m.group(0).startswith("MakeMatins"):
            sections.append({"type": "mattutino", "readings": pg(s(g[3]), s(g[4]))})
            cur = None
        elif m.group(0).startswith("MakeLitugy"):
            p, c, x, ps, go = (s(v) for v in g[6:11])
            rs = [{"kind": k, "ref": r} for k, r in (("paolino", p), ("cattolico", c), ("atti", x)) if r]
            rs += pg(ps, go)
            cur = {"type": "liturgia", "readings": rs}
            sections.append(cur)
        elif m.group(0).startswith("MakePsalmAndGospel"):
            a, b, c3 = s(g[11]), s(g[12]), s(g[13])
            if c3 is not None:  # (psalm, psalm2, gospel)
                rs = pg(a, None) + pg(b, None) + pg(None, c3)
            else:
                rs = pg(a, b)
            if cur is None:
                cur = {"type": "liturgia", "readings": []}
                sections.append(cur)
            cur["readings"] += rs
        elif m.group(0).startswith("MakePsalmsAndGospels"):
            ps = re.findall(r'"([^"]*)"', g[14])
            gs = re.findall(r'"([^"]*)"', g[15])
            cur["readings"] += [{"kind": "salmo", "ref": r} for r in ps] + [{"kind": "vangelo", "ref": r} for r in gs]
        elif g[16]:
            kind = {"Pauline": "paolino", "Catholic": "cattolico", "Acts": "atti"}[g[16]]
            if cur is None:
                cur = {"type": "liturgia", "readings": []}
                sections.append(cur)
            cur["readings"].append({"kind": kind, "ref": s(g[17])})
        elif g[18]:
            arg = g[19]
            mm = re.search(r"CopticMonths\.(\w+),\s*(\d+)|CreateCopticDate\((\d+),\s*CopticMonths\.(\w+)\)", arg)
            delegate = (g[18], arg)
        elif g[20]:
            cur = {"type": "liturgia", "readings": [], "_easter_lit": True}
            sections.append(cur)
    return sections, delegate


MONTHS = {"Thout": 1, "Babah": 2, "Hatour": 3, "Kiahk": 4, "Toubah": 5, "Amshir": 6, "Baramhat": 7,
          "Baramoudah": 8, "Bashans": 9, "Baounah": 10, "Abib": 11, "Misra": 12, "Nasie": 13}

methods = {}
for f in sorted(glob.glob(f"{KA}/Factories/Feasts/*.cs")) + sorted(glob.glob(f"{KA}/Factories/SpecialCases/*.cs")):
    src = open(f, encoding="utf-8-sig").read()
    for m in re.finditer(r"(?:private|public) async Task<(?:DayReadings|DayReadings\?|Section)> (\w+)\(\)\s*\{", src):
        # corpo del metodo per conteggio parentesi
        i = m.end()
        depth = 1
        while depth:
            depth += {"{": 1, "}": -1}.get(src[i], 0)
            i += 1
        methods[(os.path.basename(f), m.group(1))] = src[m.end(): i - 1]

feasts = {}
easter_lit = None
for (fname, name), body in methods.items():
    secs, deleg = parse_method(body)
    if name == "MakeLiturgy":
        easter_lit = secs[0] if secs else None
        continue
    if fname == "Theophany.cs" and name == "Process":
        name = "TheophanyParamounSpecial"
    if fname == "Kiahk.cs":
        continue
    if deleg:
        kind, arg = deleg
        mm = re.search(r"CopticMonths\.(\w+),\s*(\d+)", arg) or re.search(r"(\d+),\s*CopticMonths\.(\w+)", arg)
        if mm and mm.group(1).isdigit():
            month, day = MONTHS[mm.group(2)], int(mm.group(1))
        else:
            month, day = MONTHS[mm.group(1)], int(mm.group(2))
        feasts[name] = {"delegate": f"annual:{month:02d}-{day:02d}"}
        continue
    feasts[name] = {"sections": secs}

# Easter: la liturgia è nel metodo MakeLiturgy
for sec in feasts["ConstructEaster"]["sections"]:
    pass
liturgy = {"type": "liturgia", "readings": [
    {"kind": "paolino", "ref": "46.15:23-50"}, {"kind": "cattolico", "ref": "60.3:15-4:6"},
    {"kind": "atti", "ref": "44.2:22-35"}, {"kind": "salmo", "ref": "19.118:24,25,27"},
    {"kind": "vangelo", "ref": "43.20:1-18"}]}
feasts["ConstructEaster"]["sections"] = [x for x in feasts["ConstructEaster"]["sections"] if not x.get("_easter_lit")] + [liturgy]

for name, v in feasts.items():
    if "sections" in v:
        v["sections"] = [x for x in v["sections"] if x["readings"]]
        for x in v["sections"]:
            x.pop("_easter_lit", None)
    sets[f"feast:{name}"] = v

json.dump(sets, open("refs.json", "w"), ensure_ascii=False, indent=1)
print(len(sets))
for k, v in sets.items():
    if k.startswith("feast:"):
        print(k, v.get("delegate") or [(x["type"], len(x["readings"])) for x in v["sections"]])
