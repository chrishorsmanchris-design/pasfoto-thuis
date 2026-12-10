import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"),
  title: { default: `Pasfoto thuis maken | ${BRAND.name}`, template: `%s | ${BRAND.name}` },
  openGraph: { locale: "nl_NL", siteName: BRAND.name, type: "website" },
  description:
    "Maak je pasfoto voor paspoort of ID-kaart thuis met je telefoon. We checken hem gratis op de eisen van de Rijksoverheid. 6 pasfoto's voor €9,95, in je brievenbus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={inter.variable}>
      <body className="flex min-h-screen flex-col">
        <div className="bg-ink py-2 text-center text-sm text-white">
          Gratis verzending in Nederland · Gratis nieuwe set bij afkeur
        </div>
        <header className="border-b border-slate-100 bg-white">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">P</span>
              {BRAND.name}
            </Link>
            <div className="hidden gap-8 text-slate-700 md:flex">
              <Link href="/#hoe-werkt-het">Hoe werkt het</Link>
              <Link href="/#prijzen">Prijzen</Link>
              <Link href="/gids/pasfoto-eisen">Eisen</Link>
              <Link href="/gids">Gidsen</Link>
              <Link href="/veelgestelde-vragen">Vragen</Link>
            </div>
            <Link href="/maken" className="btn-primary py-2">
              Pasfoto maken
            </Link>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-12 text-sm text-slate-600">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-4">
            <div>
              <p className="text-lg font-bold text-ink">{BRAND.name}</p>
              <p className="mt-2">{BRAND.tagline}</p>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-ink">Service</p>
              <Link href="/veelgestelde-vragen" className="block">Veelgestelde vragen</Link>
              <Link href="/garantie" className="block">Afkeurgarantie</Link>
              <Link href="/verzending" className="block">Verzending</Link>
              <Link href="/contact" className="block">Contact</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-ink">Gidsen</p>
              <Link href="/gids/pasfoto-eisen" className="block">Pasfoto-eisen</Link>
              <Link href="/gids/pasfoto-paspoort" className="block">Paspoort</Link>
              <Link href="/gids/pasfoto-id-kaart" className="block">ID-kaart</Link>
              <Link href="/gids/pasfoto-baby-kind" className="block">Baby en kind</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-ink">Juridisch</p>
              <Link href="/voorwaarden" className="block">Algemene voorwaarden</Link>
              <Link href="/privacy" className="block">Privacy</Link>
              <Link href="/cookies" className="block">Cookies</Link>
            </div>
          </div>
          <p className="mx-auto mt-10 max-w-6xl px-6 text-xs text-slate-400">
            © {BRAND.name}. Geen onderdeel van de Rijksoverheid of een gemeente.
          </p>
        </footer>
      </body>
    </html>
  );
}
