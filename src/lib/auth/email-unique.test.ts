import { describe, it, expect, vi, beforeEach } from "vitest";

const ilike = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  supabaseAdmin: {
    from: vi.fn(() => ({ select: () => ({ ilike }) })),
  },
}));

import { isAdminEmailTaken, normalizeEmail } from "./email-unique";

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Mario.Rossi@Example.COM ")).toBe("mario.rossi@example.com");
  });
});

describe("isAdminEmailTaken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("is false when no admin uses the email", async () => {
    ilike.mockResolvedValue({ data: [], error: null });
    expect(await isAdminEmailTaken("a@example.com")).toBe(false);
  });

  it("is true when another admin uses it", async () => {
    ilike.mockResolvedValue({ data: [{ id: "a2" }], error: null });
    expect(await isAdminEmailTaken("a@example.com", "a1")).toBe(true);
  });

  it("ignores the excluded admin (the account itself)", async () => {
    ilike.mockResolvedValue({ data: [{ id: "a1" }], error: null });
    expect(await isAdminEmailTaken("a@example.com", "a1")).toBe(false);
  });

  it("escapes LIKE wildcards so an underscore does not match any character", async () => {
    ilike.mockResolvedValue({ data: [], error: null });
    await isAdminEmailTaken("Mario_Rossi@Example.com");
    expect(ilike).toHaveBeenCalledWith("email", "mario\\_rossi@example.com");
  });

  it("throws on a database error instead of reporting the email as free", async () => {
    ilike.mockResolvedValue({ data: null, error: { message: "boom" } });
    await expect(isAdminEmailTaken("a@example.com")).rejects.toThrow("boom");
  });
});
