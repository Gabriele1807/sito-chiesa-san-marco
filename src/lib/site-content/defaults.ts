/**
 * Testi predefiniti (quelli del codice) di ogni campo del registro, per
 * mostrarli nel pannello accanto a ciò che è stato modificato.
 */
import { LEGAL_ENTITY } from "@/lib/legal-entity";
import { messageDefault, type FieldDef } from "./registry";

export interface FieldDefaults {
  it: string;
  ar: string;
}

export function defaultsFor(
  def: FieldDef,
  messages: { it: unknown; ar: unknown }
): FieldDefaults {
  if (def.source.kind === "entity") {
    const v = LEGAL_ENTITY[def.source.field];
    return { it: v, ar: v };
  }
  return { it: messageDefault(messages.it, def) ?? "", ar: messageDefault(messages.ar, def) ?? "" };
}
