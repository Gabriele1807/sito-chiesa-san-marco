"use server";

import { cookies } from "next/headers";
import type { Locale } from "@/types";

/**
 * Cookie tecnico della lingua. Letto solo dal server (src/i18n/request.ts e
 * alcune route API), quindi HttpOnly. Lax: il cookie deve viaggiare anche
 * con la navigazione di ritorno dal login OAuth.
 */
export async function setLocale(locale: Locale) {
  // Le Server Actions sono endpoint pubblici: si accettano solo le lingue note.
  const value: Locale = locale === "ar" ? "ar" : "it";
  const cookieStore = await cookies();
  cookieStore.set("locale", value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 anno
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
