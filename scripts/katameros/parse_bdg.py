"""Parser del testo della Bibbia di Gerusalemme (pdftotext) -> JSON per versetto.

Output: {bookIt: {chapter: {verse: {"text": str, "lines": [str]}}}}
- "lines": righe poetiche (per i Salmi e i passi in poesia), già ricucite per la prosa.
"""
import json, re, sys

SRC = sys.argv[1]
OUT = sys.argv[2]

raw = open(SRC, encoding="utf-8").read().replace("\x0c", "")
raw = re.sub(r"(?<=\S)http://www\.liberliber\S+ \(\d+ of \d+\)\S+ \d+\.\d+\.\d+ ?", "", raw)
lines = raw.split("\n")

HEADER = re.compile(r"^Sacra Bibbia: (?:AT|NT) \|.*\| (.+?)\s*$")
FOOTER = re.compile(r"^http://www\.liberliber\.it")
NAV_START = "Sacra Bibbia, edizione Liber Liber"
WRAP = 88
MARK = re.compile(r"(?:(?<=^)|(?<=[\s\"'(«.!?;:,»)]))(\d{1,5})((?:[a-g](?![a-zà-ù']))?)(?=[^\d\s.,;:)\]-]|\.\s| [A-Za-zÀ-ù])")

books = {}
order = []
book = None
chap = 0
verse = None  # (num, suffix)
cur = []  # list of physical lines for current verse
in_nav = False
pending_title = None
skip_dup = False


def flush():
    global cur
    if book and chap and verse is not None:
        b = books[book].setdefault(str(chap), {})
        key = str(verse[0])
        b.setdefault(key, []).extend(cur)
    cur = []


i = 0
n = len(lines)
while i < n:
    line = lines[i].rstrip()
    m = HEADER.match(line)
    if m:
        name = m.group(1)
        if name != book and name in books:
            pass
        if name != book:
            # nuovo libro
            flush()
            book = name
            if book not in books:
                books[book] = {}
                order.append(book)
                chap = 0
                verse = None
        i += 1
        continue
    if FOOTER.match(line):
        i += 1
        continue
    if line.startswith(NAV_START):
        in_nav = True
        i += 1
        continue
    if in_nav:
        # il blocco di navigazione termina con il titolo del libro seguito dalla riga "1"
        nxt = lines[i + 1].strip() if i + 1 < n else ""
        nxt2 = lines[i + 2].strip() if i + 2 < n else ""
        if (line.strip() == book and re.match(r"1[^\d\s]", nxt)) or (
            nxt == "1" and re.match(r"1[^\d\s.]", nxt2)
        ):
            in_nav = False
        i += 1
        continue
    s = re.sub(r"^-(\d+)", r"\1– ", line.strip())  # trattino di dialogo (Rm 3)
    if not s:
        i += 1
        continue
    if line in ("<<< indietro", "avanti >>>"):
        i += 1
        continue
    # capitolo
    if book == "Salmi" and s == "11 (10)":
        # nel testo Liber Liber il Salmo 9-10 compare due volte: si salta la copia
        flush()
        verse = None
        skip_dup = True
        i += 1
        continue
    if skip_dup:
        if re.fullmatch(r"11 \(12\)", s):
            skip_dup = False
        else:
            i += 1
            continue
    cm = re.fullmatch(r"(\d{1,3})(?: - \d{1,3})?(?: \([\dAB -]+\))?", s)
    if cm and int(cm.group(1)) >= chap + 1 and int(cm.group(1)) <= chap + 2:
        flush()
        chap = int(cm.group(1))
        verse = None
        i += 1
        continue
    # spezza la riga sui marcatori di versetto plausibili
    if chap == 0 and re.match(r"1[^\d\s]", s):
        chap = 1  # libri di un solo capitolo
    segs = []
    rawdig = {}
    tv = verse
    for mm in MARK.finditer(s):
        digits = mm.group(1)
        expected = (tv[0] + 1) if tv else 1
        if (
            book == "Salmi"
            and digits != str(expected)
            and digits.startswith(str(expected))
            and len(digits) - len(str(expected)) <= 2
        ):
            digits = str(expected)  # doppia numerazione incollata (Sal 9-10: "3110" = v. 31)
        if len(digits) > 3:
            continue
        if s[mm.end():mm.end() + 1] == " " and (not tv or int(digits) != tv[0] + 1):
            continue  # "N parola": marcatore staccato accettato solo se è proprio il versetto atteso
        num = int(digits)
        ok = False
        if tv is None and num in (1, 2):
            ok = True
        elif tv is not None and (num == expected or (num == tv[0] and mm.group(2) and mm.group(2) != tv[1])):
            ok = True
        elif tv is not None and expected < num <= expected + 3:
            ok = True  # piccoli salti (versetti assenti nel testo, es. Lc 23,17)
        if not ok:
            continue
        segs.append((0, mm.start(), (num, mm.group(2))))
        rawdig[mm.start()] = mm.group(1)
        tv = (num, mm.group(2))
    # emetti
    start = 0
    first = True
    for (a, b, newv) in segs:
        piece = s[start:b].strip() if first else s[start:b].strip()
        if piece:
            cur.append((piece, False))
        flush()
        verse = newv
        start = pos_after = None
        start = b + len(rawdig[b]) + len(newv[1])
        first = False
    tail = s[start:].strip()
    if tail:
        cur.append((tail, len(s) >= 93 or (len(s) >= 78 and not re.search(r'[.,;:!?"»)]$', s))))
    i += 1
flush()



def stitch(phys):
    out = []
    buf = ""
    for p, wrapped in phys:
        buf = (buf + " " + p).strip() if buf else p
        if not wrapped:
            out.append(buf)
            buf = ""
    if buf:
        out.append(buf)
    return out


result = {}
for bk in order:
    result[bk] = {}
    for c, vs in books[bk].items():
        result[bk][c] = {}
        for v, phys in vs.items():
            ls = stitch(phys)
            if not re.search(r"\w", " ".join(ls)):
                continue  # versetto assente nel testo (es. Lc 23,17)
            result[bk][c][v] = {"text": " ".join(ls), "lines": ls}

json.dump({"order": order, "books": result}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)
print(len(order), "libri")
for bk in order:
    print(bk, len(result[bk]), sum(len(x) for x in result[bk].values()))
