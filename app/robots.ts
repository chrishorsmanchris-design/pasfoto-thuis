import type { MetadataRoute } from "next";
import { internationalEnabled } from "@/lib/features";
import { LANGS, href } from "@/lib/i18n/config";

import { SITE_URL as base } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const intl = internationalEnabled() ? LANGS.flatMap((l) => [href(l, "bestellen"), href(l, "bedankt")]) : [];
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/bestellen", "/bedankt", ...intl] },
    sitemap: `${base}/sitemap.xml`,
  };
}
