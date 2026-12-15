import type { OrarioSettimanale } from "@/types";
import type { LegalEntity } from "@/lib/legal-entity";

const DAY_OF_WEEK: Record<string, string> = {
  Domenica: "Sunday",
  Lunedì: "Monday",
  Martedì: "Tuesday",
  Mercoledì: "Wednesday",
  Giovedì: "Thursday",
  Venerdì: "Friday",
  Sabato: "Saturday",
};

const RANGE = /(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/;

const hhmm = (h: string, m: string) => `${h.padStart(2, "0")}:${m}`;

/**
 * Orari di apertura nella forma schema.org, SOLO per le celebrazioni che nel
 * sito hanno un intervallo ("08:00 – 11:00"). Quelle con la sola ora di inizio
 * ("18:30") non hanno una fine nota: non la inventiamo, quindi restano fuori.
 */
export function buildOpeningHours(orari: OrarioSettimanale[]) {
  const specs: {
    "@type": "OpeningHoursSpecification";
    dayOfWeek: string;
    opens: string;
    closes: string;
  }[] = [];
  const seen = new Set<string>();

  for (const { giorno, celebrazioni } of orari) {
    const day = DAY_OF_WEEK[giorno];
    if (!day) continue;
    for (const { orario } of celebrazioni) {
      const m = orario.match(RANGE);
      if (!m) continue;
      const opens = hhmm(m[1], m[2]);
      const closes = hhmm(m[3], m[4]);
      if (closes <= opens) continue;
      const key = `${day}|${opens}|${closes}`;
      if (seen.has(key)) continue;
      seen.add(key);
      specs.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${day}`,
        opens,
        closes,
      });
    }
  }
  return specs;
}

interface ChurchJsonLdInput {
  siteUrl: string;
  name: string;
  entity: LegalEntity;
  orari: OrarioSettimanale[];
  /** Chiavi nascoste dal pannello Personalizzazione ("ente.youtubeUrl", …). */
  hiddenKeys: ReadonlySet<string>;
}

/**
 * Scheda schema.org "Church" della home. Usa solo dati già pubblicati sul sito
 * e rispetta l'interruttore "Mostra sul sito" dei dati nascondibili.
 */
export function buildChurchJsonLd({ siteUrl, name, entity, orari, hiddenKeys }: ChurchJsonLdInput) {
  const sameAs = [
    hiddenKeys.has("ente.facebookUrl") ? "" : entity.facebookUrl,
    hiddenKeys.has("ente.youtubeUrl") ? "" : entity.youtubeUrl,
  ].filter(Boolean);
  const email = hiddenKeys.has("contatti.emailIndirizzo") ? "" : entity.email;
  const openingHours = buildOpeningHours(orari);

  return {
    "@context": "https://schema.org",
    "@type": "Church",
    "@id": `${siteUrl}/#church`,
    name,
    url: siteUrl,
    image: `${siteUrl}/logo-san-marco.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Via Senato, 4",
      addressLocality: "Milano",
      addressRegion: "MI",
      postalCode: "20121",
      addressCountry: "IT",
    },
    ...(email ? { email } : {}),
    ...(entity.mapsUrl ? { hasMap: entity.mapsUrl } : {}),
    ...(openingHours.length ? { openingHoursSpecification: openingHours } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
