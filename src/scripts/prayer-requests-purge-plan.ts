/**
 * Regole di sicurezza dello script prayer-requests-purge.ts, separate dal
 * collegamento al database così da poterle provare con test senza toccare
 * nessun dato. Nessun accesso a variabili d'ambiente o a MongoDB qui.
 */

export interface PurgeArgs {
  /** Esegue davvero la cancellazione. Senza, lo script si limita a contare. */
  execute: boolean;
  /** Consente di agire su un database che non è locale (es. quello reale). */
  remote: boolean;
  /** Nome del database digitato dall'utente per confermare l'esecuzione. */
  confirmDb: string | undefined;
}

export type PurgeCheck =
  | { ok: true; mode: "dry-run" | "execute" }
  | { ok: false; error: string };

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function parsePurgeArgs(argv: string[]): PurgeArgs {
  const args: PurgeArgs = { execute: false, remote: false, confirmDb: undefined };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--execute") args.execute = true;
    else if (a === "--remote") args.remote = true;
    else if (a === "--confirm-db") args.confirmDb = argv[++i];
    else if (a.startsWith("--confirm-db=")) args.confirmDb = a.slice("--confirm-db=".length);
  }
  return args;
}

function hostOf(uri: string | undefined): string | null {
  if (!uri) return null;
  try {
    return new URL(uri).hostname;
  } catch {
    return null;
  }
}

/** "host / database" senza utente né password, sicuro da stampare. */
export function targetLabel(uri: string | undefined, db: string): string {
  return `${hostOf(uri) ?? "(indirizzo non valido)"} / ${db}`;
}

export function checkPurge(args: PurgeArgs, uri: string | undefined, db: string): PurgeCheck {
  const host = hostOf(uri);
  if (!host) return { ok: false, error: "MONGODB_URI mancante o non valido." };
  if (!LOCAL_HOSTS.has(host) && !args.remote) {
    return {
      ok: false,
      error:
        `Il database ${host} non è locale: per agire su un database reale aggiungi --remote ` +
        "(scelta deliberata, vedi la guida in cima allo script).",
    };
  }
  if (!args.execute) return { ok: true, mode: "dry-run" };
  if (args.confirmDb !== db) {
    return {
      ok: false,
      error: `Per eseguire davvero scrivi --confirm-db=${db} (il nome esatto del database di destinazione).`,
    };
  }
  return { ok: true, mode: "execute" };
}
