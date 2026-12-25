# Rapporto di revisione del sito

Branch `rifinitura-saint-mark`, partito da `grafica-saint-mark` (`e85e25e`). Data: 25 dicembre 2026.

Tutte le prove sono state fatte in locale, su un database di prova con contenuti fittizi. Nessuna email o notifica reale è stata inviata. Le foto «prima» e «dopo» sono nelle cartelle `prima/` e `dopo/`.

Il repository è pubblico: la sicurezza si tratta a parte, qui non se ne parla.

## In breve

- Le cinque richieste del designer sono applicate a tutte le pagine pubbliche, in italiano e in arabo.
- 45 problemi trovati e corretti: 8 gravi, 23 medi, 14 piccoli. Altri 11 sono solo segnalati.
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

`npm run check:contrast` ora richiede 4,6:1, senza arrotondare, per 174 coppie: tinte, blocchi pieni, trama, email, admin e testi con trasparenza trovati nel codice.

In più, ogni testo è stato misurato nel browser, in italiano e in arabo:

- tutte le pagine pubbliche a 390, 768, 1024 e 1440px;
- 126 stati a 390 e 1440px: avviso dei cookie, avviso urgente, accesso, registrazione e iscrizione con errori, in attesa, senza rete e rifiutati, moduli del profilo, menu aperto, pagina senza rete, passaggio del mouse e pressione su ogni comando di sei pagine.

**Il valore più basso misurato è 5,20:1.** Il corpo minimo in arabo è più basso quando una parola è in caratteri latini (17,6px accanto a 22px di arabo, la stessa altezza apparente).

| Testo | Fondo | Rapporto | Corpo minimo (it / ar, px) | Dove si usa |
|---|---|---|---|---|
| minio `#8A3423` | tavolo `#DCCEB1` | 5,20 | 17 / 17,6 | barra, indice |
| indaco `#33506E` | tavolo | 5,37 | 17 / 22 | letture, schede |
| seppia `#5B4A36` | tavolo | 5,45 | 15 / 17,6 | sottotitoli delle pagine |
| minio | velo minio `#E6D4BF` | 5,60 | 17 / 22 | giorno copto, avviso importante |
| minio | foglio scuro `#E3D6BA` | 5,62 | 17 / 22 | comando premuto |
| seppia | velo errore `#E6D1C0` | 5,75 | 15 / 17,6 | avviso urgente |
| indaco | velo verderame `#DDD7C2` | 5,80 | 17 / 22 | iscrizione, profilo |
| indaco | velo indaco `#DDD7C6` | 5,81 | 17 / 22 | ora della prossima celebrazione |
| seppia | velo minio | 5,87 | 15 / 19 | giorno copto |
| verderame `#35533F` | velo verderame | 5,92 | 15 / 19 | data degli eventi, esiti positivi |
| minio | foglio tenue `#E9DDC3` | 6,01 | 17 / 22 | comando sotto il mouse |
| indaco | foglio tenue | 6,21 | 17 / 22 | contatti, schede |
| errore `#8C1533` | velo errore | 6,28 | 17 / 22 | messaggi di errore |
| minio | foglio sulla trama `#ECE2CB` | 6,28 | 15 / 19,8 | rubriche delle letture |
| indaco | foglio sulla trama | 6,49 | 17 / 22 | letture |
| minio | foglio `#F0E6D0` | 6,52 | 17 / 22 | titoli di sezione |
| seppia | foglio sulla trama | 6,58 | 15 / 19 | letture, pagine legali |
| indaco | foglio | 6,74 | 17 / 22 | collegamenti, ore |
| seppia | foglio | 6,84 | 15 / 15,2 | note, segnaposto |
| verderame | foglio | 6,88 | 15 / 19 | titoli degli eventi |
| minio | rialzo `#F7F0E0` | 7,12 | 17 / 22 | voce attiva |
| su-minio `#F7F0E0` | minio | 7,12 | 17 / 22 | pulsante principale |
| su-minio | indaco | 7,36 | 15 / 17,6 | prossima celebrazione, piè di pagina |
| indaco | rialzo | 7,36 | 17 / 22 | collegamenti negli avvisi |
| errore | foglio | 7,46 | 17 / 22 | errore sotto al campo |
| seppia | rialzo | 7,47 | 15 / 19 | date degli avvisi |
| verderame | rialzo | 7,52 | 17 / 22 | voce attiva di Eventi |
| su-minio | verderame | 7,52 | 17 / 17,6 | prossimo evento |
| su-minio | minio sotto il mouse `#742A1B` / premuto `#5F2115` | 8,85 / 10,79 | 17 / 22 | pulsante principale |
| inchiostro `#2B2119` | tavolo | 10,12 | 15 / 17,6 | titoli, indice |
| inchiostro | veli e foglio tenue | da 10,68 a 11,69 | 17 / 17,6 | testi nei riquadri |
| inchiostro | foglio, anche sulla trama | da 12,22 a 12,69 | 17 / 17,6 | testo |
| inchiostro | rialzo | 13,86 | 15 / 17,6 | campi, pulsanti secondari |
| su-minio | inchiostro | 13,86 | 15 / 19 | iniziali dell'utente |

Coppie calcolate dallo script, perché il browser non le distingue dal fondo pieno:

- **testo sui tratti della trama del tavolo** `#D7C8A9`: minio 4,90, indaco 5,06, seppia 5,14, verderame 5,17, inchiostro 9,54;
- **minio sulla tinta all'8% del tavolo:** 4,66, il valore più basso ammesso. È prevista dai token, oggi non usata;
- **email:** minimo 6,52:1 e 15px;
- **area admin:** misurata nel browser prima dell'ultimo ritocco grafico, che non la riguarda: nessun testo sotto 4,6:1 o sotto 15px (prima c'erano 2,52:1 e 12px);
- **elementi non testuali:** contorno dei campi 4,12:1 sul foglio e 3,29:1 sul tavolo, fuoco almeno 5,06:1.

**Barra in basso su telefono:** contrasto a posto (5,20:1 o più), ma corpo di 13px a 390px di larghezza e 12px sotto. Vedi la sezione 6.

## 2. Problemi corretti

Gravità: **grave** se blocca un compito o mostra un'informazione sbagliata; **medio** se lo rende difficile; **piccolo** se è un'incoerenza. Sono tutti fatti verificati, riprodotti nel browser, con un test o con una chiamata alle API. I «percorsi» sono gli otto compiti da fedele indicati nella richiesta.

### Orari, calendario e home

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| La prossima celebrazione poteva essere quella sbagliata: contava l'ordine di inserimento, e «8.30» con il punto era ignorato | Home; `src/lib/next-celebration.ts` | Due orari nello stesso giorno, inseriti al contrario | Grave | lettura del codice | Ordine per ora, punto accettato; test |
| L'ora era quella del dispositivo e il «giorno di oggi» quello del server, non di Milano | Home; `src/lib/next-celebration.ts`, `src/app/(main)/page.tsx` | Telefono con un altro fuso; home dopo mezzanotte | Grave | lettura del codice | Fuso `Europe/Rome`; test |
| Dopo il tramonto la home mostrava il giorno copto precedente, il calendario quello nuovo | Home; `src/components/calendario/CalendarioHomeCard.tsx` | Aprire home e calendario alle 18 d'inverno | Grave | percorso 2 | Stessa regola nelle due pagine; la scheda dice «dal tramonto delle…» |
| Su telefono la risposta non si vedeva senza scorrere | Home; `src/app/(main)/page.tsx` | Home a 390×844 | Medio | brief, `critique` | Copertina compatta, risposta in alto |
| Data copta tagliata | Home; `src/components/calendario/CalendarioHomeCard.tsx` | Home a 768px | Medio | foto | Griglia rifatta |
| Colonna stretta, molto vuoto ai lati | Calendario; `src/app/(main)/calendario/page.tsx` | Calendario a 1440px | Medio | brief | Due colonne |

### Eventi e iscrizioni

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| Eventi già passati in cima all'elenco, e ci si poteva iscrivere | Eventi; `src/components/EventiList.tsx`, `src/lib/mongo/registrations.ts` | Un evento di ieri | Grave | percorso 3 | Elenco a parte; iscrizioni chiuse dal giorno dopo, anche sul server; test |
| Il modulo non si inviava e non diceva perché | Eventi; `src/components/eventi/ModuloIscrizione.tsx` (prima in `src/components/EventiList.tsx`) | Scegliere «famiglia», tornare indietro, scegliere «per me», inviare | Grave | percorso 3 | Modulo riscritto |
| Doppio tocco: due invii. Rete lenta: nessun segno | Eventi; `src/components/eventi/ModuloIscrizione.tsx` | Toccare due volte «Invia» con la rete lenta | Medio | `break-ui` | Un solo invio, stato di attesa, limite di tempo, un messaggio per ogni errore |
| La finestra non si chiudeva con Esc, la pagina sotto scorreva, il pulsante di chiusura non aveva nome | Eventi, accesso, registrazione; `src/components/Finestra.tsx` | Aprire l'iscrizione e usare la tastiera | Medio | `audit` | Un solo componente per tutte le finestre |
| Testi e date in italiano nella pagina araba | Eventi e Le mie iscrizioni; `src/components/EventiList.tsx`, `src/components/eventi/Iscrizioni.tsx` | Le due pagine in arabo | Medio | foto | Traduzioni e date nella lingua della pagina |
| In arabo «Ruolo» in famiglia era tradotto «mestiere» | Eventi; `src/messages/ar.json` | Iscrizione di famiglia in arabo | Medio | rilettura | «صلة القرابة» (parentela) |
| PDF delle iscrizioni: ore in fuso UTC, ora inventata quando mancava, intestazione a circa 2:1 | Admin; `src/app/api/admin/iscrizioni/export/route.ts` | Esportare un evento | Medio | lettura del codice, misura | Ora di Milano, colori della palette; test |

### Accesso, registrazione e profilo

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| La password era rifiutata senza dire tutte le regole; «Nome» segnato errato anche se compilato | Registrazione; `src/components/auth/RegisterModal.tsx` | Password senza minuscole | Grave | percorso 4 | Regole tutte visibili, errore sotto al campo giusto |
| Etichette non collegate ai campi, occhio della password irraggiungibile da tastiera | Accesso e registrazione; `src/components/moduli/Campo.tsx` | Tab nel modulo | Medio | `audit` | Un solo componente per i campi |
| Dati di tipo sbagliato davano un errore del server (500) | `src/app/api/auth/register/route.ts`, `src/app/api/auth/update-profile/route.ts`, `src/app/api/auth/change-password/route.ts` | Inviare un numero al posto del testo | Medio | prova delle API | Risposta 400 con il motivo; test |
| Il messaggio «password cambiata» spariva subito | Profilo; `src/app/(main)/profilo/page.tsx` | Cambiare password | Medio | percorso 4 | Il messaggio resta |
| Per un attimo compariva l'invito ad accedere | Profilo; `src/app/(main)/profilo/page.tsx` | Ricaricare il profilo da utente | Piccolo | `fix-layout-shift` | Stato di attesa |
| Errori del server in italiano | Profilo in arabo; `src/app/(main)/profilo/page.tsx` | Scrivere un'email già usata | Medio | foto | Messaggi tradotti |

### Lettura e lingue

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| Una preghiera in arabo, aperta dal sito in italiano, aveva il corpo dell'italiano | Preghiere, scheda di un'icona; `src/components/PreghieraExpand.tsx`, `src/lib/lingua-testo.ts` | Aprire un testo arabo con il sito in italiano | Medio | percorso 6 | Il corpo segue la lingua del testo: 32/48; test |
| Il pulsante diceva «Leggi» anche a testo aperto, e dal fondo non si poteva chiudere | Preghiere; `src/components/PreghieraExpand.tsx` | Preghiera lunga su telefono | Medio | percorso 6 | «Chiudi il testo» in alto e in fondo |
| Numeri di versetto a 11,8px | Letture; `src/components/letture/TestoLettura.tsx` | Letture a 390px | Medio | misura | 15px |
| Cifre di due sistemi nella stessa schermata, freccia nel verso sbagliato | Home in arabo; `src/components/avvisi/AvvisiHomeSection.tsx`, `src/components/avvisi/AvvisoItem.tsx` | Più di tre avvisi attivi | Piccolo | ricerca automatica | Cifre della pagina, freccia specchiata |
| Apici inversi del codice nel testo; data scritta «2026-12-06» | Chi siamo, pagine legali; `src/app/(main)/chi-siamo/page.tsx`, `src/components/legal/LegalDocument.tsx` | Aprire le pagine | Piccolo | foto | Testo e date corretti |
| Virgole latine in arabo | Email; `src/lib/email/templates/booking-confirmation.ts` | Conferma di iscrizione in arabo | Piccolo | `references/rtl.md` | Virgola araba |

### Errori, attesa e uso senza rete

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| Pagina non trovata in inglese, senza menu; nessuna pagina di errore | `src/app/(main)/not-found.tsx`, `src/app/(main)/error.tsx`, `src/app/(main)/loading.tsx` | Un indirizzo inesistente | Medio | `harden` | Tre pagine nuove, nelle due lingue |
| Senza rete si apriva solo la home | Calendario, letture, preghiere; `public/sw.js` | App installata, modalità aereo | Grave | percorso 7 | Pagine salvate; un giorno mai aperto non mostra quello di un altro; test |
| Icona rotta | Pagina senza rete; `public/offline.html`, `public/sw.js` | Come sopra | Piccolo | percorso 7 | Icona salvata all'installazione; test |
| L'avviso «copia salvata» copriva il titolo | Tutte; `src/components/pwa/AvvisoOffline.tsx` | Come sopra | Piccolo | foto | In cima, nel flusso della pagina |

### Accessibilità e aspetto

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| Con il testo del browser al 200% parole tagliate e sovrapposte | Tutte; `src/app/globals.css` | Carattere del browser a 32px, schermo da 390px | Medio | `audit` | Una colonna, barre che crescono, ornamenti che cedono il posto |
| L'elemento a fuoco finiva sotto la barra in basso | Tutte; `src/app/globals.css` | Tab nella home a 390px | Medio | tastiera | Margine di scorrimento |
| Scorrimento animato anche con «riduci movimento» | Home, calendario, profilo; `src/components/HashLink.tsx`, `src/components/calendario/CalendarioCopto.tsx` | Attivare `prefers-reduced-motion` e toccare «Tutti gli orari» | Piccolo | `review-animations` | Lo decide il CSS |
| Comandi sotto i 44px: logo, lingua, chiusure, collegamenti | Tutte; `src/components/Navbar.tsx`, `src/components/LanguageSwitcher.tsx`, `src/components/consent/CookieBanner.tsx` | Misura a 390px | Medio | `mobile-native` | Almeno 44px |
| Avviso urgente con una tinta al 10% sul tavolo (4,61:1) | Letture; `src/components/avvisi/UrgentAvvisiBanner.tsx` | Avviso urgente attivo, pagina Letture | Piccolo | misura degli stati | Tinte piene per i riquadri di stato: 5,75:1 |
| Parole spezzate nel piè di pagina e nei collegamenti della home | Tutte; `src/components/Footer.tsx`, `src/components/CategorieHome.tsx` | Finestra a 1024px e a 1280px | Piccolo | foto | Colonne riviste |
| «Accedi» e «Registrati» con la stessa icona; croce di pagina attiva su un comando | Indice compatto; `src/components/sidebar/SidebarDock.tsx`, `src/components/sidebar/nav-config.ts` | «Riduci il menu» a 1440px | Piccolo | foto | Icone diverse, croce solo sulla pagina |
| L'avviso dei cookie copriva la prossima celebrazione | Home; `src/components/consent/CookieBanner.tsx` | Prima visita a 390px | Medio | foto | Abbassato; «Rifiuta» e «Accetta» con lo stesso peso |
| Nella barra compariva «Home» nelle pagine di servizio; parole da addetti («Dock compatto», «Utility», «Step 1 di 2») | Password dimenticata, menu; `src/components/TopbarTitle.tsx`, `src/messages/it.json` | Aprire le pagine e il menu | Piccolo | `unslop` | Titoli giusti, parole comuni |
| Colori e raggi fuori dal design system | Email; `src/lib/email/templates/layout.ts`, `src/lib/email/palette.ts` | Anteprima di un'email | Piccolo | `detect` | Una sola palette, controllata dallo script del contrasto |

### Area admin

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| Schede tagliate a destra | Pagina iniziale; `src/app/admin/(dashboard)/page.tsx` | Admin a 390px | Medio | percorso 8 | Una colonna |
| Si poteva salvare un evento che finisce prima di cominciare; l'errore non diceva il motivo | Eventi; `src/lib/admin/content-validation.ts`, `src/app/admin/(dashboard)/eventi/page.tsx` | Date invertite | Grave | percorso 8 | Rifiutato, con il motivo; test |
| Testi a 2,52:1, segnaposto a 3,42:1, corpi da 12 e 14px | Tutte; `src/app/globals.css`, `src/app/admin/(dashboard)/statistiche/page.tsx` | Aprire Statistiche o un modulo | Medio | misura | Tutto sopra 4,6:1 e 15px |
| 70 etichette non collegate ai campi | Tutti i moduli, per esempio `src/app/admin/(dashboard)/orari/page.tsx`, `src/app/admin/(dashboard)/utenti/page.tsx` | Lettore di schermo, o clic sull'etichetta | Medio | `audit` | Collegate |

### Strumenti

| Problema | Pagina e file | Come riprodurlo | Gravità | Trovato con | Correzione |
|---|---|---|---|---|---|
| `npm run lint` falliva con 975 errori, quasi tutti in cartelle generate | `eslint.config.mjs` | `npm run lint` | Piccolo | lint | Cartelle escluse, errori veri corretti |
| Carattere invisibile (BOM) ripetuto 18 volte a inizio file | `src/app/(main)/page.tsx` | Aprire il file in esadecimale | Piccolo | lettura del codice | Tolto |

## 3. Segnalati, non corretti

### Fatti verificati

| # | Fatto | Pagina e file | Come riprodurlo | Gravità | Trovato con | Proposta |
|---|---|---|---|---|---|---|
| 1 | **Contenuti nuovi in ritardo di una visita.** Il primo visitatore vede ancora la versione vecchia. È una scelta del codice, fissata da un test | Orari, eventi, avvisi; `revalidateTag(tag, "max")` nelle rotte admin | Pubblicare un avviso e aprire la home due volte | Medio | percorso 8 | Vedi la sezione 6 |
| 2 | **Telefono e orari della segreteria sembrano provvisori** («+39 02 1234 5678»); il numero non compare in Contatti | Piè di pagina; `src/messages/it.json` | Aprire una pagina qualsiasi | Medio | rilettura | Servono i dati veri |
| 3 | **I nomi in arabo diventano «?»**; il PDF lo dice in una nota | `src/app/api/admin/iscrizioni/export/route.ts` | Esportare un evento con un nome in arabo | Medio | prova del PDF | Incorporare un carattere arabo |
| 4 | **Una scheda inesistente risponde 200** invece di 404. La pagina mostrata è giusta e ha `noindex` | `src/app/(main)/icone/[slug]/page.tsx`, `src/app/(main)/libreria/[slug]/page.tsx` | `/icone/inesistente` | Piccolo | prova delle pagine | Da valutare: dipende dal caricamento progressivo |
| 5 | **Cifre occidentali nelle pagine legali in arabo,** mentre le date accanto sono in cifre arabe | `src/components/legal/LegalDocument.tsx` | Privacy in arabo | Piccolo | ricerca automatica | Decidere un solo sistema, con chi conosce la lingua |
| 6 | **Le categorie delle preghiere** scritte dall'admin restano in italiano anche in arabo | `src/app/(main)/preghiere/page.tsx` | Preghiere in arabo | Piccolo | foto | Un campo per la traduzione (idea 8) |
| 7 | **L'email della newsletter** non è mai stata completata | `src/lib/email/templates` | Leggere il file | Piccolo | lettura del codice | Completarla o toglierla |
| 8 | **File non usati,** non cancellati | `src/components/PreghiereTabs.tsx`, `src/components/QuickAccessCard.tsx`, `src/components/auth/RestrictedSection.tsx`, `src/components/auth/GuestGate.tsx`, `src/components/auth/AdminGate.tsx`, `public/next.svg`, `public/vercel.svg`, `public/file.svg`, `public/globe.svg`, `public/window.svg` | Cercarne il nome nel codice | Piccolo | ricerca nel codice | Cancellarli, se confermi |

### Opinioni

Da far valutare a chi conosce la lingua o la comunità.

9. **Nomi in arabo** (`src/messages/ar.json`, email). La chiesa è «كنيسة مار مرقس» nelle email e «كنيسة القديس مرقس الرسول» nel sito. «Cognome» è «الكنية»; in Egitto è più comune «اللقب». «القداس القادم» (la prossima messa) sta stretto a un incontro dei giovani. Gravità: piccolo. Trovato rileggendo.
10. **«Chi siamo»** (`src/app/(main)/chi-siamo/page.tsx`) parla di sé più che della comunità («le informazioni di questa pagina sono state riallineate ai riferimenti ufficiali…»). Un testo scritto dalla chiesa varrebbe di più. Gravità: piccolo. Trovato con `unslop`.
11. **«Eventi» chiede l'accesso anche solo per guardare** (`src/app/(main)/eventi/page.tsx`), mentre in home gli stessi titoli si vedono. Gravità: medio. Trovato nel percorso 3.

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
| `npm run check:contrast` | a posto, soglia 4,5 | 174 coppie, soglia 4,6 |
| `npm run test:e2e` | 81 su 81 | 81 su 81 |
| `impeccable detect` su `src/` | 76 segnalazioni | 5, tutte controllate |

Nessun test è stato tolto o allentato. Quattro file esistenti sono stati adattati, oltre ai casi nuovi:

- `e2e/calendario.spec.ts` cerca «Scegli il giorno» al posto di «Manuale», perché l'etichetta è cambiata;
- `registrations-capacity.test.ts` fissa la data di oggi, perché ora le iscrizioni si chiudono;
- `next-celebration.test.ts` indica gli stessi istanti con il fuso di Milano, invece dell'ora del computer;
- `register/route.test.ts` simula anche il controllo dell'email, che ora la rotta usa.

### Non verificato

- **Notifiche push:** l'arrivo vero sul telefono. Servono le chiavi del servizio e un dispositivo reale.
- **App su iPhone e Android veri:** provata solo in Chromium, con schermo da telefono e service worker attivo.
- **Accesso con Google e Facebook:** servono gli account reali.
- **Email nei programmi di posta** (Gmail, Outlook): viste solo nel browser.
- **Lettori di schermo:** controllati struttura, nomi e ordine del fuoco, non l'ascolto.

### Strumenti usati davvero

- **Impeccable:** letti `audit`, `harden`, `polish` e la prima parte di `critique`; `detect` lanciato su `src/` e sul sito. `critique` prevede due revisori separati: qui il revisore è stato uno solo, quindi vale meno di quanto previsto dalla skill.
- **Emil Kowalski:** `emil-design-eng`, `mobile-native`, `break-ui`, `fix-layout-shift`, `interrupt-ui`, `review-animations`; `find-animation-opportunities` solo in parte.
- **Unslop:** guida principale, `references/rtl.md`, parte dell'elenco dei segnali.
- **UI UX Pro Max:** solo una parte, per controlli di accessibilità.
- **React Bits:** letta la guida, nessun componente usato. I problemi trovati erano di gerarchia, dati e moduli; le finestre e gli elenchi del browser bastano, senza nuove dipendenze.

## 6. Da decidere

1. **Barra in basso su telefono.** Sei voci non stanno a 15px. Proposta: cinque voci, cioè Home, Orari, Calendario, Eventi, Menu. Le preghiere restano nel menu e nella home. Misurata nel browser: a 360px la voce più lunga, «Calendario», occupa 68px su 70. In arabo il corpo sale a 17px e la barra da 64 a 72px. In alternativa si può togliere Eventi e tenere Preghiere: ci sta ugualmente.

   ![Barra di oggi e proposta, in italiano e in arabo, a 390 e 360px](proposta-barra.webp)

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
| 5 | **Condividere** un evento o le letture del giorno | Il collegamento arriva in chat con un tocco | Piccolo |
| 6 | **Promemoria della liturgia** via notifica, la sera prima | Utile nei digiuni e nelle feste | Medio |
| 7 | **Segnalibro nelle preghiere,** per riprendere da dove si era | L'Agpeya si legge più volte al giorno | Piccolo |
| 8 | **Traduzione dei contenuti** nel pannello: un campo arabo per celebrazioni, eventi e categorie | Oggi in arabo i nomi restano in italiano | Grande |
