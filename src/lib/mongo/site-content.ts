/**
 * Modifiche del pannello Personalizzazione.
 *
 * Collezioni:
 * - "site_content": un documento per chiave del registro (src/lib/site-content),
 *   con i soli testi modificati. Nessun documento = testo predefinito del codice.
 * - "site_content_history": una voce per ogni modifica o ripristino, con valore
 *   prima e dopo, chi e quando. Serve a ricostruire chi ha cambiato cosa e a
 *   tornare indietro. Non contiene dati personali dei visitatori; il nome
 *   utente dell'amministratore c'è solo per sapere chi ha agito.
 *
 * Le chiavi sconosciute vengono rifiutate qui, non solo nella route.
 *
 * ⚠️ Solo lato server.
 */
import { getDb } from "./client";
import { getField } from "@/lib/site-content/registry";
import type { Overrides, StoredValue } from "@/lib/site-content/merge";

const COLLECTION = "site_content";
const HISTORY = "site_content_history";
export const HISTORY_PAGE_MAX = 50;

export interface SiteContentActor {
  id: string;
  username: string;
}

export interface SiteContentHistoryEntry {
  key: string;
  action: "update" | "reset" | "hide" | "show";
  before: StoredValue | null;
  after: StoredValue | null;
  adminId: string;
  adminUsername: string;
  at: string;
}

function col() {
  return getDb().then((db) => db.collection(COLLECTION));
}
function hist() {
  return getDb().then((db) => db.collection(HISTORY));
}

let indexesEnsured = false;
async function ensureIndexes() {
  if (indexesEnsured) return;
  const [c, h] = await Promise.all([col(), hist()]);
  await Promise.all([c.createIndex({ key: 1 }, { unique: true }), h.createIndex({ key: 1, at: -1 })]);
  indexesEnsured = true;
}

function toStored(doc: Record<string, unknown> | null | undefined): StoredValue | null {
  if (!doc) return null;
  const out: StoredValue = {};
  if (typeof doc.it === "string") out.it = doc.it;
  if (typeof doc.ar === "string") out.ar = doc.ar;
  if (doc.hidden === true) out.hidden = true;
  return out.it !== undefined || out.ar !== undefined || out.hidden ? out : null;
}

/** Tutte le modifiche (lettura pubblica, dietro cache). */
export async function readAllOverrides(): Promise<Overrides> {
  const docs = await (await col()).find({}, { projection: { _id: 0, key: 1, it: 1, ar: 1, hidden: 1 } }).toArray();
  const out: Overrides = {};
  for (const d of docs) {
    const stored = toStored(d);
    if (typeof d.key === "string" && getField(d.key) && stored) out[d.key] = stored;
  }
  return out;
}

export async function saveOverride(
  key: string,
  value: StoredValue,
  actor: SiteContentActor
): Promise<{ before: StoredValue | null; after: StoredValue }> {
  if (!getField(key)) throw new Error("Chiave non ammessa");
  await ensureIndexes();
  const c = await col();
  const previous = await c.findOne({ key }, { projection: { _id: 0, it: 1, ar: 1 } });
  const before = toStored(previous);
  const after: StoredValue = {};
  if (value.it !== undefined) after.it = value.it;
  if (value.ar !== undefined) after.ar = value.ar;

  // $set + $unset: una lingua lasciata vuota torna al predefinito.
  const unset: Record<string, ""> = {};
  if (after.it === undefined) unset.it = "";
  if (after.ar === undefined) unset.ar = "";
  await c.updateOne(
    { key },
    {
      $set: { ...after, key, updatedAt: new Date(), updatedBy: actor.id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
    },
    { upsert: true }
  );
  await appendHistory(key, "update", before, after, actor);
  return { before, after };
}

/** Torna al testo predefinito. Restituisce false se non c'era nessuna modifica. */
export async function resetOverride(key: string, actor: SiteContentActor): Promise<boolean> {
  if (!getField(key)) throw new Error("Chiave non ammessa");
  await ensureIndexes();
  const c = await col();
  const previous = await c.findOne({ key }, { projection: { _id: 0, it: 1, ar: 1, hidden: 1 } });
  // Solo il testo: se il dato è nascosto, resta nascosto.
  if (!previous || (typeof previous.it !== "string" && typeof previous.ar !== "string")) return false;
  if (previous.hidden === true) {
    await c.updateOne({ key }, { $unset: { it: "", ar: "" }, $set: { updatedAt: new Date(), updatedBy: actor.id } });
  } else {
    await c.deleteOne({ key });
  }
  await appendHistory(key, "reset", toStored(previous), null, actor);
  return true;
}

/**
 * Nasconde o mostra un dato sul sito. Il testo salvato non cambia.
 * Restituisce false se non c'era nulla da cambiare.
 */
export async function setHidden(key: string, hidden: boolean, actor: SiteContentActor): Promise<boolean> {
  const def = getField(key);
  if (!def || !def.hideable) throw new Error("Chiave non ammessa");
  await ensureIndexes();
  const c = await col();
  const previous = await c.findOne({ key }, { projection: { _id: 0, it: 1, ar: 1, hidden: 1 } });
  const wasHidden = previous?.hidden === true;
  if (wasHidden === hidden) return false;
  if (hidden) {
    await c.updateOne(
      { key },
      { $set: { hidden: true, key, updatedAt: new Date(), updatedBy: actor.id } },
      { upsert: true }
    );
  } else if (typeof previous?.it === "string" || typeof previous?.ar === "string") {
    await c.updateOne({ key }, { $unset: { hidden: "" }, $set: { updatedAt: new Date(), updatedBy: actor.id } });
  } else {
    await c.deleteOne({ key });
  }
  await appendHistory(key, hidden ? "hide" : "show", null, null, actor);
  return true;
}

async function appendHistory(
  key: string,
  action: "update" | "reset" | "hide" | "show",
  before: StoredValue | null,
  after: StoredValue | null,
  actor: SiteContentActor
) {
  try {
    await (await hist()).insertOne({
      key,
      action,
      before,
      after,
      adminId: actor.id,
      adminUsername: actor.username,
      at: new Date(),
    });
  } catch (err) {
    console.error("[personalizzazione] cronologia non scritta:", err instanceof Error ? err.message : err);
  }
}

export async function listHistory(key: string, limit = 20): Promise<SiteContentHistoryEntry[]> {
  if (!getField(key)) return [];
  const docs = await (await hist())
    .find({ key }, { projection: { _id: 0 } })
    .sort({ at: -1 })
    .limit(Math.min(Math.max(1, Math.floor(limit)), HISTORY_PAGE_MAX))
    .toArray();
  return docs.map((d) => ({
    key: String(d.key),
    action: d.action === "reset" || d.action === "hide" || d.action === "show" ? d.action : "update",
    before: toStored(d.before as Record<string, unknown> | null),
    after: toStored(d.after as Record<string, unknown> | null),
    adminId: String(d.adminId ?? ""),
    adminUsername: String(d.adminUsername ?? ""),
    at: d.at instanceof Date ? d.at.toISOString() : String(d.at),
  }));
}
