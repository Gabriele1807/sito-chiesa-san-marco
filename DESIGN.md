---
name: Chiesa Copta Ortodossa di San Marco – Milano
description: Il sito della chiesa come il suo libro liturgico. La legatura è in cuoio con il sigillo impresso in oro, le pagine sono di carta con le rubriche rosse.
colors:
  paper: "#FAF9F6"
  page: "#FFFFFF"
  paper-tint: "#F4F1EA"
  paper-shade: "#ECE6DB"
  hairline: "#DDD5C7"
  ink: "#1A1512"
  ink-hover: "#3B322B"
  cinnabar: "#B0281E"
  cinnabar-light: "#C24A33"
  binding: "#4B1419"
  binding-deep: "#3A0F13"
  binding-hover: "#5E1D23"
  gilt: "#C9A961"
  gilt-soft: "#D9C9A8"
  ochre: "#8C6D2F"
  ochre-light: "#A88647"
  sage: "#3F6B4A"
  danger: "#9B1B3A"
  warning: "#8F6210"
typography:
  display:
    fontFamily: "Alegreya, Noto Sans Coptic, serif"
    fontSize: "2.75rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "0em"
  heading:
    fontFamily: "Alegreya, Noto Sans Coptic, serif"
    fontSize: "2rem"
    fontWeight: 500
    lineHeight: 1.25
  rubric:
    fontFamily: "Alegreya SC, Alegreya, serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.03em"
  text:
    fontFamily: "Alegreya, serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.75
  body:
    fontFamily: "Alegreya Sans, Noto Sans Coptic, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  arabic-display:
    fontFamily: "Amiri, Noto Naskh Arabic, serif"
    fontWeight: 400
  arabic-body:
    fontFamily: "Noto Naskh Arabic, serif"
    fontWeight: 400
rounded:
  page: "2px"
spacing:
  row: "14px"
  block: "56px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.cinnabar}"
    textColor: "{colors.page}"
    rounded: "{rounded.page}"
    padding: "10px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.page}"
    padding: "10px 20px"
    height: "44px"
  button-gilt:
    backgroundColor: "{colors.gilt}"
    textColor: "{colors.binding-deep}"
    rounded: "{rounded.page}"
    padding: "10px 20px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.gilt-soft}"
    rounded: "{rounded.page}"
    padding: "8px 16px"
  input-field:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.page}"
    padding: "10px 14px"
  badge-feast:
    textColor: "{colors.cinnabar}"
    rounded: "{rounded.page}"
    padding: "2px 8px"
  page-panel:
    backgroundColor: "{colors.page}"
    rounded: "{rounded.page}"
  binding:
    backgroundColor: "{colors.binding}"
    textColor: "{colors.gilt-soft}"
---

# Design System: Chiesa Copta Ortodossa di San Marco

## Overview

**Creative North Star: "Il libro liturgico della chiesa"**

Il sito è il libro che la comunità tiene sull'altare. La cornice (dock, footer e copertina della home) è la **legatura**: cuoio rosso sangue di bue con una grana appena percepibile, filetti e sigillo impressi in oro. Ogni pagina interna è il **blocco del testo**: carta bianca calda, inchiostro ferro-gallico e **rubriche in rosso cinabro**, come nei libri liturgici copti e arabi stampati (il Katameros e l'Agpeya).

Le regole sono quelle della tipografia del libro, non del web: filetti al posto dei riquadri, il titolo con la rubrica sulla stessa riga, il capolettera solo nei testi lunghi e la data in rosso quando è una festa. L'unico ornamento è la croce copta con i bracci a trifoglio, ripresa dal sigillo. Il momento da ricordare è la copertina: il sigillo di San Marco impresso in oro sul cuoio. Girata la pagina, compare la data copta in rosso.

Il sito si rivolge ai fedeli, che lo usano dal telefono in italiano o in arabo. L'arabo è in RTL vero: la legatura passa a destra e le frecce si girano.

**Key Characteristics:**
- Due materiali soltanto: legatura (cuoio e oro) e pagina (carta, inchiostro e cinabro).
- Il rosso significa sempre rubrica, festa, azione o voce attiva. Non è mai decorazione.
- L'oro sta solo sulla legatura. Sulla carta non c'è mai.
- Filetti sottili e doppi invece di card. Raggio di 2px e nessuna ombra diffusa.
- Bilingue, con un RTL vero. Lo stack copto è incluso in tutti i font.

## Colors

Una palette da libro stampato: due fondi (carta e cuoio), un inchiostro, un rosso e un oro.

### Primary
- **Cinabro delle rubriche** (`#B0281E`): rubriche, date di festa, bottone principale, voce attiva, capolettera. Sulla carta ha un contrasto di 6,3:1.

### Secondary
- **Cuoio della legatura** (`#4B1419`, più scuro `#3A0F13`, hover `#5E1D23`): dock, footer, copertina della home e veli dei modali.
- **Oro impresso** (`#C9A961`, attenuato `#D9C9A8`): testo, filetti e sigillo sulla legatura. Il testo secondario in oro scende al massimo a `gilt-soft/65` (4,6:1).

### Neutral
- **Carta** (`#FAF9F6`): fondo delle pagine. **Pagina** (`#FFFFFF`) per i pannelli, **Carta velata** (`#F4F1EA`) e **Carta in ombra** (`#ECE6DB`) per gli hover e i fondi tenui.
- **Inchiostro** (`#1A1512`): testo, titoli e bottone pieno di contrasto. Il testo secondario va da `ink/60` (4,7:1) in su, mai sotto.
- **Filetto** (`#DDD5C7`): righe, divisori e bordi dei campi.

### Named Rules
**The Rubric Rule.** Il rosso è una funzione, non un colore d'accento. Se un elemento rosso non è una rubrica, una festa, un'azione o la voce attiva, deve essere inchiostro.

**The Gilt-on-Leather Rule.** L'oro esiste solo sulla legatura. Sulla carta l'ocra (`#8C6D2F`) è ammessa solo per i focus ring e mai per il testo.

**The Danger Is Not a Rubric Rule.** Gli errori e le azioni distruttive usano `#9B1B3A`, un rosso più freddo e scuro, accompagnato da un'icona. Non si confondono con le rubriche.

## Typography

**Font di testo e titoli:** Alegreya (con Noto Sans Coptic come fallback)
**Rubriche:** Alegreya SC, in maiuscoletto vero e non in maiuscole spaziate
**Interfaccia:** Alegreya Sans
**Arabo:** Amiri per titoli e rubriche, Noto Naskh Arabic per il testo e l'interfaccia

Un'unica famiglia umanista, Alegreya, in tre tagli: serif per leggere, maiuscoletto per le rubriche, sans per i comandi. In arabo, Amiri riprende il naskh dei libri liturgici stampati.

### Hierarchy
- **Display** (500, 2–2,75rem, 1.1): titolo della pagina (h1).
- **Heading** (500, 1,625–2rem): titolo di sezione, con la rubrica a fine riga e un filetto sotto.
- **Rubric** (Alegreya SC 500, 0,9375rem, rosso): testatine, etichette di sezione e stato.
- **Text** (Alegreya 400, 1,125–1,1875rem, 1.75): testi lunghi, con misura di 50–56ch.
- **Body / UI** (Alegreya Sans 400–500, 0,9375–1rem): menu, form, bottoni, elenchi.

### Named Rules
**The No-Eyebrow Rule.** Niente etichette maiuscole spaziate sopra i titoli. La rubrica sta sulla riga del titolo, a fine riga.

**The Initial Rule.** Il capolettera rosso si usa solo nei testi lunghi e mai in arabo, perché le lettere legate non si separano.

## Layout

Le pagine sono a una colonna con misura di lettura, allineate all'inizio (a sinistra in it, a destra in ar). I contenuti operativi (orari, feste, eventi, indici) sono **righe divise da filetti**, non griglie di card. La home apre con la copertina (sigillo grande sul lato finale, titolo su quello iniziale) e prosegue con una "prima pagina" in due colonne: giorno copto e prossima celebrazione.

Su mobile la legatura diventa la barra inferiore (dock) e il menu laterale. Tutte le posizioni sono logiche (`start`/`end`, `ps`/`pe`), così l'RTL si ottiene senza eccezioni.

## Elevation & Depth

Non c'è elevazione. La profondità viene dal materiale: il cuoio con la grana frattale è "sotto", la carta è "sopra". I modali poggiano su un velo d'inchiostro (`#1A1512` al 55%), senza sfocatura e senza ombre diffuse.

### Named Rules
**The Flat Page Rule.** Le ombre non si usano. L'unica eccezione è il doppio filetto dorato della copertina, che è un `box-shadow` inset a imitare l'impressione a secco.

## Shapes

Raggio di **2px** ovunque (`--radius-page`): l'angolo di una pagina tagliata, mai una pillola. Gli unici cerchi sono gli avatar. Il **doppio filetto** (`.rule-double`) riprende il doppio cerchio del sigillo e separa le parti principali di una pagina.

## Components

### Buttons
- **Primary** (`.btn-primary`): cinabro pieno, testo bianco, 44px di altezza, 2px di raggio. Hover più scuro, focus con ring in ocra.
- **Secondary** (`.btn-secondary`): filetto d'inchiostro al 30%, fondo trasparente, hover su carta velata.
- **Gilt** (`.btn-gilt`): oro pieno con testo `binding-deep`, solo sulla legatura (CTA della copertina).
- **Ghost** (`.btn-ghost`): filetto d'oro su cuoio, per le azioni secondarie sulla legatura.
- **Link** (`.btn-link`): cinabro con sottolineatura al 30% che si accende all'hover.

### Chips
Badge con 2px di raggio, filetto e testo colorato, senza fondo pieno: `badge-tipo-self` (rosso, feste fisse e "per me"), `badge-tipo-altro` (inchiostro), `badge-neutral` (carta velata).

### Cards / Containers
Le card non si usano. Al loro posto ci sono `.page-panel` (pagina bianca con filetto, per la pagina del giorno del calendario) e gli elenchi `border-y` con `divide-y`. Una voce in evidenza (la prossima festa, il giorno corrente) ha un fondo cinabro al 6–7%, senza bordo spesso.

### Inputs / Fields
`.input-field`: fondo bianco, filetto d'inchiostro al 20% (35% all'hover, 60% al focus), outline in ocra, placeholder al 60%. In caso di errore il bordo è `danger` e il messaggio ha un'icona.

### Navigation
Il dock è il dorso della legatura: cuoio, voci in `gilt-soft`, sottotitoli al 65%, voce attiva con testo in oro su `binding-deep` e un filetto dorato inset. Nella versione compatta restano solo le icone. Su mobile c'è una barra inferiore a cinque voci più il menu, che si apre dal lato iniziale.

### SectionHeading (componente distintivo)
Il titolo è all'inizio della riga e la rubrica rossa alla fine, sulla stessa riga, con un filetto sotto al 15% e la descrizione sotto (max 60ch). Sostituisce in tutto il sito il motivo "etichetta sopra il titolo".

### Sigillo impresso (componente distintivo)
`<SealStamp>` usa l'incisione del sigillo della chiesa come maschera CSS, nel colore corrente: oro sul cuoio, inchiostro sulla carta. Sotto i 120px si usa la variante `bold` con il tratto ingrossato.

## Do's and Don'ts

### Do:
- **Do** usare il rosso solo per rubriche, feste, azioni e voce attiva.
- **Do** separare i contenuti con filetti e righe, e tenere i testi lunghi entro 50–60ch con `text-pretty`.
- **Do** usare le proprietà logiche (`ms`, `pe`, `start`, `end`) per tutto, così l'arabo si specchia da solo.
- **Do** mantenere il testo secondario a `ink/60` o più sulla carta e a `gilt-soft/65` o più sulla legatura.
- **Do** usare la croce copta a trifoglio come unico ornamento, piccola e in rosso.

### Don't:
- **Don't** usare card arrotondate con ombra, riquadri per le icone o gradienti decorativi.
- **Don't** mettere etichette maiuscole spaziate sopra i titoli, né la freccia `→` in fondo ai link.
- **Don't** mettere l'oro sulla carta o il cinabro sulla legatura come testo piccolo.
- **Don't** usare il capolettera in arabo o in testi brevi.
- **Don't** usare animazioni d'entrata su ogni sezione. Il sigillo si imprime una volta sola, poi c'è solo il movimento che risponde a un'azione.
