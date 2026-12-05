# Come far crescere il sito senza rompere nulla {#guida}

Ogni novità tocca sempre gli stessi **punti di aggancio**: pagina, permessi della sezione, menu, traduzioni, cache e, per i contenuti gestiti, API admin e registro.

- Una sezione pubblica nuova va registrata in 6 posti, altrimenti resta fuori da menu, dock, sitemap o offline.[](source:nav)
- Un nuovo tipo di contenuto segue lo schema già usato da icone e preghiere: MongoDB, cache con tag, API admin protetta.[](source:content)
- Le regole di sicurezza sono già pronte: basta riusare le guardie e i limiti esistenti.

@answer scope="Stato al commit 639c22c · Next.js 16.3.6 · nomi di file reali del repository"
@meta locale=it
@source nav title="Voci del menu e sezioni" path=src/components/sidebar/nav-config.ts
@source content title="Contenuti su MongoDB" path=src/lib/mongo/content.ts
@source vis title="Sezioni predefinite" path=src/lib/mongo/visibility.ts
@source sw title="Pagine salvate per l'offline" path=public/sw.js
@source reval title="Tag di cache" path=src/lib/cache/content-revalidate.ts
@source guard title="Guardie di sessione" path=src/lib/auth/session.ts

## Dove si aggiunge una sezione pubblica? {#sezione}

@workflow id=nuova-sezione title="Nuova sezione pubblica"
| lane dati | Dati e permessi |
| lane pagina | Pagina |
| lane menu | Navigazione |
| vis | Sezione predefinita | database | dati |
| page | Pagina con gate | frontend | pagina |
| msg | Testi it e ar | frontend | pagina |
| nav | Voce di menu | frontend | menu |
| dock | Ordine nel dock | frontend | menu |
| map | Sitemap e offline | backend | menu |
| vis > page | sectionId |
| page > msg | chiavi |
| msg > nav | etichette |
| nav > dock | |
| dock > map | percorso | emphasis |

@steps id=passi-sezione
| s1 | Sezione predefinita | Aggiungi la voce in `DEFAULT_SECTIONS` di `src/lib/mongo/visibility.ts` con il `roleConfig` di ogni ruolo. | nuova-sezione | vis |
| s2 | Pagina con gate | Crea `src/app/(main)/<nome>/page.tsx` e avvolgi il contenuto in `SectionVisibilityGate` con lo stesso `sectionId`; anche le pagine di dettaglio. | nuova-sezione | page |
| s3 | Testi it e ar | Aggiungi le chiavi in `src/messages/it.json` e `src/messages/ar.json`: `messages.test.ts` controlla che coincidano. | nuova-sezione | msg |
| s4 | Voce di menu | Aggiungi l'elemento in `src/components/sidebar/nav-config.ts` con `sectionId`. | nuova-sezione | nav |
| s5 | Ordine nel dock | Inserisci l'id nell'ordine di `src/components/sidebar/dock-items.ts` (il dock mostra le prime 5 voci visibili). | nuova-sezione | dock |
| s6 | Sitemap e offline | Aggiungi il percorso a `PUBLIC_PATHS` in `src/app/sitemap.ts` e, se deve funzionare offline, alla regex `PUBLIC_PAGE` di `public/sw.js` (poi aumenta `CACHE_VERSION`). | nuova-sezione | map |

## Dove si aggiunge un contenuto gestito dall'admin? {#contenuto}

| Passo | File | Cosa fare |
| --- | --- | --- |
| Dati | `src/types/index.ts`, `src/lib/mongo/content.ts` | Tipo TypeScript e funzioni get/add/update/delete; id progressivo da `content_counters` |
| Lettura pubblica | `src/lib/db.ts` | Getter con `unstable_cache`, tag `["content", "<tag>"]`, 60 s |
| Tag di cache | `src/lib/cache/content-revalidate.ts` | Aggiungi il tag a `PublicContentTag`[](source:reval) |
| API admin | `src/app/api/admin/<nome>/route.ts` | `requireAdminSession()`, `validateContent()`, `recordAdminAction()`, `revalidatePublicContent()`[](source:guard) |
| Pagina admin | `src/app/admin/(dashboard)/<nome>/page.tsx` | `adminFetch` (gestisce il 401) e `showToast` |
| Menu admin | `src/components/admin/AdminSidebar.tsx` | Link; dentro `isSuperAdmin` se riservato |
| Permessi fini | `src/lib/auth/permissions.ts` | Facoltativo: oggi li usano solo calendario e iscrizioni |
| Test | accanto al file, `*.test.ts` | Vitest con `src/lib/mongo/testing/fake-db.ts` |

## Quali regole non vanno dimenticate? {#regole}

| Situazione | Regola | Perché |
| --- | --- | --- |
| Nuova route sotto `/api/admin` | Chiama sempre la guardia nella route | `proxy.ts` blocca solo chi non ha un JWT admin; ruolo e stato si controllano nella route {caution:Due livelli} |
| Route pubblica che scrive dati | Usa `isIpRateLimited` e `consumeActionLimit` | Come registrazione, preghiere, push e iscrizioni |
| Dati che arrivano dal browser | Non fidarti di `createdBy*` o del ruolo nel body | Prendili dalla sessione, come in `/api/eventi/iscrizione` {bad:Errore comune} |
| Lettura dal database in un layout | Metti un timeout | Il layout pubblico usa 1,5 s per non bloccare tutte le pagine |
| Nuova variabile d'ambiente | Aggiungila a `.env.example` e su Vercel | Il deploy parte a ogni push su `main` |
| Modifica a `public/sw.js` | Aumenta `CACHE_VERSION` | Altrimenti i browser tengono le cache vecchie |

@callout level=warning title="Offline: il calendario non è in elenco"
La regex `PUBLIC_PAGE` di `public/sw.js` non include `/calendario`, `/calendario/feste` e `/cookie-policy`: offline queste pagine mostrano `offline.html`, anche se il motore del calendario funziona senza rete.[](source:sw)

## Cosa controllare prima di un push su main? {#controlli}

- [ ] `npm test` (Vitest): tutti i test verdi.
- [ ] `npx tsc --noEmit` senza errori.
- [ ] `npm run lint` senza errori nuovi.
- [ ] Nuove chiavi presenti sia in `it.json` sia in `ar.json`.
- [ ] Nuove variabili d'ambiente impostate su Vercel prima del merge.
- [ ] Dopo il commit, `graphify update .` per tenere aggiornato il grafo.
