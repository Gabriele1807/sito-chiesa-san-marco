import { describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (...a: unknown[]) => revalidateTag(...a) }));

import { revalidatePublicContent, revalidateSiteContent } from "./content-revalidate";

describe("content-revalidate", () => {
  it("i contenuti pubblici si aggiornano in modo morbido (stale-while-revalidate)", () => {
    revalidatePublicContent("eventi");
    expect(revalidateTag).toHaveBeenCalledWith("content", "max");
    expect(revalidateTag).toHaveBeenCalledWith("eventi", "max");
  });

  it("i testi personalizzati scadono subito: chi salva rivede subito la modifica", () => {
    revalidateTag.mockClear();
    revalidateSiteContent();
    expect(revalidateTag).toHaveBeenCalledWith("site-content", { expire: 0 });
  });
});
