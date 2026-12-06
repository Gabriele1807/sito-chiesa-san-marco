/**
 * Registro dei contenuti che l'amministrazione può personalizzare dal pannello
 * ("Personalizzazione"), senza toccare il codice.
 *
 * I valori predefiniti restano nel codice (src/messages/{it,ar}.json e
 * src/lib/legal-entity.ts): qui ci sono solo le CHIAVI ammesse e le regole di
 * ciascun campo. Nel database finiscono soltanto le modifiche; cancellare una
 * modifica riporta il testo predefinito. Una chiave che non è in questo elenco
 * non può mai essere salvata né applicata (vedi merge.ts e la route admin).
 *
 * Regole per aggiungere un campo (le fa rispettare registry.test.ts):
 * - il testo predefinito deve esistere in italiano e in arabo;
 * - niente `{segnaposto}` né `<tag>` nel testo predefinito: il testo
 *   dell'amministratore passa dal formatter dei messaggi e una graffa o un
 *   tag scritti male romperebbero ogni pagina che lo mostra;
 * - mai testi legali, di consenso cookie, di autenticazione o delle email.
 *
 * Puro: nessun accesso al database. Utilizzabile anche dai componenti client.
 */

export type FieldType =
  | "text"
  | "textarea"
  | "email"
  | "phone"
  | "url"
  | "codice-fiscale"
  | "partita-iva";

export type GroupId = "ente" | "contatti" | "home" | "chi-siamo" | "pagine" | "app";

export interface FieldGroup {
  id: GroupId;
  label: string;
  description: string;
  /** Solo i superamministratori possono modificarne i campi. */
  sensitive: boolean;
}

export type EntityField =
  | "taxCode"
  | "vatNumber"
  | "pec"
  | "legalRepresentative"
  | "facebookUrl"
  | "youtubeUrl"
  | "mapsUrl";

export interface FieldDef {
  /** Identificativo stabile salvato nel database (per i testi è il percorso in messages). */
  key: string;
  group: GroupId;
  label: string;
  hint?: string;
  type: FieldType;
  maxLen: number;
  /** false: un solo valore (scritto in italiano) vale per entrambe le lingue. */
  bilingual: boolean;
  source: { kind: "message"; path: string } | { kind: "entity"; field: EntityField };
  /**
   * L'amministrazione può nasconderlo dal sito senza cancellarne il testo
   * (interruttore "Mostra sul sito"). Solo dove le pagine sanno omettere la voce.
   */
  hideable?: boolean;
}

export const GROUPS: readonly FieldGroup[] = [
  {
    id: "ente",
    label: "Dati dell'ente",
    description:
      "Denominazione, sede e identificativi dell'ente. Compaiono nel piè di pagina e nell'informativa privacy. Riservati ai superamministratori.",
    sensitive: true,
  },
  {
    id: "contatti",
    label: "Contatti",
    description: "Email, telefono, orari di segreteria, nomi dei sacerdoti e descrizioni della pagina Contatti.",
    sensitive: false,
  },
  {
    id: "home",
    label: "Home",
    description: "Titoli, sottotitoli, pulsanti e messaggi di \"nessun elemento\" della pagina iniziale.",
    sensitive: false,
  },
  {
    id: "chi-siamo",
    label: "Chi siamo",
    description: "Introduzione, missione, comunità e tappe della storia.",
    sensitive: false,
  },
  {
    id: "pagine",
    label: "Titoli delle pagine",
    description: "Titolo e sottotitolo di ogni pagina; sono anche il titolo e la descrizione che vedono i motori di ricerca.",
    sensitive: false,
  },
  {
    id: "app",
    label: "App e notifiche",
    description: "Testi dell'invito a installare l'app e ad attivare le notifiche.",
    sensitive: false,
  },
];

function msg(
  path: string,
  group: GroupId,
  label: string,
  type: FieldType,
  maxLen: number,
  extra: { bilingual?: boolean; hint?: string } = {}
): FieldDef {
  return {
    key: path,
    group,
    label,
    type,
    maxLen,
    bilingual: extra.bilingual ?? true,
    hint: extra.hint,
    source: { kind: "message", path },
  };
}

function entity(
  field: EntityField,
  label: string,
  type: FieldType,
  maxLen: number,
  hint?: string,
  group: GroupId = "ente"
): FieldDef {
  return {
    key: `ente.${field}`,
    group,
    label,
    type,
    maxLen,
    bilingual: false,
    hint,
    source: { kind: "entity", field },
  };
}

const RAW_FIELDS: readonly FieldDef[] = [
  // ── Dati dell'ente (riservato ai superamministratori) ─────────────────
  msg("common.nomeChiesa", "ente", "Denominazione dell'ente", "text", 160),
  msg("contatti.indirizzoVia", "ente", "Sede: via e numero civico", "text", 120),
  msg("contatti.indirizzo2", "ente", "Sede: CAP e città", "text", 120),
  msg("contatti.indirizzo3", "ente", "Sede: Paese", "text", 80),
  entity("taxCode", "Codice fiscale", "codice-fiscale", 16, "11 cifre, oppure 16 caratteri se persona fisica."),
  entity("vatNumber", "Partita IVA (se presente)", "partita-iva", 11, "11 cifre."),
  entity("pec", "PEC (posta elettronica certificata)", "email", 120),
  entity("legalRepresentative", "Legale rappresentante", "text", 100, "Nome e cognome, come da statuto."),

  // ── Contatti ──────────────────────────────────────────────────────────
  msg("contatti.emailIndirizzo", "contatti", "Email di contatto", "email", 120, { bilingual: false }),
  msg("contatti.telefonoNumero", "contatti", "Telefono", "phone", 30, { bilingual: false }),
  msg("contatti.telefonoOrari", "contatti", "Orari di segreteria", "text", 120),
  msg("contatti.sacerdote1Nome", "contatti", "Sacerdote 1", "text", 80),
  msg("contatti.sacerdote2Nome", "contatti", "Sacerdote 2", "text", 80),
  msg("contatti.sacerdote3Nome", "contatti", "Sacerdote 3", "text", 80),
  msg("contatti.sottotitolo", "contatti", "Introduzione della pagina Contatti", "textarea", 400),
  msg("contatti.emailDesc", "contatti", "Descrizione del contatto email", "textarea", 300),
  msg("contatti.telefonoDesc", "contatti", "Descrizione del contatto telefonico", "textarea", 300),
  msg("contatti.indirizzoDesc", "contatti", "Descrizione \"Dove siamo\"", "textarea", 300),
  entity("facebookUrl", "Pagina Facebook (indirizzo web)", "url", 300, "Deve iniziare con https://", "contatti"),
  entity("youtubeUrl", "Canale YouTube (indirizzo web)", "url", 300, "Deve iniziare con https://", "contatti"),
  entity("mapsUrl", "Mappa e indicazioni (indirizzo web)", "url", 300, "Il collegamento a Google Maps della sede.", "contatti"),
  msg("contatti.facebookDesc", "contatti", "Descrizione della pagina Facebook", "text", 160),
  msg("contatti.youtubeDesc", "contatti", "Descrizione del canale YouTube", "textarea", 300),

  // ── Home ──────────────────────────────────────────────────────────────
  msg("home.heroEyebrow", "home", "Testatina sopra il titolo", "text", 80),
  msg("home.heroTitle", "home", "Titolo principale", "text", 120),
  msg("home.heroSubtitle", "home", "Sottotitolo", "textarea", 300),
  msg("home.heroCtaPrimary", "home", "Pulsante principale", "text", 40),
  msg("home.heroCtaSecondary", "home", "Pulsante secondario", "text", 40),
  msg("home.heroMetaLocation", "home", "Luogo sotto il titolo", "text", 60),
  msg("home.dashboardTitolo", "home", "Titolo della pagina iniziale (barra del browser e ricerca)", "text", 120),
  msg("home.dashboardSottotitolo", "home", "Descrizione della pagina iniziale (ricerca)", "textarea", 300),
  msg("home.chiSiamoPreview", "home", "Anteprima \"Chi siamo\"", "textarea", 400),
  msg("home.noCelebration", "home", "Messaggio senza celebrazioni in programma", "text", 80),
  msg("home.nessunEvento", "home", "Messaggio senza eventi in programma", "text", 80),
  msg("home.controllaPiuTardi", "home", "Invito a controllare più tardi", "text", 80),
  msg("home.nessunaPreghiera", "home", "Messaggio senza preghiere disponibili", "text", 120),

  // ── Chi siamo ─────────────────────────────────────────────────────────
  msg("chiSiamo.intro", "chi-siamo", "Introduzione", "textarea", 800),
  msg("chiSiamo.missioneTitolo", "chi-siamo", "Titolo \"Missione\"", "text", 80),
  msg("chiSiamo.missione", "chi-siamo", "Missione", "textarea", 800),
  msg("chiSiamo.comunitaTitolo", "chi-siamo", "Titolo \"Comunità\"", "text", 80),
  msg("chiSiamo.comunita", "chi-siamo", "Comunità", "textarea", 800),
  msg("chiSiamo.step1Titolo", "chi-siamo", "Storia, tappa 1: titolo", "text", 80),
  msg("chiSiamo.step1", "chi-siamo", "Storia, tappa 1: testo", "textarea", 800),
  msg("chiSiamo.step2Titolo", "chi-siamo", "Storia, tappa 2: titolo", "text", 80),
  msg("chiSiamo.step2", "chi-siamo", "Storia, tappa 2: testo", "textarea", 800),
  msg("chiSiamo.step3Titolo", "chi-siamo", "Storia, tappa 3: titolo", "text", 80),
  msg("chiSiamo.step3", "chi-siamo", "Storia, tappa 3: testo", "textarea", 800),
  msg("chiSiamo.step4Titolo", "chi-siamo", "Storia, tappa 4: titolo", "text", 80),
  msg("chiSiamo.step4", "chi-siamo", "Storia, tappa 4: testo", "textarea", 800),

  // ── Titoli delle pagine ───────────────────────────────────────────────
  msg("chiSiamo.titolo", "pagine", "Chi siamo: titolo", "text", 100),
  msg("orari.titolo", "pagine", "Orari: titolo", "text", 100),
  msg("orari.sottotitolo", "pagine", "Orari: sottotitolo", "textarea", 300),
  msg("preghiere.titolo", "pagine", "Preghiere: titolo", "text", 100),
  msg("preghiere.sottotitolo", "pagine", "Preghiere: sottotitolo", "textarea", 300),
  msg("icone.titolo", "pagine", "Icone: titolo", "text", 100),
  msg("icone.sottotitolo", "pagine", "Icone: sottotitolo", "textarea", 300),
  msg("libreria.titolo", "pagine", "Libreria: titolo", "text", 100),
  msg("libreria.sottotitolo", "pagine", "Libreria: sottotitolo", "textarea", 400),
  msg("eventi.titolo", "pagine", "Eventi: titolo", "text", 100),
  msg("eventi.sottotitolo", "pagine", "Eventi: sottotitolo", "textarea", 300),
  msg("contatti.titolo", "pagine", "Contatti: titolo", "text", 100),

  // ── App e notifiche ───────────────────────────────────────────────────
  msg("pwa.installTitle", "app", "Invito all'installazione: titolo", "text", 80),
  msg("pwa.installBody", "app", "Invito all'installazione: testo", "textarea", 300),
  msg("pwa.notifyTitle", "app", "Invito alle notifiche: titolo", "text", 80),
  msg("pwa.notifyBody", "app", "Invito alle notifiche: testo", "textarea", 300),
];

/**
 * Dati che si possono nascondere. Footer, pagina Contatti e dati strutturati
 * li omettono quando sono nascosti. L'informativa privacy NON li nasconde:
 * email e identificativi del titolare del trattamento devono restare leggibili.
 */
export const HIDEABLE_KEYS: readonly string[] = [
  "contatti.emailIndirizzo",
  "contatti.telefonoNumero",
  "contatti.telefonoOrari",
  "contatti.sacerdote1Nome",
  "contatti.sacerdote2Nome",
  "contatti.sacerdote3Nome",
  "ente.taxCode",
  "ente.vatNumber",
  "ente.pec",
  "ente.legalRepresentative",
  "ente.facebookUrl",
  "ente.youtubeUrl",
];

export const FIELDS: readonly FieldDef[] = RAW_FIELDS.map((f) => (HIDEABLE_KEYS.includes(f.key) ? { ...f, hideable: true } : f));

const BY_KEY: ReadonlyMap<string, FieldDef> = new Map(FIELDS.map((f) => [f.key, f]));

/** Il campo del registro con questa chiave, oppure undefined se non è ammesso. */
export function getField(key: string): FieldDef | undefined {
  return BY_KEY.get(key);
}

export function getGroup(id: string): FieldGroup | undefined {
  return GROUPS.find((g) => g.id === id);
}

function readPath(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const part of path.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

/** Testo predefinito (dal file dei messaggi) di un campo di tipo "message". */
export function messageDefault(messages: unknown, field: FieldDef): string | undefined {
  if (field.source.kind !== "message") return undefined;
  const v = readPath(messages, field.source.path);
  return typeof v === "string" ? v : undefined;
}
