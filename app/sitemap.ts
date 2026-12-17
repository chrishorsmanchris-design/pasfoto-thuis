import type { MetadataRoute } from "next";
import { enabledLangs, internationalEnabled } from "@/lib/features";
import { GUIDES } from "@/lib/content/guides";
import { GUIDE_SLUGS, guideHref, href, languageAlternates, type PageKey } from "@/lib/i18n/config";
import { GUIDES_UPDATED } from "@/lib/i18n/page";

import { SITE_URL as base } from "@/lib/site";

const PAGES: PageKey[] = ["home", "maken", "gids", "veelgestelde-vragen", "garantie", "verzending", "contact", "privacy", "voorwaarden", "cookies"];

export default function sitemap(): MetadataRoute.Sitemap {
  const intl = internationalEnabled();
  const langs = enabledLangs();
  const languages = (key: PageKey) =>
    Object.fromEntries(Object.entries(languageAlternates(key, langs)).map(([lang, path]) => [lang, `${base}${path === "/" ? "" : path}`]));
  const pages: MetadataRoute.Sitemap = [
    ...PAGES.map((key) => ({
      url: `${base}${href("nl", key) === "/" ? "" : href("nl", key)}`,
      ...(intl ? { alternates: { languages: languages(key) } } : {}),
    })),
    ...(intl
      ? langs.flatMap((lang) =>
          PAGES.map((key) => ({
            url: `${base}${href(lang, key)}`,
            alternates: { languages: languages(key) },
          })),
        )
      : []),
  ];
  return [
    ...pages,
    ...GUIDES.map((g) => ({ url: `${base}/gids/${g.slug}`, lastModified: g.updated })),
    ...(intl ? langs.flatMap((lang) => GUIDE_SLUGS[lang].map((slug) => ({ url: `${base}${guideHref(lang, slug)}`, lastModified: GUIDES_UPDATED }))) : []),
  ];
}
