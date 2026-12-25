/**
 * Colori delle email e del PDF degli iscritti: gli stessi del design system (vedi `@theme` in
 * globals.css e DESIGN.md). Qui sono scritti per esteso perché i client di
 * posta non leggono le variabili CSS. I contrasti li controlla
 * scripts/contrast-check.mjs, che legge questo file.
 */
export const EMAIL = {
  tavolo: "#DCCEB1",
  foglio: "#F0E6D0",
  rialzo: "#F7F0E0",
  inchiostro: "#2B2119",
  seppia: "#5B4A36",
  minio: "#8A3423",
  suMinio: "#F7F0E0",
  indaco: "#33506E",
  rigatura: "#CDBB96",
} as const;
