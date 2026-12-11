# Katameros italiano (letture del giorno)

Nel calendario (`/calendario`, sezione «Letture del giorno») il sito mostra il Katameros: le letture
della Chiesa copta ortodossa per il giorno liturgico visualizzato, sia in modalità live sia per un
giorno scelto a mano.

Per ora contiene **Paolino, Cattolico, Atti (Praxis), Salmi e Vangeli** di Vespri, Mattutino e Divina
Liturgia, più i Salmi e i Vangeli delle ore della Settimana Santa. Non contiene ancora il Sinassario
né le profezie dell'Antico Testamento.

## Da dove viene

| Cosa | Fonte | Uso |
| --- | --- | --- |
| Testo italiano | *La Bibbia di Gerusalemme* (PDF fornito dall'utente) | **unica fonte del testo mostrato** |
| Quali letture in quale giorno | [katameros-api](https://github.com/pierresaid/katameros-api) (MIT) | tabelle del lezionario e regole di scelta del giorno |
| Parti di versetto lette nei Salmi | Coptic Reader (tabella `Psalms` del DB già decriptato) | solo riferimento, nessun testo copiato |
| Controllo | St-Takla (Katameros) e nomi dei passi di Coptic Reader | confronto dei riferimenti |

La CEI 1974 contenuta nel DB di katameros-api serve **solo** a far corrispondere la numerazione
inglese dei riferimenti (NKJV) a quella italiana della Bibbia di Gerusalemme (titoli dei Salmi,
capitoli divisi diversamente, versetti assenti come Mc 9,44): il suo testo non viene mai mostrato.

## Versetti letti in parte

Nei Salmi del Katameros spesso si legge solo una parte di un versetto. Per ogni salmo si confronta il
testo letto (Coptic Reader) con il versetto intero, poi si prendono le righe poetiche corrispondenti
del versetto italiano. Tutti i 256 salmi con versetti parziali sono stati rivisti a mano; le correzioni
sono in `scripts/katameros/partial_fixes.json` (per versetto) e `partial_overrides.json` (per lettura).
Sul sito il numero di un versetto parziale è sottolineato a puntini e il testo termina con «…».

Le letture del Nuovo Testamento (Paolino, Cattolico, Atti, Vangeli) sono a versetti interi, come
nel lezionario.

## File

- `src/lib/katameros/select.ts`: sceglie l'insieme di letture del giorno (porting di
  `LectionaryRepository.cs`). Il test confronta ogni giorno 2025-2032 con il porting Python usato per
  generare i dati.
- `src/data/katameros/sets.json`, `readings.json`: dati generati (≈1,5 MB, letti solo lato server).
- `src/app/api/katameros/route.ts`: `GET /api/katameros?set=annual:04-02`.
- `src/components/calendario/KatamerosReadings.tsx`: visualizzazione (ogni lettura si apre con un tocco).
- `scripts/katameros/`: script di generazione (Python). Si lanciano da una cartella di lavoro che
  contiene `bdg.txt` (pdftotext del PDF), il clone di `katameros-api` e `copticreader.db`:
  `parse_bdg.py bdg.txt bdg.json` → `gen_sets.py` → `align.py` → `partials2.py` → `render.py` →
  `export_site.py <repo>/src/data/katameros`.

## Differenze trovate fra le fonti

- St-Takla, 8 date campione: 7 uguali a katameros-api. **2 Kiahk** (11/12/2026) è diverso: St-Takla dà
  Sal 32,11; 33,1; 32,6 – Mt 25,14-23 / Sal 33,1.12 – Lc 19,11-19 / Fil 3,20-4,9; Gc 5,9-20;
  At 11,19-26; Sal 34,19; 68,3 – Lc 12,32-44 (letture comuni dei santi). Il sito per ora segue
  katameros-api: da verificare con il sacerdote.
- Giovedì Santo: katameros-api non ha le letture della Liturgia (solo le ore); da aggiungere.
- Salmi: 436 combinazioni uguali fra katameros-api e Coptic Reader; dove Coptic Reader legge anche
  parte di un versetto vicino (es. Sal 110,4-5.7), il sito segue Coptic Reader.

## Diritti

Il testo della Bibbia di Gerusalemme è protetto (EDB / CEI). Prima di pubblicare la sezione sul sito
pubblico serve l'autorizzazione dell'editore.
