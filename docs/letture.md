# Letture del giorno (Katamares)

Pagina `/letture`: le letture quotidiane del lezionario copto. Vespri e Mattutino
(Salmo e Vangelo), Liturgia (Paolina, Cattolica, Atti, Salmo, Vangelo), profezie
di Quaresima (solo riferimenti) e le ore della Settimana Santa. Il Sinassario non c'è.

A runtime non si consulta nessun sito esterno: tutto è in `src/data/letture/`.

## Fonti e licenze

| Cosa | Fonte | Uso |
|---|---|---|
| Testi italiani | PDF «La Sacra Bibbia di Gerusalemme» (EDB, Bologna 1991) | Unica fonte dei testi italiani, copiati senza modifiche |
| Nuovo Testamento in arabo | Traduzione Van Dyck vocalizzata, dal database del progetto Katameros API | Testo di pubblico dominio, copiato; è lo stesso della pagina araba di St-Takla.org |
| Salmi in arabo | Katamares in PDF della chiesa St. Bishoy (Canada) | Testo liturgico letto in chiesa, copiato |
| Formule in italiano | Fornite dal committente | Copiate senza modifiche |
| Formule in arabo | St. Bishoy, St-Takla.org e Katameros API | Copiate, vedi «Formule» |
| Riferimenti, fonte principale | Letture quotidiane di St-Takla.org | Solo libro, capitolo, versetti e struttura |
| Riferimenti, primo controllo | Katameros API | Solo riferimenti. Licenza MIT, © 2022 katameros |
| Riferimenti, secondo controllo, e parti lette dei Salmi | Katamares in PDF della chiesa St. Bishoy (Canada) | Confronto; da qui vengono anche i Salmi in arabo |
| Casi dubbi | «Katameros of the Days» (Ottawa) | Solo confronto, nessun testo copiato |

**Diritti d'autore.** Il PDF dichiara i diritti riservati. Nel repository ci sono i
testi delle letture (6634 versetti del Nuovo Testamento e i tagli dei Salmi), quindi
prima della pubblicazione serve l'autorizzazione dell'editore. Il PDF è escluso da git
(`.gitignore`) e dal deploy (`.vercelignore`). I Salmi in arabo vengono dai libri di una
parrocchia, che non indicano una licenza: conviene chiedere anche a loro il permesso.

## Struttura

| File | Ruolo |
|---|---|
| `src/data/letture/giorni.json` | Letture per chiave del giorno |
| `src/data/letture/salmi.json` | Tagli dei Salmi, riga per riga, con versetti parziali e dubbi |
| `src/data/letture/salmi-ar.json` | Per ogni taglio: riferimento (numerazione Van Dyck) e testo arabo |
| `src/data/letture/nuovo-testamento-ar.json` | Nuovo Testamento in arabo, solo i versetti letti |
| `src/data/letture/nuovo-testamento.json`, `note-versetti.json` | Testo e particolarità del PDF |
| `src/lib/letture/chiave.ts` | Dal giorno (JDN) alla chiave, con l'eventuale serie alternativa |
| `src/lib/letture/letture.ts` | Letture complete di un giorno (solo server) |
| `src/lib/letture/formule.ts` | Quale formula apre e chiude ogni lettura; i testi sono in `letture.formule` dei messaggi |
| `src/lib/letture/riferimenti.ts`, `indice.ts`, `tipi.ts` | Funzioni pure e tipi, usabili nel browser |
| `src/app/(main)/letture/page.tsx`, `src/components/letture/` | Pagina, testo, barra di lettura |
| `src/app/api/letture` | Indice dei riferimenti di un giorno, usato dal calendario |

Chiavi: `Amm-dd` giorno copto fisso; `Smm-n` domenica n del mese copto; `S5a`/`S5b` quinta
domenica; `E±n` giorni dalla Pasqua. Il suffisso `*` indica la serie diversa data da
St-Takla per l'intero giorno.

I file JSON sono stati generati nel dicembre 2026 da PDF e riferimenti con script
usa e getta, non conservati: **da qui in avanti i JSON sono la fonte**. Per correggere una
lettura si cambia la voce in `giorni.json` o in `salmi.json`; poi si eseguono i test e
`npx tsx scripts/letture/elenco-verifiche.ts`.

## Regole applicate

- **Oggi** è il giorno civile a Roma (`Europe/Rome`), qualunque sia il fuso del visitatore.
- **Vespri**: la pagina di St-Takla del giorno D riporta i Vespri celebrati la sera di D−1.
  Il sito fa lo stesso, lo scrive accanto al titolo e in fondo rimanda ai Vespri di stasera.
- **Settimana Santa**: le ore della vigilia stanno sotto il giorno civile nella cui sera si
  pregano, come nella fonte, con l'indicazione «vigilia di…».
- **Natale**: letture del 29 Kiahk il 7 gennaio (dal 2101 l'8, come nel calendario copto). Quando il 7 gennaio è il 28 Kiahk, le
  stesse letture valgono anche l'8. La pagina nomina la festa anche se la regola `natale` del
  calendario è disattivata.
- **Fonti discordi**: si mostra per prima la versione sostenuta da più fonti, e la lettura è «da
  verificare» con entrambe le versioni. Se differisce l'intera serie del giorno (festa di
  domenica, quinta domenica, domenica 29, domeniche di Kiahk e di Tut, vigilie), la seconda serie
  è in fondo alla pagina. Elenco completo: `docs/letture-da-verificare.md`.
- **Refusi evidenti** di St-Takla (versetti inesistenti o pagine vuote): corretti senza avviso solo
  quando il controllo indipendente dà il riferimento giusto. Elenco sotto.
- **Numerazione dei Salmi**: il PDF usa quella ebraica; il numero greco dei libri copti è
  indicato sotto ogni Salmo. La corrispondenza è in `salmoGreco` (`riferimenti.ts`).
- **Versetti parziali**: ogni riga è un pezzo esatto del PDF, scelto confrontando le parole lette
  nella fonte. Se il taglio non è certo la lettura è «da verificare» con il motivo. Se il taglio
  è certo ma il testo liturgico, dal greco, dice altro (o una versione della fonte aggiunge una
  frase), sotto il Salmo c'è una nota (`nota` in `salmi.json`) e la lettura non è «da verificare».
- **Profezie e Apocalisse**: solo riferimenti, con la numerazione della fonte. Lo stesso vale per
  un Salmo discordante di cui non c'è il testo: accanto è scritto «numerazione della fonte».

Rispetto a St-Takla, su 638 date confrontate 572 coincidono con la serie principale. Le altre 66
sono spiegate: errori di tabella della fonte, precedenza tra festa e domenica (mostrata come
seconda serie), Natale, e una settimana di spostamento della Cinquantina nel 2028, 2029 e 2033.

## Arabo

La lingua dei testi è quella dell'interfaccia: `letturePerGiorno(jdn, "ar")`. Giorni, ordine e
sezioni sono gli stessi; cambiano testo e numeri dei versetti.

- **Cifre**: in arabo tutte ٠-٩, in italiano tutte 0-9 (`src/lib/cifre.ts`). I riferimenti arabi si
  leggono da destra a sinistra, «٢٤: ٤٢-٤٧»; il separatore è «|» perché «·» sembra uno zero arabo.
- **Numerazione**: con il testo arabo i riferimenti seguono la Van Dyck. Nei Salmi il titolo non
  conta come versetto, quindi il numero può essere uno o due in meno dell'italiano. Atti 2 finisce
  al versetto 47 e 3 Giovanni al 14. Sotto ogni Salmo resta il numero dei libri copti.
- **Salmi**: il testo è quello liturgico (dal greco), non quello della Van Dyck. Perciò i dubbi sul
  taglio dell'italiano (`dubbio`, `nota`) in arabo non compaiono; le divergenze tra fonti sì.
- **Pulizia dei Salmi**: l'estrazione dal PDF spezzava parole e accenti. I 578 tagli sono stati
  riletti uno per uno, ricomposti e corretti nei refusi evidenti del libro (`استقظت`, `موأزر`,
  hamza mancanti, «على» per «عليَّ»). Se lo stesso taglio compare più volte con varianti, è
  scelta la più frequente. L'Alleluia finale è tolto perché è nella formula.
- **Van Dyck**: tolte dal database le note finali delle lettere e una nota inglese in Marco 16,9;
  corretti Luca 3,14, Luca 19,43 e Atti 7,6.
- Restano solo riferimenti, come in italiano, le profezie e i due Salmi senza taglio certo.

## Formule

| Lettura | Prima | Dopo |
|---|---|---|
| Salmo | Invito, evangelista del Vangelo che segue, annuncio del Salmo | Alleluia |
| Vangelo | «Sia benedetto Colui che viene…» | |
| Paolina, Cattolica, Atti | Introduzione con autore, destinatari e numero della lettera | Chiusura propria |

- Il numero della lettera compare solo per i libri che ne hanno più di una.
- Quando dopo un solo Salmo si leggono più Vangeli (Venerdì Santo, Domenica delle Palme) il Salmo
  annuncia il primo; ognuno dei successivi ha il solo annuncio del suo evangelista.
- Una versione alternativa presa da un altro libro ha la propria introduzione.
- Nella Settimana Santa si usano le stesse formule. I libri della Pascha hanno un invito
  diverso al Vangelo («اللهم تراءف علينا وارحمنا…»): da decidere con un sacerdote.
- Origine delle formule arabe. St-Takla: invito e annuncio del Vangelo, chiusure di Cathilicon ed
  Ebraksis. St. Bishoy: annuncio del Salmo, Alleluia, le tre introduzioni e la chiusura del Poles.
  Katameros API: «مبارك الآتي», l'unica con «Signore degli eserciti». La chiusura araba del Poles («la grazia di Dio Padre sia
  con tutti voi») è quella dei libri e non traduce parola per parola quella italiana.

## Pagina

- Un indice con i riferimenti in cima; i testi di seguito. Ogni lettura è un `<details>` chiuso
  all'arrivo: la riga con nome e riferimento lo apre e lo chiude. Indice, barra e collegamenti `#`
  riaprono la lettura a cui portano; cambiando giorno sono tutte chiuse. In stampa sono tutte
  aperte.
- Barra in basso, sopra il dock su telefono: lettura precedente e successiva, indice, sei
  dimensioni del testo (ricordate sul dispositivo) e schermo sempre acceso.
- Altro giorno: collegamento a `/calendario`, che elenca le letture del giorno scelto e riporta
  a `/letture?data=AAAA-MM-GG`. Nessun secondo calendario.
- La lettura corrente della barra è quella arrivata in cima, o quella scelta dalla barra finché
  non si scorre. La dimensione salvata è applicata da uno script nel layout, prima del testo.
- A mezzanotte la pagina di oggi non cambia sotto gli occhi di chi legge: compare un avviso. Si
  aggiorna da sola solo se riaperta dopo almeno un'ora, e sempre dopo conferma del server.
- I motori di ricerca vedono `/letture` ma non i singoli giorni (`robots.ts`): sarebbero milioni.
- La visibilità è quella della sezione `calendario`.

## Controlli sui testi

Un secondo controllo, fatto da un agente diverso con un'estrazione propria dal PDF, ha
confrontato tutti i 6634 versetti del Nuovo Testamento e tutte le 2348 righe dei Salmi.
Differenze trovate e corrette: un «17» in coda a Matteo 16,28, i trattini di dialogo di
Romani 3,1-7 (stampati prima del numero del versetto, ora all'inizio del versetto) e un a
capo in Galati 4,12. Nei Salmi nessuna.

Il 22 dicembre 2026 tre agenti hanno riletto il senso di tutti i tagli dei Salmi accanto alle
parole lette in inglese, arabo e copto: nessun versetto sbagliato e nessun ordine sbagliato.
Da quella rilettura vengono 34 note, due nuovi dubbi (Salmo 89,30.37 e 96,11-13) e due motivi di
dubbio riscritti. Il Salmo 89,30.37 segue ora l'ordine di copto e arabo, non quello inglese. Il
taglio della Liturgia di Pasqua (118,24-25.27) è confermato dal libro della Risurrezione: il copto
legge anche la prima frase del versetto 27, che nella versione inglese manca. I tagli fedeli alla fonte che in
italiano suonano sospesi hanno ora la nota sul sito; restano da rileggere con un sacerdote:
Salmo 12,5; 48,3; 86,13; 90,1-2; 105,8; 105,27; 106,21.

Profezie il cui riferimento, dato con la numerazione della fonte, supera i versetti del PDF:
Proverbi 1,20-33; Gioele 3,9-21 e 2,28-32; Malachia 4,1-6; Siracide 1,20-30; Giona 1,1-17.

Le profezie della Grande Quaresima sono state confrontate con Katameros: le divergenze sono sul
sito come «da verificare». Due refusi della fonte corretti: Daniele 1,1-42 in 14,1-42 (`E-30`) e
1 Re 5,1-27 in 2 Re 5,1-27 (`E-19`). Quelle del giorno `E-17` vengono solo da Katameros.

Il 22 dicembre 2026 tutti i riferimenti sono stati confrontati di nuovo con le tre fonti (640
date, 5806 letture) e la scelta del giorno con un secondo calcolo su 8039 date fino al 2045:
nessun errore di calendario. Sono state confrontate anche le profezie della Settimana Santa
(Katameros e i libri della Pascha di St. Bishoy) e di Giona, che prima avevano solo la fonte
principale: le divergenze sono sul sito, tranne quelle di sola numerazione (Katameros usa a
tratti i capitoli ebraici: Giona 2,8; Geremia 9,6-10; Ezechiele 21,33-37). Le epistole di prima, terza e undicesima ora del Venerdì
Santo ci sono solo in St-Takla e sono segnate così. I cantici della notte del Sabato hanno in più,
nel solo libro di St. Bishoy, la preghiera di Manasse, quella di Azaria e la storia di Susanna.
Le esequie comuni della Domenica delle Palme leggono anche Salmo 65,5c: verificato sul libro del rito.

In quattro Salmi si segue il testo letto, che contraddice il riferimento stampato o l'altra fonte:
`A03-12` e `A10-12` (Vespri), `A12-26` (Mattutino) e `S10-3` (Vespri).

Il 23 dicembre 2026 il testo arabo è stato confrontato con la pagina araba di St-Takla: 644 date su
658, 43.210 versetti (contando le ripetizioni). Le altre 14 (Pasqua, Palme, giorni della Pascha,
alcune feste) non hanno il testo in quella pagina: lì il controllo è solo sui riferimenti. I Salmi arabi sono stati confrontati lettera per lettera con una seconda estrazione dallo stesso libro e,
per il senso, con l'italiano. Italiano ricontrollato sul PDF: 6634 versetti e 2348 righe di Salmi.
Un errore trovato: ai Vespri del 10 Tuba il ritornello letto è Salmo 42,12, non 42,6 (stesse parole).

Controllo approfondito (dicembre 2026): corretti u097 (Salmo 24,7.10 e non 24,9-10), sei Salmi arabi
(46,11 mancava al posto di un versetto ripetuto) e Matteo 18,24.

Settimana Santa, dal Sabato di Lazzaro a Pasqua, confrontata sezione per sezione con St-Takla, con i
libri di St. Bishoy (anche il testo dei Salmi, 82 letture) e con Katameros. Corretti:

- Domenica delle Palme: Salmo e Vangelo del Mattutino vengono dopo le 12 stazioni della processione,
  non prima; nel testo arabo del Salmo 29 della processione c'era una frase in più.
- Pasqua: la Paolina principale è 1 Corinzi 15,23-50 (due fonti), quella fino al 49 è l'alternativa.
- Terza ora della vigilia del lunedì: aggiunta la versione di St. Bishoy, Sofonia 1,14–2,3.
- Tolte come alternative le divergenze di sola numerazione (Siracide in `E-6` ed `E-3`) e Matteo
  5,3-13 (`E-1`): il libro scrive 13 nel titolo ma il testo si ferma al 12.

Da decidere con un sacerdote:

- Domenica delle Palme: il libro del rito nomina anche un «primo Vangelo» letto in fretta prima della
  processione, senza dire quale.
- Salmo 135,19-20 in arabo (`u554`): manca la frase sulla casa di Levi, assente anche nel libro.
- Salmi 91,14 (`u391`) e 40,11 (`u190`) in arabo: forme dubbie stampate così nel libro.
- Divergenze tra fonti non segnalate sul sito perché sono sviste di una fonte sola: 6 gennaio 2028 e
  2032 (la tabella di St-Takla mette la vigilia di Natale dopo Natale; la regola delle altre fonti è
  leggere il 28 Kiahk) e Isaia 1,26-31 nelle profezie di `E-54` (Katameros salta la fine del capitolo,
  St. Bishoy la stampa intera).

## Correzioni ai refusi della fonte

Chiavi come in `giorni.json`; i Salmi hanno qui la numerazione inglese delle fonti.

| Chiave | Lettura | St-Takla | Corretto in |
|---|---|---|---|
| `A01-07` | Cattolica | 1PE 2:28-3:7 | 1PE 2:18-3:7 |
| `A01-10` | Salmo della Liturgia | PSA 23:4-15 | PSA 45:14-15 |
| `A03-24` | Paolina | 1TI 5:17-8:2 | 1TI 5:17-6:2 |
| `A04-03` | Vangelo dei Vespri | LUK 10:38-52 | LUK 10:38-42 |
| `A05-21` | Vangelo dei Vespri | LUK 10:38-52 | LUK 10:38-42 |
| `A10-13` | Vangelo | MAT 25:32-47 | MAT 25:31-46 |
| `A10-21` | Vangelo dei Vespri | LUK 10:38-52 | LUK 10:38-42 |
| `A12-16` | Vangelo dei Vespri | LUK 10:38-52 | LUK 10:38-42 |
| `A13-03` | Vangelo | MAT 25:32-47 | MAT 25:31-46 |
| `A13-04` | Salmo dei Vespri | PSA 68:65;68:3 | PSA 68:35;68:3 |
| `E+26` | Paolina | ROM 3:37;3:31 | ROM 3:27-31 |
| `E-32` | Paolina | EPH 4:17-33 | EPH 4:17-32 |
| `E-1` | Cantici | DAN 3:24-30 | DAN 3:91-97 (stesso testo, numerazione del PDF) |
| `E-12` | Profezie | PRO 10:17-33 | PRO 10:17-32 |
| `S01-1` | Salmo della Liturgia | PSA 31:26;31:19 | PSA 31:23;31:19 |
| `S02-2` | Cattolica | JAS 3:13,4,6 | JAS 3:13-4:6 |
| `S02-3` | Salmo della Liturgia | PSA 70:6-7 | PSA 71:7-8 |
| `S03-1` | Salmo della Liturgia | PSA 64:11-12 | PSA 65:10-11 |
| `S03-3` | Paolina | 1TH 1:1-12 | 2TH 1:1-12 |
| `S03-3` | Salmo della Liturgia | PSA 65:14-15 | PSA 86:15-16 |
| `S04-3` | Paolina | ROM 4:4-28 | ROM 4:4-24 |
| `S10-3` | Vangelo dei Vespri | MAT 7:7,12 | MAT 7:7-12 |

Letture mancanti nelle pagine di St-Takla, prese dai due controlli, che concordano salvo dove il sito indica «da verificare»:

- `A13-04`: Paolina 1CO 3:9-23
- `A13-06`: Salmo della Liturgia PSA 119:97-98
- `E+41`: Vangelo dei Vespri LUK 11:53-12:3
- `E+46`: Salmo dei Vespri PSA 132:4-5
- `E+47`: Vangelo dei Vespri LUK 11:24-26; Vangelo del Mattutino LUK 8:18-21
- `S09-4`: Vangelo dei Vespri MAT 22:41-46; Vangelo del Mattutino JHN 20:1-18; Paolina 1CO 14:18-33; Cattolica 3JN 1:1-8; Atti ACT 11:2-18; Vangelo LUK 4:1-13; Salmo dei Vespri PSA 46:10-11; Salmo del Mattutino PSA 47:6-7; Salmo della Liturgia PSA 66:4;66:1-2
- `S10-1`: Vangelo dei Vespri MAT 17:1-13; Vangelo del Mattutino MAT 28:1-20; Paolina ROM 15:13-29; Cattolica 1PE 1:1-9; Atti ACT 12:25-13:12; Vangelo LUK 11:1-13; Salmo dei Vespri PSA 9:10; Salmo del Mattutino PSA 67:1-2; Salmo della Liturgia PSA 143:10;143:8
- `A07-10`: Vangelo dei Vespri JHN 8:28-42; Vangelo del Mattutino JHN 12:26-36; Paolina 1CO 1:17-31; Cattolica 1PE 2:11-25; Atti ACT 10:34-43; Vangelo JHN 10:22-38; Salmo dei Vespri PSA 4:6-8; Salmo del Mattutino PSA 60:4-5; Salmo della Liturgia PSA 65:1-2
- `A07-02`: Vangelo dei Vespri MAT 10:34-42; Vangelo del Mattutino LUK 6:17-23; Paolina HEB 7:18-8:13; Cattolica 3JN 1:1-15; Atti ACT 15:36-16:5; Vangelo JHN 16:20-33; Salmo dei Vespri PSA 89:19-21; Salmo del Mattutino PSA 132:9-10;132:17-18; Salmo della Liturgia PSA 99:6-7
- `A09-16`: Vangelo dei Vespri JHN 15:7-16; Vangelo del Mattutino JHN 1:1-17; Paolina ROM 10:4-18; Cattolica 1JN 1:1-2:6; Atti ACT 3:1-16; Vangelo JHN 21:15-25; Salmo dei Vespri PSA 19:1;19:4; Salmo del Mattutino PSA 45:1-2; Salmo della Liturgia PSA 139:17-18
- `S12-5`: Vangelo dei Vespri MAT 14:15-21; Vangelo del Mattutino MRK 6:35-44; Paolina 1CO 14:18-25; Cattolica JAS 5:1-8; Atti ACT 24:1-9; Vangelo LUK 9:12-17; Salmo dei Vespri PSA 93:3-4; Salmo del Mattutino PSA 97:11-12; Salmo della Liturgia PSA 143:4;143:1-2
