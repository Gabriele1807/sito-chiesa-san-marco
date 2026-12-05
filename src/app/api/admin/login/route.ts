import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/server";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { logAdminAction } from "@/lib/mongo/audit-log";
import {
  isRateLimited,
  recordFailedAttempt,
  resetAttempts,
  remainingAttempts,
  getClientIp,
} from "@/lib/auth/rate-limit";

export async function POST(request: Request) {
  try {
    // --- Rate limiting ---
    const ip = getClientIp(request);

    if (await isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          error: "Troppi tentativi. Riprova tra 15 minuti.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { username, password, rememberMe } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Username e password obbligatori" },
        { status: 400 }
      );
    }

    // --- Cerca utente su Supabase ---
    const { data: user, error: dbError } = await supabaseAdmin
      .from("admin_users")
      .select("id, username, password_hash, nome, cognome, ruolo, attivo")
      .eq("username", username)
      .single();

    if (dbError || !user) {
      await recordFailedAttempt(ip);
      const remaining = await remainingAttempts(ip);
      return NextResponse.json(
        {
          success: false,
          error: "Credenziali non valide",
          remaining,
        },
        { status: 401 }
      );
    }

    // --- Verifica password (prima dello stato: altrimenti chi non conosce
    // la password scoprirebbe che l'account esiste ed è disattivato) ---
    const passwordValid = await verifyPassword(password, user.password_hash);
    if (!passwordValid) {
      await recordFailedAttempt(ip);
      const remaining = await remainingAttempts(ip);
      return NextResponse.json(
        {
          success: false,
          error: "Credenziali non valide",
          remaining,
        },
        { status: 401 }
      );
    }

    // --- Account disattivato ---
    if (!user.attivo) {
      return NextResponse.json(
        {
          success: false,
          error: "Account disattivato. Contatta il superadmin.",
        },
        { status: 403 }
      );
    }

    // --- Login riuscito ---
    await resetAttempts(ip);

    // Aggiorna ultimo_accesso
    await supabaseAdmin
      .from("admin_users")
      .update({ ultimo_accesso: new Date().toISOString() })
      .eq("id", user.id);

    await logAdminAction(user, { action: "login", entity: "accesso", entityId: user.id, summary: "Accesso al pannello admin" });

    // Crea sessione nel DB
    const { token, expiresAt } = await createSession(
      user.id,
      request,
      rememberMe === true
    );

    // Imposta cookie
    const cookieStore = await cookies();
    cookieStore.set("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        nome: user.nome,
        cognome: user.cognome,
        ruolo: user.ruolo,
        isAdmin: true,
      },
    });
  } catch (err) {
    console.error("Errore login:", err);
    return NextResponse.json(
      { success: false, error: "Errore del server" },
      { status: 500 }
    );
  }
}
