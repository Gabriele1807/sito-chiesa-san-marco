#!/usr/bin/env node
/**
 * Verifica del contrasto (WCAG 2.x) dei token di colore.
 *
 * Legge i valori dal blocco `@theme` di src/app/globals.css, così non può
 * andare fuori sincrono con la palette, e controlla le coppie testo/fondo
 * che il sito usa davvero. Il testo sta anche sopra il motivo «Vite e croce»,
 * quindi si controlla pure il colore dei suoi tratti, letto dagli SVG.
 *
 * Soglie: 4,5:1 per il testo, 3:1 per i testi grandi e per gli indicatori
 * non testuali (focus ring). Filetti e ornamenti sono solo riportati: non
 * portano informazione e non devono contrastare.
 *
 * Uso: node scripts/contrast-check.mjs   (esce con 1 se una coppia fallisce)
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const cssPath = fileURLToPath(new URL("../src/app/globals.css", import.meta.url));
const css = readFileSync(cssPath, "utf8");
const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1];
if (!theme) throw new Error("Blocco @theme non trovato in globals.css");

const tokens = {};
for (const [, name, hex] of theme.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
  tokens[name] = hex.toUpperCase();
}
tokens.white = "#FFFFFF";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (c) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const over = (fg, bg, alpha) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));
function ratio(fgHex, bgHex, alpha = 1) {
  const bg = rgb(bgHex);
  const fg = over(rgb(fgHex), bg, alpha);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

const tok = (name) => {
  const v = tokens[name];
  if (!v) throw new Error(`Token --color-${name} mancante`);
  return v;
};

// Tratti del motivo: il testo ci passa sopra, contano come fondo.
const motif = (name) =>
  readFileSync(fileURLToPath(new URL(`../public/ornamenti/${name}.svg`, import.meta.url)), "utf8")
    .match(/#[0-9a-fA-F]{6}/)[0]
    .toUpperCase();
tokens["trama-foglio"] = motif("vite-foglio");
tokens["trama-tavolo"] = motif("vite-tavolo");

const SHEET = ["background", "trama-foglio", "surface", "surface-alt", "surface-2"];
const TABLE = ["binding", "trama-tavolo", "binding-hover"];

/** [testo, alpha, fondo, soglia, uso] */
const checks = [];
const add = (fg, alphas, bgs, min, use) => {
  for (const a of alphas) for (const bg of bgs) checks.push({ fg, alpha: a, bg, min, use });
};

// Sul foglio
add("foreground", [1], SHEET, 4.5, "testo");
add("muted", [1], SHEET, 4.5, "testo secondario, segnaposto");
add("accent", [1], SHEET, 4.5, "rubriche, titoli di sezione");
add("link", [1], SHEET, 4.5, "collegamenti");
add("danger", [1], SHEET, 4.5, "errori");
add("success", [1], SHEET, 4.5, "conferme");
add("warning", [1], SHEET, 4.5, "avvisi");
// Sul tavolo: barra, indice, copertina, piè di pagina
add("foreground", [1], TABLE, 4.5, "testo sul tavolo");
add("muted", [1], TABLE, 4.5, "testo secondario sul tavolo");
add("accent", [1], TABLE, 4.5, "voce attiva, rubriche sul tavolo");
add("link", [1], TABLE, 4.5, "collegamenti sul tavolo");
// Pulsante pieno
add("on-accent", [1], ["accent", "accent-hover", "accent-active", "primary", "link"], 4.5, "testo su fondo pieno");
// Indicatori non testuali
add("control", [1], ["background", "surface", "binding"], 3, "contorno di campi e pulsanti");
add("gold", [1], [...SHEET, ...TABLE], 3, "contorno del fuoco");

let failed = 0;
const fmt = (n) => n.toFixed(2).padStart(5);
console.log("Contrasto dei token (globals.css @theme)\n");
for (const c of checks) {
  const r = ratio(tok(c.fg), tok(c.bg), c.alpha);
  const ok = r >= c.min;
  if (!ok) failed++;
  const fg = c.alpha < 1 ? `${c.fg}/${Math.round(c.alpha * 100)}` : c.fg;
  console.log(`${ok ? "ok  " : "FAIL"} ${fmt(r)}:1 ≥ ${c.min}  ${fg.padEnd(16)} su ${c.bg.padEnd(14)} ${c.use}`);
}

// Riquadri di stato: testo pieno sulla sua stessa tinta al 10%.
console.log("\nRiquadri di stato (tinta 10%)");
for (const name of ["danger", "success", "warning"]) {
  const bg = over(rgb(tok(name)), rgb(tok("background")), 0.1);
  const [a, b] = [lum(rgb(tok(name))), lum(bg)].sort((x, y) => y - x);
  const r = (a + 0.05) / (b + 0.05);
  const ok = r >= 4.5;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${fmt(r)}:1 ≥ 4.5  ${name}`);
}

// Area admin: `.admin-shell` ridefinisce i token solo al suo interno. Qui si
// controllano le coppie con i valori admin (token del sito + override).
const adminBlock = css.match(/^\.admin-shell\s*\{([\s\S]*?)^\}/m)?.[1];
if (!adminBlock) throw new Error("Blocco .admin-shell non trovato in globals.css");
const adminTok = { ...tokens };
for (const [, name, hex] of adminBlock.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
  adminTok[name] = hex.toUpperCase();
}
console.log("\nArea admin (.admin-shell)");
const ADMIN_BG = ["background", "surface", "surface-alt", "surface-2"];
const adminChecks = [];
const addAdmin = (fg, alphas, bgs, min, use) => {
  for (const a of alphas) for (const bg of bgs) adminChecks.push({ fg, alpha: a, bg, min, use });
};
addAdmin("foreground", [1, 0.8, 0.7, 0.6], ADMIN_BG, 4.5, "testo admin");
addAdmin("gold", [1], ADMIN_BG, 4.5, "accento come testo/link");
addAdmin("white", [1], ["gold", "gold-light"], 4.5, "bottone primario");
addAdmin("danger", [1], ADMIN_BG, 4.5, "errori");
addAdmin("success", [1], ADMIN_BG, 4.5, "conferme");
addAdmin("warning", [1], ADMIN_BG, 4.5, "avvisi");
addAdmin("white", [1], ["danger"], 4.5, "bottone di eliminazione");
addAdmin("adm-side-text", [1], ["adm-side", "adm-side-raised"], 4.5, "voci della sidebar");
addAdmin("adm-side-bright", [1], ["adm-side", "adm-side-raised"], 4.5, "voce attiva della sidebar");
addAdmin("adm-side-accent", [1], ["adm-side"], 3, "indicatore e focus sulla sidebar");
for (const c of adminChecks) {
  const get = (n) => { const v = adminTok[n]; if (!v) throw new Error(`Token --color-${n} mancante`); return v; };
  const r = ratio(get(c.fg), get(c.bg), c.alpha);
  const ok = r >= c.min;
  if (!ok) failed++;
  const fg = c.alpha < 1 ? `${c.fg}/${Math.round(c.alpha * 100)}` : c.fg;
  console.log(`${ok ? "ok  " : "FAIL"} ${fmt(r)}:1 ≥ ${c.min}  ${fg.padEnd(16)} su ${c.bg.padEnd(16)} ${c.use}`);
}

// Solo informativo: filetti e ornamenti, che non portano informazione.
console.log("\nSolo riportati (ornamento)");
for (const [fg, bg] of [["border", "background"], ["gilt", "background"], ["gilt", "binding"]]) {
  console.log(`  -  ${fmt(ratio(tok(fg), tok(bg)))}:1  ${fg.padEnd(16)} su ${bg}`);
}

console.log(failed ? `\n${failed} coppie sotto soglia.` : "\nTutte le coppie rispettano le soglie.");
process.exit(failed ? 1 : 0);
