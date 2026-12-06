import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail, MapPin, Facebook, ExternalLink } from "lucide-react";
import { CopticCross } from "@/components/ornament/Ornament";
import { buildPageMetadata } from "@/lib/seo/metadata";
import ConsentGate from "@/components/consent/ConsentGate";
import SectionHeading from "@/components/ornament/SectionHeading";
import { getLegalEntity } from "@/lib/site-content/data";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("contatti", "titolo", "sottotitolo", "/contatti");
}

export default async function ContattiPage() {
  const [t, entity] = await Promise.all([getTranslations("contatti"), getLegalEntity()]);
  // Email e collegamenti si modificano da Admin → Personalizzazione.
  const EMAIL = t("emailIndirizzo");
  const ADDRESS_MAPS_URL = entity.mapsUrl;
  const FACEBOOK_URL = entity.facebookUrl;

  return (
    <div className="space-y-14 text-foreground">
      <SectionHeading as="h1" title={t("titolo")} description={t("sottotitolo")} />

      {/* Recapiti e mappa: testo a sinistra, la tavola della mappa a destra */}
      <section className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {/* Email */}
          <div className="space-y-3 py-6">
            <h2 className="flex items-center gap-2.5 font-display text-[1.375rem] font-medium">
              <Mail className="h-5 w-5 shrink-0 text-accent" aria-hidden />
              {t("emailSezione")}
            </h2>
            <p className="text-[0.9375rem] leading-relaxed text-foreground/70">{t("emailDesc")}</p>
            <p className="font-display text-lg break-all text-accent">{EMAIL}</p>
            <a href={`mailto:${EMAIL}`} className="btn-primary w-fit">
              <Mail className="h-4 w-4" />
              {t("emailButton")}
            </a>
          </div>

          {/* Indirizzo */}
          <div className="space-y-3 py-6">
            <h2 className="flex items-center gap-2.5 font-display text-[1.375rem] font-medium">
              <MapPin className="h-5 w-5 shrink-0 text-accent" aria-hidden />
              {t("indirizzoSezione")}
            </h2>
            <p className="text-[0.9375rem] leading-relaxed text-foreground/70">{t("indirizzoDesc")}</p>
            <address className="font-display text-lg leading-snug not-italic text-foreground">
              {t("indirizzoVia")}
              <br />
              <span className="text-foreground/75">
                {t("indirizzo2")}
                <br />
                {t("indirizzo3")}
              </span>
            </address>
            <a href={ADDRESS_MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn-secondary w-fit">
              <MapPin className="h-4 w-4" />
              {t("indicazioniButton")}
            </a>
          </div>
        </div>

        {/* Mappa */}
        <figure className="self-start border border-foreground/15 bg-surface p-2">
          <div className="relative h-60 overflow-hidden sm:h-80">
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
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-accent shadow-[0_2px_8px_rgba(26,21,18,0.35)]">
                  <CopticCross className="h-6 w-6 text-white" />
                </div>
              </div>
            </ConsentGate>
          </div>
          <figcaption>
            <a
              href={ADDRESS_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 px-2 pt-3 pb-1.5 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span>
                <span className="block font-display text-lg text-foreground">{t("indirizzoVia")}</span>
                <span className="block text-sm text-foreground/65">
                  {t("indirizzo2")} · {t("indirizzo3")}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent underline decoration-accent/30 underline-offset-4">
                {t("indicazioniButton")}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </span>
            </a>
          </figcaption>
        </figure>
      </section>

      {/* Sacerdoti */}
      <section>
        <SectionHeading title={t("sacerdoteSezione")} className="mb-1" />
        <ul className="grid divide-y divide-foreground/10 border-b border-foreground/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:rtl:divide-x-reverse">
              <li className="flex items-center gap-3 py-4 sm:px-5 sm:first:ps-0">
                <CopticCross className="h-5 w-5 shrink-0 text-accent" />
                <div className="min-w-0">
                  <h3 className="font-display text-lg leading-tight text-foreground">{t("sacerdote1Nome")}</h3>
                  <p className="mt-0.5 text-sm text-foreground/60">{t("sacerdoteRuolo")}</p>
                </div>
              </li>
              <li className="flex items-center gap-3 py-4 sm:px-5 sm:first:ps-0">
                <CopticCross className="h-5 w-5 shrink-0 text-accent" />
                <div className="min-w-0">
                  <h3 className="font-display text-lg leading-tight text-foreground">{t("sacerdote2Nome")}</h3>
                  <p className="mt-0.5 text-sm text-foreground/60">{t("sacerdoteRuolo")}</p>
                </div>
              </li>
              <li className="flex items-center gap-3 py-4 sm:px-5 sm:first:ps-0">
                <CopticCross className="h-5 w-5 shrink-0 text-accent" />
                <div className="min-w-0">
                  <h3 className="font-display text-lg leading-tight text-foreground">{t("sacerdote3Nome")}</h3>
                  <p className="mt-0.5 text-sm text-foreground/60">{t("sacerdoteRuolo")}</p>
                </div>
              </li>
        </ul>
      </section>

      {/* Social */}
      <section>
        <SectionHeading title={t("socialSezione")} className="mb-1" />
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 border-b border-foreground/10 px-1 py-4 transition-colors hover:bg-surface-alt/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <Facebook className="h-6 w-6 shrink-0 text-accent" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg text-foreground">Facebook</p>
            <p className="text-sm text-foreground/70">{t("facebookDesc")}</p>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-foreground/60 transition-colors group-hover:text-accent" aria-hidden />
        </a>
      </section>
    </div>
  );
}
