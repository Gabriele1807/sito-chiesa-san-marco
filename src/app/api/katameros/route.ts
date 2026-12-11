/**
 * API pubblica: GET /api/katameros?set=annual:04-02
 *
 * Restituisce le letture del Katameros (Paolino, Cattolico, Atti, Salmi e
 * Vangeli) di un solo insieme, scelto dal client con `selectKatameros`
 * a partire dal giorno liturgico mostrato nel calendario (live o scelto a mano).
 * Testo: La Bibbia di Gerusalemme.
 */

import { NextResponse } from "next/server";
import { getKatamerosSet } from "@/lib/katameros/data";
import { getSectionAccess } from "@/lib/section-access";
import { withTimeout, CALENDARIO_TIMEOUT_MS } from "@/lib/calendario-data";
import { CALENDARIO_SECTION_ID } from "@/lib/mongo/calendario";

export async function GET(request: Request) {
  const setId = new URL(request.url).searchParams.get("set") ?? "";
  const data = getKatamerosSet(setId);
  if (!data) {
    return NextResponse.json({ error: "Insieme di letture non valido" }, { status: 400 });
  }

  // Stessa visibilità della pagina /calendario (in caso di errore: accesso consentito).
  const access = await withTimeout(
    getSectionAccess(CALENDARIO_SECTION_ID),
    CALENDARIO_TIMEOUT_MS
  ).catch(() => "full" as const);
  if (access !== "full") {
    return NextResponse.json({ error: "Sezione non disponibile" }, { status: 403 });
  }

  return NextResponse.json(data, {
    // Il testo non cambia, ma la risposta dipende dalla visibilità della sezione.
    headers: { "Cache-Control": "private, max-age=86400" },
  });
}
