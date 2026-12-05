#!/usr/bin/env node
/**
 * Esegue un comando (build, start, seed, Playwright) con l'ambiente di TEST.
 *
 *   node scripts/e2e/test-env.mjs <comando> [argomenti...]
 *
 * Perché serve: Next.js carica sempre `.env.local` quando NODE_ENV non è
 * "test" (node_modules/@next/env), e `.env.local` punta al database di
 * produzione. @next/env però non sovrascrive una variabile già presente
 * nell'ambiente, nemmeno se vuota. Questo script:
 *
 * 1. legge solo i NOMI delle chiavi di `.env.local`, `.env`, `.env.production`,
 *    `.env.production.local` (mai i valori) e le imposta vuote;
 * 2. sovrappone i valori di `.env.test` (non tracciato da git);
 * 3. si rifiuta di partire se MONGODB_URI non punta a localhost/127.0.0.1.
 *
 * Così nessun valore di `.env.local` raggiunge l'applicazione.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..", "..");
const MASKED_FILES = [".env.local", ".env", ".env.production", ".env.production.local", ".env.development", ".env.development.local"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

function parseKeys(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => l.replace(/^export\s+/, "").split("=")[0].trim())
    .filter(Boolean);
}

function parseValues(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const key = line.slice(0, i).replace(/^export\s+/, "").trim();
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

export function buildTestEnv() {
  const testFile = resolve(root, ".env.test");
  if (!existsSync(testFile)) {
    throw new Error(".env.test mancante: crealo dal modello in scripts/e2e/README.md");
  }
  const testValues = parseValues(readFileSync(testFile, "utf8"));

  const env = { ...process.env };
  const masked = [];
  for (const name of MASKED_FILES) {
    const file = resolve(root, name);
    if (!existsSync(file)) continue;
    for (const key of parseKeys(readFileSync(file, "utf8"))) {
      env[key] = "";
      masked.push(key);
    }
  }
  Object.assign(env, testValues);
  // Build di test in una cartella separata: un `next build` lanciato altrove
  // con .env.local non può sovrascriverla.
  env.NEXT_DIST_DIR = ".next-test";

  let host;
  try {
    host = new URL(env.MONGODB_URI).hostname;
  } catch {
    throw new Error("MONGODB_URI di .env.test assente o non valido");
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(`MONGODB_URI punta a "${host}": ammesso solo un MongoDB locale`);
  }
  if (!env.MONGODB_DB || !env.MONGODB_DB.endsWith("_test")) {
    throw new Error("MONGODB_DB deve terminare con _test");
  }
  return { env, masked: [...new Set(masked)] };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("test-env.mjs")) {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd) {
    console.error("Uso: node scripts/e2e/test-env.mjs <comando> [argomenti...]");
    process.exit(2);
  }
  let built;
  try {
    built = buildTestEnv();
  } catch (err) {
    console.error(`[test-env] ${err.message}`);
    process.exit(1);
  }
  console.error(
    `[test-env] MongoDB ${new URL(built.env.MONGODB_URI).host}/${built.env.MONGODB_DB}; ` +
      `${built.masked.length} chiavi di .env.local e simili neutralizzate (solo i nomi letti)`,
  );
  // Su Windows npx è un .cmd e serve la shell: si passa un'unica riga di
  // comando (gli argomenti vengono da chi lancia lo script, non da input esterno).
  const quote = (a) => (/[\s"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a);
  const child =
    process.platform === "win32"
      ? spawn([cmd, ...args].map(quote).join(" "), { cwd: root, env: built.env, stdio: "inherit", shell: true })
      : spawn(cmd, args, { cwd: root, env: built.env, stdio: "inherit" });
  child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
}
