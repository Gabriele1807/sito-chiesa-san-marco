# Documentazione per diagrammi (Archify)

Apri `index.html` nel browser: collega tutti i diagrammi e le due pagine esplicative.

- Stato descritto: commit `639c22c` di `main` (9 novembre 2026), più le correzioni del 12 novembre elencate in `rapporto.html`.
- Ogni nodo cita i file sorgente reali alla revisione fissata; i link puntano a GitHub.

## Rigenerare un diagramma

Requisiti: Python 3, Node, la skill Archify in `~/.claude/skills/archify`.

```sh
# un diagramma: tipo + nome dello script in src/
sh docs/architettura/src/fin.sh tree 02-pagine
# script che generano più diagrammi (05-database.py, 13-stati.py): prima lo script, poi i singoli nomi
python -X utf8 docs/architettura/src/05-database.py
sh docs/architettura/src/fin.sh erd 05a-dati-utenti standard
# pagine esplicative
node ~/.claude/skills/archify/bin/archify.mjs finalize explainer docs/architettura/src/rapporto.archify.md docs/architettura/rapporto.html --repo-root . --json
```

`fin.sh` esegue `archify finalize` (validazione, consegna, controllo, browser-check) e stampa le diagnosi.
Gli alberi di pagine, API, moduli, pannello admin e dipendenze sono generati dal filesystem: rieseguirli dopo una modifica li riallinea al codice.

Per citare un nuovo commit cambia `revision` in `src/_common.py`: le righe citate vengono cercate per testo in quel commit (`git show`), quindi restano corrette se il codice si sposta.

| File | Tipo | Contenuto |
| --- | --- | --- |
| `01-architettura` | architecture | Panoramica dei componenti |
| `02-pagine` | tree | Route di `src/app` |
| `03-api` | tree | Route handler con metodi e protezioni |
| `04-moduli` | tree | Moduli di `src/` e import |
| `05a`, `05b` | erd | Collezioni MongoDB e tabella Supabase |
| `06`, `07`, `08`, `14`, `21` | sequence | Login, OAuth, reset, cron, registrazione |
| `09`, `10`, `17`, `20` | workflow | Iscrizione evento, visibilità, deploy, PWA |
| `11`, `12` | dataflow | Avvisi/push, calendario |
| `13a`, `13b` | lifecycle | Preghiere, richieste admin |
| `15` | architecture | Sicurezza |
| `16` | tree | Pannello admin |
| `18` | tree | Dipendenze |
| `19` | timeline | Cronologia |
| `rapporto`, `guida` | explainer | Problemi e proposte; come estendere il sito |
