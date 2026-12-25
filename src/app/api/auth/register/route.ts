import { NextResponse, after } from "next/server";
import { startEmailVerification, localeFromRequest } from "@/lib/auth/email-verification";
import { hashPassword } from "@/lib/auth/password";
import { validatePasswordRules } from "@/lib/auth/password-rules";
import { createUser, findUserByEmail } from "@/lib/mongo/users";
import { isUsernameTaken } from "@/lib/auth/username";
import { EMAIL_REGEX, isAdminEmailTaken } from "@/lib/auth/email-unique";
import { getClientIp, isIpRateLimited, recordIpRequest } from "@/lib/auth/rate-limit";
import { consumeActionLimit, LIMITS } from "@/lib/auth/action-limit";
import { VALID_ROLES, VALID_AGE_GROUPS } from "@/lib/auth/registration-constants";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (await isIpRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: "Too many requests, please try again later." },
        { status: 429 }
      );
    }
    await recordIpRequest(ip);

    const body = await request.json();
    const { email, username, password, nome, cognome, role, ageGroup, chiesa, requestAdmin } = body;

    // --- Validazione ---
    if (!email || !username || !password || !nome || !cognome || !role || !ageGroup) {
      return NextResponse.json(
        { success: false, error: "Tutti i campi obbligatori devono essere compilati" },
        { status: 400 }
      );
    }

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim()) || email.length > 254) {
      return NextResponse.json(
        { success: false, error: "Email non valida" },
        { status: 400 }
      );
    }

    if (typeof username !== "string" || username.trim().length < 3 || username.trim().length > 20 || !/^[a-zA-Z0-9_-]+$/.test(username.trim())) {
      return NextResponse.json(
        { success: false, error: "Username non valido (3-20 caratteri, solo lettere, numeri, _ -)" },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { success: false, error: "La password deve essere tra 8 e 128 caratteri" },
        { status: 400 }
      );
    }

    const passwordRules = validatePasswordRules(password);
    if (Object.values(passwordRules).some((rule) => !rule)) {
      return NextResponse.json(
        { success: false, error: "La password deve contenere almeno una lettera maiuscola, una lettera minuscola, un numero e un carattere speciale" },
        { status: 400 }
      );
    }

    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { success: false, error: "Ruolo non valido" },
        { status: 400 }
      );
    }

    if (!VALID_AGE_GROUPS.includes(ageGroup)) {
      return NextResponse.json(
        { success: false, error: "Fascia d'età non valida" },
        { status: 400 }
      );
    }

    if (typeof nome !== "string" || !nome.trim() || nome.length > 100) {
      return NextResponse.json(
        { success: false, error: "Nome non valido" },
        { status: 400 }
      );
    }

    if (typeof cognome !== "string" || !cognome.trim() || cognome.length > 100) {
      return NextResponse.json(
        { success: false, error: "Cognome non valido" },
        { status: 400 }
      );
    }

    if (chiesa != null && (typeof chiesa !== "string" || chiesa.length > 200)) {
      return NextResponse.json(
        { success: false, error: "Nome chiesa non valido" },
        { status: 400 }
      );
    }

    // --- Controlla duplicati ---
    // Email già presente tra gli utenti (MongoDB) o tra gli admin (Supabase).
    const existingEmail =
      (await findUserByEmail(email.toLowerCase().trim())) ||
      (await isAdminEmailTaken(email));
    if (existingEmail) {
      return NextResponse.json(
        { success: false, error: "Email già registrata" },
        { status: 409 }
      );
    }

    // Unicità su utenti MongoDB e admin Supabase, senza distinguere maiuscole/minuscole.
    if (await isUsernameTaken(username.trim())) {
      return NextResponse.json(
        { success: false, error: "Username già in uso" },
        { status: 409 }
      );
    }

    // Limite dedicato (ogni account creato invia un'email di verifica):
    // conta solo le registrazioni valide, così chi corregge il modulo non viene bloccato.
    if (!(await consumeActionLimit(LIMITS.register, ip)).allowed) {
      return NextResponse.json(
        { success: false, error: "Troppe registrazioni da questa rete. Riprova tra un'ora." },
        { status: 429 }
      );
    }

    // --- Crea utente ---
    const passwordHash = await hashPassword(password);
    const user = await createUser({
      email: email.toLowerCase().trim(),
      username: username.trim(),
      passwordHash,
      nome: nome.trim(),
      cognome: cognome.trim(),
      role,
      ageGroup,
      chiesa: chiesa?.trim() || undefined,
      adminRequest: requestAdmin === true,
    });

    // Link di verifica dell'email, inviato dopo la risposta.
    const userId = user._id;
    if (userId) {
      after(() =>
        startEmailVerification(userId, user.email, localeFromRequest(request)).then(
          () => undefined,
          (err) => console.error("[register] link di verifica non inviato", err instanceof Error ? err.message : err)
        )
      );
    }

    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (err) {
    console.error("Errore registrazione:", err);
    // Controlla errori di duplicato MongoDB
    if (err instanceof Error && err.message.includes("duplicate key")) {
      return NextResponse.json(
        { success: false, error: "Email o username già in uso" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Errore del server" },
      { status: 500 }
    );
  }
}
