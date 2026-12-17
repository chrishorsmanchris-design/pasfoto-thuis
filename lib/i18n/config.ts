/**
 * Talen van de site. Nederlands staat op de hoofdpaden (/maken, /gids, ...); de andere talen hebben een eigen
 * prefix (/pl, /it, /de, /da) en alleen bereikbaar met NEXT_PUBLIC_INTERNATIONAL.
 *
 * Elke taal hoort bij één documentland, dat de eisen van de fotocontrole bepaalt:
 *  pl = Polen, it = Italië, de = Oostenrijk (Duitsland valt af: daar is sinds 1 mei 2025 alleen een digitale foto
 *  via fotograaf of gemeente toegestaan, dus een thuis geprinte foto heeft daar geen zin), da = Denemarken.
 */
import type { CountrySpec } from "@/lib/countries";

export const LANGS = ["pl", "it", "de", "da"] as const;
export type Lang = (typeof LANGS)[number];
/** Taal van een pagina: een van de vier of Nederlands. */
export type Locale = Lang | "nl";

export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);

export const LANG_COUNTRY: Record<Lang, CountrySpec["code"]> = { pl: "PL", it: "IT", de: "AT", da: "DK" };

/** Taal waarin de fotocontrole uitleg geeft voor een document uit dit land. */
export const COUNTRY_LANG: Partial<Record<CountrySpec["code"], Locale>> = { NL: "nl", PL: "pl", IT: "it", AT: "de", DK: "da" };

/** BCP 47-tag voor getalnotatie, <html lang> en hreflang. */
export const LOCALE_TAG: Record<Locale, string> = { nl: "nl-NL", pl: "pl-PL", it: "it-IT", de: "de-AT", da: "da-DK" };
/** Waarde voor hreflang. Duits is voor Oostenrijk bedoeld, dus de-AT. */
export const HREFLANG: Record<Locale, string> = { nl: "nl", pl: "pl", it: "it", de: "de-AT", da: "da" };
/** Waarde voor openGraph.locale. */
export const OG_LOCALE: Record<Locale, string> = { nl: "nl_NL", pl: "pl_PL", it: "it_IT", de: "de_AT", da: "da_DK" };
/** Taalnaam in die taal zelf (voor de taalkeuze). */
export const NATIVE_NAME: Record<Locale, string> = { nl: "Nederlands", pl: "Polski", it: "Italiano", de: "Deutsch", da: "Dansk" };

/** Pagina's die er in elke taal zijn. De sleutel is het Nederlandse pad. */
export type PageKey =
  | "home"
  | "maken"
  | "bestellen"
  | "bedankt"
  | "veelgestelde-vragen"
  | "gids"
  | "garantie"
  | "verzending"
  | "contact"
  | "voorwaarden"
  | "privacy"
  | "cookies";

/**
 * Pad per taal, zonder taalprefix. De mappen onder app/[lang] heten Nederlands; next.config.ts herschrijft
 * de lokale paden naar die mappen (zie `rewrites`).
 */
export const SLUGS: Record<Lang, Record<Exclude<PageKey, "home">, string>> = {
  pl: {
    maken: "zrob-zdjecie",
    bestellen: "zamowienie",
    bedankt: "dziekujemy",
    "veelgestelde-vragen": "pytania",
    gids: "poradniki",
    garantie: "gwarancja",
    verzending: "wysylka",
    contact: "kontakt",
    voorwaarden: "regulamin",
    privacy: "prywatnosc",
    cookies: "cookies",
  },
  it: {
    maken: "scatta-foto",
    bestellen: "ordine",
    bedankt: "grazie",
    "veelgestelde-vragen": "domande-frequenti",
    gids: "guide",
    garantie: "garanzia",
    verzending: "spedizione",
    contact: "contatti",
    voorwaarden: "condizioni",
    privacy: "privacy",
    cookies: "cookie",
  },
  de: {
    maken: "foto-machen",
    bestellen: "bestellen",
    bedankt: "danke",
    "veelgestelde-vragen": "haeufige-fragen",
    gids: "ratgeber",
    garantie: "garantie",
    verzending: "versand",
    contact: "kontakt",
    voorwaarden: "agb",
    privacy: "datenschutz",
    cookies: "cookies",
  },
  da: {
    maken: "tag-foto",
    bestellen: "bestil",
    bedankt: "tak",
    "veelgestelde-vragen": "ofte-stillede-spoergsmaal",
    gids: "guides",
    garantie: "garanti",
    verzending: "forsendelse",
    contact: "kontakt",
    voorwaarden: "vilkaar",
    privacy: "privatliv",
    cookies: "cookies",
  },
};

/** Het pad van een pagina in een taal, bijvoorbeeld href("pl", "maken") = "/pl/zrob-zdjecie". Nederlands: "/maken". */
export function href(locale: Locale, key: PageKey, hash = ""): string {
  if (locale === "nl") return `${key === "home" ? "/" : `/${key}`}${hash}`;
  return `/${locale}${key === "home" ? "" : `/${SLUGS[locale][key]}`}${hash}`;
}

/** Pad per gids, in dezelfde volgorde als `guides()` in lib/i18n/site/<taal>.ts: eerst de eisen van het land, dan de tips voor foto's met de telefoon. */
export const GUIDE_SLUGS: Record<Lang, [requirements: string, tips: string]> = {
  pl: ["wymagania-zdjecie-paszportowe", "jak-zrobic-zdjecie-telefonem"],
  it: ["requisiti-fototessera-passaporto-cie", "come-scattare-la-fototessera-con-il-telefono"],
  de: ["passfoto-vorgaben-oesterreich", "passfoto-mit-dem-handy-machen"],
  da: ["krav-til-pasfoto", "tag-pasfoto-med-telefonen"],
};

/** Pad van een gids: /pl/poradniki/<slug>. Nederlandse gidsen: /gids/<slug>. */
export const guideHref = (locale: Locale, slug: string) => `${href(locale, "gids")}/${slug}`;

/** Herschrijvingen voor next.config.ts: lokaal pad naar de Nederlandstalige map onder app/[lang]. */
export function rewrites() {
  return LANGS.flatMap((lang) =>
    (Object.entries(SLUGS[lang]) as [Exclude<PageKey, "home">, string][])
      .filter(([key, slug]) => slug !== key)
      .flatMap(([key, slug]) => [
        { source: `/${lang}/${slug}`, destination: `/${lang}/${key}` },
        ...(key === "gids" ? [{ source: `/${lang}/${slug}/:guide`, destination: `/${lang}/${key}/:guide` }] : []),
      ]),
  );
}

/** Alle taalversies van een pagina (voor hreflang). x-default is Nederlands. */
export function languageAlternates(key: PageKey, langs: readonly Lang[] = LANGS): Record<string, string> {
  const out: Record<string, string> = { nl: href("nl", key), "x-default": href("nl", key) };
  for (const l of langs) out[HREFLANG[l]] = href(l, key);
  return out;
}

/** Taalnamen in het Nederlands, voor de uitleg op de Nederlandse site ("de uitleg is in het Pools"). */
export const LANGUAGE_NAME_NL: Record<Locale, string> = { nl: "Nederlands", pl: "Pools", it: "Italiaans", de: "Duits", da: "Deens" };
