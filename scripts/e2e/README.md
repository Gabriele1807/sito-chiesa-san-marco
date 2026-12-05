# Ambiente di test locale (build e Playwright)

Build e test end-to-end **non** usano mai `.env.local` né il database di
produzione. Girano con `.env.test` e un MongoDB locale in Docker con dati
fittizi.

## 1. MongoDB locale

```sh
docker run -d --name sanmarco-test-mongo -p 127.0.0.1:27018:27017 mongo:7
# le volte successive:
docker start sanmarco-test-mongo
```

## 2. `.env.test` (non tracciato da git: `.env*` è in `.gitignore`)

```ini
MONGODB_URI=mongodb://127.0.0.1:27018
MONGODB_DB=chiesa_san_marco_test
ADMIN_SESSION_SECRET=<stringa casuale lunga>
NEXT_PUBLIC_SITE_URL=http://localhost:3100
# Supabase: URL fittizio locale senza servizio (il codice lo esige al
# caricamento). Il login admin quindi NON è testabile in questo ambiente.
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=fake-service-role-key-not-real
# Upstash vuoto: rate limit in memoria.
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
# OAuth fittizio: verifica solo il redirect di avvio (state, PKCE, cookie).
GOOGLE_CLIENT_ID=test-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=test-secret
FACEBOOK_CLIENT_ID=000000000000000
FACEBOOK_CLIENT_SECRET=test-secret
```

## 3. Comandi

Tutto passa da `scripts/e2e/test-env.mjs`. Lo script legge solo i *nomi*
delle chiavi di `.env.local` (mai i valori), le imposta vuote e poi applica
`.env.test`. Si rifiuta di partire se `MONGODB_URI` non è locale o se
`MONGODB_DB` non termina con `_test`.

```sh
node scripts/e2e/test-env.mjs npx tsx scripts/e2e/seed-test-db.ts   # seed fittizio, idempotente
node scripts/e2e/test-env.mjs npx next build
npx playwright test                                                  # avvia next start sulla porta 3100
```

La build di test va in `.next-test/` (variabile NEXT_DIST_DIR), separata da
`.next/`: un `next build` lanciato altrove con `.env.local` non la tocca.

Next stampa comunque `Environments: .env.local` perché legge il file, ma
nessuna sua chiave arriva all'applicazione: sono già definite (vuote)
nell'ambiente, e @next/env non le sovrascrive.

## Errori attesi in locale

I 404 su `/_vercel/insights/script.js` e `/_vercel/speed-insights/script.js`
e i conseguenti errori "strict MIME type" sono normali: quei percorsi esistono
solo su Vercel. La suite li registra come annotazioni, non come errori.
