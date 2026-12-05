# Rapporto di analisi del sito San Marco {#rapporto}

Il sito è solido: ho corretto **7 problemi chiari** e restano **10 proposte** da decidere.

- Prima: 503 test su 503 verdi. Dopo le correzioni: 508 su 508.[](source:diff)
- Le correzioni toccano visibilità delle sezioni, lingua, login, pagina permessi, token di reset e due testi obsoleti.
- Il grafo Graphify è aggiornato (creato il 12/11, ultimo commit il 9/11), ma non vede le chiamate dal browser alle API.
- Le proposte riguardano codice morto, una route duplicata, due dipendenze inutili e alcune scelte da confermare.

@answer scope="Commit 639c22c (main) · analisi del 12/11/2026 · correzioni non ancora committate"
@meta locale=it
@source diff title="Modifiche locali: git diff sul working tree" path=src/i18n/request.ts
@source graph title="Report Graphify" path=graphify-out/GRAPH_REPORT.md
@source proxy title="Filtro delle API admin" path=src/proxy.ts
@source access title="Controllo di visibilità delle sezioni" path=src/lib/section-access.ts
@source login title="Login unificato" path=src/app/api/auth/login/route.ts
@source reg title="Iscrizione agli eventi (capienza)" path=src/lib/mongo/registrations.ts

## Cosa ho corretto? {#corretti}

| Problema | File | Effetto prima | Correzione |
| --- | --- | --- | --- |
| Dettagli senza controllo sezione | `src/app/(main)/icone/[slug]/page.tsx`, `src/app/(main)/libreria/[slug]/page.tsx` | Una sezione nascosta restava aperta dal link diretto {bad:Bug} | Avvolti in `SectionVisibilityGate` come la pagina elenco |
| Cookie lingua non validato | `src/i18n/request.ts` | Un cookie `locale` diverso da it/ar rompeva ogni pagina {bad:Bug} | Solo `it` o `ar`; test in `request.test.ts` |
| 403 prima della password | `src/app/api/auth/login/route.ts`, `src/app/api/admin/login/route.ts` | Senza password si scopriva che un account esiste ed è disattivato {caution:Sicurezza} | Password verificata prima dello stato |
| Pagina permessi aperta agli admin | `src/app/admin/(dashboard)/gestione-permessi/page.tsx` | Un admin vedeva i permessi da URL (la modifica era già bloccata dall'API) {caution:Sicurezza} | Redirect se non superadmin |
| Durata token vuota | `src/lib/mongo/password-reset-tokens.ts` | Variabile vuota → 5 minuti invece di 60 {caution:Bug} | Vuota = predefinito; 2 test |
| Commento obsoleto | `src/lib/db.ts` | Diceva «legge da Supabase» | Ora dice MongoDB |
| Stato calendario obsoleto | `docs/calendario-stato.md` | Diceva «non ancora unito» | Indica il merge `7d40132` |

Verifica dopo le modifiche: `npx vitest run` 508 test passano, `npx tsc --noEmit` senza errori, `eslint` senza errori sui file toccati.

## Cosa propongo, senza averlo fatto? {#proposte}

| Proposta | Perché | Rischio |
| --- | --- | --- |
| Eliminare `src/app/api/iscrizioni/route.ts` | Duplica `/api/auth/iscrizioni`; nessun client lo chiama | Basso {good:Sicuro} |
| Eliminare `src/lib/supabase/content.ts` e `src/lib/supabase/client.ts` | Mai importati; i contenuti sono su MongoDB | Basso {good:Sicuro} |
| `npm uninstall agentation thinking-orbs` | In dependencies, 0 import | Basso |
| Contare il limite registrazioni prima dei controlli «email già usata» | Oggi quei controlli si possono ripetere fino a 60 richieste/min per IP | Medio |
| Controllare la sezione «orari» anche in home | La tabella orari ignora il permesso «orari» | Da decidere {caution:Scelta} |
| Capienza eventi con transazione o contatore atomico | Due iscrizioni simultanee possono annullarsi a vicenda (dedotto)[](source:reg) | Medio |
| Visibilità fail-open | Con il database giù ogni sezione diventa visibile[](source:access) | Scelta voluta, da confermare {caution:Scelta} |
| CI su GitHub | Test e lint non girano prima del deploy | Basso |
| Calendario offline | `PUBLIC_PAGE` in `public/sw.js` non include `/calendario` e `/calendario/feste` | Basso |
| Cache di `/api/calendario/giorno` | La route chiede `max-age=300`, `vercel.json` impone `no-store` su `/api/*`: va verificato quale vince (dedotto) | Basso |

Codice non usato dall'app ma presente in `ds-bundle`: `PreghiereTabs`, `QuickAccessCard`, `AdminGate`, `RestrictedSection`. Lasciarlo se serve al design system.

## Il grafo Graphify coincide con il codice? {#graphify}

| Controllo | Risultato |
| --- | --- |
| Aggiornamento | Creato il 12/11/2026; ultimo commit il 09/11/2026; nessun file modificato dopo {good:Aggiornato} |
| Copertura | Tutti i file di `src/` presenti, tranne `globals.css` e `favicon.ico` (non codice) {good:Completo} |
| Chiamate browser → API | 0 archi: le `fetch("/api/...")` sono stringhe e il grafo non le collega. Ho ricostruito a mano 114 chiamate (65 coppie file-API) {bad:Mancante} |
| Nodo più collegato | `react-dom` copiato in `ds-bundle/_vendor` (709 archi): rumore, non è codice del sito {caution:Rumore} |
| `src/lib/data/store.ts` | Sembra centrale (53 archi), ma 50 arrivano da `supabase/content.ts`, che nessuno importa {caution:Fuorviante} |
| Nodi centrali reali | `adminFetch` 110, `getDb` 92, `showToast` 79, `requireAdminSession` 65: confermati nel codice {good:Confermato} |

Dove grafo e codice divergono ho seguito il codice.[](source:graph)

## Dove sono gli altri documenti da aggiornare? {#documenti}

@callout level=note title="Documenti con informazioni superate"
`src/lib/supabase/schema.sql` crea ancora tabelle di contenuti che il sito non usa più.
`.env.example` documenta `EMAIL_FROM_NEWSLETTER`, che il codice non legge (newsletter non implementata).
`PROJECT_CONTEXT.md` (140 KB) resta la fonte storica più ampia; questi diagrammi descrivono lo stato al commit `639c22c`.

## Cosa fare adesso? {#azioni}

- [ ] Rileggere `git diff` e fare commit delle 7 correzioni (con i 2 file di test nuovi).
- [ ] Dopo il commit, eseguire `graphify update .` per aggiornare il grafo.
- [ ] Decidere le 10 proposte della tabella, partendo da quelle a rischio basso.
- [ ] Confermare se la home deve rispettare il permesso «orari».
- [ ] Verificare in produzione l'intestazione Cache-Control di `/api/calendario/giorno`.
