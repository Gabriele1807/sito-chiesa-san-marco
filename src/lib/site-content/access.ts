/**
 * Chi può modificare quale campo di Personalizzazione. Un'unica regola usata
 * dalle route (che la fanno rispettare) e dalla pagina (che la mostra).
 * Ogni admin può LEGGERE tutto (sono testi pubblici); scrivere dipende dal gruppo.
 */
import { hasPermission } from "@/lib/auth/permissions";
import { getGroup, type FieldDef } from "./registry";

export function canEditField(ruolo: string, def: FieldDef): boolean {
  const sensitive = getGroup(def.group)?.sensitive ?? true; // gruppo sconosciuto = il più restrittivo
  return hasPermission(ruolo, sensitive ? "personalizzazione.sensibili" : "personalizzazione.write");
}
