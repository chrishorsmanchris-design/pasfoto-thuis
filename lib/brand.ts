/** Merknaam (domein: idphotolab.nl). Eén plek om de naam te wijzigen. */
export const BRAND = {
  name: "IDphotolab",
  tagline: "Je pasfoto of ID-foto, thuis gemaakt en in de bus.",
  email: "contact@idphotolab.nl",
} as const;

/** Bedrijfsgegevens (KvK-uittreksel en Belastingdienst-brief). Het vestigingsadres staat hier bewust niet in (privéadres, niet publiceren). Eenmanszaak, ingeschreven op 13 oktober 2026. */
export const COMPANY = {
  legalName: "Horsman Engineering",
  kvk: "42192111",
  vatId: "NL005568003B89",
} as const;

/** Link om een review achter te laten (bijv. Trustpilot). Leeg = er wordt geen reviewverzoek getoond. Zet REVIEW_URL in de omgeving zodra het profiel live is. */
export const reviewUrl = (): string | null => {
  const url = process.env.REVIEW_URL?.trim();
  return url && /^https:\/\//.test(url) ? url : null;
};
