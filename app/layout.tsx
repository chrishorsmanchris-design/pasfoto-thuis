import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { BRAND } from "@/lib/brand";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/lib/site";
import { siteSchema } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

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

const NAV: [string, string][] = [
  ["/#hoe-werkt-het", "Hoe werkt het"],
  ["/#prijzen", "Prijzen"],
  ["/gids/pasfoto-eisen", "Eisen"],
  ["/gids", "Gidsen"],
  ["/veelgestelde-vragen", "Vragen"],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={inter.variable}>
      <body className="flex min-h-screen flex-col">
        <JsonLd data={siteSchema} />
        <Analytics />
        <div className="bg-ink py-2 text-center text-sm text-white">
          Gratis verzending in Nederland · Gratis nieuwe set bij afkeur
        </div>
        <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6" aria-label="Hoofdmenu">
            <Link href="/" className="flex min-h-11 items-center gap-2 text-lg font-bold sm:text-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white max-[359px]:hidden">P</span>
              {BRAND.name}
            </Link>
            <div className="hidden gap-8 text-slate-700 md:flex">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="underline-offset-8 transition hover:text-accent hover:underline">
                  {label}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Link href="/maken" className="btn-primary min-h-11 whitespace-nowrap px-3 py-2 text-sm sm:px-6 sm:text-base">
                Pasfoto maken
              </Link>
              <details className="group relative md:hidden">
                <summary
                  className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 bg-white [&::-webkit-details-marker]:hidden"
                  aria-label="Menu"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path className="group-open:hidden" d="M3 6h14M3 10h14M3 14h14" />
                    <path className="hidden group-open:block" d="M5 5l10 10M15 5L5 15" />
                  </svg>
                </summary>
                <div className="absolute right-0 top-14 w-64 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-200">
                  {NAV.map(([href, label]) => (
                    <Link key={href} href={href} className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">
                      {label}
                    </Link>
                  ))}
                </div>
              </details>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-12 text-sm text-slate-600">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-4">
            <div>
              <p className="text-lg font-bold text-ink">{BRAND.name}</p>
              <p className="mt-2">{BRAND.tagline}</p>
            </div>
            <div className="space-y-0">
              <p className="font-semibold text-ink">Service</p>
              <Link href="/veelgestelde-vragen" className="block py-3">Veelgestelde vragen</Link>
              <Link href="/garantie" className="block py-3">Afkeurgarantie</Link>
              <Link href="/verzending" className="block py-3">Verzending</Link>
              <Link href="/contact" className="block py-3">Contact</Link>
            </div>
            <div className="space-y-0">
              <p className="font-semibold text-ink">Gidsen</p>
              <Link href="/gids/pasfoto-eisen" className="block py-3">Pasfoto-eisen</Link>
              <Link href="/gids/pasfoto-paspoort" className="block py-3">Paspoort</Link>
              <Link href="/gids/pasfoto-id-kaart" className="block py-3">ID-kaart</Link>
              <Link href="/gids/pasfoto-baby-kind" className="block py-3">Baby en kind</Link>
              <Link href="/gids/pasfoto-rijbewijs" className="block py-3">Rijbewijs</Link>
              <Link href="/gids/pasfoto-kosten" className="block py-3">Wat kost een pasfoto</Link>
              <Link href="/gids/pasfoto-thuis-fotograaf-of-hokje" className="block py-3">Thuis, fotograaf of hokje</Link>
              <Link href="/gids/pasfoto-afgekeurd" className="block py-3">Pasfoto afgekeurd</Link>
              <Link href="/gids/pasfoto-formaat" className="block py-3">Pasfoto formaat</Link>
              <Link href="/gids/pasfoto-maken-met-telefoon" className="block py-3">Pasfoto met telefoon</Link>
              <Link href="/gids/pasfoto-licht-schaduw" className="block py-3">Licht en schaduw</Link>
              <Link href="/gids/pasfoto-haar-sieraden" className="block py-3">Haar en sieraden</Link>
              <Link href="/gids/paspoort-geldigheid-nieuwe-pasfoto" className="block py-3">Geldigheid paspoort</Link>
              <Link href="/gids/pasfoto-printen" className="block py-3">Pasfoto printen</Link>
              <Link href="/gids/pasfoto-afdrukken" className="block py-3">Pasfoto afdrukken</Link>
              <Link href="/gids/pasfoto-eisen-per-land" className="block py-3">Eisen per land</Link>
              <Link href="/gids/pasfoto-nederlands-paspoort-buitenland" className="block py-3">Paspoort in het buitenland</Link>
              <Link href="/gids" className="block py-3 font-semibold">Alle gidsen</Link>
            </div>
            <div className="space-y-0">
              <p className="font-semibold text-ink">Juridisch</p>
              <Link href="/voorwaarden" className="block py-3">Algemene voorwaarden</Link>
              <Link href="/privacy" className="block py-3">Privacy</Link>
              <Link href="/cookies" className="block py-3">Cookies</Link>
              <a href="https://www.trustpilot.com/review/idphotolab.nl" className="block py-3" target="_blank" rel="noopener">Reviews op Trustpilot</a>
            </div>
          </div>
          <p className="mx-auto mt-10 max-w-6xl px-6 text-xs text-slate-600">
            © {BRAND.name}. Geen onderdeel van de Rijksoverheid of een gemeente. Foto&apos;s: Daniel Rocha en Korede Adenola via Pexels.
          </p>
        </footer>
      </body>
    </html>
  );
}
