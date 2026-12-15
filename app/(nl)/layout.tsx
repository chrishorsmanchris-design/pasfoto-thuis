import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import SiteShell from "@/components/SiteShell";
import { SITE_URL } from "@/lib/site";
import { inter } from "../fonts";
import "../globals.css";

const DESCRIPTION =
  "Maak je pasfoto voor paspoort of ID-kaart thuis met je telefoon. We checken hem gratis op de eisen van de Rijksoverheid. 6 pasfoto's voor €9,95, in je brievenbus.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `Pasfoto thuis maken | ${BRAND.name}`, template: `%s | ${BRAND.name}` },
  description: DESCRIPTION,
  // "./" geeft elke pagina een eigen canonical (basis-URL plus eigen pad).
  alternates: { canonical: "./" },
  openGraph: { locale: "nl_NL", siteName: BRAND.name, type: "website" },
  twitter: { card: "summary_large_image" },
  other: { "msvalidate.01": "3693246556BC1D5095839F1EF3CACEA4" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={inter.variable}>
      <body className="flex min-h-screen flex-col">
        <SiteShell lang="nl">{children}</SiteShell>
      </body>
    </html>
  );
}
