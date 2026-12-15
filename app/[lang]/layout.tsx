import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import { BRAND } from "@/lib/brand";
import { internationalEnabled } from "@/lib/features";
import { HREFLANG, OG_LOCALE } from "@/lib/i18n/config";
import { intlStaticParams, langFrom, maybeLang } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";
import { SITE_URL } from "@/lib/site";
import { inter } from "../fonts";
import "../globals.css";

/**
 * Root layout van de anderstalige site (/pl, /it, /de, /da). Alleen bereikbaar met NEXT_PUBLIC_INTERNATIONAL;
 * de Nederlandse site heeft zijn eigen root layout in app/(nl).
 */
export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  if (!lang || !internationalEnabled()) return {};
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: site(lang).meta.homeTitle, template: `%s | ${BRAND.name}` },
    description: site(lang).meta.siteDescription,
    openGraph: { locale: OG_LOCALE[lang], siteName: BRAND.name, type: "website" },
    twitter: { card: "summary_large_image" },
    other: { "msvalidate.01": "3693246556BC1D5095839F1EF3CACEA4" },
  };
}

export default async function IntlLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  return (
    <html lang={HREFLANG[lang]} className={inter.variable}>
      <body className="flex min-h-screen flex-col">
        <SiteShell lang={lang}>{children}</SiteShell>
      </body>
    </html>
  );
}
