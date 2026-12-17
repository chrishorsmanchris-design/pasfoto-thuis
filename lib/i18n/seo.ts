import type { Metadata } from "next";
import { enabledLangs, internationalEnabled } from "@/lib/features";
import { HREFLANG, OG_LOCALE, href, type Locale, type PageKey } from "./config";

/** Canonical en hreflang van een pagina in alle talen. Alleen met NEXT_PUBLIC_INTERNATIONAL; zonder blijft de Nederlandse site zoals hij was. */
export function alternatesFor(locale: Locale, key: PageKey): Pick<Metadata, "alternates"> {
  if (!internationalEnabled()) return {};
  const languages: Record<string, string> = { "x-default": href("nl", key) };
  for (const l of ["nl", ...enabledLangs()] as Locale[]) languages[HREFLANG[l]] = href(l, key);
  return { alternates: { canonical: href(locale, key), languages } };
}

/** openGraph.locale per taal. */
export const ogLocale = (locale: Locale) => OG_LOCALE[locale];
