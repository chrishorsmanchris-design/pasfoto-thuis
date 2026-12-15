/**
 * Btw per bestemmingsland (EU OSS, B2C-verkoop op afstand).
 *
 * De prijzen in lib/packages.ts zijn consumentenprijzen incl. btw en blijven in elk land gelijk.
 * Wat wel verschilt is het btw-deel: bij OSS geldt het tarief van het land waar het pakket heen gaat.
 *
 * Schakelaar `VAT_OSS`: uit (standaard) = overal 21% NL-btw, zoals nu. Aan = tarief van het bezorgland.
 * Zet VAT_OSS pas aan als je OSS hebt aangemeld bij de Belastingdienst (of de drempel van 10.000 euro
 * voor alle EU-landen samen is gepasseerd). Tarieven wijzigen: controleer ze elk kwartaal.
 */
export type VatCountry = "NL" | "BE" | "DE" | "IT" | "PL" | "AT" | "DK";

/** Standaardtarieven in procenten (gecontroleerd december 2026 bij de EU-lijst van btw-tarieven). */
export const VAT_RATES: Record<VatCountry, number> = {
  NL: 21,
  BE: 21,
  DE: 19,
  IT: 22,
  PL: 23,
  AT: 20,
  DK: 25,
};

const ossOn = () => /^(on|true|1|aan)$/i.test(process.env.VAT_OSS ?? "");

/** Het btw-tarief (%) dat op een bestelling naar dit land van toepassing is. */
export function vatRateFor(country: string): number {
  if (!ossOn()) return VAT_RATES.NL;
  return VAT_RATES[country as VatCountry] ?? VAT_RATES.NL;
}

/** Btw-deel (in centen, afgerond) van een bedrag incl. btw. */
export function vatFromGross(grossCents: number, ratePercent: number): number {
  return Math.round((grossCents * ratePercent) / (100 + ratePercent));
}
