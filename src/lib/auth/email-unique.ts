/**
 * Unicità dell'email tra i due archivi di account: utenti su MongoDB e admin
 * su Supabase `admin_users`. Un admin promosso da utente ha un record in
 * entrambi (collegati per username) e deve avere la stessa email in entrambi:
 * il reset password e la verifica email cercano solo su MongoDB.
 *
 * ⚠️ Solo lato server.
 */

import { supabaseAdmin } from "@/lib/supabase/server";

/** Normalizzazione unica per ogni email salvata o cercata. */
export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Esegue l'escape di `%`, `_` e `\` per usare l'email in un pattern ILIKE. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/**
 * true se un admin (diverso da `excludeAdminId`) usa già questa email,
 * senza distinguere maiuscole/minuscole (gli admin storici possono averla
 * salvata con le maiuscole).
 */
export async function isAdminEmailTaken(
  email: string,
  excludeAdminId?: string | null
): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("admin_users")
    .select("id")
    .ilike("email", escapeLike(normalizeEmail(email)));
  if (error) throw new Error(`controllo email admin fallito: ${error.message}`);
  return ((data ?? []) as { id: string }[]).some((row) => row.id !== excludeAdminId);
}
