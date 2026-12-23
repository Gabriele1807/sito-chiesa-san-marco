/**
 * API pubblica: GET /api/letture?data=AAAA-MM-GG&lingua=it|ar
 *
 * Indice delle letture di un giorno (solo riferimenti, nessun testo): serve
 * alla pagina del calendario, che cambia giorno nel browser. Dati salvati nel
 * progetto: niente database né servizi esterni, a parte la visibilità della sezione.
 */

import { NextResponse } from "next/server";
import { withTimeout, CALENDARIO_TIMEOUT_MS } from "@/lib/calendario-data";
import { gregorianToJdn } from "@/lib/calendario/jdn";
import { parseDateParam } from "@/lib/calendario/params";
import { indiceLetture } from "@/lib/letture/indice";
import { letturePerGiorno } from "@/lib/letture/letture";
import { CALENDARIO_SECTION_ID } from "@/lib/mongo/calendario";
import { getSectionAccess } from "@/lib/section-access";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = parseDateParam(searchParams.get("data") ?? undefined);
  const lingua = searchParams.get("lingua") === "ar" ? "ar" : "it";
  if (!data) return NextResponse.json({ error: "Data non valida" }, { status: 400 });

  // Stessa visibilità della pagina (in caso di errore: accesso consentito).
  const access = await withTimeout(
    getSectionAccess(CALENDARIO_SECTION_ID),
    CALENDARIO_TIMEOUT_MS
  ).catch(() => "full" as const);
  if (access !== "full") {
    return NextResponse.json({ error: "Sezione non disponibile" }, { status: 403 });
  }

  const [y, m, d] = data.split("-").map(Number);
  const giorno = letturePerGiorno(gregorianToJdn(y, m, d), lingua);
  return NextResponse.json(
    { voci: giorno ? indiceLetture(giorno.sezioni) : [], dueSerie: Boolean(giorno?.alternativa) },
    // La risposta dipende dal ruolo (visibilità): cache solo nel browser.
    { headers: { "Cache-Control": "private, max-age=300" } }
  );
}
