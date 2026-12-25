/**
 * Struttura HTML comune delle email della chiesa (conferma iscrizione,
 * promemoria, verifica email). Tabelle e stili inline: sono l'unico modo
 * affidabile di impaginare nei client di posta (Gmail, Outlook, Apple Mail).
 */

import { EMAIL } from "../palette";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Carica i messaggi della lingua indicata (le email non hanno una richiesta HTTP da cui leggerla). */
export async function loadMessages(locale: "it" | "ar") {
  return (await import(`../../../messages/${locale}.json`)).default;
}

export interface EmailDetail {
  label: string;
  value: string;
}

export interface EmailLayoutParams {
  locale: "it" | "ar";
  /** Testo nascosto mostrato come anteprima nella lista dei messaggi. */
  preheader: string;
  title: string;
  /** Paragrafi introduttivi (testo semplice, viene fatto l'escape). */
  paragraphs: string[];
  details?: EmailDetail[];
  button?: { label: string; url: string };
  /** Lo stesso indirizzo scritto per esteso, per i client che non aprono il pulsante. */
  link?: { label: string; url: string };
  /** Nota finale in piccolo (testo semplice). */
  footnote?: string;
  signature: string;
}

export function renderEmailLayout(p: EmailLayoutParams): string {
  const dir = p.locale === "ar" ? "rtl" : "ltr";
  const align = dir === "rtl" ? "right" : "left";
  // Corpi: nota 15px, testo 17px, titolo 24px; in arabo un passo in più.
  const [nota, testo, titolo] = dir === "rtl" ? [18, 20, 28] : [15, 17, 24];
  const paragraphs = p.paragraphs
    .map(
      (text) =>
        `<p style="font-size:${testo}px;color:${EMAIL.inchiostro};line-height:1.55;margin:0 0 14px;">${escapeHtml(text)}</p>`
    )
    .join("");
  const details = p.details?.length
    ? `<table role="presentation" width="100%" style="margin:8px 0 18px;border-collapse:collapse;border-top:2px solid ${EMAIL.minio};">${p.details
        .map(
          (d) =>
            `<tr><td style="padding:9px 0;font-size:${nota}px;color:${EMAIL.seppia};width:34%;vertical-align:top;text-align:${align};border-bottom:1px solid ${EMAIL.rigatura};">${escapeHtml(d.label)}</td><td style="padding:9px 0;font-size:${testo}px;color:${EMAIL.inchiostro};text-align:${align};border-bottom:1px solid ${EMAIL.rigatura};">${escapeHtml(d.value)}</td></tr>`
        )
        .join("")}</table>`
    : "";
  const button = p.button
    ? `<p style="text-align:center;margin:24px 0;"><a href="${escapeHtml(p.button.url)}" style="background:${EMAIL.minio};color:${EMAIL.suMinio};padding:12px 24px;border-radius:4px;text-decoration:none;font-size:${testo}px;display:inline-block;">${escapeHtml(p.button.label)}</a></p>`
    : "";
  const link = p.link
    ? `<p style="font-size:${nota}px;color:${EMAIL.seppia};line-height:1.5;margin:0 0 14px;">${escapeHtml(p.link.label)}<br><span dir="ltr" style="color:${EMAIL.indaco};word-break:break-all;">${escapeHtml(p.link.url)}</span></p>`
    : "";
  const footnote = p.footnote
    ? `<p style="font-size:${nota}px;color:${EMAIL.seppia};line-height:1.5;margin:18px 0 0;">${escapeHtml(p.footnote)}</p>`
    : "";

  return `<!doctype html>
<html lang="${p.locale}" dir="${dir}">
  <body style="margin:0;padding:0;background-color:${EMAIL.tavolo};font-family:'Gentium Book Plus',Georgia,'Times New Roman',serif;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(p.preheader)}</span>
    <table role="presentation" width="100%" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:560px;background:${EMAIL.foglio};border-radius:2px;padding:28px 24px;text-align:${align};">
            <tr><td>
              <h1 style="font-size:${titolo}px;font-weight:normal;line-height:1.25;color:${EMAIL.minio};margin:0 0 18px;">${escapeHtml(p.title)}</h1>
              ${paragraphs}
              ${details}
              ${button}
              ${link}
              ${footnote}
              <p style="font-size:${testo}px;color:${EMAIL.inchiostro};margin:24px 0 0;">${escapeHtml(p.signature)}</p>
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** Versione solo testo (per i client che non mostrano l'HTML e per i filtri antispam). */
export function renderEmailText(p: EmailLayoutParams): string {
  return [
    p.title,
    "",
    ...p.paragraphs.flatMap((text) => [text, ""]),
    ...(p.details ?? []).map((d) => `${d.label}: ${d.value}`),
    ...(p.details?.length ? [""] : []),
    ...(p.button ? [`${p.button.label}: ${p.button.url}`, ""] : []),
    ...(p.footnote ? [p.footnote, ""] : []),
    p.signature,
  ].join("\n");
}

/**
 * Data/ora di un evento come salvata dall'admin ("2026-05-01T10:00", ora
 * italiana senza fuso) → testo leggibile. Letta come ora locale di Milano,
 * senza conversioni di fuso: "10:00" resta "10:00".
 */
export function formatEventDateTime(value: string, locale: "it" | "ar"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(value);
  if (!match) return value;
  const [, y, m, d, hh, mm] = match;
  const date = new Date(
    Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh ?? 0), Number(mm ?? 0))
  );
  const intlLocale = locale === "ar" ? "ar-EG" : "it-IT";
  const day = new Intl.DateTimeFormat(intlLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
  if (hh === undefined) return day;
  const time = new Intl.DateTimeFormat(intlLocale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
  return `${day}${locale === "ar" ? "،" : ","} ${time}`;
}
