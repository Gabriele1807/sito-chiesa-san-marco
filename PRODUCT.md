# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primari:** i fedeli della Chiesa Copta Ortodossa di San Marco a Milano. Sono famiglie egiziane e italiane, giovani e anziani, e usano il sito soprattutto dal telefono, in arabo o in italiano. Vengono per fare una cosa precisa: vedere gli orari delle liturgie, il giorno del calendario copto con le letture, le feste e i digiuni, gli eventi a cui iscriversi, le preghiere (Agpeya), gli avvisi della chiesa, e per inviare richieste di preghiera.
- **Secondari:** visitatori che vogliono conoscere la chiesa e la fede copta ortodossa (chi siamo, contatti, diretta YouTube).
- **Amministratori:** gestiscono i contenuti da un'area admin separata (`/admin`), usata da desktop.

## Product Purpose

È il sito ufficiale della chiesa. Raccoglie in un solo posto la vita liturgica della comunità: calendario copto-gregoriano con il giorno liturgico (che inizia al tramonto), orari settimanali, eventi con iscrizione, preghiere, avvisi con notifiche push, richieste di preghiera, area personale. Funziona anche come PWA installabile. Il sito ha successo quando un fedele, dal telefono, trova in pochi secondi l'orario o il giorno liturgico che cercava, nella sua lingua.

## Positioning

È il sito di una comunità precisa: il calendario copto calcolato e mostrato accanto a quello gregoriano, il giorno liturgico che inizia al tramonto, la stessa vita della chiesa in italiano e in arabo. Un'altra parrocchia non potrebbe copiarlo così com'è.

## Operating Context

- Uso tipico: dal telefono, prima o dopo la liturgia, in famiglia, durante digiuni e feste.
- Bilingue it/ar, con la lingua scelta tramite cookie. L'arabo è una lingua primaria, non una traduzione accessoria.
- Pagine protette e sezioni visibili solo a utenti registrati (configurabili da admin).
- Notifiche push per gli avvisi. La diretta delle liturgie è sul canale YouTube della chiesa.

## Capabilities and Constraints

- Stack: Next.js 16 App Router, Tailwind CSS 4, next-intl, MongoDB, Supabase per gli admin, deploy su Vercel.
- La logica del calendario copto (`src/lib/calendario/`), le API e i dati sono fuori dal perimetro del redesign.
- I testi liturgici e i nomi dei mesi copti non si modificano.
- I font devono coprire latino, arabo e copto (U+2C80–2CFF, U+03E2–03EF).

## Brand Commitments

- Nome: Chiesa Copta Ortodossa di San Marco – Milano (Diocesi Copta Ortodossa di Milano).
- Il logo è un sigillo inciso: San Marco Evangelista con il leone, la penna e il libro, in un doppio cerchio con la scritta «Diocesi Copta Ortodossa di Milano · Chiesa di San Marco l'Apostolo» e due croci gigliate (`public/logo-san-marco.png`).
- Voce: calda, sobria, accogliente. Niente toni commerciali.

## Evidence on Hand

- Logo/sigillo: `public/logo-san-marco.png`. Icone PWA: `public/icons/`.
- Testi in `src/messages/it.json` e `src/messages/ar.json`.
- Contenuti reali da MongoDB: orari, eventi, preghiere, avvisi, letture.
- Mancano foto della chiesa e della comunità nel repository: non vanno inventate né sostituite con foto stock spacciate per reali.

## Product Principles

1. Il compito del fedele viene prima di tutto: orari, giorno liturgico ed eventi si trovano subito, anche dal telefono.
2. Italiano e arabo hanno lo stesso valore: ogni schermata funziona e si legge bene in entrambe le lingue e direzioni.
3. Fedeltà alla tradizione: i contenuti liturgici si presentano con rispetto e senza alterazioni.
4. Sobrietà: niente effetti, niente toni commerciali, niente che distragga dalla preghiera.

## Accessibility & Inclusion

Pubblico di ogni età, anziani compresi: testo leggibile, contrasto almeno AA, target tattili ampi e focus visibile. È richiesto il pieno supporto RTL per l'arabo.
