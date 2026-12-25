#!/usr/bin/env node
/**
 * Verifica del contrasto (WCAG 2.x) dei colori del sito.
 *
 * Legge i valori veri: il blocco `@theme` di src/app/globals.css, gli SVG
 * della trama (colore e opacità, da cui si calcola la tinta risultante), i
 * colori delle email e le opacità scritte nelle classi (`text-foreground/70`).
 * Così non può andare fuori sincrono con la palette.
 *
 * Soglie:
 * - testo, di qualsiasi grandezza: 4,6:1. È la richiesta del designer, più
 *   severa di WCAG AA: non vale l'eccezione 3:1 per i testi grandi.
 * - contorni di campi, icone informative e fuoco: 3:1.
 * Il confronto usa il valore esatto, mai quello arrotondato che si stampa.
 * Filetti e ornamenti sono solo riportati: non portano informazione.
 *
 * Uso: node scripts/contrast-check.mjs   (esce con 1 se una coppia fallisce)
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const TESTO = 4.6;
const SEGNO = 3;

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");
const css = read("src/app/globals.css");

// --- Colori -----------------------------------------------------------------

const readTokens = (block) => {
  const out = {};
  for (const [, name, hex] of block.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    out[name] = hex.toUpperCase();
  }
  return out;
};
const blockOf = (regex, label) => {
  const block = css.match(regex)?.[1];
  if (!block) throw new Error(`Blocco ${label} non trovato in globals.css`);
  return block;
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
const lum = (c) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const over = (fg, bg, alpha) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));
const ratioOf = (fg, bg) => {
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};

const site = { ...readTokens(blockOf(/@theme\s*\{([\s\S]*?)\n\}/, "@theme")), white: "#FFFFFF" };

/** Un tratto della trama sopra il suo fondo: il testo ci passa sopra, conta come fondo. */
function trama(file, bg) {
  const svg = read(`public/ornamenti/${file}.svg`);
  const color = svg.match(/#[0-9a-fA-F]{6}/)[0];
  const opacity = Number(svg.match(/<g opacity="([\d.]+)"/)?.[1] ?? 1);
  return hexOf(over(rgb(color), rgb(site[bg]), opacity));
}
site["trama-foglio"] = trama("vite-foglio", "background");
site["trama-tavolo"] = trama("vite-tavolo", "binding");
// Riquadri di stato: `bg-danger/10` e simili, sul foglio.
for (const name of ["danger", "success", "warning"]) {
  site[`${name}/10`] = hexOf(over(rgb(site[name]), rgb(site.background), 0.1));
}

const admin = { ...site, ...readTokens(blockOf(/^\.admin-shell\s*\{([\s\S]*?)^\}/m, ".admin-shell")) };

const email = {};
for (const [, name, hex] of read("src/lib/email/palette.ts").matchAll(/(\w+):\s*"(#[0-9a-fA-F]{6})"/g)) {
  email[name] = hex.toUpperCase();
}

// --- Controlli --------------------------------------------------------------

let failed = 0;
let count = 0;

function check(palette, fgName, alpha, bgName, min, use) {
  const get = (n) => {
    if (!palette[n]) throw new Error(`Colore ${n} mancante`);
    return rgb(palette[n]);
  };
  const bg = get(bgName);
  const r = ratioOf(over(get(fgName), bg, alpha), bg);
  const ok = r >= min;
  count++;
  if (!ok) failed++;
  const label = alpha < 1 ? `${fgName}/${Math.round(alpha * 100)}` : fgName;
  console.log(
    `${ok ? "ok  " : "FAIL"} ${r.toFixed(2).padStart(5)}:1 ≥ ${min}  ${label.padEnd(18)} su ${bgName.padEnd(22)} ${use}`
  );
}
const group = (title) => console.log(`\n${title}`);
const each = (palette, fgs, bgs, min, use) => {
  for (const fg of fgs) for (const bg of bgs) check(palette, fg, 1, bg, min, use);
};

const FOGLIO = ["background", "trama-foglio", "surface", "surface-alt", "surface-2"];
const TAVOLO = ["binding", "trama-tavolo", "binding-hover"];
const VELI = ["velo-indaco", "velo-verderame", "velo-minio"];
const VELI_TAVOLO = ["velo-indaco-tavolo", "velo-verderame-tavolo", "velo-minio-tavolo"];
const TONI = ["indaco", "verderame", "minio"];

group("Sul foglio");
each(site, ["foreground", "muted", "accent", "link"], FOGLIO, TESTO, "testo");
each(site, ["verderame"], FOGLIO, TESTO, "titoli degli eventi");
each(site, ["danger", "success", "warning"], FOGLIO, TESTO, "stato");

group("Sul tavolo: barra, indice, fascia del titolo");
each(site, ["foreground", "muted", ...TONI], TAVOLO, TESTO, "testo");

group("Sui veli delle sezioni");
each(site, ["foreground", "muted", ...TONI], VELI, TESTO, "testo su tinta, foglio 10%");
each(site, ["foreground", "muted", ...TONI], VELI_TAVOLO, TESTO, "testo su tinta, tavolo 8%");

group("Su fondo pieno");
each(site, ["on-accent"], ["accent", "accent-hover", "accent-active", "primary", ...TONI], TESTO, "pulsanti e blocchi pieni");

group("Riquadri di stato (tinta 10% sul foglio)");
for (const name of ["danger", "success", "warning"]) {
  each(site, [name, "foreground", "muted"], [`${name}/10`], TESTO, "messaggi");
}

group("Segni non testuali");
each(site, ["control"], ["background", "surface", "binding"], SEGNO, "contorno di campi e pulsanti");
each(site, ["gold"], [...FOGLIO, ...TAVOLO, ...VELI], SEGNO, "contorno del fuoco");
each(site, ["on-accent"], ["indaco", "verderame"], SEGNO, "fuoco dentro il blocco pieno");
each(site, ["danger", "success", "warning"], ["background"], SEGNO, "icone di stato");

group("Email");
each(email, ["inchiostro", "seppia", "minio", "indaco"], ["foglio", "rialzo"], TESTO, "testo");
each(email, ["suMinio"], ["minio"], TESTO, "pulsante");

// Area admin: `.admin-shell` ridefinisce i token solo al suo interno.
group("Area admin (.admin-shell)");
const ADMIN = ["background", "surface", "surface-alt", "surface-2"];
each(admin, ["foreground", "muted", "gold", "danger", "success", "warning"], ADMIN, TESTO, "testo");
each(admin, ["white"], ["gold", "gold-light", "danger"], TESTO, "pulsanti pieni");
each(admin, ["adm-side-text", "adm-side-bright"], ["adm-side", "adm-side-raised"], TESTO, "voci del menu");
each(admin, ["adm-side-accent"], ["adm-side"], SEGNO, "indicatore e fuoco sul menu");
each(admin, ["control"], ADMIN, SEGNO, "contorno dei campi");

// Opacità scritte nelle classi: ogni `text-colore/NN` usato davvero.
function* files(dir) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) yield* files(p);
    else if (/\.(tsx?|css)$/.test(e.name) && !e.name.includes(".test.")) yield p;
  }
}
const alphas = new Map();
for (const p of files("src")) {
  // globals.css usa le opacità solo nelle classi `.adm-*`.
  const scope = p.includes("/admin/") || p.endsWith("globals.css") ? "admin" : "sito";
  const code = read(p).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, name, pct] of code.matchAll(/\btext-([a-z][a-z-]*)\/(\d{1,3})\b/g)) {
    const key = `${scope} ${name}/${pct}`;
    if (!alphas.has(key)) alphas.set(key, { scope, name, pct: Number(pct), file: p });
  }
}
group("Testo con opacità trovato nel codice");
for (const { scope, name, pct, file } of alphas.values()) {
  const palette = scope === "admin" ? admin : site;
  const bgs = name.startsWith("adm-side") ? ["adm-side", "adm-side-raised"] : scope === "admin" ? ADMIN : FOGLIO;
  for (const bg of bgs) {
    check(palette, name, pct / 100, bg, TESTO, `${scope}, es. ${file}`);
  }
}
if (alphas.size === 0) console.log("nessuno");

group("Solo riportati (ornamento)");
for (const [fg, bg] of [["border", "background"], ["gilt", "background"], ["gilt", "binding"]]) {
  console.log(`  -  ${ratioOf(rgb(site[fg]), rgb(site[bg])).toFixed(2).padStart(5)}:1  ${fg.padEnd(16)} su ${bg}`);
}

console.log(failed ? `\n${failed} coppie sotto soglia su ${count}.` : `\nTutte le ${count} coppie rispettano le soglie.`);
process.exit(failed ? 1 : 0);
