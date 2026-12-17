import { LANGS, LANG_COUNTRY, type Lang } from "@/lib/i18n/config";

/**
 * Feature-flags. Standaard uit; zet de variabele op "on" (en herbouw) om een functie terug te zetten.
 * NEXT_PUBLIC_ zodat de waarde ook in de browser beschikbaar is (wordt bij het bouwen ingevuld).
 */
const on = (v: string | undefined) => /^(on|true|1|aan)$/i.test(v ?? "");

/** Optie "Achtergrond wit maken" in de fotomaker. Uit: foto wordt alleen bijgesneden, nooit bewerkt. */
export const whitenOptionEnabled = () => on(process.env.NEXT_PUBLIC_WHITEN_OPTION);

/**
 * Internationaal: klanten kiezen het land van hun document en de anderstalige site (/pl, /it, /de, /da) is bereikbaar.
 * Uit: alleen Nederland. Zet pas aan nadat de ambassades hebben bevestigd dat een thuis geprinte foto geldt.
 *
 * Welke talen/landen meedoen bepaalt NEXT_PUBLIC_INTERNATIONAL_LANGS (komma-lijst, bijv. "da" voor alleen Denemarken).
 * Leeg = alle talen. De schakelaar NEXT_PUBLIC_INTERNATIONAL moet er altijd bij aan staan.
 */
const intlOn = () => on(process.env.NEXT_PUBLIC_INTERNATIONAL);

/** Talen die nu bereikbaar zijn. Onbekende waarden in de lijst worden genegeerd. */
export function enabledLangs(): readonly Lang[] {
  if (!intlOn()) return [];
  const raw = (process.env.NEXT_PUBLIC_INTERNATIONAL_LANGS ?? "").toLowerCase().split(/[\s,;]+/).filter(Boolean);
  if (raw.length === 0) return LANGS;
  return LANGS.filter((l) => raw.includes(l));
}

/** Is er minstens één anderstalige site aan? */
export const internationalEnabled = () => enabledLangs().length > 0;

/** Is deze taal bereikbaar? (Anders geeft /<taal> een 404.) */
export const langEnabled = (lang: string): lang is Lang => (enabledLangs() as readonly string[]).includes(lang);

/** Documentlanden die nu gekozen mogen worden: NL plus het land van elke actieve taal. */
export const enabledDocumentCountries = (): string[] => ["NL", ...enabledLangs().map((l) => LANG_COUNTRY[l])];

/** Landen waarnaar nu bezorgd mag worden buiten NL/BE/DE: het land van elke actieve taal. */
export const enabledExtraShipCountries = (): string[] => enabledLangs().map((l) => LANG_COUNTRY[l]);

/**
 * Krijgt dit bezorgland de lokale Mollie-methoden? Actieve landen wel; BE en DE alleen als alle talen aan staan
 * (zoals bij de eerste uitrol). Anders blijft het bij iDEAL, ook voor BE en DE.
 */
export const localPaymentMethods = (country: string): boolean =>
  enabledDocumentCountries().includes(country) ||
  (enabledLangs().length === LANGS.length && (country === "BE" || country === "DE"));
