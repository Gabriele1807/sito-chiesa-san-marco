import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Ordine dei controlli nel login unificato: la password viene verificata
 * PRIMA dello stato dell'account. Con password sbagliata la risposta è
 * sempre l'errore generico, anche se l'account esiste ed è disattivato.
 */

vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ set: vi.fn() })) }));
vi.mock("@/lib/supabase/server", () => ({ supabaseAdmin: { from: vi.fn() } }));
vi.mock("@/lib/auth/password", () => ({ verifyPassword: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ createSession: vi.fn() }));
vi.mock("@/lib/mongo/audit-log", () => ({ logAdminAction: vi.fn() }));
vi.mock("@/lib/mongo/users", () => ({
  findUserByEmail: vi.fn(),
  findUserByUsername: vi.fn(),
  updateUserLastAccess: vi.fn(),
}));
vi.mock("@/lib/mongo/sessions", () => ({
  createUserSession: vi.fn(async () => ({ token: "t", expiresAt: new Date(Date.now() + 1000) })),
}));
vi.mock("@/lib/auth/rate-limit", () => ({
  isRateLimited: vi.fn(async () => false),
  recordFailedAttempt: vi.fn(),
  resetAttempts: vi.fn(),
  remainingAttempts: vi.fn(async () => 4),
  getClientIp: vi.fn(() => "203.0.113.1"),
}));

import { POST } from "./route";
import { supabaseAdmin } from "@/lib/supabase/server";
import { verifyPassword } from "@/lib/auth/password";
import { findUserByUsername } from "@/lib/mongo/users";
import { recordFailedAttempt } from "@/lib/auth/rate-limit";

const mocked = <T>(fn: T) => fn as unknown as ReturnType<typeof vi.fn>;

/** Query Supabase che restituisce `row` sia per username sia per email. */
function supabaseReturns(row: unknown) {
  const chain = {
    select: () => chain,
    eq: () => chain,
    maybeSingle: async () => ({ data: row, error: null }),
    update: () => chain,
  };
  mocked(supabaseAdmin.from).mockReturnValue(chain);
}

function login(identifier: string, password: string) {
  return POST(
    new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),
  );
}

describe("POST /api/auth/login: ordine dei controlli", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    supabaseReturns(null);
  });

  it("utente disattivato + password sbagliata: errore generico 401", async () => {
    mocked(findUserByUsername).mockResolvedValue({ _id: "u1", passwordHash: "h", attivo: false });
    mocked(verifyPassword).mockResolvedValue(false);

    const res = await login("mario", "sbagliata");
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Credenziali non valide");
    expect(body.error).not.toMatch(/disattivat/i);
    expect(recordFailedAttempt).toHaveBeenCalled();
  });

  it("utente disattivato + password corretta: messaggio di account disattivato 403", async () => {
    mocked(findUserByUsername).mockResolvedValue({ _id: "u1", passwordHash: "h", attivo: false });
    mocked(verifyPassword).mockResolvedValue(true);

    const res = await login("mario", "giusta");
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("Account disattivato.");
  });

  it("admin disattivato + password sbagliata: errore generico 401", async () => {
    supabaseReturns({ id: "a1", username: "admin", password_hash: "h", attivo: false });
    mocked(findUserByUsername).mockResolvedValue(null);
    mocked(verifyPassword).mockResolvedValue(false);

    const res = await login("admin", "sbagliata");
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("Credenziali non valide");
  });

  it("admin disattivato + password corretta: messaggio di account admin disattivato 403", async () => {
    supabaseReturns({ id: "a1", username: "admin", password_hash: "h", attivo: false });
    mocked(verifyPassword).mockResolvedValue(true);

    const res = await login("admin", "giusta");
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("Account admin disattivato. Contatta il superadmin.");
  });
});
