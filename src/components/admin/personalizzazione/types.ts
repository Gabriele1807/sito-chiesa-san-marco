import type { FieldGroup, FieldType } from "@/lib/site-content/registry";

export interface FieldView {
  key: string;
  group: string;
  label: string;
  hint?: string;
  type: FieldType;
  maxLen: number;
  bilingual: boolean;
  defaults: { it: string; ar: string };
  override: { it?: string; ar?: string } | null;
  /** Si può nascondere dal sito con l'interruttore "Mostra sul sito". */
  hideable: boolean;
  hidden: boolean;
  canEdit: boolean;
}

export interface PersonalizzazioneData {
  groups: FieldGroup[];
  fields: FieldView[];
}

export interface HistoryEntryView {
  key: string;
  action: "update" | "reset" | "hide" | "show";
  before: { it?: string; ar?: string } | null;
  after: { it?: string; ar?: string } | null;
  adminUsername: string;
  at: string;
}
