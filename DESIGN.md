---
name: Chiesa Copta Ortodossa di San Marco – Milano
description: Il sito come un codice aperto sul tavolo, con il design system «Saint Mark» dell'app della chiesa. Fogli di pergamena con la vite e la croce, testo in Gentium Book Plus, rubriche in rosso minio. Il logo della chiesa compare sempre così com'è.
colors:
  foglio: "#F0E6D0"
  tavolo: "#DCCEB1"
  rialzo: "#F7F0E0"
  inchiostro: "#2B2119"
  seppia: "#5B4A36"
  minio: "#8A3423"
  minio-hover: "#742A1B"
  indaco: "#33506E"
  verderame: "#35533F"
  ocra: "#846323"
  bordo: "#806B45"
  rigatura: "#CDBB96"
  trama: "#E9DEC6"
  trama-margine: "#D1C19F"
  danger: "#8C1533"
  warning: "#684610"
typography:
  display:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "2.625rem"
    fontWeight: 400
    lineHeight: 1.15
  heading:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.3
  text:
    fontFamily: "Gentium Book Plus, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.6
  rubric:
    fontFamily: "Gentium Book Plus, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  note:
    fontFamily: "Gentium Book Plus, serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
  arabic:
    fontFamily: "Noto Naskh Arabic, serif"
    fontWeight: 400
rounded:
  page: "2px"
  command: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.minio}"
    textColor: "{colors.rialzo}"
    rounded: "{rounded.command}"
    padding: "8px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.rialzo}"
    textColor: "{colors.inchiostro}"
    rounded: "{rounded.command}"
    padding: "8px 20px"
    height: "44px"
  input-field:
    backgroundColor: "{colors.rialzo}"
    textColor: "{colors.inchiostro}"
    rounded: "{rounded.command}"
    padding: "10px 14px"
  sheet:
    backgroundColor: "{colors.foglio}"
    rounded: "{rounded.page}"
  table:
    backgroundColor: "{colors.tavolo}"
    textColor: "{colors.inchiostro}"
---

# Design System: Chiesa Copta Ortodossa di San Marco

## Overview

**Creative North Star: "Un codice aperto sul tavolo"**

Il sito usa **Saint Mark**, il design system dell'app della chiesa (https://claude.ai/artifact/9e5c6QCGp1DbbUqyS4pd1M), adattato a un sito web. Chi passa dall'app al sito deve riconoscere lo stesso libro.

Ci sono due piani. Il **tavolo**, più scuro, tiene la barra, l'indice laterale, la copertina della home e il piè di pagina. Il **foglio** di pergamena sta sul tavolo e porta il testo. Su entrambi si intravede la trama «Vite e croce». Il **rosso minio** parla come nei libri liturgici: rubriche, titoli di sezione, voce attiva, azione principale.

Il momento da ricordare è l'apertura: in home il logo della chiesa accanto al titolo e le sezioni con gli emblemi a penna; nelle pagine interne la **testata** con gli uccelli, la vite e la croce sopra il titolo.

**Cosa cambia rispetto all'app.** Il sito tiene il logo della chiesa al posto della copertina dell'app; ha l'indice a sinistra (a destra in arabo) con le icone di prima; ha solo il tema chiaro, «pergamena»; usa Noto Sans Coptic per i pochi caratteri copti.

## Colors

I token stanno nel blocco `@theme` di `src/app/globals.css`. I nomi sono quelli storici, perché li condividono calendario e admin:

| Saint Mark | Token nel sito | Valore | Uso |
|---|---|---|---|
| foglio | `background` | `#F0E6D0` | fondo del testo, finestre |
| tavolo | `binding`, `sidebar` | `#DCCEB1` | barra, indice, margini, piè di pagina |
| rialzo | `surface`, `binding-hover` | `#F7F0E0` | campi, pulsanti secondari, hover sul tavolo |
| inchiostro | `foreground`, `primary` | `#2B2119` | testo |
| seppia | `muted` | `#5B4A36` | testo secondario, segnaposto |
| minio | `accent` | `#8A3423` | rubriche, titoli di sezione, voce attiva, azione principale |
| su-minio | `on-accent` | `#F7F0E0` | testo sui fondi pieni |
| indaco | `link`, `gold` | `#33506E` | collegamenti, contorno del fuoco |
| verderame | `success`, `sage` | `#35533F` | conferme |
| ocra | `gilt` | `#846323` | losanghe e puntini, mai testo |
| bordo | `control` | `#806B45` | contorno di campi, pulsanti, finestre |
| rigatura | `border` | `#CDBB96` | filetti |

`danger` (`#8C1533`) e `warning` (`#684610`) non esistono in Saint Mark: servono ai moduli del sito.

### Named Rules
**The Rubric Rule.** Il minio è una funzione: rubrica, titolo di sezione, festa, voce attiva, azione principale. Mai fasce o riquadri rossi.

**The One Solid Button Rule.** Un solo pulsante pieno per schermata. Gli altri sono in rialzo con il contorno.

**The No Faded Ink Rule.** Il testo secondario è `text-muted`, non inchiostro trasparente: `text-foreground/60` sulla pergamena non raggiunge 4,5:1.

**The Ochre Is Ornament Rule.** L'ocra e la rigatura disegnano, non scrivono.

**The Original Logo Rule.** Il logo della chiesa (`public/logo-san-marco.png`) si usa sempre così com'è: niente maschere, filtri, ricolorazioni, rotazioni o animazioni.

**The Danger Is Not a Rubric Rule.** Errori e azioni distruttive usano `danger`, più freddo del minio, sempre con un'icona.

`npm run check:contrast` controlla tutte le coppie, comprese quelle sopra i tratti della trama.

## Typography

Una famiglia per scrittura: **Gentium Book Plus** (400 e 700, con il corsivo) per italiano e greco, **Noto Naskh Arabic** per l'arabo. La gerarchia viene da corpo e colore, non da altri caratteri. Le variabili `--font-display`, `--font-rubric` e `--font-arabic-display` restano come alias.

- **Titolo di pagina** (2–2,625rem; 3,25rem in copertina): inchiostro, centrato sotto la testata.
- **Titolo di sezione** (`.section-title`, 1,5–1,75rem): minio, a inizio riga.
- **Testo di lettura** (`.font-text`, 20/32; arabo 24/42): misura di 62–68ch.
- **Voce e interfaccia** (`text-base`, 17px; arabo 18px).
- **Nota** (`text-sm` e `text-xs`, 15px; arabo 16px): il minimo. Unica eccezione le etichette della barra in basso su telefono (12–13px), dove sei voci devono stare su 360px.
- **Rubrica** (`.rubric`): corsivo in minio. In arabo è dritta e più grande, perché il corsivo non esiste.

### Named Rules
**The No-Eyebrow Rule.** Niente maiuscole, maiuscoletto o lettere spaziate. La rubrica sta sotto il titolo di pagina o in fondo alla riga del titolo di sezione.

**The Initial Rule.** L'iniziale in minio solo nei testi lunghi e mai in arabo, dove spezzerebbe la parola. I testi non si giustificano.

## Layout

`src/components/Pagina.tsx` mette ogni pagina interna su un unico foglio (massimo 74rem), quasi a tutta larghezza su telefono. La home invece comincia sul tavolo: logo, titolo, un'azione principale e una secondaria, poi le sezioni con gli emblemi (tre colonne, due su telefono); sotto, il foglio con il giorno copto, la prossima celebrazione, gli orari, il canale, eventi e preghiere.

I contenuti operativi sono **righe divise da filetti**, non griglie di card. Dove una voce ha un valore in fondo (orario, riferimento biblico) la riga ha i **puntini di guida** (`.leader`).

Tutte le posizioni sono logiche (`start`/`end`, `ps`/`pe`): l'arabo si specchia da solo. `divide-x` è già logico in Tailwind 4: non aggiungere `divide-x-reverse`.

## Ornament

I file vengono dal design system e non si ridisegnano.

- **Vite e croce** (`public/ornamenti/vite-tavolo.svg`, `vite-foglio.svg`; classi `.tavolo` e `.foglio`): passo fisso 144×176. Mai in barra, indice, campi, pulsanti, finestre. Il colore è scritto dentro gli SVG: se cambiano i token vanno rigenerati.
- **Testata** (`<Testata/>`): sopra il titolo di pagina, una volta sola, larga al massimo 560px. Non in home e non nelle pagine di servizio (password, iscrizioni).
- **Emblemi** (`<Emblema/>`, `src/components/ornament/emblemi.ts`): solo in home, solo per le sezioni che rappresentano davvero.
- **Croce** (`<CopticCross/>`): voce attiva e segno di elenco, piccola, in minio.
- **Filetto** (`<Filetto/>`): due righe e tre losanghe in ocra, tra le parti di un foglio.

## Elevation & Depth

Nessuna ombra. La profondità è il foglio sul tavolo. Le finestre hanno un contorno in `control` e poggiano su un velo d'inchiostro.

## Shapes

Foglio 2px (`rounded-page`), comandi 4px (`rounded-command`). Gli unici cerchi sono il logo, gli avatar e il pulsante di riproduzione.

## Components

### Buttons
`.btn-primary` pieno in minio, `.btn-secondary` in rialzo con contorno, `.btn-link` in indaco sottolineato. Altezza minima 44px. Disabilitato: contorno tratteggiato e testo seppia, non trasparenza.

### Inputs / Fields
`.input-field`: rialzo con contorno in `control` (almeno 3:1). In errore il bordo è `danger` e il messaggio ha un'icona.

### Focus
Contorno di 3px in indaco, staccato di 2px, dato a tutto da `:focus-visible`. Non si toglie e non si sostituisce con anelli.

### Navigation
La barra è sul tavolo, alta 56px, chiusa da una riga di 2px in minio. L'indice laterale ha una riga di 44px per voce; la spiegazione della sezione è nel suggerimento (`title`). La voce attiva ha il testo in minio e una piccola croce nel margine, senza fondo né barra colorata.

Comportamento:
- **Desktop (da lg):** il dock va da cima a fondo, sotto la navbar. Quando la navbar si nasconde scorrendo, il padding in alto passa a 0 con la stessa durata (300ms) e la stessa curva. La versione **compatta** (solo icone) vale solo da lg: lo script inline `dock-compact-script.ts` mette `html[data-dock="compact"]` prima del primo paint, quindi al caricamento non c'è nessun salto. Le icone restano ferme e le etichette sfumano; dock e contenuto si muovono insieme (220ms).
- **Telefono:** barra in basso a cinque voci più "Menu", alta esattamente `--dock-bottom-height` più la safe-area; lo spazio che copre appartiene al footer (`.footer-clearance`). Il menu laterale finisce sopra la barra. Da chiuso è `inert`; da aperto il focus entra sulla prima voce, Tab resta nel menu, Esc lo chiude e riporta il focus a chi l'ha aperto.

### SectionHeading (componente distintivo)
`as="h1"`: testata, titolo centrato, rubrica, spiegazione. `testata={false}` nelle pagine di servizio. `h2` e `h3`: titolo in minio a inizio riga, rubrica o azione in fondo, filetto sotto.

## Area admin

L'admin (`/admin`) è uno strumento di lavoro da desktop e ha un carattere suo, distinto dal libro del sito: grafite e carta neutra, con un solo accento. Non va riportata alla palette pubblica.

**Come è fatta.** `src/app/admin/layout.tsx` avvolge tutto in `.admin-shell`, che in `globals.css` ridefinisce i token condivisi solo al suo interno (`background`, `surface`, `border`, `foreground`, `gold`, `danger`...). Le utility esistenti (`bg-surface`, `bg-gold`, `text-foreground/60`) cambiano aspetto in admin senza toccare le pagine pubbliche. Fuori da `.admin-shell` nulla cambia. Carattere (Alegreya Sans), corpi piccoli e raggi sono fissati lì e in `src/app/admin/layout.tsx`, quindi le modifiche al sito pubblico non la toccano. L'anteprima del calendario (`.public-preview`) riprende invece i valori pubblici: vanno aggiornati insieme a `@theme`. Non cambiare i valori nel blocco `@theme` per ritoccare l'admin.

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
- **Do** usare `text-muted` per il testo secondario e lanciare `npm run check:contrast` dopo ogni modifica alla palette.
- **Do** separare i contenuti con filetti, puntini di guida e spazio.
- **Do** usare le proprietà logiche (`ms`, `pe`, `start`, `end`) per tutto.
- **Do** usare il logo originale così com'è e gli ornamenti dai file di Saint Mark.

### Don't:
- **Don't** usare ombre, card arrotondate, gradienti o fasce rosse.
- **Don't** mettere due pulsanti pieni nella stessa schermata.
- **Don't** scrivere testo sotto i 15px, in ocra o in inchiostro trasparente.
- **Don't** ingrandire, animare o ricolorare la trama, la testata o il logo.
- **Don't** usare iniziale, corsivo o lettere spaziate in arabo.
