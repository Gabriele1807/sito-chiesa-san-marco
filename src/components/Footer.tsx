import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FooterAccordion } from "./FooterAccordion";
import HashLink from "./HashLink";
import InstallAppButton from "./pwa/InstallAppButton";
import ManageCookiesButton from "./consent/ManageCookiesButton";
import { LEGAL_ENTITY, legalIdentifiers } from "@/lib/legal-entity";
import Image from "next/image";

const ADDRESS_MAPS_URL = "https://maps.app.goo.gl/fUqwmy5ZGXMidqWf8";
const FACEBOOK_URL = "https://www.facebook.com/people/Chiesa-di-San-Marco/61556571205312/";
const YOUTUBE_URL = "https://www.youtube.com/@SanMarco-Milano";

export default async function Footer() {
  const [tCommon, tFooter, tNav, tContact, tLegal] = await Promise.all([
    getTranslations("common"),
    getTranslations("footer"),
    getTranslations("nav"),
    getTranslations("contatti"),
    getTranslations("legal"),
  ]);

  const identifiers = legalIdentifiers();

  // Piatto posteriore della legatura: cuoio, filetti e rubriche in oro.
  const heading = "rubric text-gilt";
  const goldLink =
    "inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-medium text-gilt underline decoration-gilt/40 underline-offset-4 transition-colors hover:decoration-gilt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gilt lg:min-h-0";

  const brand = (
    <div className="flex items-center gap-4">
      {/* Il logo della chiesa così com'è: non si ricolora né si ridisegna */}
      <Image
        src="/logo-san-marco.png"
        alt={tCommon("logoAlt")}
        width={72}
        height={71}
        className="h-[71px] w-[72px] shrink-0"
      />
      <div className="min-w-0">
        <p className="font-display text-xl leading-snug text-background">{tCommon("nomeChiesa")}</p>
        <p className="mt-0.5 text-sm text-gilt-soft/70">{tFooter("aboutTitle")}</p>
      </div>
    </div>
  );

  const quickLinks = (
    <>
      <Link href="/" className="footer-link">
        {tNav("home")}
      </Link>
      <HashLink href="/#orari" className="footer-link">
        {tNav("orari")}
      </HashLink>
      <Link href="/video-corsi" className="footer-link">
        {tNav("videoCorsi")}
      </Link>
      <Link href="/eventi" className="footer-link">
        {tNav("eventi")}
      </Link>
      <Link href="/libreria" className="footer-link">
        {tNav("libreria")}
      </Link>
      <Link href="/icone" className="footer-link">
        {tNav("icone")}
      </Link>
      <Link href="/chi-siamo" className="footer-link">
        {tNav("chiSiamo")}
      </Link>
    </>
  );

  const social = (
    <>
      <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
        {tFooter("facebook")}
      </a>
      <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
        {tFooter("youtube")}
      </a>
    </>
  );

  const contacts = (
    <address className="space-y-1.5 text-[0.9375rem] not-italic text-gilt-soft/85">
      <p>{tContact("indirizzoVia")}</p>
      <p>{tContact("indirizzo2")}</p>
      <p>{tContact("emailIndirizzo")}</p>
      <p dir="ltr" className="text-start">{tContact("telefonoNumero")}</p>
    </address>
  );

  return (
    <footer className="binding mt-20">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-10 lg:py-14">
        <div className="rule-double mb-10 text-gilt/45" aria-hidden="true" />

        {/* Desktop Layout (lg e superiori) */}
        <div className="hidden gap-12 lg:grid lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-5">
            {brand}
            <p className="max-w-sm text-[0.9375rem] leading-relaxed text-gilt-soft/85">{tFooter("aboutText")}</p>
            <div className="flex flex-wrap gap-2.5">
              <HashLink href="/#orari" className="btn-gilt">
                {tFooter("orariCta")}
              </HashLink>
              <Link href="/contatti" className="btn-ghost min-h-11 px-5 text-[0.9375rem]">
                {tNav("contatti")}
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <p className={heading}>{tFooter("orariTitle")}</p>
            <p className="text-[0.9375rem] leading-relaxed text-gilt-soft/85">{tFooter("orariDesc")}</p>
            <HashLink href="/#orari" className={goldLink}>
              {tFooter("orariCta")}
            </HashLink>
          </div>

          <div className="space-y-3">
            <p className={heading}>{tNav("contatti")}</p>
            {contacts}
            <a href={ADDRESS_MAPS_URL} target="_blank" rel="noopener noreferrer" className={goldLink}>
              {tContact("indicazioniButton")}
            </a>
          </div>

          <div className="space-y-3">
            <p className={heading}>{tFooter("quickLinksTitle")}</p>
            <nav className="grid gap-1.5 text-[0.9375rem]">{quickLinks}</nav>
            <div className="pt-4">
              <p className={`${heading} mb-2`}>{tFooter("socialTitle")}</p>
              <div className="flex items-center gap-4 text-[0.9375rem]">{social}</div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Layout (< lg) */}
        <div className="lg:hidden">
          <div className="space-y-5 border-b border-gilt/20 pb-6">
            {brand}
            <p className="text-[0.9375rem] leading-relaxed text-gilt-soft/85">{tFooter("aboutText")}</p>
            <div className="flex flex-wrap gap-2.5">
              <HashLink href="/#orari" className="btn-gilt">
                {tFooter("orariCta")}
              </HashLink>
              <Link href="/contatti" className="btn-ghost min-h-11 px-5 text-[0.9375rem]">
                {tNav("contatti")}
              </Link>
            </div>
          </div>

          <FooterAccordion title={tFooter("orariTitle")}>
            <p className="text-[0.9375rem] leading-relaxed text-gilt-soft/85">{tFooter("orariDesc")}</p>
            <HashLink href="/#orari" className={goldLink}>
              {tFooter("orariCta")}
            </HashLink>
          </FooterAccordion>

          <FooterAccordion title={tNav("contatti")}>
            {contacts}
            <a href={ADDRESS_MAPS_URL} target="_blank" rel="noopener noreferrer" className={goldLink}>
              {tContact("indicazioniButton")}
            </a>
          </FooterAccordion>

          <FooterAccordion title={tFooter("quickLinksTitle")}>
            <nav className="grid text-[0.9375rem]">{quickLinks}</nav>
          </FooterAccordion>

          <FooterAccordion title={tFooter("socialTitle")} isLast={true}>
            <div className="flex items-center gap-5 text-[0.9375rem]">{social}</div>
          </FooterAccordion>
        </div>

        {/* Footer Bottom - sempre presente */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gilt/20 pt-6 text-xs text-gilt-soft/80 lg:flex-row lg:items-start">
          <p className="text-center lg:text-start">{tCommon("copyright")}</p>
          <nav
            aria-label={`${tLegal("footerPrivacy")} · ${tLegal("footerTerms")} · ${tLegal("footerCookies")}`}
            className="flex flex-wrap items-center justify-center gap-x-4"
          >
            <Link href="/privacy" className="footer-link text-gilt-soft/80">
              {tLegal("footerPrivacy")}
            </Link>
            <Link href="/termini" className="footer-link text-gilt-soft/80">
              {tLegal("footerTerms")}
            </Link>
            <Link href="/cookie-policy" className="footer-link text-gilt-soft/80">
              {tLegal("footerCookies")}
            </Link>
            <ManageCookiesButton label={tLegal("manageCookies")} />
            <InstallAppButton className="footer-link gap-1.5 text-gilt-soft/80" />
          </nav>
          <p className="text-center lg:text-end">{tFooter("note")}</p>
        </div>
        {identifiers.length > 0 && (
          <p className="mt-4 text-center text-xs text-gilt-soft/75">
            {LEGAL_ENTITY.name} · {LEGAL_ENTITY.address} · {identifiers.join(" · ")}
          </p>
        )}
      </div>
    </footer>
  );
}
