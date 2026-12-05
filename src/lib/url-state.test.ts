import { describe, it, expect } from "vitest";
import { withHash, withSearchParam } from "./url-state";

const BASE = "http://localhost:3100";

describe("withSearchParam", () => {
  it("sets a parameter and keeps path, other parameters and hash", () => {
    expect(withSearchParam(`${BASE}/calendario?data=2027-01-19#feste`, "anno", "1744")).toBe(
      "/calendario?data=2027-01-19&anno=1744#feste"
    );
  });

  it("replaces an existing value", () => {
    expect(withSearchParam(`${BASE}/calendario?anno=1743`, "anno", "1745")).toBe(
      "/calendario?anno=1745"
    );
  });

  it("removes the parameter and the question mark when it was the only one", () => {
    expect(withSearchParam(`${BASE}/calendario?anno=1743#feste`, "anno", null)).toBe(
      "/calendario#feste"
    );
  });

  it("returns a relative address, never the origin", () => {
    expect(withSearchParam(`${BASE}/calendario`, "anno", "1743").startsWith("/")).toBe(true);
  });
});

describe("withHash", () => {
  it("sets the hash and keeps path and query", () => {
    expect(withHash(`${BASE}/calendario?data=2027-01-19`, "feste")).toBe(
      "/calendario?data=2027-01-19#feste"
    );
  });

  it("removes the hash", () => {
    expect(withHash(`${BASE}/calendario?anno=1743#feste`, null)).toBe("/calendario?anno=1743");
  });
});
