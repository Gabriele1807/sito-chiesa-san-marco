import { describe, expect, it } from "vitest";
import { checkPurge, parsePurgeArgs, targetLabel } from "./prayer-requests-purge-plan";

const LOCAL = "mongodb://127.0.0.1:27018/chiesa_san_marco_test";
const REMOTE = "mongodb+srv://utente:segreto@cluster0.example.mongodb.net/";

describe("parsePurgeArgs", () => {
  it("senza argomenti è una simulazione", () => {
    expect(parsePurgeArgs([])).toEqual({ execute: false, remote: false, confirmDb: undefined });
  });

  it("legge --execute, --remote e --confirm-db=NOME", () => {
    expect(parsePurgeArgs(["--execute", "--remote", "--confirm-db=chiesa"])).toEqual({
      execute: true,
      remote: true,
      confirmDb: "chiesa",
    });
  });

  it("accetta --confirm-db NOME separato da uno spazio", () => {
    expect(parsePurgeArgs(["--confirm-db", "chiesa"]).confirmDb).toBe("chiesa");
  });
});

describe("checkPurge", () => {
  it("la simulazione su un database locale è sempre permessa", () => {
    expect(checkPurge(parsePurgeArgs([]), LOCAL, "chiesa_san_marco_test")).toEqual({
      ok: true,
      mode: "dry-run",
    });
  });

  it("rifiuta un database non locale senza --remote, anche in simulazione", () => {
    const res = checkPurge(parsePurgeArgs([]), REMOTE, "chiesa_san_marco");
    expect(res.ok).toBe(false);
    expect(res.ok === false && res.error).toMatch(/--remote/);
  });

  it("con --remote la simulazione su un database non locale è permessa", () => {
    expect(checkPurge(parsePurgeArgs(["--remote"]), REMOTE, "chiesa_san_marco")).toEqual({
      ok: true,
      mode: "dry-run",
    });
  });

  it("--execute senza conferma del nome del database è rifiutato", () => {
    const res = checkPurge(parsePurgeArgs(["--execute"]), LOCAL, "chiesa_san_marco_test");
    expect(res.ok).toBe(false);
    expect(res.ok === false && res.error).toMatch(/--confirm-db/);
  });

  it("--execute con un nome sbagliato è rifiutato", () => {
    const res = checkPurge(
      parsePurgeArgs(["--execute", "--confirm-db=altro"]),
      LOCAL,
      "chiesa_san_marco_test"
    );
    expect(res.ok).toBe(false);
  });

  it("--execute con il nome giusto su un database locale è permesso", () => {
    expect(
      checkPurge(
        parsePurgeArgs(["--execute", "--confirm-db=chiesa_san_marco_test"]),
        LOCAL,
        "chiesa_san_marco_test"
      )
    ).toEqual({ ok: true, mode: "execute" });
  });

  it("--execute su un database non locale richiede anche --remote", () => {
    const args = parsePurgeArgs(["--execute", "--confirm-db=chiesa_san_marco"]);
    expect(checkPurge(args, REMOTE, "chiesa_san_marco").ok).toBe(false);
    expect(
      checkPurge({ ...args, remote: true }, REMOTE, "chiesa_san_marco")
    ).toEqual({ ok: true, mode: "execute" });
  });

  it("rifiuta un indirizzo non valido", () => {
    expect(checkPurge(parsePurgeArgs([]), "non-un-uri", "db").ok).toBe(false);
    expect(checkPurge(parsePurgeArgs([]), undefined, "db").ok).toBe(false);
  });
});

describe("targetLabel", () => {
  it("mostra host e database ma mai credenziali", () => {
    const label = targetLabel(REMOTE, "chiesa_san_marco");
    expect(label).toContain("cluster0.example.mongodb.net");
    expect(label).toContain("chiesa_san_marco");
    expect(label).not.toContain("segreto");
    expect(label).not.toContain("utente");
  });
});
