"""Corrispondenza BookId (katameros-api) -> nome del libro nella Bibbia di Gerusalemme e abbreviazione italiana."""

BOOKS = {
    1: ("Genesi", "Gen"), 2: ("Esodo", "Es"), 3: ("Levitico", "Lv"), 4: ("Numeri", "Nm"),
    5: ("Deuteronomio", "Dt"), 6: ("Giosuè", "Gs"), 7: ("Giudici", "Gdc"), 8: ("Rut", "Rt"),
    9: ("Primo libro di Samuele", "1Sam"), 10: ("Secondo libro di Samuele", "2Sam"),
    11: ("Primo libro dei Re", "1Re"), 12: ("Secondo libro dei Re", "2Re"),
    13: ("Primo libro delle Cronache", "1Cr"), 14: ("Secondo libro delle Cronache", "2Cr"),
    15: ("Esdra", "Esd"), 16: ("Neemia", "Ne"), 17: ("Ester", "Est"), 18: ("Giobbe", "Gb"),
    19: ("Salmi", "Sal"), 20: ("Proverbi", "Pr"), 21: ("Qoèlet", "Qo"), 22: ("Cantico dei Cantici", "Ct"),
    23: ("Isaia", "Is"), 24: ("Geremia", "Ger"), 25: ("Lamentazioni", "Lam"), 26: ("Ezechiele", "Ez"),
    27: ("Daniele", "Dn"), 28: ("Osea", "Os"), 29: ("Gioele", "Gl"), 30: ("Amos", "Am"),
    31: ("Abdia", "Abd"), 32: ("Giona", "Gn"), 33: ("Michea", "Mi"), 34: ("Naum", "Na"),
    35: ("Abacuc", "Ab"), 36: ("Sofonia", "Sof"), 37: ("Aggeo", "Ag"), 38: ("Zaccaria", "Zc"),
    39: ("Malachia", "Ml"), 40: ("Vangelo secondo Matteo", "Mt"), 41: ("Vangelo secondo Marco", "Mc"),
    42: ("Vangelo secondo Luca", "Lc"), 43: ("Vangelo secondo Giovanni", "Gv"),
    44: ("Atti degli Apostoli", "At"), 45: ("Lettera ai Romani", "Rm"),
    46: ("Prima lettera ai Corinzi", "1Cor"), 47: ("Seconda lettera ai Corinzi", "2Cor"),
    48: ("Lettera ai Galati", "Gal"), 49: ("Lettera agli Efesini", "Ef"), 50: ("Lettera ai Filippesi", "Fil"),
    51: ("Lettera ai Colossesi", "Col"), 52: ("Prima lettera ai Tessalonicesi", "1Ts"),
    53: ("Seconda lettera ai Tessalonicesi", "2Ts"), 54: ("Prima lettera a Timoteo", "1Tm"),
    55: ("Seconda lettera a Timoteo", "2Tm"), 56: ("Lettera a Tito", "Tt"), 57: ("Lettera a Filemone", "Fm"),
    58: ("Lettera agli Ebrei", "Eb"), 59: ("Lettera di Giacomo", "Gc"), 60: ("Prima lettera di Pietro", "1Pt"),
    61: ("Seconda lettera di Pietro", "2Pt"), 62: ("Prima lettera di Giovanni", "1Gv"),
    63: ("Seconda lettera di Giovanni", "2Gv"), 64: ("Terza lettera di Giovanni", "3Gv"),
    65: ("Lettera di Giuda", "Gd"), 66: ("Apocalisse di Giovanni", "Ap"), 67: ("Baruc", "Bar"),
    68: ("Tobia", "Tb"), 69: ("Giuditta", "Gdt"), 70: ("Primo libro dei Maccabei", "1Mac"),
    71: ("Secondo libro dei Maccabei", "2Mac"), 72: ("Sapienza", "Sap"), 73: ("Siracide", "Sir"),
}

# Nome per esteso come lo legge il lettore in chiesa (titolo della lettura)
TITLE = {
    40: "Vangelo secondo Matteo", 41: "Vangelo secondo Marco", 42: "Vangelo secondo Luca",
    43: "Vangelo secondo Giovanni",
}
