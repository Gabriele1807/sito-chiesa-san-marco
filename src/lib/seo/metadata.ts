import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

const SITE_NAME = "Chiesa Copta Ortodossa di San Marco – Milano";

/** Immagine di anteprima (Open Graph / social) usata da tutte le pagine. */
const OG_IMAGE = { url: "/icons/icon-512.png", width: 512, height: 512, alt: SITE_NAME };

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://sito-chiesa-san-marco.vercel.app";
}

/**
 * Builds per-page Metadata (title/description + matching Open Graph) reusing
 * the page's own next-intl translations, so page titles stay in sync with
 * on-page copy instead of duplicating strings. `path` is the route's
 * canonical path (e.g. "/chi-siamo") used for `alternates.canonical` and the
 * Open Graph URL.
 *
 * The site serves a single URL per page and switches locale via a cookie
 * (see src/i18n/request.ts), not a URL prefix — so there is one canonical
 * URL per page regardless of language, and metadata reflects whichever
 * locale the current request resolved to.
 */
export async function buildPageMetadata(
  namespace: string,
  titleKey: string,
  descriptionKey: string,
  path: string
): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations(namespace)]);

  const title = t(titleKey);
  const description = t(descriptionKey);
  const url = `${siteUrl()}${path}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} – ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      locale: locale === "ar" ? "ar_EG" : "it_IT",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/**
 * Same as buildPageMetadata, but for DB-driven detail pages whose title and
 * description come from the content itself (not from translations).
 */
export async function buildDetailMetadata(
  title: string,
  description: string,
  path: string
): Promise<Metadata> {
  const locale = await getLocale();
  // Search snippets are ~160 chars; keep descriptions tidy.
  const desc = description.length > 200 ? `${description.slice(0, 197)}…` : description;
  const url = `${siteUrl()}${path}`;

  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} – ${SITE_NAME}`,
      description: desc,
      url,
      siteName: SITE_NAME,
      locale: locale === "ar" ? "ar_EG" : "it_IT",
      type: "article",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary", title, description: desc, images: [OG_IMAGE.url] },
  };
}

export { SITE_NAME, siteUrl };
