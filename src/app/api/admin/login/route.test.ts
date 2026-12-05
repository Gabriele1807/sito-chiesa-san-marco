import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Login admin: la password viene verificata PRIMA dello stato dell'account,
 * così chi non conosce la password non scopre che l'account esiste ed è
 * disattivato.
 */

vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ set: vi.fn() })) }));
vi.mock("@/lib/supabase/server", () => ({ supabaseAdmin: { from: vi.fn() } }));
vi.mock("@/lib/auth/password", () => ({ verifyPassword: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ createSession: vi.fn() }));
vi.mock("@/lib/mongo/audit-log", () => ({ logAdminAction: vi.fn() }));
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
import { recordFailedAttempt } from "@/lib/auth/rate-limit";

const mocked = <T>(fn: T) => fn as unknown as ReturnType<typeof vi.fn>;

function supabaseReturns(row: unknown) {
  const chain = {
    select: () => chain,
    eq: () => chain,
    single: async () => ({ data: row, error: row ? null : { message: "not found" } }),
  };
  mocked(supabaseAdmin.from).mockReturnValue(chain);
}

function login(password: string) {
  return POST(
    new Request("http://localhost/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ username: "admin", password }),
    }),
  );
}

describe("POST /api/admin/login: ordine dei controlli", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    supabaseReturns({ id: "a1", username: "admin", password_hash: "h", attivo: false });
  });

  it("account disattivato + password sbagliata: errore generico 401", async () => {
    mocked(verifyPassword).mockResolvedValue(false);

    const res = await login("sbagliata");
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Credenziali non valide");
    expect(body.error).not.toMatch(/disattivat/i);
    expect(recordFailedAttempt).toHaveBeenCalled();
  });

  it("account disattivato + password corretta: messaggio di account disattivato 403", async () => {
    mocked(verifyPassword).mockResolvedValue(true);

    const res = await login("giusta");
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("Account disattivato. Contatta il superadmin.");
  });

  it("utente inesistente: stesso errore generico 401", async () => {
    supabaseReturns(null);
    const res = await login("qualsiasi");
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("Credenziali non valide");
  });
});
