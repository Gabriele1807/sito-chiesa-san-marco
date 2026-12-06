/**
 * API del pannello Personalizzazione.
 *
 * GET     elenco dei gruppi e dei campi con testo predefinito, modifica attuale
 *         e se l'admin che chiede può modificarlo.
 * PUT     { key, it?, ar? } salva la modifica di un campo;
 *         { key, hidden } nasconde o mostra sul sito un dato nascondibile
 *         (il testo salvato non cambia).
 * DELETE  ?key= ripristina il testo predefinito.
 *
 * Le regole stanno qui, non nella pagina: chiave fuori dal registro → 400,
 * campo dei dati dell'ente senza il permesso "sensibili" → 403, testo non
 * valido → 400 (vedi site-content/validate.ts). Ogni modifica scrive la
 * cronologia e una voce nel registro attività, e fa scadere subito la cache.
 */
import { NextResponse } from "next/server";
import { badRequest, readJson, unauthorized } from "@/lib/admin/calendario-route";
import { requireAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { logAdminAction } from "@/lib/mongo/audit-log";
import { readAllOverrides, resetOverride, saveOverride, setHidden } from "@/lib/mongo/site-content";
import { revalidateSiteContent } from "@/lib/cache/content-revalidate";
import { FIELDS, GROUPS, getField } from "@/lib/site-content/registry";
import { canEditField } from "@/lib/site-content/access";
import { defaultsFor } from "@/lib/site-content/defaults";
import { validateInput } from "@/lib/site-content/validate";
import it from "@/messages/it.json";
import ar from "@/messages/ar.json";

function forbidden() {
  return NextResponse.json({ error: "Non hai il permesso di modificare questo contenuto" }, { status: 403 });
}

/** Solo i testi: lo stato "nascosto" viaggia a parte. */
function textOverride(stored: { it?: string; ar?: string } | undefined) {
  if (!stored || (stored.it === undefined && stored.ar === undefined)) return null;
  const out: { it?: string; ar?: string } = {};
  if (stored.it !== undefined) out.it = stored.it;
  if (stored.ar !== undefined) out.ar = stored.ar;
  return out;
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin || !hasPermission(admin.ruolo, "personalizzazione.read")) return unauthorized();
  try {
    const overrides = await readAllOverrides();
    return NextResponse.json({
      groups: GROUPS,
      fields: FIELDS.map((f) => ({
        key: f.key,
        group: f.group,
        label: f.label,
        hint: f.hint,
        type: f.type,
        maxLen: f.maxLen,
        bilingual: f.bilingual,
        defaults: defaultsFor(f, { it, ar }),
        override: textOverride(overrides[f.key]),
        hideable: f.hideable === true,
        hidden: f.hideable === true && overrides[f.key]?.hidden === true,
        canEdit: canEditField(admin.ruolo, f),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Database non raggiungibile" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdminSession();
  if (!admin || !hasPermission(admin.ruolo, "personalizzazione.read")) return unauthorized();

  const body = (await readJson(request)) as
    | { key?: unknown; it?: unknown; ar?: unknown; hidden?: unknown }
    | undefined;
  if (!body || typeof body !== "object" || typeof body.key !== "string") return badRequest("Richiesta non valida");
  const def = getField(body.key);
  if (!def) return badRequest("Contenuto non modificabile");
  if (!canEditField(admin.ruolo, def)) return forbidden();

  // Nascondi / mostra: nessun testo nella richiesta.
  if (body.hidden !== undefined) {
    if (typeof body.hidden !== "boolean" || body.it !== undefined || body.ar !== undefined) {
      return badRequest("Richiesta non valida");
    }
    if (!def.hideable) return badRequest("Questo contenuto non si può nascondere");
    try {
      const changed = await setHidden(def.key, body.hidden, { id: admin.id, username: admin.username });
      if (changed) {
        revalidateSiteContent();
        await logAdminAction(admin, {
          action: "update",
          entity: "personalizzazione",
          entityId: def.key,
          summary: `"${def.label}" ${body.hidden ? "nascosto dal sito" : "di nuovo visibile sul sito"}`,
        });
      }
      return NextResponse.json({ success: true, hidden: body.hidden });
    } catch {
      return NextResponse.json({ error: "Operazione non riuscita" }, { status: 500 });
    }
  }

  const parsed = validateInput(def, { it: body.it, ar: body.ar });
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error, field: parsed.field }, { status: 400 });
  }

  try {
    await saveOverride(def.key, parsed.value, { id: admin.id, username: admin.username });
    revalidateSiteContent();
    const langs = [parsed.value.it !== undefined ? "italiano" : null, parsed.value.ar !== undefined ? "arabo" : null]
      .filter(Boolean)
      .join(" e ");
    await logAdminAction(admin, {
      action: "update",
      entity: "personalizzazione",
      entityId: def.key,
      summary: `"${def.label}" modificato (${langs})`,
    });
    return NextResponse.json({ success: true, override: parsed.value });
  } catch {
    return NextResponse.json({ error: "Salvataggio non riuscito" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdminSession();
  if (!admin || !hasPermission(admin.ruolo, "personalizzazione.read")) return unauthorized();

  const key = new URL(request.url).searchParams.get("key");
  const def = key ? getField(key) : undefined;
  if (!def) return badRequest("Contenuto non modificabile");
  if (!canEditField(admin.ruolo, def)) return forbidden();

  try {
    const removed = await resetOverride(def.key, { id: admin.id, username: admin.username });
    if (!removed) return NextResponse.json({ error: "Nessuna modifica da annullare" }, { status: 404 });
    revalidateSiteContent();
    await logAdminAction(admin, {
      action: "delete",
      entity: "personalizzazione",
      entityId: def.key,
      summary: `"${def.label}" ripristinato al testo predefinito`,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Operazione non riuscita" }, { status: 500 });
  }
}
