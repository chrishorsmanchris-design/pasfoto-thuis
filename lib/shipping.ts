import { enabledExtraShipCountries } from "@/lib/features";

/** Bezorglanden. Zonder NEXT_PUBLIC_INTERNATIONAL alleen NL, BE en DE (zoals voor de uitbreiding). */
export type ShipCountry = "NL" | "BE" | "DE" | "IT" | "PL" | "AT" | "DK";

export const BASE_SHIP_COUNTRIES = ["NL", "BE", "DE"] as const;
export const ALL_SHIP_COUNTRIES = ["NL", "BE", "DE", "IT", "PL", "AT", "DK"] as const;

export const SHIP_COUNTRY_NAMES: Record<ShipCountry, string> = {
  NL: "Nederland",
  BE: "België",
  DE: "Duitsland",
  IT: "Italië",
  PL: "Polen",
  AT: "Oostenrijk",
  DK: "Denemarken",
};

export const POSTCODE: Record<ShipCountry, RegExp> = {
  NL: /^[1-9][0-9]{3} ?[A-Za-z]{2}$/,
  BE: /^[1-9][0-9]{3}$/,
  DE: /^[0-9]{5}$/,
  IT: /^[0-9]{5}$/,
  PL: /^[0-9]{2}-?[0-9]{3}$/,
  AT: /^[1-9][0-9]{3}$/,
  DK: /^[1-9][0-9]{3}$/,
};

export const POSTCODE_PLACEHOLDER: Record<ShipCountry, string> = {
  NL: "1234 AB", BE: "1000", DE: "10115", IT: "00184", PL: "00-001", AT: "1010", DK: "1050",
};

/** Landen waarnaar nu geleverd mag worden. */
export const shipCountries = (): readonly ShipCountry[] => {
  const extra = enabledExtraShipCountries();
  return ALL_SHIP_COUNTRIES.filter((c) => (BASE_SHIP_COUNTRIES as readonly string[]).includes(c) || extra.includes(c));
};
