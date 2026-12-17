import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { langEnabled } from "@/lib/features";
import { getCountry, type CountrySpec } from "@/lib/countries";
import { GUIDE_SLUGS, LANGS, LANG_COUNTRY, LOCALE_TAG, isLang, type Lang, type PageKey } from "./config";
import { alternatesFor } from "./seo";
import { site } from "./site";
import type { Fmt } from "./site-types";

/** Datum van de laatste controle van de gidsen in de anderstalige site. */
export const GUIDES_UPDATED = "2026-12-15";

export const intlStaticParams = () => LANGS.map((lang) => ({ lang }));

/** Taal uit de URL. Onbekende taal of taal niet aan (NEXT_PUBLIC_INTERNATIONAL_LANGS): 404, precies zoals /pl en /it voor de uitbreiding. */
export async function langFrom(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang) || !langEnabled(lang)) notFound();
  return lang;
}

/** Taal zonder 404, voor generateMetadata (bij een ongeldige taal rendert de pagina zelf de 404). */
export async function maybeLang(params: Promise<{ lang: string }>): Promise<Lang | null> {
  const { lang } = await params;
  return isLang(lang) ? lang : null;
}

/** Getalnotatie van de taal: 31,5 of 31.5. */
export const fmtFor =
  (lang: Lang): Fmt =>
  (n) =>
    new Intl.NumberFormat(LOCALE_TAG[lang], { maximumFractionDigits: 1 }).format(n);

export const specFor = (lang: Lang): CountrySpec => getCountry(LANG_COUNTRY[lang]);

/** Gidsen van een taal, met hun pad erbij. */
export function guidesFor(lang: Lang) {
  const slugs = GUIDE_SLUGS[lang];
  const list = site(lang).guides(fmtFor(lang), specFor(lang));
  return list.map((g, i) => ({ ...g, slug: slugs[i] }));
}

/** Metadata van een pagina: titel, beschrijving, canonical en hreflang. */
export function metaFor(lang: Lang, key: PageKey, title: string, description?: string, extra: Metadata = {}): Metadata {
  return {
    title,
    description,
    ...alternatesFor(lang, key),
    ...extra,
  };
}
