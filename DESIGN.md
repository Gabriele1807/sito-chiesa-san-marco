---
name: Chiesa Copta Ortodossa di San Marco – Milano
description: Un sito da consultare, con il design system «Saint Mark» dell'app della chiesa. La risposta subito (prossima celebrazione, giorno copto), righe con dati allineati, tre colori di sezione su pergamena, testo in Gentium Book Plus e Scheherazade New. Il logo della chiesa compare sempre così com'è.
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
  velo-indaco: "#DDD7C6"
  velo-verderame: "#DDD7C2"
  velo-minio: "#E6D4BF"
  velo-indaco-tavolo: "#CEC4AC"
  velo-verderame-tavolo: "#CFC4A8"
  velo-minio-tavolo: "#D5C2A6"
  velo-danger: "#E6D1C0"
  velo-warning: "#E2D6BD"
  filetto-indaco: "#9FA8AD"
  filetto-verderame: "#A0A998"
  minio-premuto: "#5F2115"
  danger: "#8C1533"
  warning: "#684610"
typography:
  data:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.1
  data-wide:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: 1.1
  display:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.2
  display-wide:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.2
  heading:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.3
  heading-wide:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.3
  text:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  note:
    fontFamily: "Gentium Book Plus, Noto Sans Coptic, serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
  arabic-data:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: 1.2
  arabic-display:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "2.125rem"
    fontWeight: 400
    lineHeight: 1.35
  arabic-display-wide:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "2.75rem"
    fontWeight: 400
    lineHeight: 1.35
  arabic-heading:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.4
  arabic-heading-wide:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1.4
  arabic-text:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.5
  arabic-item:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "1.5625rem"
    fontWeight: 400
    lineHeight: 1.45
  arabic-body:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.5
  arabic-note:
    fontFamily: "Scheherazade New, Noto Naskh Arabic, serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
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

**Creative North Star: "Il libro della chiesa, aperto alla pagina giusta"**

Il sito usa **Saint Mark aggiornato**, il design system dell'app della chiesa (https://claude.ai/artifact/1S94bEAcSwzH9Dzn7Le2Lj), declinato per il web secondo il brief del designer. L'app si legge dall'inizio alla fine; il sito si **consulta**: si cerca un orario, una data, un evento, e si va via. La pergamena è lo sfondo, non la protagonista.

Ci sono due piani. Il **tavolo**, più scuro, tiene la barra, l'indice laterale e la fascia del titolo. Il **foglio** porta i contenuti. Tre colori della palette dicono dove ci si trova: indaco, verderame, minio.

### Due registri

| | Consultazione | Lettura |
|---|---|---|
| Pagine | home, orari, calendario, eventi, avvisi, elenchi di preghiere, libri, icone e video, profilo, iscrizioni, contatti | letture, scheda di un libro o di un'icona, chi siamo, pagine legali; il testo di una preghiera aperta |
| Fondo | foglio liscio da bordo a bordo, senza cornice né trama | foglio con trama posato sul tavolo |
| Titolo | a inizio riga nella fascia, con emblema o testata piccola | centrato sotto la testata completa |
| Testo | righe compatte, 17/24 | 20/32 (arabo 32/48), 62–68 caratteri |
| Larghezza | fino a 100rem, due o tre colonne da 1024px | colonna di testo; lo spazio libero va all'indice del giorno o alle informazioni collegate |

Il registro lo decidono `eLettura()` e `haFoglio()` in `src/lib/sezioni.ts`: una pagina nuova va aggiunta lì.

**Il momento da ricordare** è la risposta: aprendo la home, la prossima celebrazione in grande sul blocco indaco e, subito sotto, il giorno copto in minio. A 390×844 si vedono senza scorrere.

**Cosa cambia rispetto all'app.** Il sito tiene il logo della chiesa al posto della copertina; i comandi hanno sempre un contorno, un fondo o una sottolineatura; ha solo il tema «pergamena»; usa Noto Sans Coptic per i caratteri copti; il margine esterno di 72px del design system vale per il documento dell'app, non per il sito.

## Colors

I token stanno nel blocco `@theme` di `src/app/globals.css`. I nomi sono quelli storici, perché li condividono calendario e admin:

| Saint Mark | Token nel sito | Valore | Uso |
|---|---|---|---|
| foglio | `background` | `#F0E6D0` | fondo dei contenuti, finestre |
| tavolo | `binding`, `sidebar` | `#DCCEB1` | barra, indice, fascia del titolo |
| rialzo | `surface`, `binding-hover` | `#F7F0E0` | campi, pulsanti secondari, voce attiva |
| inchiostro | `foreground`, `primary` | `#2B2119` | testo |
| seppia | `muted` | `#5B4A36` | testo secondario, segnaposto, testo disabilitato |
| minio | `accent`, `minio` | `#8A3423` | rubriche, calendario e feste, azione principale |
| su-minio | `on-accent` | `#F7F0E0` | testo sui fondi pieni |
| indaco | `link`, `gold`, `indaco` | `#33506E` | orari e celebrazioni, collegamenti, contorno del fuoco |
| verderame | `success`, `sage`, `verderame` | `#35533F` | eventi, iscrizioni, conferme |
| ocra | `gilt` | `#846323` | losanghe e puntini, mai testo |
| bordo | `control` | `#806B45` | contorno di campi, pulsanti, finestre |
| rigatura | `border` | `#CDBB96` | filetti |

`danger` (`#8C1533`) e `warning` (`#684610`) non esistono in Saint Mark: servono ai moduli del sito.

### I colori delle sezioni

Ogni sezione ha un solo colore, uguale in indice, titolo, filetto, emblema e date:

- **Indaco:** orari, celebrazioni, video, contatti. È anche il colore dei collegamenti.
- **Verderame:** eventi, iscrizioni, profilo, conferme.
- **Minio:** calendario, letture, feste, preghiere e tutto il resto. È anche il colore dell'azione principale.

La pagina riceve `data-tono` da `Pagina.tsx`; un blocco che parla di un'altra sezione (gli eventi in home) lo dichiara da sé. Dentro si usano `text-tono`, `bg-tono-velo`, `border-tono`: mai il nome di un colore.

- **Velo** (`.velo`, `bg-tono-velo`): tinta tenue, 10% sul foglio e 8% sul tavolo. Sono colori pieni già calcolati, così non si sommano e lo script li controlla.
- **Riquadri di stato** (`bg-velo-danger`, `bg-velo-success`, `bg-velo-warning`): 10% sul foglio, sempre pieni, così restano uguali anche quando poggiano sul tavolo.
- **Blocco pieno** (`.blocco-pieno`): fondo indaco o verderame con testo `#F7F0E0`. Al massimo uno per schermata: la prossima celebrazione in alto, il piè di pagina in fondo. Dentro, `.btn-chiaro` e fuoco chiaro.

### Named Rules
**The 4.6 Rule.** Ogni testo ha almeno **4,6:1**, di qualsiasi corpo e in qualsiasi stato: segnaposto, disabilitato, hover, voce attiva, testo su tinta e sopra la trama, email, PDF, admin. Il valore non si arrotonda: 4,56 non passa. Contorni di campi, icone informative e fuoco: almeno 3:1.

**The Rubric Rule.** Il minio è una funzione: rubrica, festa, calendario, azione principale. Mai fasce o riquadri rossi pieni.

**The One Solid Button Rule.** Un solo pulsante pieno per schermata. Gli altri sono in rialzo con il contorno.

**The No Faded Ink Rule.** Il testo secondario è `text-muted`, non inchiostro trasparente. Un comando disabilitato cambia colore e contorno, non opacità.

**The Never Colour Alone Rule.** Il colore accompagna sempre una parola, un segno o un'icona. In scala di grigi la pagina resta leggibile.

**The Ochre Is Ornament Rule.** L'ocra e la rigatura disegnano, non scrivono.

**The Original Logo Rule.** Il logo della chiesa (`public/logo-san-marco.png`) si usa sempre così com'è: niente maschere, filtri, ricolorazioni, rotazioni o animazioni.

**The Danger Is Not a Rubric Rule.** Errori e azioni distruttive usano `danger`, più freddo del minio, sempre con un'icona.

`npm run check:contrast` controlla tutte le coppie: tinte, blocchi pieni, tratti della trama, email, admin e ogni `text-*/NN` trovato nel codice. Si lancia prima di ogni commit grafico.

## Typography

Una famiglia per scrittura: **Gentium Book Plus** (400 e 700, con il corsivo) per italiano e greco, **Scheherazade New** per l'arabo, con Noto Naskh Arabic di riserva per i segni mancanti, Noto Sans Coptic per il copto. La gerarchia viene da corpo e colore.

L'arabo ha corpi più grandi per avere la stessa altezza apparente: 22px di Scheherazade valgono 17px di Gentium.

| Ruolo | Classe | Italiano (telefono / da 640px) | Arabo |
|---|---|---|---|
| Dato: ora, data | `text-dato` | 36 / 40px | 40 / 44px |
| Titolo di pagina | `text-titolo` | 28 / 36px | 34 / 44px |
| Titolo di sezione | `text-sezione`, `.section-title` | 22 / 24px | 28 / 30px |
| Voce: il nome in una riga | `text-voce` | 20px | 25px |
| Testo di lettura | `.font-text` | 20/32 | 32/48 |
| Interfaccia | `text-base` | 17/25 | 22/33 |
| Nota | `text-sm`, `text-xs` | 15px | 19px |

Il titolo della home usa `text-sezione` su telefono: lì conta la prossima celebrazione.

**15px è il minimo**, anche per numeri di versetto, email e admin. Unica eccezione, in attesa di una decisione, le etichette della barra in basso su telefono (12–13px).

I nomi salvati in italiano dentro una pagina araba, e viceversa, passano da `<Testo>`: ognuno con il suo carattere, isolato con `<bdi>`. Le cifre seguono la lingua della pagina (`cifre()` in `src/lib/cifre.ts`), un solo sistema per schermata.

### Named Rules
**The No-Eyebrow Rule.** Niente maiuscole, maiuscoletto o lettere spaziate, niente etichette sopra i titoli.

**The Initial Rule.** L'iniziale in minio solo nei testi lunghi e mai in arabo, dove spezzerebbe la parola. I testi non si giustificano.

## Layout

`src/components/Pagina.tsx` dà a ogni pagina l'unico margine laterale del sito. I contenitori interni non ne aggiungono altri.

| Larghezza | Margine per lato |
|---|---|
| fino a 639px | 16px |
| da 640px | 24px |
| da 1024px | 32px |
| oltre 1440px | 40px |

La larghezza utile arriva a **100rem** (il brief proponeva circa 90: a 1920px restavano 120px vuoti per lato). Su telefono il foglio va a tutta larghezza, senza bordo.

I contenuti operativi sono **righe divise da filetti**, non griglie di riquadri. Ordine in una riga: il dato (ora, data) grande e nel colore della sezione, il nome accanto, la nota sotto in seppia. In una riga si capisce tutto senza aprirla.

Le posizioni sono logiche (`start`/`end`, `ps`/`pe`): l'arabo si specchia da solo. `divide-x` è già logico in Tailwind 4: non aggiungere `divide-x-reverse`.

**Testo ingrandito.** Le soglie sono in rem, quindi seguono il carattere scelto nel browser. Sotto `18rem` (un telefono con il testo al 200%) le griglie passano a una colonna, i titoli non vengono accorciati e ciò che ha la classe `.cede-al-testo` (logo nella barra, emblemi) lascia il posto alle parole.

## Ornament

I file vengono dal design system e non si ridisegnano.

- **Vite e croce** (`public/ornamenti/vite-tavolo.svg`, `vite-foglio.svg`): passo fisso 144×176, ferma. **Si intuisce, non si vede**: il tratto è `#D7C8A9` sul tavolo (45%) e `#ECE2CB` sul foglio (50%). Sta solo nella fascia del titolo e sotto i testi da leggere. Mai dietro tabelle, orari, elenchi, moduli, finestre, barra, indice.
- **Testata completa** (`<Testata/>`): con le colombe, al massimo 560px, solo nelle pagine di lettura.
- **Testata piccola** (`<TestataPiccola/>`): senza colombe, al massimo 300px, in fondo alla fascia delle pagine di consultazione, da 768px.
- **Emblemi** (`<Emblema/>`): nel colore della sezione, accanto al titolo e nei collegamenti della home.
- **Croce** (`<CopticCross/>`): voce attiva, celebrazione prossima, segno di elenco.
- **Filetto** (`<Filetto/>`): tre losanghe in ocra, solo tra le parti di un testo.

## Elevation & Depth

Nessuna ombra. La profondità è il foglio sul tavolo. Le finestre hanno un contorno in `control` e poggiano su un velo d'inchiostro.

## Shapes

Foglio 2px (`rounded-page`), comandi 4px (`rounded-command`). Gli unici cerchi sono il logo, gli avatar e il pulsante di riproduzione.

## Motion

Solo per rispondere a un gesto: apertura di un elenco, indice, finestra, cambio di colore. Transizioni, non keyframe, così si possono interrompere; sotto i 300ms. Con `prefers-reduced-motion` tutto è immediato. Lo scorrimento dolce viene dal CSS: nel codice si chiama `scrollIntoView` senza `behavior: "smooth"`.

## Components

### Barra (`Navbar.tsx`)
Sul tavolo, alta 56px (cresce con il testo del browser, fino a 92px), chiusa da una riga di 2px in minio. Logo, titolo della sezione, accesso, lingua. Si nasconde scorrendo in giù e torna scorrendo in su.

### Indice (`SidebarDock.tsx`, `MobileDock.tsx`)
Righe di 44px con icona nel colore della sezione. La voce attiva sta in rialzo, con il testo nel suo colore e una piccola croce nel margine.
- **Desktop (da lg):** da cima a fondo, sotto la barra. La versione **compatta** (solo icone) si decide con `html[data-dock="compact"]`, messo da `dock-compact-script.ts` prima del primo disegno: nessun salto al caricamento. Indice e contenuto si muovono insieme (220ms).
- **Telefono:** barra in basso a sei voci, alta `--dock-bottom-height` più la safe-area; lo spazio che copre appartiene al piè di pagina (`.footer-clearance`). Il menu laterale finisce sopra la barra. Da chiuso è `inert`; da aperto il fuoco entra sulla prima voce, Tab resta nel menu, Esc lo chiude e riporta il fuoco a chi l'ha aperto.

### Intestazione di pagina (`SectionHeading as="h1"`)
La `.fascia` è di tavolo, da bordo a bordo, con la trama, chiusa da 3px nel colore della sezione. Dentro: emblema, titolo a inizio riga, una riga di spiegazione, testata piccola in fondo. Nelle pagine di lettura il titolo è centrato sotto la testata completa. `h2` e `h3`: titolo nel colore della sezione, azione in fondo alla riga, filetto sotto.

### Riga di orario (`OrariTable.tsx`)
Ora in indaco (`text-voce`, cifre tabulari) in una colonna fissa, nome accanto, nota sotto. La prossima ha il velo, la croce e la parola «Prossima». Su telefono i giorni sono schede da 48px e si apre quello di oggi; da 1024px si vede tutta la settimana.

### Riga di evento (`EventiList.tsx`)
Tessera della data sul velo verderame (giorno grande, mese sotto), titolo, ora e luogo, posti, azione in fondo. Gli eventi passati stanno a parte, chiusi, senza iscrizione.

### Avviso (`avvisi/`)
Riga con filetto di 4px a inizio riga, icona e livello scritto: «Avviso», «Importante», «Urgente». L'urgente sta in cima a ogni pagina e si può chiudere.

### Scheda del giorno (`DayCard.tsx`, `CalendarioHomeCard.tsx`)
Velo minio: data copta in `text-dato`, data civile, da quando a quando dura il giorno liturgico, ricorrenza. Dopo il tramonto lo dice a parole.

### Filtri e schede
Pulsanti da 44px con contorno in `control`. Quello scelto ha il velo, il testo nel colore della sezione e la sottolineatura, oltre a `aria-pressed` o `aria-selected`.

### Campo (`moduli/Campo.tsx`, `.input-field`)
Etichetta sempre visibile sopra, fondo rialzo, contorno in `control`, testo almeno 17px (sotto i 16 iOS ingrandisce la pagina). L'errore sta sotto al suo campo, con icona, bordo `danger` e `aria-describedby`; all'invio il fuoco va al primo errore.

### Pulsanti
`.btn-primary` pieno in minio, `.btn-secondary` in rialzo con contorno, `.btn-chiaro` dentro il blocco pieno, `.btn-link` in indaco sottolineato (`min-h-11` quando sta da solo). Altezza minima 44px. Disabilitato: contorno tratteggiato e testo seppia.

### Finestra (`Finestra.tsx`)
Un solo componente, su `<dialog>`: titolo, chiusura da 44px, Esc, fuoco all'apertura e ritorno alla chiusura, pagina sotto ferma. Il titolo e la chiusura restano visibili mentre il contenuto scorre.

### Stati
- **Vuoto:** una frase che dice che cosa manca e, se c'è, dove andare. Niente illustrazioni.
- **Caricamento:** righe piatte nella forma del contenuto, senza lampeggio (`loading.tsx`); per un'azione, il testo del pulsante cambia e il comando si blocca.
- **Errore:** che cosa è successo e che cosa fare, con «Riprova». `error.tsx`, `not-found.tsx` e i moduli parlano la lingua della pagina.
- **Senza rete:** `AvvisoOffline` in cima alla pagina, mai sopra il titolo.

### Fuoco
Contorno di 3px in indaco, staccato di 2px, dato a tutto da `:focus-visible`; chiaro dentro il blocco pieno. Non si toglie. Un elemento a fuoco non finisce mai sotto le barre fisse.

## Area admin

L'admin (`/admin`) è uno strumento di lavoro, usato da desktop e da telefono, e ha un carattere suo, distinto dal libro del sito: grafite e carta neutra, con un solo accento. Non va riportata alla palette pubblica.

**Come è fatta.** `src/app/admin/layout.tsx` avvolge tutto in `.admin-shell`, che in `globals.css` ridefinisce i token condivisi solo al suo interno (`background`, `surface`, `border`, `foreground`, `gold`, `danger`...). Le utility esistenti (`bg-surface`, `bg-gold`, `text-muted`) cambiano aspetto in admin senza toccare le pagine pubbliche. Fuori da `.admin-shell` nulla cambia. Carattere (Alegreya Sans), corpi (minimo 15px) e raggi sono fissati lì e in `src/app/admin/layout.tsx`, quindi le modifiche al sito pubblico non la toccano. L'anteprima del calendario (`.public-preview`) riprende invece i valori pubblici: vanno aggiornati insieme a `@theme`. Non cambiare i valori nel blocco `@theme` per ritoccare l'admin.

- **Superfici:** canvas `#F5F5F3`, pannelli `#FFFFFF`, tenue `#F0F0ED`, filetto `#DCDCD7`, inchiostro `#131417`. Testo secondario in `muted` `#5F6064`: niente inchiostro trasparente sotto l'80%.
- **Accento:** blu inchiostro `#24508A` (bottoni primari, link, focus, grafici), hover `#1B3E6E`. Nei token si chiama ancora `gold`/`gold-light` per non riscrivere ogni pagina. Il rosso `danger` (`#B42318`) è per errori e azioni distruttive; verde e ambra sono solo stati.
- **Sidebar:** grafite `#17181B` (`adm-side`), voci `#A5A7AD`, voce attiva su `#232428` con filetto azzurro `#8DB1E3` sul bordo iniziale. Il logo si usa com'è, senza arrotondamenti.
- **Forma:** raggio 8px per i controlli, 12px per i pannelli, nessuna ombra, nessuna sfocatura. Tabelle a righe divise da filetti, senza zebra.
- **Testo:** frase normale, mai maiuscolo spaziato; pesi 400 e 500; cifre tabulari. Nessun punto esclamativo, nessun «con successo». Stati e conteggi sono testo semplice o un badge `rounded-md`, mai una pillola.
- **Classi condivise** (in `globals.css`): `.adm-title`, `.adm-subtitle`, `.adm-card`, `.adm-btn` con `-primary`/`-secondary`/`-ghost`/`-danger`, `.adm-btn-icon` (sempre con `aria-label`), `.adm-label`, `.adm-input`, `.adm-hint`, `.adm-table-wrap`, `.adm-empty`, `.adm-meta`. Le voci del menu e i titoli stanno in `src/components/admin/admin-nav.ts`.
- **Contrasto:** `npm run check:contrast` controlla anche le coppie dell'admin (blocco «Area admin (.admin-shell)»).
- L'admin resta sempre da sinistra a destra, anche con la lingua araba.

## Do's and Don'ts

### Do:
- **Do** mettere per primo il dato che si cerca: ora, data, nome.
- **Do** usare `text-tono`, `bg-tono-velo` e `border-tono`, così il colore segue la sezione.
- **Do** lanciare `npm run check:contrast` dopo ogni modifica di colore, fondo, corpo o peso.
- **Do** separare i contenuti con filetti e spazio, e usare le proprietà logiche (`ms`, `pe`, `start`, `end`).
- **Do** usare il logo originale così com'è e gli ornamenti dai file di Saint Mark.

### Don't:
- **Don't** incorniciare elenchi, moduli e tabelle in un foglio, né metterci dietro la trama.
- **Don't** usare ombre, riquadri arrotondati, gradienti o fasce rosse.
- **Don't** mettere due pulsanti pieni o due blocchi pieni nella stessa schermata.
- **Don't** scrivere testo sotto i 15px, sotto 4,6:1, in ocra o in inchiostro trasparente.
- **Don't** aggiungere margini laterali dentro `Pagina`.
- **Don't** ingrandire, animare o ricolorare la trama, la testata o il logo.
- **Don't** usare iniziale, corsivo o lettere spaziate in arabo.
