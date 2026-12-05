import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "./same-origin";

const base = { origin: null, secFetchSite: null, hosts: ["sanmarco.example"] };

describe("isSameOriginRequest", () => {
  it("ammette sempre i metodi sicuri", () => {
    expect(isSameOriginRequest({ ...base, method: "GET", origin: "https://evil.example" })).toBe(true);
    expect(isSameOriginRequest({ ...base, method: "HEAD", secFetchSite: "cross-site" })).toBe(true);
  });

  it("ammette una POST con Origin dello stesso host", () => {
    expect(isSameOriginRequest({ ...base, method: "POST", origin: "https://sanmarco.example" })).toBe(true);
  });

  it("rifiuta una POST con Origin di un altro sito", () => {
    expect(isSameOriginRequest({ ...base, method: "POST", origin: "https://evil.example" })).toBe(false);
    expect(isSameOriginRequest({ ...base, method: "DELETE", origin: "https://sanmarco.example.evil.example" })).toBe(false);
  });

  it("rifiuta Origin null o malformato", () => {
    expect(isSameOriginRequest({ ...base, method: "POST", origin: "null" })).toBe(false);
    expect(isSameOriginRequest({ ...base, method: "POST", origin: "not a url" })).toBe(false);
  });

  it("confronta anche con X-Forwarded-Host, porta inclusa", () => {
    expect(
      isSameOriginRequest({
        method: "PATCH",
        origin: "http://localhost:3000",
        secFetchSite: null,
        hosts: ["internal:8080", "localhost:3000, proxy.local"],
      }),
    ).toBe(true);
    expect(isSameOriginRequest({ ...base, method: "POST", origin: "https://sanmarco.example:8443" })).toBe(false);
  });

  it("senza Origin usa Sec-Fetch-Site", () => {
    expect(isSameOriginRequest({ ...base, method: "POST", secFetchSite: "cross-site" })).toBe(false);
    expect(isSameOriginRequest({ ...base, method: "POST", secFetchSite: "same-origin" })).toBe(true);
    expect(isSameOriginRequest({ ...base, method: "POST", secFetchSite: "none" })).toBe(true);
  });

  it("senza header del browser non è un vettore CSRF e passa", () => {
    expect(isSameOriginRequest({ ...base, method: "POST" })).toBe(true);
  });
});
