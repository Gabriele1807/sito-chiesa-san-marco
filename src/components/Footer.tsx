import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { cifre } from "@/lib/cifre";
import HashLink from "./HashLink";
import InstallAppButton from "./pwa/InstallAppButton";
import ManageCookiesButton from "./consent/ManageCookiesButton";
import { getHiddenKeys, getLegalEntity } from "@/lib/site-content/data";

/** Numero per il collegamento tel:, senza spazi e simboli (il testo mostrato resta com'è). */
function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/**
 * Piè di pagina: identità dell'ente, sede e contatti, navigazione essenziale,
 * social, collegamenti legali. I testi e i dati (denominazione, sede, C.F.,
 * PEC, contatti, collegamenti) arrivano dai messaggi e da getLegalEntity(),
 * quindi si modificano da Admin → Personalizzazione. I campi vuoti non
 * compaiono. Nessun blocco promozionale né pulsante: chi cerca gli orari li
 * trova nel menu e nella home.
 */
export default async function Footer() {
  const [tCommon, tFooter, tNav, tContact, tLegal, entity, hiddenKeys] = await Promise.all([
    getTranslations("common"),
    getTranslations("footer"),
    getTranslations("nav"),
    getTranslations("contatti"),
    getTranslations("legal"),
    getLegalEntity(),
    getHiddenKeys(),
  ]);
  // Dati nascosti da Admin → Personalizzazione: non compaiono (il testo resta salvato).
  const show = (key: string) => !hiddenKeys.has(key);

  const heading = "rubric";
  const goldLink =
    "inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:min-h-6";
  const dt = "text-xs text-foreground/70";
  const dd = "text-[0.9375rem] text-foreground/85";

  const email = tContact("emailIndirizzo");
  const phone = tContact("telefonoNumero");
  const hours = tContact("telefonoOrari");

  const ids: Array<[string, string]> = [];
  if (entity.taxCode && show("ente.taxCode")) ids.push([tFooter("taxCode"), entity.taxCode]);
  if (entity.vatNumber && show("ente.vatNumber")) ids.push([tFooter("vatNumber"), entity.vatNumber]);
  if (entity.legalRepresentative && show("ente.legalRepresentative")) ids.push([tFooter("legalRepresentative"), entity.legalRepresentative]);

  const showFacebook = show("ente.facebookUrl");
  const showYoutube = show("ente.youtubeUrl");
  const year = cifre(new Date().getFullYear(), await getLocale());
  const srExternal = <span className="sr-only"> {tFooter("externalLink")}</span>;

  return (
    <footer className="binding footer-clearance mt-20">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-6 sm:px-8 lg:px-10 lg:pt-14 lg:pb-8">
        <div className="rule-double mb-10 text-gilt/45" aria-hidden="true" />

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.1fr_0.8fr_0.7fr] lg:gap-12">
          {/* Ente */}
          <section aria-labelledby="footer-ente" className="space-y-4">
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
                <h2 id="footer-ente" className="font-display text-xl leading-snug text-foreground">
                  {tCommon("nomeChiesa")}
                </h2>
              </div>
            </div>
            {ids.length > 0 && (
              <dl className="space-y-1.5">
                {ids.map(([label, value]) => (
                  <div key={label}>
                    <dt className={dt}>{label}</dt>
                    <dd className={dd}>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Sede e contatti */}
          <section aria-labelledby="footer-contatti" className="space-y-4">
            <h2 id="footer-contatti" className={heading}>
              {tFooter("contactTitle")}
            </h2>
            <address className="space-y-0.5 text-[0.9375rem] not-italic text-foreground/85">
              <p className={dt}>{tFooter("sedeTitle")}</p>
              <p>{tContact("indirizzoVia")}</p>
              <p>{tContact("indirizzo2")}</p>
              <p>{tContact("indirizzo3")}</p>
            </address>
            <a href={entity.mapsUrl} target="_blank" rel="noopener noreferrer" className={goldLink}>
              {tContact("indicazioniButton")}
              {srExternal}
            </a>
            <dl className="space-y-1.5">
              {show("contatti.emailIndirizzo") && (
                <div>
                  <dt className={dt}>{tFooter("emailLabel")}</dt>
                  <dd className={dd}>
                    <a href={`mailto:${email}`} className="footer-link break-all">
                      {email}
                    </a>
                  </dd>
                </div>
              )}
              {show("contatti.telefonoNumero") && (
                <div>
                  <dt className={dt}>{tFooter("phoneLabel")}</dt>
                  <dd className={dd}>
                    <a href={telHref(phone)} dir="ltr" className="footer-link inline-block text-start">
                      {phone}
                    </a>
                  </dd>
                </div>
              )}
              {show("contatti.telefonoOrari") && (
                <div>
                  <dt className={dt}>{tFooter("hoursLabel")}</dt>
                  <dd className={dd}>{hours}</dd>
                </div>
              )}
              {entity.pec && show("ente.pec") && (
                <div>
                  <dt className={dt}>{tFooter("pecLabel")}</dt>
                  <dd className={dd}>
                    <a href={`mailto:${entity.pec}`} className="footer-link break-all">
                      {entity.pec}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Navigazione essenziale */}
          <nav aria-labelledby="footer-naviga" className="space-y-3">
            <h2 id="footer-naviga" className={heading}>
              {tFooter("quickLinksTitle")}
            </h2>
            <div className="grid gap-1.5 text-[0.9375rem]">
              <HashLink href="/#orari" className="footer-link">
                {tNav("orari")}
              </HashLink>
              <Link href="/calendario" className="footer-link">
                {tNav("calendario")}
              </Link>
              <Link href="/letture" className="footer-link">
                {tNav("letture")}
              </Link>
              <Link href="/preghiere" className="footer-link">
                {tNav("preghiere")}
              </Link>
              <Link href="/eventi" className="footer-link">
                {tNav("eventi")}
              </Link>
              <Link href="/chi-siamo" className="footer-link">
                {tNav("chiSiamo")}
              </Link>
              <Link href="/contatti" className="footer-link">
                {tNav("contatti")}
              </Link>
            </div>
          </nav>

          {/* Social */}
          {(showFacebook || showYoutube) && (
          <section aria-labelledby="footer-social" className="space-y-3">
            <h2 id="footer-social" className={heading}>
              {tFooter("socialTitle")}
            </h2>
            <div className="grid gap-1.5 text-[0.9375rem]">
              {showFacebook && (
                <a href={entity.facebookUrl} target="_blank" rel="noopener noreferrer" className="footer-link">
                  {tFooter("facebook")}
                  {srExternal}
                </a>
              )}
              {showYoutube && (
                <a href={entity.youtubeUrl} target="_blank" rel="noopener noreferrer" className="footer-link">
                  {tFooter("youtube")}
                  {srExternal}
                </a>
              )}
            </div>
          </section>
          )}
        </div>

        {/* Barra finale: sempre presente */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gilt/30 pt-6 text-xs text-foreground/75 lg:flex-row">
          <p className="text-center lg:text-start">
            © {year} {tCommon("nomeChiesa")}. {tFooter("rights")}
          </p>
          <nav aria-label={tFooter("legalNavLabel")} className="flex flex-wrap items-center justify-center gap-x-4">
            <Link href="/privacy" className="footer-link">
              {tLegal("footerPrivacy")}
            </Link>
            <Link href="/cookie-policy" className="footer-link">
              {tLegal("footerCookies")}
            </Link>
            <Link href="/termini" className="footer-link">
              {tLegal("footerTerms")}
            </Link>
            <ManageCookiesButton label={tLegal("manageCookies")} />
            <InstallAppButton className="footer-link gap-1.5" />
          </nav>
        </div>
      </div>
    </footer>
  );
}
