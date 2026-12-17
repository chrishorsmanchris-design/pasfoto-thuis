/** Pakketten uit het prijsvoorstel (prijzen incl. 21% btw, verzending NL inbegrepen). */
export type PackageId = "basis" | "duo" | "gezin";

export interface Package {
  id: PackageId;
  name: string;
  photos: number;
  sheets: number;
  description: string;
  priceCents: number;
}

export const PACKAGES: Package[] = [
  { id: "basis", name: "Basis", photos: 6, sheets: 1, description: "6 pasfoto's van 1 persoon", priceCents: 995 },
  { id: "duo", name: "Duo", photos: 12, sheets: 2, description: "12 pasfoto's, voor 1 of 2 personen", priceCents: 1395 },
  { id: "gezin", name: "Gezin", photos: 24, sheets: 4, description: "24 pasfoto's, tot 4 personen", priceCents: 2295 },
];

/**
 * Eigen prijzen per bezorgland (incl. btw, in euro). Land niet in de lijst: de prijs van het pakket hierboven.
 *
 * Denemarken: de drukker (Nordic Digital Lab) rekent DKK 15 per bestelling + DKK 7,96 per vel + DKK 64 verzending
 * aan huis (DKK 44 naar een pakketpunt), alles excl. btw, en de Deense btw is 25%. Met de Nederlandse prijzen
 * zou elke bestelling verlies geven; zie docs/denemarken.md voor de berekening. Voorstel, nog te bevestigen.
 */
export const COUNTRY_PRICE_CENTS: Partial<Record<string, Record<PackageId, number>>> = {
  DK: { basis: 1795, duo: 2295, gezin: 2995 },
};

/** Prijs van een pakket voor een bezorgland, in centen incl. btw. */
export const priceFor = (pkg: Package, country?: string): number =>
  (country && COUNTRY_PRICE_CENTS[country]?.[pkg.id]) || pkg.priceCents;

export const DIGITAL_ADDON_CENTS = 295;

export const getPackage = (id: string) => PACKAGES.find((p) => p.id === id);

/** Bedrag in euro, opgemaakt voor de taal van de pagina (standaard Nederlands). */
export const euro = (cents: number, locale = "nl-NL") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(cents / 100);
