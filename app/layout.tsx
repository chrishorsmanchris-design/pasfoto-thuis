import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${BRAND.name} | Pasfoto thuis maken, wij printen en bezorgen`,
  description:
    "Maak je pasfoto voor paspoort of ID-kaart thuis met je telefoon. Gratis controle op de officiële eisen, daarna printen en bezorgen in je brievenbus.",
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
              <Link href="/#vragen">Vragen</Link>
            </div>
            <Link href="/maken" className="btn-primary py-2">
              Pasfoto maken
            </Link>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-8 text-sm text-slate-500">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6">
            <span>
              © {BRAND.name}
            </span>
            <span className="flex gap-6">
              <Link href="/privacy">Privacy</Link>
              <a href={`mailto:${BRAND.email}`}>Contact</a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
