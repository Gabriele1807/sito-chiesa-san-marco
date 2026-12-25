# Rapporto di revisione del sito

Branch `rifinitura-saint-mark`, partito da `grafica-saint-mark` (`e85e25e`). Data: 25 dicembre 2026.

Tutte le prove sono state fatte in locale, su un database di prova con contenuti fittizi. Nessuna email o notifica reale è stata inviata. Le foto «prima» e «dopo» sono nelle cartelle `prima/` e `dopo/`.

Le verifiche di sicurezza non sono in questo documento, perché il repository è pubblico.

## In breve

- Le cinque richieste del designer sono applicate a tutte le pagine pubbliche, in italiano e in arabo.
- 44 problemi trovati e corretti: 8 gravi, 23 medi, 13 piccoli. Altri 11 sono solo segnalati.
- Nessun testo sotto 4,6:1. Sotto i 15px restano solo le etichette della barra in basso su telefono, che aspettano una decisione.
- Test: 737 su 737 (prima 704), end-to-end 81 su 81, lint senza errori (prima 975).

## 1. Le richieste del designer

### A. Consultare, non solo leggere

A 390×844 la barra in basso comincia a 780px. Sopra quella linea ora ci sono, per intero (posizione del bordo inferiore di ogni testo, in px dall'alto):

| | Italiano | Arabo |
|---|---|---|
| Prossima celebrazione | 216 | 231 |
| Ora | 260 | 283 |
| «Tutti gli orari» | 381 | 469 |
| Giorno copto | 450 | 546 |
| Letture e calendario | 626 | 765 |

Prima, nello stesso spazio c'erano il logo, il titolo e due pulsanti: il giorno copto stava a circa 940px.

Prova: `dopo/home-it-390x844.webp`, `dopo/home-ar-390x844.webp`, confronto con `prima/home-it-390.webp`.

Due casi limite:

- con un **avviso urgente** in cima, in italiano resta tutto visibile. In arabo si vedono la celebrazione e la data copta, mentre i pulsanti delle letture finiscono sotto;
- alla **prima visita** l'avviso dei cookie copre il giorno copto finché non si sceglie. La prossima celebrazione resta visibile, perché l'avviso è stato abbassato.

### B. Trama più trasparente

Il tratto risulta `#D7C8A9` sul tavolo (opacità 45%) e `#ECE2CB` sul foglio (50%). L'opacità è scritta dentro i due SVG, non nel CSS, quindi non cambia la sovrapposizione di finestre, barra e indice. Sta solo nella fascia del titolo e sotto i testi da leggere. Le pagine con elenchi, orari, tabelle e moduli hanno il fondo liscio.

Prova: `prima/calendario-it-1440.webp` e `dopo/calendario-it-1440.webp`.

### C. Più colore, con ruoli stabili

| Colore | Dove |
|---|---|
| Indaco | orari, celebrazioni, video, contatti, collegamenti, piè di pagina |
| Verderame | eventi, iscrizioni, profilo, conferme |
| Minio | calendario, letture, feste, preghiere, azione principale |
| Ocra | losanghe e puntini, mai testo |

Il colore di una sezione è deciso in un solo punto (`src/lib/sezioni.ts`) e vale per indice, titolo, filetto, emblema e date, in entrambe le lingue. In scala di grigi la gerarchia resta: blocco pieno, tinta, foglio.

Prova: `dopo/home-it-1440.webp`, `dopo/home-ar-1440.webp`.

### D. Meno margini ai lati

Distanza tra il bordo dell'area della pagina e il primo testo, in px per lato. Tra parentesi la parte di larghezza usata.

| Pagina | 390 prima | 390 dopo | 1440 prima | 1440 dopo | 1920 prima | 1920 dopo |
|---|---|---|---|---|---|---|
| Home e orari | 19 (90%) | 16 (92%) | 97 (84%) | 32 (95%) | 337 (60%) | 40 (95%) |
| Calendario | 25 (87%) | 16 (92%) | 216 (64%) | 32 (95%) | 456 (46%) | 40 (95%) |
| Eventi | 25 (87%) | 16 (92%) | 89 (85%) | 32 (95%) | 305 (64%) | 40 (95%) |
| Letture | 25 (90%) | 16 (92%) | 216 (64%) | 32 (88%) | 456 (46%) | 40 (95%) |

Le pagine sono anche più corte: la home a 1440px passa da 3604 a circa 2590px, il calendario da 2755 a 1786px.

Controllate a 360, 390, 768, 1024, 1440 e 1920px, in italiano e in arabo, con indice esteso e compatto: nessuno scorrimento orizzontale.

### E. Contrasto e corpi

`npm run check:contrast` ora richiede 4,6:1, senza arrotondare, per 171 coppie: tinte, blocchi pieni, trama, email, admin e testi con trasparenza trovati nel codice. In più, ogni testo delle pagine vere è stato misurato nel browser, a 390, 768, 1024 e 1440px, in italiano e in arabo.

| Testo | Fondo | Rapporto | Corpo minimo (it / ar) | Dove |
|---|---|---|---|---|
| minio `#8A3423` | tavolo `#DCCEB1` | 5,20 (4,90 sui tratti della trama) | 17 / 22 | barra, indice |
| indaco `#33506E` | tavolo | 5,37 (5,06) | 17 / 22 | letture, schede |
| seppia `#5B4A36` | tavolo | 5,45 (5,14) | 15 / 19 | sottotitoli delle pagine |
| verderame `#35533F` | tavolo | 5,49 (5,17) | 17 / 22 | indice |
| minio | velo minio `#E6D4BF` | 5,60 | 17 / 22 | giorno copto, avvisi importanti |
| indaco | velo indaco `#DDD7C6` | 5,81 | 17 / 22 | prossima celebrazione negli orari |
| seppia | velo minio | 5,87 | 15 / 19 | giorno copto |
| verderame | velo verderame `#DDD7C2` | 5,92 | 15 / 19 | data degli eventi |
| minio | foglio, sui tratti della trama `#ECE2CB` | 6,29 | 15 / 19 | rubriche delle letture |
| minio | foglio `#F0E6D0` | 6,52 | 17 / 22 | titoli di sezione |
| indaco | foglio | 6,74 | 17 / 22 | collegamenti, ore |
| seppia | foglio | 6,84 | 15 / 19 | note |
| verderame | foglio | 6,88 | 17 / 22 | titoli degli eventi |
| su-minio `#F7F0E0` | minio | 7,12 | 17 / 22 | pulsante principale |
| su-minio | indaco | 7,36 | 15 / 19 | prossima celebrazione, piè di pagina |
| su-minio | verderame | 7,52 | 17 / 22 | prossimo evento |
| inchiostro `#2B2119` | tavolo | 10,12 | 17 / 22 | titoli, indice |
| inchiostro | foglio | 12,69 | 17 / 22 | testo |
| inchiostro | rialzo `#F7F0E0` | 13,86 | 17 / 22 | campi, pulsanti secondari |

- **Il valore più basso ammesso** è 4,66:1: minio sulla tinta all'8% del tavolo. È una coppia prevista dai token, oggi non usata.
- **Email:** minimo 6,52:1 e 15px. **Area admin:** nessun testo sotto 4,6:1 o sotto 15px (prima c'erano 2,52:1 e 12px).
- **Elementi non testuali:** contorno dei campi 4,12:1 sul foglio e 3,29:1 sul tavolo; fuoco almeno 5,06:1.
- **Barra in basso su telefono:** contrasto a posto (5,20:1 o più), ma corpo di 13px a 390px di larghezza e 12px sotto. Vedi la sezione 6.

## 2. Problemi corretti

Gravità: **grave** se blocca un compito o mostra un'informazione sbagliata; **medio** se lo rende difficile; **piccolo** se è un'incoerenza. Sono tutti fatti verificati, riprodotti nel browser o con un test.

### Orari, calendario e home

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| La prossima celebrazione poteva essere quella sbagliata: contava l'ordine di inserimento e «8.30» con il punto era ignorato. `src/lib/next-celebration.ts` | Due orari nello stesso giorno, inseriti al contrario | Grave | lettura del codice | Ordine per ora, punto accettato; test |
| L'ora era quella del dispositivo e il «giorno di oggi» quello del server, non di Milano. `next-celebration.ts`, `(main)/page.tsx` | Telefono con un altro fuso; home dopo mezzanotte | Grave | codice | Fuso `Europe/Rome`; test |
| Dopo il tramonto la home mostrava il giorno copto precedente, il calendario quello nuovo. `CalendarioHomeCard.tsx` | Aprire home e calendario alle 18 d'inverno | Grave | percorso 2 | Stessa regola nelle due pagine; la scheda dice «dal tramonto delle…» |
| Su telefono la risposta non si vedeva senza scorrere. `(main)/page.tsx` | Home a 390×844 | Medio | brief, `critique` | Copertina compatta, risposta in alto |
| Data copta tagliata a 768px. `CalendarioHomeCard.tsx` | Home a 768px | Medio | foto | Griglia rifatta |
| Colonna del calendario stretta, molto vuoto ai lati. `(main)/calendario/page.tsx` | Calendario a 1440px | Medio | brief | Due colonne |

### Eventi e iscrizioni

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| Eventi già passati in cima all'elenco, e ci si poteva iscrivere. `EventiList.tsx`, `src/lib/mongo/registrations.ts` | Un evento di ieri | Grave | percorso 3 | Elenco a parte, iscrizioni chiuse dal giorno dopo anche sul server; test |
| Scegliendo «famiglia», tornando indietro e scegliendo «per me», il modulo non si inviava e non diceva perché. `EventiList.tsx` | Percorso indicato | Grave | percorso 3 | Modulo riscritto in `eventi/ModuloIscrizione.tsx` |
| Doppio tocco: due invii. Rete lenta: nessun segno | Toccare due volte «Invia» con rete lenta | Medio | `break-ui` | Un solo invio, stato di attesa, limite di tempo, messaggio per ogni errore |
| La finestra non si chiudeva con Esc, la pagina sotto scorreva, il pulsante di chiusura non aveva nome | Aprire l'iscrizione e usare la tastiera | Medio | `audit` | Un solo componente `Finestra.tsx` |
| Testi e date in italiano nella pagina araba | `/eventi` e `/iscrizioni` in arabo | Medio | foto | Traduzioni e date nella lingua della pagina |
| In arabo «Ruolo» in famiglia era tradotto «mestiere» | Iscrizione di famiglia in arabo | Medio | rilettura | «صلة القرابة» (parentela) |
| Nel PDF delle iscrizioni: ore in fuso UTC, ora inventata quando mancava, intestazione a circa 2:1. `api/admin/iscrizioni/export` | Esportare un evento | Medio | codice, misura | Ora di Milano, colori della palette; test |

### Accesso, registrazione e profilo

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| La registrazione rifiutava la password senza dire tutte le regole; segnava «Nome» come errato anche se compilato. `RegisterModal.tsx` | Password senza minuscole | Grave | percorso 4 | Regole tutte visibili, errore sotto al campo giusto |
| Etichette non collegate ai campi, occhio della password irraggiungibile da tastiera | Tab nel modulo | Medio | `audit` | `moduli/Campo.tsx` |
| Dati di tipo sbagliato davano un errore del server (500). `api/auth/*` | Inviare un numero al posto del testo | Medio | prova delle API | Risposta 400 con il motivo; test |
| Il messaggio «password cambiata» spariva subito. `(main)/profilo/page.tsx` | Cambiare password | Medio | percorso 4 | Il messaggio resta |
| All'apertura del profilo compariva per un attimo l'invito ad accedere | Ricaricare il profilo | Piccolo | `fix-layout-shift` | Stato di attesa |
| Errori del server in italiano nel profilo arabo | Email già usata, in arabo | Medio | foto | Messaggi tradotti |

### Lettura e lingue

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| Una preghiera in arabo, aperta dal sito in italiano, aveva il corpo dell'italiano. `PreghieraExpand.tsx`, `globals.css` | Aprire un testo arabo in italiano | Medio | percorso 6 | Il corpo segue la lingua del testo: 32/48; test |
| Il pulsante diceva «Leggi» anche a testo aperto e in fondo non si poteva chiudere | Preghiera lunga su telefono | Medio | percorso 6 | «Chiudi il testo» in alto e in fondo |
| Numeri di versetto a 11,8px | Letture su telefono | Medio | misura | 15px |
| Cifre di due sistemi nella stessa schermata araba, freccia nel verso sbagliato. `AvvisiHomeSection.tsx` | Home in arabo con più di tre avvisi | Piccolo | ricerca automatica | Cifre della pagina, freccia specchiata |
| «Chi siamo» mostrava gli apici inversi del codice; le pagine legali la data «2026-12-06» | Aprire le pagine | Piccolo | foto | Testo e date corretti |
| Virgole latine nelle email in arabo | Conferma di iscrizione in arabo | Piccolo | `references/rtl.md` | Virgola araba |

### Errori, attesa e uso senza rete

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| Pagina non trovata in inglese, senza menu; nessuna pagina di errore | Indirizzo inesistente | Medio | `harden` | `not-found.tsx`, `error.tsx`, `loading.tsx` nelle due lingue |
| Senza rete si apriva solo la home. `public/sw.js` | App installata, modalità aereo | Grave | percorso 7 | Calendario, letture e preghiere salvati; un giorno mai aperto non mostra quello di un altro; test |
| Icona rotta nella pagina senza rete | Come sopra | Piccolo | percorso 7 | Icona salvata all'installazione |
| L'avviso «copia salvata» copriva il titolo. `AvvisoOffline.tsx` | Come sopra | Piccolo | foto | In cima, nel flusso della pagina |

### Accessibilità e aspetto

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| Con il testo del browser al 200% parole tagliate e sovrapposte | Carattere a 32px su telefono | Medio | `audit` | Una colonna, barre che crescono, ornamenti che cedono il posto |
| Con Tab l'elemento a fuoco finiva sotto la barra in basso | Tab nella home su telefono | Medio | tastiera | Margine di scorrimento |
| Scorrimento animato anche con «riduci movimento» | `prefers-reduced-motion` | Piccolo | `review-animations` | Lo decide il CSS |
| Comandi sotto i 44px (logo, lingua, chiusure, collegamenti) | Misura a 390px | Medio | `mobile-native` | Almeno 44px |
| Parole spezzate nel piè di pagina a 1024px e nella home a 1280px | Finestra a 1024px | Piccolo | foto | Colonne riviste |
| «Accedi» e «Registrati» con la stessa icona; croce di pagina attiva su un comando. `SidebarDock.tsx` | Indice compatto | Piccolo | foto | Icone diverse, croce solo sulla pagina |
| Avviso dei cookie molto alto su telefono: copriva la prossima celebrazione | Prima visita a 390px | Medio | foto | Abbassato; «Rifiuta» e «Accetta» con lo stesso peso |
| Nella barra compariva «Home» nelle pagine di servizio; parole da addetti («Dock compatto», «Utility», «Step 1 di 2») | Password dimenticata; menu | Piccolo | `unslop` | Titoli giusti, parole comuni |
| Email con colori e raggi fuori dal design system. `src/lib/email/templates/` | Anteprima delle email | Piccolo | `detect` | Palette unica in `src/lib/email/palette.ts` |

### Area admin

| Problema | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|
| Schede della pagina iniziale tagliate a destra su telefono | Admin a 390px | Medio | percorso 8 | Una colonna |
| Si poteva salvare un evento che finisce prima di cominciare; l'errore non diceva il motivo. `content-validation.ts` | Date invertite | Grave | percorso 8 | Rifiutato, con il motivo; test |
| Testi a 2,52:1, segnaposto a 3,42:1, corpi da 12 e 14px | Statistiche, moduli | Medio | misura | Tutto sopra 4,6:1 e 15px |
| 70 etichette non collegate ai campi | Lettore di schermo | Medio | `audit` | Collegate |

### Strumenti

| Problema | Gravità | Correzione |
|---|---|---|
| `npm run lint` falliva con 975 errori, quasi tutti in cartelle generate | Piccolo | Cartelle escluse, errori veri corretti |
| Carattere invisibile (BOM) ripetuto all'inizio della home | Piccolo | Tolto |

## 3. Segnalati, non corretti

Fatti verificati:

1. **Contenuti nuovi in ritardo di una visita.** Dopo che un amministratore pubblica, il primo visitatore vede ancora la versione vecchia, il secondo quella nuova. È una scelta del codice (`revalidateTag(tag, "max")`), fissata da un test. Vedi la sezione 6.
2. **Telefono e orari della segreteria sembrano provvisori:** «+39 02 1234 5678» in `src/messages/`. Il numero non compare nella pagina Contatti.
3. **I nomi in arabo nel PDF delle iscrizioni diventano «?».** Il PDF lo dice in una nota. Serve un carattere arabo incorporato.
4. **`/icone/…` e `/libreria/…` inesistenti** mostrano la pagina giusta ma rispondono 200, con `noindex`.
5. **Pagine legali in arabo:** cifre occidentali nel testo, mentre le date accanto usano quelle arabe.
6. **Le categorie delle preghiere scritte dall'admin** compaiono in italiano anche in arabo: manca un campo per la traduzione.
7. **L'email della newsletter** non è mai stata completata.
8. **File non usati**, non cancellati: `PreghiereTabs.tsx`, `QuickAccessCard.tsx`, `RestrictedSection.tsx`, `GuestGate.tsx`, `AdminGate.tsx`; in `public/`: `next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`.

Opinioni, da far valutare a chi conosce la lingua o la comunità:

9. **Nomi in arabo:** la chiesa è «كنيسة مار مرقس» nelle email e «كنيسة القديس مرقس الرسول» nel sito. «Cognome» è «الكنية», in Egitto è più comune «اللقب». «القداس القادم» (la prossima messa) sta stretto a un incontro dei giovani.
10. **«Chi siamo»** parla di sé più che della comunità («le informazioni di questa pagina sono state riallineate ai riferimenti ufficiali…»). Un testo scritto dalla chiesa varrebbe di più.
11. **«Eventi» chiede l'accesso anche solo per guardare.** In home gli stessi titoli si vedono senza accesso.

## 4. Conflitti tra le regole, e come sono stati risolti

| Conflitto | Scelta |
|---|---|
| Brief: consultare. `DESIGN.md`: il libro aperto, titoli centrati, foglio incorniciato ovunque | Vale il brief. Il libro resta in letture e preghiere; `DESIGN.md` riscritto |
| Design system: margine esterno di 72px. Brief: meno margini | 16, 24, 32, 40px |
| Larghezza proposta di 90rem: a 1920px restavano 120px vuoti per lato | 100rem, per rispettare i 40px |
| Design system: «i comandi sembrano testo» | Contorno, fondo o sottolineatura sempre visibili |
| `PRODUCT.md`: contrasto AA. Brief: 4,6 | 4,6, anche per i testi grandi |
| Email: «Conferma» era in minio; il verderame è il colore delle conferme | Il minio resta per l'azione principale |
| UI UX Pro Max e Unslop propongono palette e caratteri nuovi | Ignorati: identità Saint Mark |
| `detect` segnala 12 e 13px nella barra in basso e due colori dell'admin | La barra aspetta una decisione; i due colori sono dell'admin e corretti lì |

## 5. Verifiche

| Controllo | Prima delle modifiche | Dopo |
|---|---|---|
| `npm run lint` | fallito, 975 errori | 0 errori, 27 avvisi |
| `npm run test` | 704 su 704 | 737 su 737 |
| `npm run check:contrast` | a posto, soglia 4,5 | 171 coppie, soglia 4,6 |
| `npm run test:e2e` | 81 su 81 | 81 su 81 |
| `impeccable detect` su `src/` | 76 segnalazioni | 5, tutte controllate |

Nessun test è stato tolto o allentato. Due sono stati adattati: `e2e/calendario.spec.ts` cerca «Scegli il giorno» al posto di «Manuale», perché l'etichetta è cambiata; `registrations-capacity.test.ts` fissa la data di oggi, perché ora le iscrizioni si chiudono.

### Non verificato

- **Notifiche push:** l'arrivo vero sul telefono. Servono le chiavi del servizio e un dispositivo reale.
- **App su iPhone e Android veri:** provata solo in Chromium, con schermo da telefono e service worker attivo.
- **Accesso con Google e Facebook:** servono gli account reali.
- **Email nei programmi di posta** (Gmail, Outlook): viste solo nel browser.
- **Lettori di schermo:** controllati struttura, nomi e ordine del fuoco, non l'ascolto.

### Strumenti usati davvero

- **Impeccable:** letti `audit`, `harden`, `polish` e la prima parte di `critique`; `detect` lanciato su `src/` e sul sito. `critique` prevede due revisori separati: qui l'ha svolta una sola persona, quindi vale meno di quanto previsto dalla skill.
- **Emil Kowalski:** `emil-design-eng`, `mobile-native`, `break-ui`, `fix-layout-shift`, `interrupt-ui`, `review-animations`; `find-animation-opportunities` solo in parte.
- **Unslop:** guida principale, `references/rtl.md`, parte dell'elenco dei segnali.
- **UI UX Pro Max:** solo una parte, per controlli di accessibilità.
- **React Bits:** letta la guida, nessun componente usato. I problemi trovati erano di gerarchia, dati e moduli; le finestre e gli elenchi del browser bastano, senza nuove dipendenze.

## 6. Da decidere

1. **Barra in basso su telefono.** Sei voci non stanno a 15px. Proposta: cinque voci, cioè Home, Orari, Calendario, Eventi, Menu. Le preghiere restano nel menu e nella home.
2. **Contenuti nuovi subito visibili.** Proposta: aggiornamento immediato almeno per orari, avvisi ed eventi. Il primo visitatore aspetta un attimo in più.
3. **Eventi visibili a tutti,** con l'accesso richiesto solo per iscriversi.
4. **Telefono, orari della segreteria e testo di «Chi siamo»:** servono quelli veri.
5. **File non usati:** si possono cancellare?

## 7. Idee per nuove funzioni

In ordine di utilità per i fedeli. Lo sforzo è relativo: piccolo, medio, grande.

| # | Idea | Perché | Sforzo |
|---|---|---|---|
| 1 | **Orari speciali per data** (feste, digiuni, cambi) che sostituiscono quelli della settimana | Oggi un cambio si comunica solo con un avviso e la prossima celebrazione resta quella solita | Medio |
| 2 | **Aggiungi al calendario** per celebrazioni ed eventi (file `.ics`) | Il promemoria finisce nel telefono, senza notifiche da attivare | Piccolo |
| 3 | **«In corso adesso»** nella prossima celebrazione, con il collegamento alla diretta | Chi arriva tardi o è malato lo capisce subito | Piccolo |
| 4 | **Annullare un'iscrizione** dalla propria pagina | Libera i posti senza telefonare | Medio |
| 5 | **Condividere** un evento o le letture del giorno | Le famiglie si scrivono già in chat | Piccolo |
| 6 | **Promemoria della liturgia** via notifica, la sera prima | Utile nei digiuni e nelle feste | Medio |
| 7 | **Segnalibro nelle preghiere,** per riprendere da dove si era | L'Agpeya si legge più volte al giorno | Piccolo |
| 8 | **Traduzione dei contenuti** nel pannello: un campo arabo per celebrazioni, eventi e categorie | Oggi in arabo i nomi restano in italiano | Grande |
