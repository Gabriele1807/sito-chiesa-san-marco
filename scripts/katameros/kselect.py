"""Porting in Python della scelta del giorno di LectionaryRepository.cs (katameros-api), per i test.
Restituisce l'id dell'insieme di letture (refs.json) e la festa per una data gregoriana."""
import datetime as dt


def jdn_g(y, m, d):
    a = (14 - m) // 12
    y2 = y + 4800 - a
    m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045


COPTIC_EPOCH = 1825030  # JDN di 1 Tut 1 A.M.


def coptic_of(jdn):
    y = (4 * (jdn - COPTIC_EPOCH) + 1463) // 1461
    start = COPTIC_EPOCH + 365 * (y - 1) + y // 4
    doy = jdn - start
    return y, doy // 30 + 1, doy % 30 + 1


def coptic_to_jdn(y, m, d):
    return COPTIC_EPOCH + 365 * (y - 1) + y // 4 + 30 * (m - 1) + d - 1


def easter_g(year):
    # Pasqua giuliana (algoritmo di Meeus) convertita al gregoriano
    a, b, c = year % 4, year % 7, year % 19
    d = (19 * c + 15) % 30
    e = (2 * a + 4 * b - d + 34) % 7
    month = (d + e + 114) // 31
    day = (d + e + 114) % 31 + 1
    # giuliano -> JDN
    a2 = (14 - month) // 12
    y2 = year + 4800 - a2
    m2 = month + 12 * a2 - 3
    jdn = day + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - 32083
    return jdn


FIXED_FEASTS = [  # (mese, giorno, costruttore)
    (8, 6, "TempleEntrance"), (9, 24, "EgyptEntrance"), (7, 29, "Annunciation"),
    (7, 10, "FeastOfTheCross"), (1, 17, "FeastOfTheCross"), (1, 18, "FeastOfTheCross2"),
    (1, 19, "FeastOfTheCross3"), (5, 10, "ParamounTheophany"), (5, 11, "Theophany"),
    (5, 13, "WeddingOfCana"), (1, 1, "Nayrouz"),
]
EASTER_FEASTS = {
    -8: "LazarusSaturday", -69: "FastOfNinevah1", -68: "FastOfNinevah2", -67: "FastOfNinevah3",
    -66: "FeastOfJonas", -7: "PalmSunday", -6: "PaschaMonday", -5: "PaschaTuesday",
    -57: "GreatLentPreparationSaturday", -56: "GreatLentPreparationSunday", -4: "PaschaWednesday",
    -3: "PaschaThursday", -2: "PaschaFriday", -1: "PaschaSaturday", 0: "Easter",
}
# ordine come in FeastsFactory: le prime voci vincono
ORDER = ["Christmas", "NativityParamoun", ("E", 39), ("E", 49), ("E", 7), ("E", -8),
         ("C", 8, 6), ("C", 9, 24), ("C", 7, 29), ("C", 7, 10), ("C", 1, 17), ("C", 1, 18), ("C", 1, 19),
         ("E", -69), ("E", -68), ("E", -67), ("E", -66), ("E", -7), ("E", -6), ("E", -5),
         ("C", 5, 10), ("C", 5, 11), ("C", 5, 13), ("E", -57), ("E", -56), ("E", -4), ("E", -3),
         ("E", -2), ("E", -1), ("E", 0), ("C", 1, 1), ("C", 5, 6), ("C", 11, 5), ("C", 12, 13), ("C", 12, 16)]
CTOR = {("C", m, d): c for m, d, c in FIXED_FEASTS}
CTOR.update({("E", k): v for k, v in EASTER_FEASTS.items()})
FEAST_NAME = {("E", 39): "Ascension", ("E", 49): "Pentecost", ("E", 7): "ThomasSunday",
              ("C", 5, 6): "Circumcision", ("C", 11, 5): "Apostles", ("C", 12, 13): "Transfiguration",
              ("C", 12, 16): "StMaryAssumption"}


def weekday(jdn):  # 0 = domenica
    return (jdn + 1) % 7


def select(g: dt.date):
    j = jdn_g(g.year, g.month, g.day)
    y, m, d = coptic_of(j)
    wd = weekday(j)
    # --- casi speciali ---
    if m == 4 and wd == 0 and d == 30:
        return "annual:04-30", None
    jan7 = jdn_g(g.year, 1, 7)
    if m == 4 and d == 29 and coptic_of(jan7)[2] == 28:
        return "annual:04-29", None
    paramoun_next = jdn_g(g.year + 1, 1, 6)
    if g.month != 1 and weekday(paramoun_next) == 0 and wd == 0:
        nb = sum(1 for k in range(1, d + 1) if weekday(j - d + k) == 0)
        if m == 3 and d + 7 > 30:
            return "sunday:04-1", None
        if m == 4:
            return f"sunday:04-{nb + 1}", None
    if m == 5:
        th = coptic_to_jdn(y, 5, 11)
        if (weekday(th) == 1 and ((wd == 5 and d == 8) or (wd == 6 and d == 9))) or (
            weekday(th) == 0 and wd == 5 and d == 9
        ):
            return "feast:TheophanyParamounSpecial", "TheophanyParamoun"
    # --- feste ---
    easter = easter_g(g.year)
    e = j - easter
    feast = None
    for key in ORDER:
        if key == "Christmas":
            if g.month == 1 and g.day == 7:
                return "feast:ConstructChristmas", "Christmas"
            continue
        if key == "NativityParamoun":
            p = jdn_g(g.year, 1, 6)
            if m == 4 and ((weekday(p) == 0 and p - 2 <= j < p) or (weekday(p) == 6 and p - 1 <= j < p) or j == p):
                return "annual:04-28", "NativityParamoun"
            continue
        if key[0] == "E" and e == key[1]:
            feast = key
            break
        if key[0] == "C" and key[1] == m and key[2] == d:
            if -8 <= e <= 0:
                continue
            feast = key
            break
    if feast is not None:
        c = CTOR.get(feast)
        if c:
            name = {"Theophany": "annual:05-11", "WeddingOfCana": "annual:05-13", "Nayrouz": "annual:01-01"}
            if c in name:
                return name[c], c
            return f"feast:Construct{c}", c
    fname = FEAST_NAME.get(feast) if feast else None
    lent_b, lent_e = easter - 55, easter - 9
    if lent_b <= j <= lent_e:
        week = (j - lent_b) // 7 + 1
        return f"lent:{week}-{wd}", fname
    if 0 < e <= 49:
        week = e // 7 + 1 - (1 if wd == 0 else 0)
        return f"pentecost:{week}-{wd}", fname
    if d == 29 and wd == 0 and m not in (6, 5):
        return "feast:Construct29OfMonth", fname
    if wd == 0:
        nb = sum(1 for k in range(1, d + 1) if weekday(j - d + k) == 0)
        return f"sunday:{m:02d}-{nb}", fname
    return f"annual:{m:02d}-{d:02d}", fname


if __name__ == "__main__":
    import sys, json
    refs = json.load(open("refs.json"))
    for s in sys.argv[1:]:
        g = dt.date.fromisoformat(s)
        sid, f = select(g)
        print(s, coptic_of(jdn_g(g.year, g.month, g.day)), sid, f)
        st = refs.get(sid, {})
        if "delegate" in st:
            st = refs[st["delegate"]]
        for sec in st.get("sections", []):
            print("  ", sec["type"], [(r["kind"], r["ref"]) for r in sec["readings"]])
