import "server-only";
import { localPaymentMethods } from "@/lib/features";

/**
 * Mollie-betaalmethoden per bezorgland, in volgorde van voorkeur.
 * Methoden die in het Mollie-dashboard niet geactiveerd zijn worden overgeslagen (zie `methodsFor`).
 */
const METHODS: Record<string, string[]> = {
  NL: ["ideal"],
  BE: ["bancontact", "ideal", "creditcard"],
  DE: ["paypal", "creditcard", "applepay", "klarnapaynow"],
  PL: ["blik", "przelewy24", "creditcard", "applepay"],
  IT: ["creditcard", "paypal", "satispay", "applepay"],
  AT: ["eps", "creditcard", "paypal", "applepay"],
  DK: ["creditcard", "applepay", "paypal"],
};

/** Taal van de Mollie-betaalpagina per bezorgland. */
export const MOLLIE_LOCALE: Record<string, string> = {
  NL: "nl_NL", BE: "nl_BE", DE: "de_DE", PL: "pl_PL", IT: "it_IT", AT: "de_AT", DK: "da_DK",
};

/**
 * Methoden om aan te bieden voor dit land. `enabled` is de lijst van bij Mollie geactiveerde methoden.
 * - Land niet actief (of NL): alleen iDEAL, precies zoals voor de uitbreiding.
 * - Geen enkele voorkeursmethode actief: undefined, zodat Mollie zelf alle actieve methoden toont
 *   (liever een betaalpagina met een andere methode dan een mislukte bestelling).
 */
export function methodsFor(country: string, enabled: string[] | null): string[] | undefined {
  if (!localPaymentMethods(country)) return ["ideal"];
  const wanted = METHODS[country] ?? METHODS.NL;
  if (!enabled) return wanted;
  const usable = wanted.filter((m) => enabled.includes(m));
  return usable.length ? usable : undefined;
}
