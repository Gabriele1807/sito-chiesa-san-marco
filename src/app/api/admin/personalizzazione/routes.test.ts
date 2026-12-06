import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/mongo/client", () => ({ getDb: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ requireAdminSession: vi.fn() }));
vi.mock("@/lib/mongo/audit-log", () => ({ logAdminAction: vi.fn() }));
vi.mock("@/lib/cache/content-revalidate", () => ({ revalidateSiteContent: vi.fn() }));
vi.mock("@/lib/mongo/site-content", () => ({
  readAllOverrides: vi.fn(async () => ({ "contatti.telefonoOrari": { it: "Lun 9–10" } })),
  saveOverride: vi.fn(async () => ({ before: null, after: {} })),
  resetOverride: vi.fn(async () => true),
  setHidden: vi.fn(async () => true),
  listHistory: vi.fn(async () => []),
}));

import { requireAdminSession } from "@/lib/auth/session";
import { logAdminAction } from "@/lib/mongo/audit-log";
import { revalidateSiteContent } from "@/lib/cache/content-revalidate";
import * as store from "@/lib/mongo/site-content";
import * as route from "./route";
import * as storico from "./storico/route";

const base = { id: "a1", username: "marco", nome: "M", cognome: "R" };
const admin = { ...base, ruolo: "admin" as const };
const superadmin = { ...base, id: "s1", username: "capo", ruolo: "superadmin" as const };

function req(method: string, body?: unknown, query = "") {
  return new Request(`http://localhost/api/admin/personalizzazione${query}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe("API Personalizzazione: accesso", () => {
  beforeEach(() => vi.clearAllMocks());

  it("senza sessione admin tutto risponde 401 senza toccare il database", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(null);
    const res = await Promise.all([
      route.GET(),
      route.PUT(req("PUT", { key: "contatti.telefonoOrari", it: "x" })),
      route.DELETE(req("DELETE", undefined, "?key=contatti.telefonoOrari")),
      storico.GET(req("GET", undefined, "?key=contatti.telefonoOrari")),
    ]);
    expect(res.map((r) => r.status)).toEqual([401, 401, 401, 401]);
    expect(store.saveOverride).not.toHaveBeenCalled();
    expect(store.resetOverride).not.toHaveBeenCalled();
    expect(store.readAllOverrides).not.toHaveBeenCalled();
  });

  it("un admin può modificare un campo non sensibile", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    const res = await route.PUT(req("PUT", { key: "contatti.telefonoOrari", it: "Lun–Ven 9–12", ar: "" }));
    expect(res.status).toBe(200);
    expect(store.saveOverride).toHaveBeenCalledWith(
      "contatti.telefonoOrari",
      { it: "Lun–Ven 9–12" },
      { id: "a1", username: "marco" }
    );
    expect(revalidateSiteContent).toHaveBeenCalledTimes(1);
    expect(logAdminAction).toHaveBeenCalledWith(
      admin,
      expect.objectContaining({ entity: "personalizzazione", entityId: "contatti.telefonoOrari", action: "update" })
    );
  });

  it("un admin NON può modificare né ripristinare i dati dell'ente (403)", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    for (const key of ["ente.taxCode", "ente.pec", "ente.legalRepresentative", "common.nomeChiesa", "contatti.indirizzoVia"]) {
      const put = await route.PUT(req("PUT", { key, it: "12345678901" }));
      const del = await route.DELETE(req("DELETE", undefined, `?key=${key}`));
      expect([put.status, del.status], key).toEqual([403, 403]);
    }
    expect(store.saveOverride).not.toHaveBeenCalled();
    expect(store.resetOverride).not.toHaveBeenCalled();
    expect(revalidateSiteContent).not.toHaveBeenCalled();
  });

  it("un superadmin può modificare i dati dell'ente", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(superadmin as never);
    const res = await route.PUT(req("PUT", { key: "ente.taxCode", it: "97123450156" }));
    expect(res.status).toBe(200);
    expect(store.saveOverride).toHaveBeenCalledWith("ente.taxCode", { it: "97123450156" }, { id: "s1", username: "capo" });
  });

  it("un admin può nascondere e rimostrare un dato nascondibile, senza inviare testi", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    const res = await route.PUT(req("PUT", { key: "contatti.emailIndirizzo", hidden: true }));
    expect(res.status).toBe(200);
    expect(store.setHidden).toHaveBeenCalledWith("contatti.emailIndirizzo", true, { id: "a1", username: "marco" });
    expect(store.saveOverride).not.toHaveBeenCalled();
    expect(revalidateSiteContent).toHaveBeenCalledTimes(1);
    expect(logAdminAction).toHaveBeenCalledWith(
      admin,
      expect.objectContaining({ entityId: "contatti.emailIndirizzo", summary: expect.stringContaining("nascosto") })
    );
    const back = await route.PUT(req("PUT", { key: "contatti.emailIndirizzo", hidden: false }));
    expect(back.status).toBe(200);
    expect(store.setHidden).toHaveBeenLastCalledWith("contatti.emailIndirizzo", false, { id: "a1", username: "marco" });
  });

  it("nascondere un dato che non è nascondibile, o con testi mescolati, è rifiutato (400)", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    const notHideable = await route.PUT(req("PUT", { key: "home.heroTitle", hidden: true }));
    const mixed = await route.PUT(req("PUT", { key: "contatti.emailIndirizzo", hidden: true, it: "x@y.it" }));
    const notBool = await route.PUT(req("PUT", { key: "contatti.emailIndirizzo", hidden: "si" }));
    expect([notHideable.status, mixed.status, notBool.status]).toEqual([400, 400, 400]);
    expect(store.setHidden).not.toHaveBeenCalled();
  });

  it("un admin NON può nascondere i dati dell'ente (403), un superadmin sì", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    const denied = await route.PUT(req("PUT", { key: "ente.taxCode", hidden: true }));
    expect(denied.status).toBe(403);
    expect(store.setHidden).not.toHaveBeenCalled();
    vi.mocked(requireAdminSession).mockResolvedValue(superadmin as never);
    const ok = await route.PUT(req("PUT", { key: "ente.taxCode", hidden: true }));
    expect(ok.status).toBe(200);
    expect(store.setHidden).toHaveBeenCalledWith("ente.taxCode", true, { id: "s1", username: "capo" });
  });

  it("GET segnala quali dati sono nascondibili e quali sono nascosti, senza mescolarli ai testi", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    vi.mocked(store.readAllOverrides).mockResolvedValueOnce({
      "contatti.emailIndirizzo": { hidden: true },
      "contatti.telefonoOrari": { it: "Lun 9–10" },
    });
    const body = await (await route.GET()).json();
    const f = (k: string) => body.fields.find((x: { key: string }) => x.key === k);
    expect(f("contatti.emailIndirizzo")).toMatchObject({ hideable: true, hidden: true, override: null });
    expect(f("contatti.telefonoOrari")).toMatchObject({ hideable: true, hidden: false, override: { it: "Lun 9–10" } });
    expect(f("home.heroTitle")).toMatchObject({ hideable: false, hidden: false });
  });

  it("GET segnala per ogni campo se chi chiede può modificarlo", async () => {
    vi.mocked(requireAdminSession).mockResolvedValue(admin as never);
    const body = await (await route.GET()).json();
    const byKey = new Map<string, { canEdit: boolean; override: unknown; defaults: { it: string; ar: string } }>(
      body.fields.map((f: { key: string }) => [f.key, f])
    );
    expect(byKey.get("contatti.telefonoOrari")?.canEdit).toBe(true);
    expect(byKey.get("contatti.telefonoOrari")?.override).toEqual({ it: "Lun 9–10" });
    expect(byKey.get("ente.taxCode")?.canEdit).toBe(false);
    expect(byKey.get("home.heroTitle")?.defaults.it.length).toBeGreaterThan(0);
    expect(byKey.get("home.heroTitle")?.defaults.ar.length).toBeGreaterThan(0);
  });
});

describe("API Personalizzazione: validazione", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAdminSession).mockResolvedValue(superadmin as never);
  });

  it("rifiuta chiavi fuori dal registro (testi legali, auth, chiavi inventate)", async () => {
    for (const key of ["legal.footerPrivacy", "auth.loginTitle", "cookie.banner", "__proto__", "nome.inventato"]) {
      const res = await route.PUT(req("PUT", { key, it: "x" }));
      expect(res.status, key).toBe(400);
    }
    expect(store.saveOverride).not.toHaveBeenCalled();
  });

  it("rifiuta testi con sintassi dei messaggi o HTML", async () => {
    for (const it of ["Ciao {nome}", "<script>alert(1)</script>", "x } y"]) {
      const res = await route.PUT(req("PUT", { key: "home.heroTitle", it }));
      expect(res.status, it).toBe(400);
    }
    expect(store.saveOverride).not.toHaveBeenCalled();
  });

  it("rifiuta indirizzi di email e codici fiscali non validi", async () => {
    expect((await route.PUT(req("PUT", { key: "contatti.emailIndirizzo", it: "non-una-email" }))).status).toBe(400);
    expect((await route.PUT(req("PUT", { key: "ente.taxCode", it: "123" }))).status).toBe(400);
  });

  it("indica in quale lingua è l'errore", async () => {
    const res = await route.PUT(req("PUT", { key: "home.heroTitle", it: "ok", ar: "<b>" }));
    expect(res.status).toBe(400);
    expect((await res.json()).field).toBe("ar");
  });

  it("rifiuta un body non valido o senza testi", async () => {
    expect((await route.PUT(req("PUT", { key: "home.heroTitle" }))).status).toBe(400);
    expect((await route.PUT(new Request("http://localhost/x", { method: "PUT", body: "non json" }))).status).toBe(400);
    expect((await route.PUT(req("PUT", { key: { $ne: null }, it: "x" }))).status).toBe(400);
  });

  it("il ripristino registra l'azione e fa scadere la cache", async () => {
    const res = await route.DELETE(req("DELETE", undefined, "?key=home.heroTitle"));
    expect(res.status).toBe(200);
    expect(store.resetOverride).toHaveBeenCalledWith("home.heroTitle", { id: "s1", username: "capo" });
    expect(revalidateSiteContent).toHaveBeenCalledTimes(1);
    expect(logAdminAction).toHaveBeenCalledWith(
      superadmin,
      expect.objectContaining({ action: "delete", entity: "personalizzazione" })
    );
  });

  it("ripristinare un campo mai modificato risponde 404", async () => {
    vi.mocked(store.resetOverride).mockResolvedValueOnce(false);
    expect((await route.DELETE(req("DELETE", undefined, "?key=home.heroTitle"))).status).toBe(404);
  });

  it("lo storico rifiuta chiavi fuori registro", async () => {
    expect((await storico.GET(req("GET", undefined, "?key=auth.loginTitle"))).status).toBe(400);
    expect((await storico.GET(req("GET", undefined, "?key=home.heroTitle"))).status).toBe(200);
  });

  it("se il database non risponde il salvataggio dà un errore, senza aggiornare la cache", async () => {
    vi.mocked(store.saveOverride).mockRejectedValueOnce(new Error("down"));
    const res = await route.PUT(req("PUT", { key: "home.heroTitle", it: "Nuovo titolo" }));
    expect(res.status).toBe(500);
    expect(revalidateSiteContent).not.toHaveBeenCalled();
  });
});
