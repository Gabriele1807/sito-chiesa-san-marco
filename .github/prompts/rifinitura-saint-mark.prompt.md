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

**Se una skill contraddice `PRODUCT.md` o `DESIGN.md`, vincono i due documenti.** Se pensi che una regola del design system peggiori il sito, proponi la modifica nel rapporto e aspetta il mio sì.

## 3. Skill da installare e usare

Installale a livello di progetto o utente, e non includere i loro file nei commit. Leggi il `SKILL.md` di ognuna prima di usarla. Se un'installazione fallisce, clona il repository fuori dal progetto e leggi i file da lì; se non riesci nemmeno così, dimmelo: non fingere di averla usata.

| Skill | Installazione | Come usarla qui |
|---|---|---|
| Impeccable (https://github.com/pbakaus/impeccable) | `npx impeccable install` | `audit`, `critique`, `harden`, `polish`, più `npx impeccable detect` su `src/` e sul sito avviato in locale. |
| Emil Kowalski (https://github.com/emilkowalski/skills) | `npx skills@latest add emilkowalski/skills` | `emil-design-eng`, `mobile-native`, `break-ui`, `fix-layout-shift`, `interrupt-ui`, `find-animation-opportunities`, `review-animations`. Ignora quelle per Swift ed Expo. |
| Unslop (https://github.com/heydamir/unslop) | `claude plugin install unslop --marketplace heydamir/unslop` | È quella di heydamir, non altre skill con lo stesso nome. Leggi anche `references/rtl.md` per l'arabo. Modalità rifinitura: tieni palette, caratteri e identità Saint Mark. |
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
- **Accessibilità:** contrasto AA, target di almeno 44 px, focus visibile, tastiera, `prefers-reduced-motion`, ingrandimento del testo al 200%.
- **Italiano e arabo:** testi mancanti o innaturali, direzione, numeri, punteggiatura mista.

Scrivi `docs/revisione/rapporto.md`: per ogni problema indica pagina e file, come riprodurlo, gravità (grave, medio, piccolo), skill o strumento che l'ha trovato e correzione proposta. Separa i fatti verificati dalle opinioni. Aggiungi al massimo 8 idee di nuove funzioni, ordinate per utilità ai fedeli, con lo sforzo stimato. I problemi di sicurezza sfruttabili non scriverli nel repository, che è pubblico: riferiscili solo a me in chat.

`detect` segnala indizi, non verdetti: controlla ogni segnalazione prima di correggerla.

## 5. Fase 2: correzioni

- **Subito, senza chiedere:** bug, errori di accessibilità, di layout, di testo e di RTL, e piccole incoerenze con `DESIGN.md`.
- **Prima chiedimi:** cambi visibili di layout o di gerarchia, nuove funzioni, nuove dipendenze, modifiche a `DESIGN.md`. Mostrami rapporto, screenshot e la tua raccomandazione, poi fermati.

Commit piccoli, uno per argomento, con messaggi in italiano. Per i bug di funzionamento aggiungi un test.

## 6. Limiti

- Non modificare la logica del calendario copto (`src/lib/calendario/`), i testi liturgici, i nomi dei mesi copti, il logo.
- Non inventare foto, orari, testimonianze, numeri o contenuti della chiesa. Se manca del materiale, chiedimelo.
- Non cancellare né migrare dati.
- Nelle API e nell'autenticazione correggi i difetti dimostrati, senza riscritture.
- Non saltare e non indebolire i test per farli passare.

## 7. Verifica e consegna

Esegui `npm run lint`, `npm run test`, `npm run check:contrast`, `npm run test:e2e:build`, `npm run test:e2e:seed` e `npm run test:e2e`. Annota i fallimenti già presenti prima delle tue modifiche, per distinguerli dai nuovi. Rifai gli screenshot e confronta prima e dopo.

Chiudi con un riassunto in italiano semplice: cosa hai corretto, cosa aspetta la mia decisione, cosa non hai potuto verificare e quali skill hai usato davvero.
