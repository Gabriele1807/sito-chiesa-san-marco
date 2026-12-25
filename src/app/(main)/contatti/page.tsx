import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail, MapPin, Facebook, ExternalLink } from "lucide-react";
import { CopticCross } from "@/components/ornament/Ornament";
import { buildPageMetadata } from "@/lib/seo/metadata";
import ConsentGate from "@/components/consent/ConsentGate";
import SectionHeading from "@/components/ornament/SectionHeading";
import Testo from "@/components/Testo";
import { getHiddenKeys, getLegalEntity } from "@/lib/site-content/data";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("contatti", "titolo", "sottotitolo", "/contatti");
}

export default async function ContattiPage() {
  const [t, entity, hiddenKeys] = await Promise.all([
    getTranslations("contatti"),
    getLegalEntity(),
    getHiddenKeys(),
  ]);
  // Voci nascoste da Admin → Personalizzazione: non compaiono.
  const showEmail = !hiddenKeys.has("contatti.emailIndirizzo");
  const showFacebook = !hiddenKeys.has("ente.facebookUrl");
  const priests = (["sacerdote1Nome", "sacerdote2Nome", "sacerdote3Nome"] as const).filter(
    (k) => !hiddenKeys.has(`contatti.${k}`)
  );
  // Email e collegamenti si modificano da Admin → Personalizzazione.
  const EMAIL = t("emailIndirizzo");
  const ADDRESS_MAPS_URL = entity.mapsUrl;
  const FACEBOOK_URL = entity.facebookUrl;

  return (
    <>
      <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />

      {/* Recapiti e mappa: testo a sinistra, la tavola della mappa a destra */}
      <section className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-12">
        <div className="flex flex-col gap-9">
          {/* Email */}
          {showEmail && (
          <div className="order-2 space-y-2">
            <h2 className="section-title flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0" aria-hidden />
              {t("emailSezione")}
            </h2>
            <p className="text-voce text-foreground [overflow-wrap:anywhere]">
              <Testo>{EMAIL}</Testo>
            </p>
            <p className="text-base text-muted">{t("emailDesc")}</p>
            <a href={`mailto:${EMAIL}`} className="btn-secondary mt-1">
              {t("emailButton")}
            </a>
          </div>
          )}

          {/* Indirizzo */}
          <div className="order-1 space-y-2">
            <h2 className="section-title flex items-center gap-3">
              <MapPin className="h-5 w-5 shrink-0" aria-hidden />
              {t("indirizzoSezione")}
            </h2>
            <address className="text-voce not-italic text-foreground">
              <Testo>{t("indirizzoVia")}</Testo>
              <br />
              {t("indirizzo2")}
              <span className="block text-base text-muted">{t("indirizzo3")}</span>
            </address>
            <p className="text-base text-muted">{t("indirizzoDesc")}</p>
            <a href={ADDRESS_MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn-primary mt-1">
              {t("indicazioniButton")}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>

        {/* Mappa */}
        <div className="relative grid min-h-64 self-start overflow-hidden rounded-page border border-control sm:min-h-96">
            {/* La mappa è di Google (cookie di terze parti): si carica solo con il consenso. */}
            <ConsentGate service="Google Maps" href={ADDRESS_MAPS_URL}>
              <iframe
                src="https://maps.google.com/maps?q=Via+Senato+4+20121+Milano+MI&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="absolute inset-0 w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Chiesa Copta Ortodossa di San Marco – Milano"
              />
              {/*
                Transparent overlay che blocca il drag/pan della mappa.
                La mappa rimane centrata sulla chiesa (dove si trova la croce).
                Cliccando si apre Google Maps in una nuova scheda.
              */}
              <a
                href={ADDRESS_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0"
                aria-label={t("indicazioniButton")}
                tabIndex={-1}
              />
              {/* Croce sulla posizione della chiesa (centro dell'iframe) */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-on-accent bg-accent">
                  <CopticCross className="h-6 w-6 text-on-accent" />
                </div>
              </div>
            </ConsentGate>
        </div>
      </section>

      {/* Sacerdoti */}
      {priests.length > 0 && (
        <section className="mt-12">
          <SectionHeading title={t("sacerdoteSezione")} />
          <ul className="grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
            {priests.map((k) => (
              <li key={k} className="flex items-baseline gap-3 border-b border-border py-3">
                <CopticCross className="h-4 w-4 shrink-0 translate-y-0.5 text-tono" />
                <div className="min-w-0">
                  <h3 className="font-display text-voce text-foreground">
                    <Testo>{t(k)}</Testo>
                  </h3>
                  <p className="text-base text-muted">{t("sacerdoteRuolo")}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Social */}
      {showFacebook && (
        <section className="mt-12">
          <SectionHeading title={t("socialSezione")} />
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-14 items-center gap-4 border-b border-border py-3"
          >
            <Facebook className="h-6 w-6 shrink-0 text-tono" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-voce text-link underline underline-offset-4 group-hover:decoration-2">Facebook</span>
              <span className="block text-base text-muted">{t("facebookDesc")}</span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden />
          </a>
        </section>
      )}
    </>
  );
}
