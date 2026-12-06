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
  canEdit: boolean;
}

export interface PersonalizzazioneData {
  groups: FieldGroup[];
  fields: FieldView[];
}

export interface HistoryEntryView {
  key: string;
  action: "update" | "reset";
  before: { it?: string; ar?: string } | null;
  after: { it?: string; ar?: string } | null;
  adminUsername: string;
  at: string;
}
