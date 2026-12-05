/**
 * Seed del database di TEST con dati fittizi (nessun dato reale).
 *
 *   node scripts/e2e/test-env.mjs npx tsx scripts/e2e/seed-test-db.ts
 *
 * Si rifiuta di girare se MONGODB_URI non punta a un MongoDB locale o se il
 * nome del database non termina con "_test". Usa solo upsert con
 * $setOnInsert: non cancella e non sovrascrive nulla.
 */
import type { Db } from "mongodb";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

function assertTestDatabase() {
  const uri = process.env.MONGODB_URI ?? "";
  let host = "";
  try {
    host = new URL(uri).hostname;
  } catch {
    /* gestito sotto */
  }
  if (!LOCAL_HOSTS.has(host)) throw new Error("Seed rifiutato: MONGODB_URI non è locale");
  if (!process.env.MONGODB_DB?.endsWith("_test")) throw new Error("Seed rifiutato: MONGODB_DB deve terminare con _test");
}

async function upsertAll(db: Db, collection: string, docs: Array<Record<string, unknown> & { id: string }>) {
  let inserted = 0;
  for (const doc of docs) {
    const res = await db.collection(collection).updateOne({ id: doc.id }, { $setOnInsert: doc }, { upsert: true });
    inserted += res.upsertedCount;
  }
  console.log(`${collection}: ${inserted} inseriti`);
}

const future = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

async function main() {
  assertTestDatabase();
  const [{ getDb }, { applySchemaValidators, seedCalendario }] = await Promise.all([
    import("@/lib/mongo/client"),
    import("@/lib/mongo/calendario"),
  ]);
  const db = await getDb();
  await applySchemaValidators(db);
  const report = await seedCalendario(db);
  for (const [collection, n] of Object.entries(report.inserted)) console.log(`${collection}: ${n} inseriti`);

  await upsertAll(db, "eventi", [
    {
      id: "1",
      slug: "ritiro-di-prova",
      titolo: "Ritiro di prova",
      data: future(30),
      descrizione: "Evento fittizio per i test automatici.",
      luogo: "Sala di prova",
      postiDisponibili: 20,
    },
  ]);
  await upsertAll(db, "testi_sacri", [
    {
      id: "1",
      slug: "testo-di-prova",
      titolo: "Testo di prova",
      autore: "Autore fittizio",
      tipo: "Altro",
      descrizione: "Documento fittizio con anteprima Google Drive.",
      urlPDF: "https://drive.google.com/file/d/TEST_FILE_ID/view",
      copertina: "",
      iconeCorrelate: [],
    },
  ]);
  await upsertAll(db, "icone", [
    {
      id: "1",
      slug: "icona-di-prova",
      nome: "Icona di prova",
      nomeSanto: "Santo fittizio",
      descrizione: "Descrizione fittizia.",
      descrizioneEstesa: "Descrizione estesa fittizia.",
      posizione: "Navata",
      categoria: "Santi",
      immagini: [],
      tecnica: "Tempera",
      autore: "Autore fittizio",
      anno: "2000",
      testiCorrelati: [],
      iconeCorrelate: [],
    },
  ]);
  await upsertAll(db, "preghiere", [
    {
      id: "1",
      slug: "preghiera-di-prova",
      titolo: "Preghiera di prova",
      descrizione: "Testo fittizio.",
      testoInline: "Testo fittizio per i test.",
      categoria: "Quotidiane",
    },
  ]);
  process.exit(0);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
