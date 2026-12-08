import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/content/guides";

const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/maken", "/gids", "/veelgestelde-vragen", "/garantie", "/verzending", "/contact", "/privacy", "/voorwaarden"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...GUIDES.map((g) => ({ url: `${base}/gids/${g.slug}`, lastModified: g.updated })),
  ];
}
