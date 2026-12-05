import { defineConfig, devices } from "@playwright/test";

/**
 * Test end-to-end contro la build di produzione locale.
 *
 * Il server parte SOLO tramite scripts/e2e/test-env.mjs, che usa .env.test,
 * neutralizza le chiavi di .env.local e si rifiuta di partire se MONGODB_URI
 * non è un MongoDB locale. Prima dei test:
 *
 *   docker start sanmarco-test-mongo   (oppure vedi scripts/e2e/README.md)
 *   node scripts/e2e/test-env.mjs npx tsx scripts/e2e/seed-test-db.ts
 *   node scripts/e2e/test-env.mjs npx next build
 *   npx playwright test
 */
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node scripts/e2e/test-env.mjs npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/privacy`,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
