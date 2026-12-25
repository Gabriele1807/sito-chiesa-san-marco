import { createTranslator } from "next-intl";
import {
  loadMessages,
  renderEmailLayout,
  renderEmailText,
  type EmailLayoutParams,
  type RenderedEmail,
} from "./layout";

export interface ResetPasswordTemplateParams {
  resetUrl: string;
  locale: "it" | "ar";
  expirationMinutes: number;
}

/**
 * Carica direttamente il file dei messaggi per la lingua richiesta e usa
 * createTranslator (da "next-intl", non "next-intl/server"): a differenza
 * di getTranslations, non dipende dal contesto della request corrente
 * (getRequestConfig chiama cookies(), che qui non è disponibile — l'email
 * va inviata nella lingua salvata dell'utente, non in quella del cookie
 * della richiesta che ha innescato l'invio).
 */
export async function renderResetPasswordEmail(
  params: ResetPasswordTemplateParams
): Promise<RenderedEmail> {
  const messages = await loadMessages(params.locale);
  const t = createTranslator({
    locale: params.locale,
    messages,
    namespace: "email.resetPassword",
  });
  const tc = createTranslator({ locale: params.locale, messages, namespace: "email.common" });

  const layout: EmailLayoutParams = {
    locale: params.locale,
    preheader: t("intro"),
    title: t("title"),
    paragraphs: [t("intro")],
    button: { label: t("button"), url: params.resetUrl },
    link: { label: t("altLinkLabel"), url: params.resetUrl },
    footnote: `${t("expiry", { minutes: params.expirationMinutes })} ${t("ignore")}`,
    signature: tc("signature"),
  };

  return { subject: t("subject"), html: renderEmailLayout(layout), text: renderEmailText(layout) };
}
