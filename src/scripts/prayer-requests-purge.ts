/**
 * Elimina le richieste di preghiera rimaste nel database dopo la rimozione
 * della funzione dal sito (collezione "prayer_requests").
 *
 * Perché serve: il job che archiviava e cancellava le richieste vecchie è
 * stato tolto insieme alla funzione. Senza questo script le richieste non
 * ancora archiviate (che contengono nomi, email e notizie su salute o fede
 * di terzi) resterebbero nel database per sempre.
 *
 * Questo script NON viene eseguito da nessun processo automatico: lo lancia
 * a mano chi gestisce il sito. Non stampa mai il testo delle richieste né
 * nomi o email, solo conteggi.
 *
 * 1. Simulazione (non cancella nulla, mostra solo quante richieste ci sono):
 *      npx tsx --env-file=.env.local src/scripts/prayer-requests-purge.ts --remote
 *
 * 2. Cancellazione vera (irreversibile: fai prima un backup/export del DB):
 *      npx tsx --env-file=.env.local src/scripts/prayer-requests-purge.ts \
 *        --remote --execute --confirm-db=<nome del database mostrato al passo 1>
 *
 * Senza --remote lo script rifiuta qualunque database non locale. Per provarlo
 * senza rischi usa il MongoDB di test in Docker:
 *      node scripts/e2e/test-env.mjs npx tsx src/scripts/prayer-requests-purge.ts
 *
 * Dopo la cancellazione la collezione viene eliminata del tutto, compreso
 * l'indice TTL. Il registro delle attività degli amministratori non viene
 * toccato: contiene solo titoli, mai il testo delle richieste.
 */
import { MongoClient } from "mongodb";
import { checkPurge, parsePurgeArgs, targetLabel } from "./prayer-requests-purge-plan";

const COLLECTION = "prayer_requests";

async function main() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB || "chiesa_san_marco";
  const args = parsePurgeArgs(process.argv.slice(2));

  const check = checkPurge(args, uri, dbName);
  console.log(`Database di destinazione: ${targetLabel(uri, dbName)}`);
  if (!check.ok) {
    console.error(`Rifiutato: ${check.error}`);
    process.exitCode = 1;
    return;
  }

  const client = new MongoClient(uri as string, { serverSelectionTimeoutMS: 10_000 });
  try {
    await client.connect();
    const db = client.db(dbName);
    const exists = (await db.listCollections({ name: COLLECTION }).toArray()).length > 0;
    if (!exists) {
      console.log(`La collezione "${COLLECTION}" non esiste: non c'è nulla da eliminare.`);
      return;
    }

    const col = db.collection(COLLECTION);
    const byState = await col
      .aggregate<{ _id: string | null; n: number }>([{ $group: { _id: "$stato", n: { $sum: 1 } } }])
      .toArray();
    const total = byState.reduce((sum, row) => sum + row.n, 0);
    console.log(`Richieste presenti: ${total}`);
    for (const row of byState) console.log(`  - ${row._id ?? "(senza stato)"}: ${row.n}`);

    if (check.mode === "dry-run") {
      console.log(
        "\nSimulazione: non è stato cancellato nulla. Per eliminare davvero aggiungi " +
          `--execute --confirm-db=${dbName}`
      );
      return;
    }

    const { deletedCount } = await col.deleteMany({});
    await col.drop();
    console.log(`\nEliminate ${deletedCount} richieste e rimossa la collezione "${COLLECTION}".`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Errore:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
