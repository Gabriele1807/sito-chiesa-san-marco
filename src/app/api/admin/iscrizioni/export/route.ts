import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { hasPermission } from "@/lib/auth/permissions";
import { getEventoById } from "@/lib/mongo/content";
import { getIscrizioniByEvento } from "@/lib/mongo/registrations";
import { requireAdminSession } from "@/lib/auth/session";
import { withDbRetry, getErrorMessage, isConnectionError } from "@/lib/mongo/operation-retry";
import type { IscrizioneEvento } from "@/types";
import { createPdfTextSanitizer } from "@/lib/pdf/winansi";
import { EMAIL } from "@/lib/email/palette";
import { formattaDataOra } from "@/lib/events/date";

/**
 * GET /api/admin/iscrizioni/export?eventoId=XXX&format=pdf
 *
 * Genera l'esportazione della lista iscritti senza dipendenze esterne:
 *  - pdf: documento PDF server-side
 */

/** Gli stessi colori delle email: il PDF si stampa su carta bianca, dove ogni
    testo resta sopra 4,6:1. */
function daHex(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}
const INCHIOSTRO = daHex(EMAIL.inchiostro);
const SEPPIA = daHex(EMAIL.seppia);
const INDACO = daHex(EMAIL.indaco);
const MINIO = daHex(EMAIL.minio);
const SU_COLORE = daHex(EMAIL.suMinio);
const RIGATURA = daHex(EMAIL.rigatura);

function sanitizeFilename(s: string): string {
  return (s || "evento")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
    .slice(0, 60) || "evento";
}

type ExportColumnKey =
  | "index"
  | "nome"
  | "cognome"
  | "padreNome"
  | "padreCognome"
  | "raccoglimento"
  | "ha_pagato"
  | "telefono"
  | "email"
  | "note"
  | "createdAt";

type ExportColumn = {
  key: ExportColumnKey;
  label: string;
  width: number;
  value: (row: IscrizioneEvento, index: number) => string;
};

const EXPORT_COLUMNS: ExportColumn[] = [
  { key: "index", label: "#", width: 0.45, value: (_row, index) => String(index + 1) },
  { key: "nome", label: "Nome", width: 1.1, value: (row) => row.nome || "" },
  { key: "cognome", label: "Cognome", width: 1.1, value: (row) => row.cognome || "" },
  { key: "padreNome", label: "Nome padre", width: 1.1, value: (row) => row.padreNome || "" },
  { key: "padreCognome", label: "Cognome padre", width: 1.1, value: (row) => row.padreCognome || "" },
  { key: "raccoglimento", label: "Punto raccolta", width: 1.4, value: (row) => {
    if (row.raccoglimentoPunto) return `${row.raccoglimentoPunto.label} ${row.raccoglimentoPunto.orario}`;
    if (row.raccoglimento === 'chiesa') return 'In chiesa';
    if (row.raccoglimento === 'luogo') return 'Al luogo';
    return '';
  } },
  { key: "ha_pagato", label: "Pagamento", width: 0.9, value: (row) => (row.ha_pagato ? "PAGATO" : "") },
  { key: "telefono", label: "Telefono", width: 1.15, value: (row) => row.telefono || "" },
  { key: "email", label: "Email", width: 1.6, value: (row) => row.email || "" },
  { key: "note", label: "Note", width: 1.8, value: (row) => row.note || "" },
  { key: "createdAt", label: "Data iscrizione", width: 1.2, value: (row) => formattaDataOra(row.createdAt || "") },
];

function parseSelectedColumns(raw: string | null): ExportColumnKey[] {
  const allKeys = EXPORT_COLUMNS.map((column) => column.key);
  if (!raw?.trim()) {
    return allKeys;
  }

  const selected = raw
    .split(",")
    .map((value) => value.trim())
    .filter((value): value is ExportColumnKey => allKeys.includes(value as ExportColumnKey));

  return selected.length > 0 ? selected : allKeys;
}

function truncateForWidth(value: string, width: number): string {
  const normalized = (value || "").replace(/\s+/g, " ").trim();
  const maxChars = Math.max(8, Math.floor(width / 4.9));
  if (normalized.length <= maxChars) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(0, maxChars - 1))}\u2026`;
}

async function buildPdfBuffer(
  evento: Awaited<ReturnType<typeof getEventoById>>,
  iscrizioni: IscrizioneEvento[],
  selectedColumns: ExportColumnKey[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  // Helvetica e Helvetica Bold condividono lo stesso set WinAnsi.
  const pdfText = createPdfTextSanitizer(font);
  const safe = pdfText.sanitize;

  const pageSize: [number, number] = [841.89, 595.28];
  const margin = 32;
  const rowHeight = 18;
  const bodyFontSize = 8;
  const headerFontSize = 8;
  const titleFontSize = 18;
  const metaFontSize = 10;

  const activeColumns = EXPORT_COLUMNS.filter((column) => selectedColumns.includes(column.key));
  const totalWeight = activeColumns.reduce((sum, column) => sum + column.width, 0);
  const tableWidth = pageSize[0] - margin * 2;
  const resolvedColumns = activeColumns.map((column) => ({
    ...column,
    resolvedWidth: (column.width / totalWeight) * tableWidth,
  }));

  let page = pdfDoc.addPage(pageSize);
  let y = pageSize[1] - margin;

  const drawPageHeader = () => {
    page.drawText(safe(`Iscritti - ${evento?.titolo ?? "Evento"}`), {
      x: margin,
      y,
      size: titleFontSize,
      font: fontBold,
      color: INCHIOSTRO,
    });
    y -= 20;
    page.drawText(safe(`${formattaDataOra(evento?.data || "")} - ${evento?.luogo || ""}`), {
      x: margin,
      y,
      size: metaFontSize,
      font,
      color: SEPPIA,
    });
    y -= 14;
    const postiInfo =
      typeof evento?.postiDisponibili === "number" && evento.postiDisponibili > 0
        ? `Posti totali: ${evento.postiDisponibili}  |  Iscritti: ${iscrizioni.length}  |  Rimasti: ${Math.max(0, evento.postiDisponibili - iscrizioni.length)}`
        : `Iscritti: ${iscrizioni.length}  |  Posti illimitati`;
    page.drawText(postiInfo, {
      x: margin,
      y,
      size: metaFontSize,
      font,
      color: SEPPIA,
    });
    y -= 22;
  };

  const drawTableHeader = () => {
    let x = margin;
    for (const column of resolvedColumns) {
      page.drawRectangle({
        x,
        y: y - rowHeight + 2,
        width: column.resolvedWidth,
        height: rowHeight,
        color: INDACO,
      });
      page.drawText(column.label, {
        x: x + 5,
        y: y - 12,
        size: headerFontSize,
        font: fontBold,
        color: SU_COLORE,
      });
      x += column.resolvedWidth;
    }
    y -= rowHeight;
  };

  const ensureRowSpace = () => {
    if (y - rowHeight < margin + 24) {
      page = pdfDoc.addPage(pageSize);
      y = pageSize[1] - margin;
      drawPageHeader();
      drawTableHeader();
    }
  };

  drawPageHeader();
  drawTableHeader();

  if (iscrizioni.length === 0) {
    page.drawText("Nessun iscritto", {
      x: margin,
      y: y - 12,
      size: 11,
      font,
      color: SEPPIA,
    });
  } else {
    iscrizioni.forEach((row, index) => {
      ensureRowSpace();
      let x = margin;
      const isEvenRow = index % 2 === 1;
      if (isEvenRow) {
        page.drawRectangle({
          x: margin,
          y: y - rowHeight + 2,
          width: tableWidth,
          height: rowHeight,
          color: SU_COLORE,
        });
      }

      resolvedColumns.forEach((column) => {
        const text = truncateForWidth(column.value(row, index), column.resolvedWidth);
        page.drawRectangle({
          x,
          y: y - rowHeight + 2,
          width: column.resolvedWidth,
          height: rowHeight,
          borderWidth: 0.5,
          borderColor: RIGATURA,
        });
        page.drawText(safe(text) || "-", {
          x: x + 4,
          y: y - 12,
          size: bodyFontSize,
          font,
          color: INCHIOSTRO,
        });
        x += column.resolvedWidth;
      });

      y -= rowHeight;
    });
  }

  if (pdfText.hadReplacements) {
    page.drawText(
      "Nota: alcuni caratteri non latini (es. arabo) non sono rappresentabili in questo PDF e sono indicati con \"?\". I valori completi sono visibili nel pannello admin.",
      { x: margin, y: 28, size: 8, font, color: MINIO }
    );
  }

  page.drawText(`Generato il ${formattaDataOra(new Date().toISOString())} - Chiesa San Marco`, {
    x: margin,
    y: 16,
    size: 9,
    font,
    color: SEPPIA,
  });

  return pdfDoc.save();
}

export async function GET(request: Request) {
  try {
    const adminUser = await requireAdminSession();
    if (!adminUser || !hasPermission(adminUser.ruolo, "iscrizioni.read")) {
      return NextResponse.json(
        { success: false, error: "Permessi insufficienti" },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const eventoId = url.searchParams.get("eventoId");
    const format = (url.searchParams.get("format") || "pdf").toLowerCase();
    const selectedColumns = parseSelectedColumns(url.searchParams.get("columns"));

    if (!eventoId) {
      return NextResponse.json(
        { success: false, error: "eventoId mancante" },
        { status: 400 }
      );
    }

    // Fetch data with retry logic for cold start resilience
    let evento: Awaited<ReturnType<typeof getEventoById>>;
    let iscrizioni: IscrizioneEvento[];

    try {
      [evento, iscrizioni] = await Promise.all([
        withDbRetry(() => getEventoById(eventoId), { maxAttempts: 3 }),
        withDbRetry(() => getIscrizioniByEvento(eventoId), { maxAttempts: 3 }),
      ]);
    } catch (dbError) {
      console.error("[Export API] Database error:", dbError);

      if (isConnectionError(dbError)) {
        return NextResponse.json(
          {
            success: false,
            error: "Database connection unavailable. Please try again.",
            retryable: true,
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { success: false, error: getErrorMessage(dbError) },
        { status: 500 }
      );
    }

    if (!evento) {
      return NextResponse.json(
        { success: false, error: "Evento non trovato" },
        { status: 404 }
      );
    }

    const baseName = `iscritti_${sanitizeFilename(evento.titolo)}`;

    // Generate PDF with server-side rendering
    if (format === "pdf") {
      const pdfBytes = await buildPdfBuffer(evento, iscrizioni, selectedColumns);
      return new NextResponse(Buffer.from(pdfBytes), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${baseName}.pdf"`,
        },
      });
    }

    return NextResponse.json(
      { success: false, error: "Formato non supportato" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[Export API] Unexpected error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred during export",
      },
      { status: 500 }
    );
  }
}
