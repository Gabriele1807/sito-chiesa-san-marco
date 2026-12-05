/**
 * GET /api/admin/personalizzazione/storico?key=… — ultime modifiche di un
 * campo (chi, quando, valore prima e dopo). Solo lettura.
 */
import { NextResponse } from "next/server";
import { badRequest, unauthorized } from "@/lib/admin/calendario-route";
import { requireAdminSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { listHistory } from "@/lib/mongo/site-content";
import { getField } from "@/lib/site-content/registry";

export async function GET(request: Request) {
  const admin = await requireAdminSession();
  if (!admin || !hasPermission(admin.ruolo, "personalizzazione.read")) return unauthorized();
  const key = new URL(request.url).searchParams.get("key");
  if (!key || !getField(key)) return badRequest("Contenuto non modificabile");
  try {
    return NextResponse.json({ entries: await listHistory(key, 20) });
  } catch {
    return NextResponse.json({ error: "Database non raggiungibile" }, { status: 503 });
  }
}
