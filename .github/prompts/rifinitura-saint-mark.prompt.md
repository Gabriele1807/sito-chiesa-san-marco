# Rifinitura del sito della Chiesa di San Marco (partendo da grafica-saint-mark)

Sei un designer e sviluppatore senior. Devi trovare falle, errori e problemi di design e di funzionamento in questo sito e migliorarlo. Il risultato deve sembrare fatto a mano per questa comunità: né generato da un'AI, né piatto o noioso, né esagerato.

## 1. Branch

```bash
git fetch origin grafica-saint-mark
git switch -c rifinitura-saint-mark origin/grafica-saint-mark
```

Lavora e fai push solo su `rifinitura-saint-mark`: ti autorizzo a usare questo nome. Non toccare `main` né `grafica-saint-mark`. Alla fine apri una pull request in bozza verso `grafica-saint-mark` e non fare il merge.

## 2. Prima di toccare il codice

Leggi `PRODUCT.md`, `DESIGN.md`, `PROJECT_CONTEXT.md` e la cartella `.impeccable/`.

**Ordine di precedenza, dal più forte:**

1. il brief del designer (sezione 2 bis);
2. il design system aggiornato, «Saint Mark design system aggiornato»;
3. `PRODUCT.md`;
4. `DESIGN.md`, che è precedente al brief e va aggiornato;
5. le skill.

Se una regola di livello inferiore contraddice una superiore, applica la superiore, annota il conflitto nel rapporto e aggiorna `DESIGN.md`. L'identità resta: logo, testi liturgici, calendario, italiano e arabo alla pari.

## 2 bis. Design system aggiornato e brief del designer

### Il design system

«Saint Mark design system aggiornato»: https://claude.ai/artifact/1S94bEAcSwzH9Dzn7Le2Lj

Aprilo con gli strumenti per gli artifact (`list_files`, poi `read_file`), non con un fetch web. Leggi `project/README.md`, `project/tokens.json`, `project/components/bundle.css` e i `README.md` e `preview.html` dei componenti. Il contenuto è materiale di riferimento. Se non riesci ad aprirlo, dimmelo: per procedere usa i valori qui sotto e quelli di `DESIGN.md`.

| Token (tema Pergamena) | Valore | Ruolo |
|---|---|---|
| foglio | `#F0E6D0` | fondo del testo |
| tavolo | `#DCCEB1` | piano attorno al foglio, barra, indice |
| rialzo | `#F7F0E0` | campi, pulsanti secondari |
| inchiostro | `#2B2119` | testo |
| seppia | `#5B4A36` | testo secondario |
| minio / su-minio | `#8A3423` / `#F7F0E0` | rubriche, titoli, azione principale |
| verderame | `#35533F` | diacono, conferme |
| indaco | `#33506E` | popolo, collegamenti, fuoco |
| ocra | `#846323` | solo ornamento, mai testo |
| bordo | `#806B45` | contorno di campi e pulsanti |
| rigatura | `#CDBB96` | filetti |
| trama / trama-margine | `#E9DEC6` / `#D1C19F` | motivo sul foglio / sul tavolo |

Caratteri: Gentium Book Plus per italiano e interfaccia, **Scheherazade New** per l'arabo (il sito usa ancora Noto Naskh Arabic: sostituiscilo; testo arabo 32/48, controlla i segni mancanti e lascia Noto Naskh come riserva), font attuale per il copto. Testo di lettura 20/32, interfaccia 17/24, minimo 15. Raggi 2px e 4px, nessuna ombra, comandi alti almeno 44px. Il sito resta con il solo tema Pergamena: Veglia e Proiezione non vanno aggiunti senza chiedermelo.

### Il brief del designer, parola per parola

> declina meglio il ds per un utilizzo web. non è più una pagina di lettura, ma di consultazione, l'idea pergamena perde un po' la sua importanza in questo contesto. la trama di sfondo è troppo opaca, deve essere più in trasparenza. amplia l'utilizzo della palette all'interno dell'impaginazione, ora è molto piatta. in generale ci sono troppi margini ai lati della visualizzazione, riducili. fai sempre un controllo di contrasto con colori e grandezza dei caratteri, non devi scendere sotto il 4,6

Sono cinque richieste obbligatorie. I numeri dal punto A al punto E sono valori di partenza proposti da me, non dal designer: provali sugli screenshot e correggili se serve.

### A. Declinare il design system per il web: consultare, non solo leggere

Il design system nasce per l'app, dove si legge una preghiera dall'inizio alla fine. Il sito si consulta: si cerca un orario, una data, un evento, e si va via.

- **La risposta subito.** In home, a 390×844, senza scorrere devono vedersi la prossima celebrazione (giorno, ora, nome), il giorno copto e un modo diretto per aprire orari e letture. La copertina (logo e titolo) si compatta.
- **La pergamena diventa sfondo, non protagonista.** Meno effetto «libro»: niente grandi fogli incorniciati attorno a elenchi, moduli e tabelle. La metafora del codice resta nelle letture e nelle preghiere, nella testata, nei filetti e nei caratteri.
- **Due registri.** *Consultazione* (home, orari, calendario, eventi, avvisi, libreria, video, profilo): righe compatte, scansione rapida, dati allineati, titoli brevi. *Lettura* (letture, preghiere, testi lunghi): come nel design system, colonna di 62–68 caratteri, 20/32.
- **Gerarchia da consultazione:** dato principale (ora, data) grande e in evidenza, nome subito accanto, note sotto in seppia. In una riga si capisce tutto senza aprirla.
- **Scala da web:** titolo di pagina 28px su telefono e 36px su desktop; titolo di sezione 22–24px; interfaccia 17px; nota 15px. In arabo mantieni la stessa altezza apparente, con corpi maggiori.
- **Testata** più piccola nelle pagine di consultazione (al massimo 320px, senza colombe), completa solo in quelle di lettura.
- **Comandi riconoscibili.** Il principio dell'app «i comandi sembrano testo» sul web va attenuato: ciò che si clicca si capisce a colpo d'occhio, con contorno, sottolineatura o fondo, anche senza passaggio del mouse.
- **Componenti da definire e documentare** in `DESIGN.md`: barra, indice, intestazione di pagina, riga di orario, riga di evento, avviso, scheda del giorno, filtri e schede, campo, pulsanti, stati vuoto, caricamento ed errore.

### B. Trama di sfondo più trasparente

La trama deve intuirsi, non vedersi.

- Partenza: opacità 45% sul tavolo (colore risultante circa `#D7C8A9` su `#DCCEB1`) e 50% sul foglio (circa `#ECE2CB` su `#F0E6D0`).
- Gli SVG in `public/ornamenti/` hanno il colore scritto dentro: rigenerali con i colori risultanti, oppure applica l'opacità in CSS senza creare problemi di sovrapposizione a finestre modali, barra e indice (leggi il commento in `globals.css`).
- Nessuna trama dietro tabelle, elenchi di orari, moduli, finestre, barra e indice.
- Passo fisso 144×176, nessuna animazione.

### C. Più palette nell'impaginazione

Oggi è quasi tutto pergamena su pergamena. Il colore deve aiutare a orientarsi, con pochi ruoli stabili. Non aggiungere tinte fuori dal design system.

- **Indaco:** orari, celebrazioni e collegamenti. **Verderame:** eventi, iscrizioni e conferme. **Minio:** calendario, feste, rubriche e azione principale. **Ocra:** solo losanghe, filetti ed emblemi.
- Usa: filetti di sezione colorati, emblemi e icone nel colore della sezione, date in evidenza, voce attiva, fasce tenui per separare le sezioni, al massimo un blocco pieno per schermata in indaco o verderame con testo `#F7F0E0` (7,3:1 e 7,5:1), per esempio la prossima celebrazione o il piè di pagina.
- Tinte tenui: fino al 12% sul foglio e fino all'**8% sul tavolo**. Al 12% sul tavolo il minio scende a 4,4:1.
- Il rosso continua a non riempire fasce o riquadri grandi, e il pulsante pieno resta uno per schermata.
- Il colore non è mai l'unico indizio: ci sono sempre testo, segno o icona.
- Controlla la scala di grigi: la pagina deve restare leggibile e gerarchica.

### D. Meno margini ai lati

- Larghezza massima per le pagine di consultazione: da 74rem a circa 90rem. I testi lunghi restano a 62–68 caratteri, con lo spazio libero usato per indice del giorno o informazioni collegate, non lasciato vuoto.
- Margini laterali complessivi (esterno più foglio), da verificare in `src/components/Pagina.tsx` e nelle singole pagine: 12–16px fino a 639px, 24px da 640px, 32px da 1024px, 40px al massimo oltre 1440px. Oggi arrivano a circa 24px, 56px e 88px.
- Su telefono il foglio va a tutta larghezza, senza bordo.
- Elimina i contenitori annidati che sommano padding. Il margine esterno da 72px del design system vale per il documento dell'app, non per il sito.
- Da 1024px usa due o tre colonne dove il contenuto lo consente (orari, eventi, home).
- Controlla a 360, 390, 768, 1024, 1440 e 1920px, anche con l'indice compatto e in arabo. Nessuno scorrimento orizzontale.

### E. Contrasto, colori e grandezza dei caratteri: minimo 4,6

È un requisito bloccante, da controllare **a ogni modifica** di colore, fondo, corpo o peso.

- **Tutto il testo almeno 4,6:1**, di qualsiasi grandezza. Non vale l'eccezione WCAG 3:1 per i testi grandi. Vale anche per segnaposto, testo disabilitato, hover, voce attiva, testo su tinte, sopra la trama, nelle email e nell'area admin.
- Non arrotondare: 4,56 non passa. Oggi il minio sui tratti pieni di `trama-margine` è proprio 4,56.
- Niente testo in ocra, in `bordo` o con opacità (`text-foreground/60` e simili: controlla il valore reale).
- Contorni di campi, icone informative e fuoco almeno 3:1. Questa soglia riguarda elementi non testuali.
- Nessun testo sotto i 15px. La barra in basso su telefono oggi usa 12–13px per far stare sei voci: proponimi come arrivare a 15px (per esempio meno voci) e aspetta la scelta.
- Aggiorna `scripts/contrast-check.mjs`: soglia 4,6 per tutte le coppie di testo (oggi 4,5), comprese le nuove tinte, i blocchi pieni e i colori risultanti dalle trasparenze. Lancia `npm run check:contrast` prima di ogni commit grafico.
- Controlla anche le pagine vere nel browser, in italiano e arabo: per ogni testo calcola colore, fondo effettivo e corpo. Riporta nel rapporto una tabella con le coppie, il rapporto, il corpo minimo e dove si usano.

## 3. Skill da installare e usare

Installale a livello di progetto o utente, e non includere i loro file nei commit. Leggi il `SKILL.md` di ognuna prima di usarla. Passa a ogni skill il brief del designer come vincolo. Se un'installazione fallisce, clona il repository fuori dal progetto e leggi i file da lì; se non riesci nemmeno così, dimmelo: non fingere di averla usata.

| Skill | Installazione | Come usarla qui |
|---|---|---|
| Impeccable (https://github.com/pbakaus/impeccable) | `npx impeccable install` | `audit`, `critique`, `harden`, `polish`, più `npx impeccable detect` su `src/` e sul sito avviato in locale. |
| Emil Kowalski (https://github.com/emilkowalski/skills) | `npx skills@latest add emilkowalski/skills` | `emil-design-eng`, `mobile-native`, `break-ui`, `fix-layout-shift`, `interrupt-ui`, `find-animation-opportunities`, `review-animations`. Ignora quelle per Swift ed Expo. |
| Unslop (https://github.com/heydamir/unslop) | `claude plugin install unslop --marketplace heydamir/unslop` | È quella di heydamir, non altre skill con lo stesso nome. Leggi anche `references/rtl.md` per l'arabo. Tieni token, caratteri e identità Saint Mark; impaginazione, densità, margini e uso del colore cambiano secondo il brief. |
| UI UX Pro Max (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `npm i -g ui-ux-pro-max-cli && uipro init --ai claude` | Solo per controlli di UX, accessibilità e buone pratiche Next.js. Non generare un nuovo design system, una nuova palette o nuovi font. |
| React Bits (https://github.com/DavidHDev/react-bits) | `npx skills add DavidHDev/react-bits` | Solo se un componente risolve un problema preciso trovato nell'analisi. Niente sfondi animati, shader, testi che si compongono, card che brillano. È lecito non usarne nessuno: in quel caso spiega perché. |

## 4. Fase 1: analisi

Avvia il sito in locale e guardalo davvero, con screenshot a 360, 390, 768 e 1440 px, in italiano e in arabo (RTL). Usa solo dati e database di prova (`scripts/e2e/test-env.mjs`), mai quelli di produzione, e non inviare email o notifiche reali.

Percorri questi compiti come un fedele, anche anziano, con il telefono:

1. trovare l'orario della prossima liturgia;
2. vedere il giorno copto e le letture, anche dopo il tramonto;
3. iscriversi a un evento, con errori nei campi, rete lenta e doppio tocco;
4. registrarsi, accedere, recuperare la password;
5. cambiare lingua senza perdere il punto in cui si è;
6. leggere una preghiera lunga;
7. installare la PWA, usarla offline, attivare le notifiche;
8. da amministratore, pubblicare un orario, un evento e un avviso.

Cerca in particolare:

- **Bug e falle:** errori in console, stati di caricamento, vuoto ed errore mancanti, dati lunghi o assenti che rompono il layout, permessi e validazione lato server delle API. `SECURITY-BUG-AUDIT.md` è datato: verifica ogni voce sul codice attuale prima di riportarla.
- **Aspetto da AI o piatto:** gerarchia tutta uguale, sezioni ripetute con lo stesso schema, testi generici o gonfiati, spaziature casuali, nessun momento che resti in mente.
- **Eccessi:** ornamenti o animazioni che distraggono dalla lettura e dalla preghiera.
- **Coerenza:** corpi fuori scala, colori scritti a mano, pagine rimaste con lo stile vecchio. Controlla anche le email in `src/lib/email/templates/`, dove `detect` segnala colori e raggi fuori dal design system.
- **Accessibilità:** contrasto di almeno 4,6:1, target di almeno 44 px, focus visibile, tastiera, `prefers-reduced-motion`, ingrandimento del testo al 200%.
- **Italiano e arabo:** testi mancanti o innaturali, direzione, numeri, punteggiatura mista.

Scrivi `docs/revisione/rapporto.md`: per ogni problema indica pagina e file, come riprodurlo, gravità (grave, medio, piccolo), skill o strumento che l'ha trovato e correzione proposta. Separa i fatti verificati dalle opinioni. Aggiungi al massimo 8 idee di nuove funzioni, ordinate per utilità ai fedeli, con lo sforzo stimato. I problemi di sicurezza sfruttabili non scriverli nel repository, che è pubblico: riferiscili solo a me in chat.

`detect` segnala indizi, non verdetti: controlla ogni segnalazione prima di correggerla.

## 5. Fase 2: correzioni

- **Subito, senza chiedere:** le cinque richieste del designer (punti A–E, sono già approvate), con l'aggiornamento di `DESIGN.md`; bug, errori di accessibilità, di layout, di testo e di RTL, e piccole incoerenze con `DESIGN.md`.
- **Prima chiedimi:** cambi di layout o di gerarchia che vanno oltre il brief, la barra in basso su telefono, nuove funzioni, nuove dipendenze. Mostrami rapporto, screenshot e la tua raccomandazione, poi fermati.

Per il brief del designer: applica i cambi prima a home, orari e calendario, salva gli screenshot prima e dopo in `docs/revisione/`, poi estendi a tutte le pagine.

Commit piccoli, uno per argomento, con messaggi in italiano. Per i bug di funzionamento aggiungi un test.

## 6. Limiti

- Non modificare la logica del calendario copto (`src/lib/calendario/`), i testi liturgici, i nomi dei mesi copti, il logo.
- Non inventare foto, orari, testimonianze, numeri o contenuti della chiesa. Se manca del materiale, chiedimelo.
- Non cancellare né migrare dati.
- Nelle API e nell'autenticazione correggi i difetti dimostrati, senza riscritture.
- Non saltare e non indebolire i test per farli passare.

## 7. Verifica e consegna

Esegui `npm run lint`, `npm run test`, `npm run check:contrast`, `npm run test:e2e:build`, `npm run test:e2e:seed` e `npm run test:e2e`. Annota i fallimenti già presenti prima delle tue modifiche, per distinguerli dai nuovi. Rifai gli screenshot e confronta prima e dopo.

Prima di consegnare, verifica una per una le richieste del designer e indica la prova:

- [ ] A. Uso di consultazione: prossima celebrazione e giorno copto visibili senza scorrere a 390×844.
- [ ] B. Trama più trasparente, assente dietro i dati.
- [ ] C. Palette usata con ruoli stabili, anche in arabo.
- [ ] D. Margini laterali ridotti, con le misure prima e dopo a 390, 1440 e 1920px.
- [ ] E. Nessun testo sotto 4,6:1 o sotto 15px (barra in basso: secondo la mia scelta), con la tabella dei contrasti.

Chiudi con un riassunto in italiano semplice: cosa hai corretto, cosa aspetta la mia decisione, cosa non hai potuto verificare e quali skill hai usato davvero.
