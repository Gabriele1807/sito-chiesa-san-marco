---
name: Chiesa Copta Ortodossa di San Marco – Milano
description: Il sito della chiesa come il suo libro liturgico, in toni di carta e tela. Le pagine sono carta beige chiaro con le rubriche in bordeaux; la cornice è una tela beige con filetti in marrone caldo. Il logo della chiesa compare sempre così com'è.
colors:
  paper: "#F8F2E9"
  page: "#FDFAF5"
  paper-tint: "#F4ECE1"
  paper-shade: "#EBDFCC"
  hairline: "#E4C59E"
  ink: "#18120F"
  ink-soft: "#3B322C"
  bordeaux: "#803D3B"
  bordeaux-light: "#96504D"
  bordeaux-hover: "#6C3331"
  bordeaux-active: "#5A2A29"
  frame: "#F1E6D6"
  frame-hover: "#EBDDC9"
  frame-deep: "#E6D6BF"
  walnut: "#AF8260"
  ochre: "#8C6D2F"
  ochre-light: "#A88647"
  sage: "#3F6B4A"
  danger: "#9B1B3A"
  warning: "#8F6210"
typography:
  display:
    fontFamily: "Alegreya, Noto Sans Coptic, serif"
    fontSize: "3.5rem"
    fontWeight: 500
    lineHeight: 1.08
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
    backgroundColor: "{colors.bordeaux}"
    textColor: "#FFFFFF"
    rounded: "{rounded.page}"
    padding: "10px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.page}"
    padding: "10px 20px"
    height: "44px"
  input-field:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.page}"
    padding: "10px 14px"
  badge-feast:
    textColor: "{colors.bordeaux}"
    rounded: "{rounded.page}"
    padding: "2px 8px"
  page-panel:
    backgroundColor: "{colors.page}"
    rounded: "{rounded.page}"
  frame:
    backgroundColor: "{colors.frame}"
    textColor: "{colors.ink}"
  dock-item-active:
    backgroundColor: "{colors.page}"
    textColor: "{colors.bordeaux}"
    rounded: "{rounded.page}"
---

# Design System: Chiesa Copta Ortodossa di San Marco

## Overview

**Creative North Star: "Il libro liturgico della chiesa"**

Il sito è il libro che la comunità tiene sull'altare, letto con calma. Ogni pagina è il **blocco del testo**: carta beige chiaro, inchiostro bruno e **rubriche in bordeaux**, come nei libri liturgici copti e arabi stampati (il Katameros e l'Agpeya). La **cornice** (dock laterale, barra in basso su telefono e footer) è una tela beige appena più scura della carta, con filetti in marrone caldo: incornicia le pagine senza staccarsene.

La palette nasce da quattro colori: beige chiaro `#E4C59E`, marrone caldo `#AF8260`, bordeaux sobrio `#803D3B` e marrone scuro `#3B322C`. È pensata per riposare gli occhi: niente fondi scuri a tutta altezza, niente rosso acceso, contrasti forti solo dove servono alla lettura.

Le regole sono quelle della tipografia del libro, non del web: filetti al posto dei riquadri, il titolo con la rubrica sulla stessa riga, il capolettera solo nei testi lunghi e la data in bordeaux quando è una festa. L'unico ornamento disegnato è la croce copta con i bracci a trifoglio. Il momento da ricordare è la copertina: il **logo della chiesa**, così com'è, accanto al titolo. Girata la pagina, compare la data copta.

Il sito si rivolge ai fedeli, che lo usano dal telefono in italiano o in arabo. L'arabo è in RTL vero: la cornice passa a destra e le frecce si girano.

**Key Characteristics:**
- Due materiali soltanto: la pagina (carta, inchiostro e bordeaux) e la cornice (tela beige e filetti in marrone caldo).
- Il bordeaux significa sempre rubrica, festa, azione o voce attiva. Non è mai decorazione.
- I colori chiari (`#E4C59E`, `#AF8260`) disegnano filetti e ornamenti. Non sono mai colori del testo.
- Il logo della chiesa non si ricolora, non si ridisegna e non si anima.
- Filetti sottili e doppi invece di card. Raggio di 2px e nessuna ombra diffusa.
- Bilingue, con un RTL vero. Lo stack copto è incluso in tutti i font.

## Colors

Una palette da libro stampato su carta calda: una carta, una tela, un inchiostro, un bordeaux. Il contrasto di ogni coppia testo/fondo è verificato da `npm run check:contrast` (`scripts/contrast-check.mjs`), che legge i valori direttamente da `globals.css`.

### Primary
- **Bordeaux delle rubriche** (`#803D3B`): rubriche, date di festa, bottone principale, link, voce attiva, capolettera. Contrasto di 7,1:1 sulla carta e di 6,4:1 sulla cornice. Hover `#6C3331`, premuto `#5A2A29`. Variante `#96504D` (5,3:1) per rubriche secondarie.

### Secondary
- **Tela della cornice** (`#F1E6D6`, hover `#EBDDC9`, premuto `#E6D6BF`): dock, barra in basso e footer. Il testo sulla cornice è inchiostro, mai sotto il 70% (≥5,8:1 anche sugli stati di hover e premuto).
- **Marrone caldo** (`#AF8260`): filetti della cornice (al 30–45%), cursore della scrollbar, ornamenti. È sotto la soglia del testo (3:1 sulla carta), quindi non scrive mai parole.
- **Beige chiaro** (`#E4C59E`): il filetto (`border`) di tutto il sito: righe, divisori, doppio filetto della copertina.

### Neutral
- **Carta** (`#F8F2E9`): fondo delle pagine. **Pagina** (`#FDFAF5`) per i pannelli e la voce attiva del dock. **Carta velata** (`#F4ECE1`) e **carta in ombra** (`#EBDFCC`) per gli hover e i fondi tenui.
- **Inchiostro** (`#18120F`): testo e titoli. È il marrone scuro della palette portato più in profondità, perché il testo secondario (`ink/60`, usato in tutto il sito, admin e calendario compresi) resti sopra 4,5:1 su ogni carta.
- **Inchiostro morbido** (`#3B322C`): il marrone scuro della palette, per hover e stati intermedi.
- **Ocra** (`#8C6D2F`): solo focus ring sul sito pubblico (≥3,3:1 su ogni fondo). L'area admin ha un suo accento (vedi «Area admin»).

### Named Rules
**The Rubric Rule.** Il bordeaux è una funzione, non un colore d'accento. Se un elemento bordeaux non è una rubrica, una festa, un'azione o la voce attiva, deve essere inchiostro.

**The Light Ornament Rule.** Beige chiaro e marrone caldo disegnano, non scrivono: filetti, divisori, ornamenti, scrollbar. Nessun testo, nemmeno grande, usa questi colori.

**The Original Logo Rule.** Il logo della chiesa (`public/logo-san-marco.png`) si usa sempre così com'è, con `next/image` e dimensioni esplicite: niente maschere, filtri, ricolorazioni, rotazioni o animazioni.

**The Danger Is Not a Rubric Rule.** Gli errori e le azioni distruttive usano `#9B1B3A`, un rosso più freddo, accompagnato da un'icona. Non si confondono con le rubriche.

## Typography

**Font di testo e titoli:** Alegreya (con Noto Sans Coptic come fallback)
**Rubriche:** Alegreya SC, in maiuscoletto vero e non in maiuscole spaziate
**Interfaccia:** Alegreya Sans
**Arabo:** Amiri per titoli e rubriche, Noto Naskh Arabic per il testo e l'interfaccia

Un'unica famiglia umanista, Alegreya, in tre tagli: serif per leggere, maiuscoletto per le rubriche, sans per i comandi. In arabo, Amiri riprende il naskh dei libri liturgici stampati.

### Hierarchy
- **Display** (500, 2,25–3,5rem, 1.08): titolo della pagina (h1), compreso il titolo della copertina.
- **Heading** (500, 1,625–2rem): titolo di sezione, con la rubrica a fine riga e un filetto sotto.
- **Rubric** (Alegreya SC 500, 0,9375rem, bordeaux): testatine, etichette di sezione e stato.
- **Text** (Alegreya 400, 1,125–1,1875rem, 1.75): testi lunghi, con misura di 50–56ch.
- **Body / UI** (Alegreya Sans 400–500, 0,9375–1rem): menu, form, bottoni, elenchi.

### Named Rules
**The No-Eyebrow Rule.** Niente etichette maiuscole spaziate sopra i titoli. La rubrica sta sulla riga del titolo, a fine riga, o nella testatina della pagina.

**The Initial Rule.** Il capolettera bordeaux si usa solo nei testi lunghi e mai in arabo, perché le lettere legate non si separano.

## Layout

Le pagine sono a una colonna con misura di lettura, allineate all'inizio (a sinistra in it, a destra in ar). I contenuti operativi (orari, feste, eventi, indici) sono **righe divise da filetti**, non griglie di card.

La home apre con la **copertina**, sulla carta: una testatina (comunità a inizio riga, data a fine riga) sopra un filetto; poi titolo, sottotitolo, un'azione principale e una secondaria e il luogo sul lato iniziale, il logo originale sul lato finale; un doppio filetto chiude la copertina. Su telefono il logo va in alto, al centro, e i bottoni a tutta larghezza. Segue la "prima pagina" in due colonne: giorno copto e prossima celebrazione.

Su telefono la cornice diventa la barra in basso e il menu laterale. Tutte le posizioni sono logiche (`start`/`end`, `ps`/`pe`), così l'RTL si ottiene senza eccezioni.

## Elevation & Depth

Non c'è elevazione. La profondità viene dal materiale: la cornice è una tela appena più scura, la pagina è carta. I modali poggiano su un velo d'inchiostro (`ink` al 55%), il menu mobile su un velo al 35%, senza sfocatura e senza ombre diffuse.

### Named Rules
**The Flat Page Rule.** Le ombre non si usano. Fanno eccezione solo i filetti inset di un pixel che segnano la voce in evidenza (es. la prossima celebrazione negli orari).

## Shapes

Raggio di **2px** ovunque (`--radius-page`): l'angolo di una pagina tagliata, mai una pillola. Gli unici cerchi sono gli avatar e il logo. Il **doppio filetto** (`.rule-double`) separa le parti principali di una pagina e chiude la copertina.

## Components

### Buttons
- **Primary** (`.btn-primary`): bordeaux pieno, testo bianco (7,9:1), 44px di altezza, 2px di raggio. Hover e premuto in bordeaux più scuro, focus con ring in ocra.
- **Secondary** (`.btn-secondary`): filetto d'inchiostro al 30%, fondo trasparente, hover su carta velata. È anche l'azione secondaria della copertina e del footer.
- **Link** (`.btn-link`): bordeaux con sottolineatura al 30% che si accende all'hover.

### Chips
Badge con 2px di raggio, filetto e testo colorato, senza fondo pieno: `badge-tipo-self` (bordeaux, feste fisse e "per me"), `badge-tipo-altro` (inchiostro), `badge-neutral` (carta velata).

### Cards / Containers
Le card non si usano. Al loro posto ci sono `.page-panel` (pagina chiara con filetto, per la pagina del giorno del calendario) e gli elenchi `border-y` con `divide-y`. Una voce in evidenza (la prossima festa, il giorno corrente) ha un fondo bordeaux al 6–7%, senza bordo spesso.

### Inputs / Fields
`.input-field`: fondo pagina, filetto d'inchiostro al 20% (35% all'hover, 60% al focus), outline in ocra, placeholder al 60%. In caso di errore il bordo è `danger` e il messaggio ha un'icona.

### Navigation
Il dock è la cornice laterale: tela beige, filetto in marrone caldo sul bordo finale, rubriche di sezione in bordeaux, voci in inchiostro al 75% con sottotitoli al 70%. La voce attiva è una pagina chiara (`page`) con testo bordeaux e un filetto bordeaux di 2px sul lato iniziale, disegnato con uno pseudo-elemento così la voce non cambia misura.

Comportamento:
- **Desktop (da lg):** il dock va da cima a fondo, sotto la navbar. Quando la navbar si nasconde scorrendo, il dock recupera lo spazio liberato: il padding in alto passa da 56px a 0 con la stessa durata (300ms) e la stessa curva della navbar, quindi le voci scorrono insieme a lei e in cima non resta nessuna fascia vuota. La versione **compatta** (solo icone) vale solo da lg. Lo script inline `dock-compact-script.ts` mette `html[data-dock="compact"]` prima del primo paint, e larghezza, padding del contenuto ed etichette dipendono solo da quell'attributo (variante CSS `dock-compact`). Al caricamento non c'è nessun salto. Nel passaggio le icone restano ferme in una colonna fissa e le etichette sfumano; dock e contenuto si muovono insieme (220ms).
- **Telefono:** barra in basso a cinque voci più "Menu", alta esattamente `--dock-bottom-height` più la safe-area. Lo spazio che copre in fondo alla pagina appartiene al footer (`.footer-clearance`): la sua tela continua sotto la barra e sotto il footer non resta nessuna fascia vuota. Il menu laterale entra dal lato iniziale e finisce sopra la barra, che resta visibile. Da chiuso è `inert`; da aperto il focus entra sulla prima voce, Tab resta nel menu, Esc lo chiude e riporta il focus a chi l'ha aperto. Si chiude anche cambiando pagina o allargando la finestra a desktop, e mentre è aperto la navbar resta visibile.

### SectionHeading (componente distintivo)
Il titolo è all'inizio della riga e la rubrica bordeaux alla fine, sulla stessa riga, con un filetto sotto al 15% e la descrizione sotto (max 60ch). Sostituisce in tutto il sito il motivo "etichetta sopra il titolo".

### Copertina con il logo (componente distintivo)
La hero della home usa `public/logo-san-marco.png` invariato (`next/image`, `priority`, rapporto 996/978) accanto al titolo, sulla carta: il disco bianco del logo si posa sul beige senza cornici aggiunte. Nessuna grana, cornice dorata, animazione d'ingresso o ombra. Il footer riprende lo stesso logo a 72px.

## Area admin

L'admin (`/admin`) è uno strumento di lavoro da desktop e ha un carattere suo, distinto dal libro liturgico del sito: grafite e carta neutra, con un solo accento. Non va riportata alla palette pubblica.

**Come è fatta.** `src/app/admin/layout.tsx` avvolge tutto in `.admin-shell`, che in `globals.css` ridefinisce i token condivisi solo al suo interno (`background`, `surface`, `border`, `foreground`, `gold`, `danger`...). Le utility esistenti (`bg-surface`, `bg-gold`, `text-foreground/60`) cambiano aspetto in admin senza toccare le pagine pubbliche. Fuori da `.admin-shell` nulla cambia. Non cambiare i valori nel blocco `@theme` per ritoccare l'admin.

- **Superfici:** canvas `#F5F5F3`, pannelli `#FFFFFF`, tenue `#EDEDEA`, filetto `#DCDCD7`, inchiostro `#131417`. Testo secondario mai sotto `foreground/60` (4,6:1).
- **Accento:** blu inchiostro `#24508A` (bottoni primari, link, focus, grafici), hover `#1B3E6E`. Nei token si chiama ancora `gold`/`gold-light` per non riscrivere ogni pagina. Il rosso `danger` (`#B42318`) è per errori e azioni distruttive; verde e ambra sono solo stati.
- **Sidebar:** grafite `#17181B` (`adm-side`), voci `#A5A7AD`, voce attiva su `#232428` con filetto azzurro `#8DB1E3` sul bordo iniziale. Il logo si usa com'è, senza arrotondamenti.
- **Forma:** raggio 8px per i controlli, 12px per i pannelli, nessuna ombra, nessuna sfocatura. Tabelle a righe divise da filetti, senza zebra.
- **Testo:** frase normale, mai maiuscolo spaziato; pesi 400 e 500; cifre tabulari. Nessun punto esclamativo, nessun «con successo». Stati e conteggi sono testo semplice o un badge `rounded-md`, mai una pillola.
- **Classi condivise** (in `globals.css`): `.adm-title`, `.adm-subtitle`, `.adm-card`, `.adm-btn` con `-primary`/`-secondary`/`-ghost`/`-danger`, `.adm-btn-icon` (sempre con `aria-label`), `.adm-label`, `.adm-input`, `.adm-hint`, `.adm-table-wrap`, `.adm-empty`, `.adm-meta`. Le voci del menu e i titoli stanno in `src/components/admin/admin-nav.ts`.
- **Contrasto:** `npm run check:contrast` controlla anche le coppie dell'admin (blocco «Area admin (.admin-shell)»).
- L'admin resta sempre da sinistra a destra, anche con la lingua araba.

## Do's and Don'ts

### Do:
- **Do** usare il bordeaux solo per rubriche, feste, azioni e voce attiva.
- **Do** separare i contenuti con filetti e righe, e tenere i testi lunghi entro 50–60ch con `text-pretty`.
- **Do** usare le proprietà logiche (`ms`, `pe`, `start`, `end`) per tutto, così l'arabo si specchia da solo.
- **Do** mantenere il testo secondario a `ink/60` o più sulla carta e a `ink/70` o più sulla cornice, e lanciare `npm run check:contrast` dopo ogni modifica alla palette.
- **Do** usare il logo originale così com'è, e la croce copta a trifoglio come unico ornamento disegnato, piccola e in bordeaux.

### Don't:
- **Don't** usare card arrotondate con ombra, riquadri per le icone o gradienti decorativi.
- **Don't** mettere etichette maiuscole spaziate sopra i titoli, né la freccia `→` in fondo ai link.
- **Don't** scrivere testo in beige chiaro (`#E4C59E`) o in marrone caldo (`#AF8260`): sono colori da filetto.
- **Don't** ricolorare, mascherare, ruotare o animare il logo della chiesa.
- **Don't** usare il capolettera in arabo o in testi brevi.
- **Don't** usare animazioni d'entrata sulle sezioni. C'è solo il movimento che risponde a un'azione.
