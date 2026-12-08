#!/usr/bin/env node
/**
 * Verifica del contrasto (WCAG 2.x) dei token di colore.
 *
 * Legge i valori dal blocco `@theme` di src/app/globals.css, così non può
 * andare fuori sincrono con la palette, e controlla le coppie testo/fondo
 * che il sito usa davvero, comprese le varianti con trasparenza
 * (`text-foreground/60` ecc.) composte sul fondo reale.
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

/** Valori della palette precedente: solo per il confronto su admin e calendario. */
const BASELINE = {
  background: "#FAF9F6",
  surface: "#FFFFFF",
  "surface-alt": "#F4F1EA",
  foreground: "#1A1512",
};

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

const PAPER = ["background", "surface", "surface-alt"];
const FRAME = ["binding", "binding-hover", "binding-deep"];

/** [testo, alpha, fondo, soglia, uso] */
const checks = [];
const add = (fg, alphas, bgs, min, use) => {
  for (const a of alphas) for (const bg of bgs) checks.push({ fg, alpha: a, bg, min, use });
};

// Testo sulla carta (pagine pubbliche, calendario, admin su surface-alt)
add("foreground", [1, 0.8, 0.75, 0.7, 0.65, 0.6], PAPER, 4.5, "testo sulla carta");
add("accent", [1], [...PAPER, "surface-2"], 4.5, "rubriche, link, voce attiva");
add("accent-light", [1], PAPER, 4.5, "rubrica secondaria");
add("danger", [1], PAPER, 4.5, "errori");
add("success", [1], PAPER, 4.5, "conferme");
add("warning", [1], PAPER, 4.5, "avvisi");
add("primary-hover", [1], PAPER, 4.5, "inchiostro morbido (hover)");
// Cornice chiara (dock, barra mobile, footer): mai sotto il 70%
add("foreground", [1, 0.8, 0.75, 0.7], FRAME, 4.5, "testo sulla cornice");
add("accent", [1], [...FRAME, "surface"], 4.5, "voce attiva sulla cornice");
// Bottoni pieni
add("white", [1], ["accent", "accent-hover"], 4.5, "btn-primary");
add("white", [1], ["gold"], 4.5, "bottoni admin bg-gold");
// Indicatori non testuali
add("gold", [1], [...PAPER, ...FRAME], 3, "focus ring");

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

// Admin e calendario non si toccano: il loro testo secondario non deve peggiorare.
console.log("\nConfronto con la palette precedente (admin su surface-alt, calendario sulla carta)");
for (const [bg, alpha] of [["surface-alt", 0.6], ["background", 0.6], ["surface", 0.6], ["surface-alt", 0.7]]) {
  const before = ratio(BASELINE.foreground, BASELINE[bg], alpha);
  const now = ratio(tok("foreground"), tok(bg), alpha);
  const ok = now >= 4.5 || now >= before;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} foreground/${Math.round(alpha * 100)} su ${bg.padEnd(12)} prima ${fmt(before)} → ora ${fmt(now)}`);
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

// Solo informativo: filetti e ornamenti, e le opacità storiche sotto il 60%
// (placeholder e voci disabilitate, che WCAG non obbliga a contrastare).
console.log("\nSolo riportati (non testo / disabilitati)");
for (const [fg, alpha, bg] of [
  ["border", 1, "background"], ["gilt-soft", 1, "binding"], ["gilt", 1, "binding"], ["gilt", 1, "background"],
  ["foreground", 0.55, "background"], ["foreground", 0.5, "background"], ["foreground", 0.4, "background"],
]) {
  const before = BASELINE[bg] && fg === "foreground" ? ratio(BASELINE.foreground, BASELINE[bg], alpha) : null;
  const label = alpha < 1 ? `${fg}/${Math.round(alpha * 100)}` : fg;
  console.log(`  -  ${fmt(ratio(tok(fg), tok(bg), alpha))}:1  ${label.padEnd(16)} su ${bg}${before ? `  (prima ${before.toFixed(2)})` : ""}`);
}

console.log(failed ? `\n${failed} coppie sotto soglia.` : "\nTutte le coppie rispettano le soglie.");
process.exit(failed ? 1 : 0);
