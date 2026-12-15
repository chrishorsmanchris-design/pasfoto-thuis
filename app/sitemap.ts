import type { MetadataRoute } from "next";
import { internationalEnabled } from "@/lib/features";
import { GUIDES } from "@/lib/content/guides";

import { SITE_URL as base } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...(internationalEnabled() ? ["/pl", "/it"] : []), "", "/maken", "/gids", "/veelgestelde-vragen", "/garantie", "/verzending", "/contact", "/privacy", "/voorwaarden", "/cookies"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...GUIDES.map((g) => ({ url: `${base}/gids/${g.slug}`, lastModified: g.updated })),
  ];
}
