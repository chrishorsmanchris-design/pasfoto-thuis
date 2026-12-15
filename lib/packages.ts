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

export const DIGITAL_ADDON_CENTS = 295;

export const getPackage = (id: string) => PACKAGES.find((p) => p.id === id);

/** Bedrag in euro, opgemaakt voor de taal van de pagina (standaard Nederlands). */
export const euro = (cents: number, locale = "nl-NL") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(cents / 100);
