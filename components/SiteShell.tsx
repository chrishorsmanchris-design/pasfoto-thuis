import Link from "next/link";
import { BRAND } from "@/lib/brand";
import JsonLd from "@/components/JsonLd";
import { siteSchemaFor } from "@/lib/seo";
import { enabledLangs, internationalEnabled } from "@/lib/features";
import { GUIDE_SLUGS, NATIVE_NAME, guideHref, href, type Locale } from "@/lib/i18n/config";
import { ui } from "@/lib/i18n/ui";
import { site } from "@/lib/i18n/site";
import { getCountry } from "@/lib/countries";
import { LANG_COUNTRY } from "@/lib/i18n/config";

/** Gidsen in de voet van de Nederlandse site. */
const NL_GUIDES: [string, string][] = [
  ["/gids/pasfoto-eisen", "Pasfoto-eisen"],
  ["/gids/pasfoto-paspoort", "Paspoort"],
  ["/gids/pasfoto-id-kaart", "ID-kaart"],
  ["/gids/pasfoto-baby-kind", "Baby en kind"],
  ["/gids/pasfoto-rijbewijs", "Rijbewijs"],
  ["/gids/pasfoto-thuis-fotograaf-of-hokje", "Thuis, fotograaf of hokje"],
  ["/gids/pasfoto-afgekeurd", "Pasfoto afgekeurd"],
  ["/gids/pasfoto-formaat", "Pasfoto formaat"],
  ["/gids/pasfoto-maken-met-telefoon", "Pasfoto met telefoon"],
  ["/gids/pasfoto-licht-schaduw", "Licht en schaduw"],
  ["/gids/pasfoto-haar-sieraden", "Haar en sieraden"],
  ["/gids/paspoort-geldigheid-nieuwe-pasfoto", "Geldigheid paspoort"],
];

/** Kop, voet en banner voor alle talen. Nederlands is ongewijzigd; de andere talen krijgen hun eigen teksten en paden. */
export default function SiteShell({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const t = ui(lang);
  const c = t.chrome;
  const home = href(lang, "home");
  const navHref = (to: (typeof c.nav)[number]["to"]): string => {
    if (to === "hoe") return href(lang, "home", "#hoe-werkt-het");
    if (to === "prijzen") return href(lang, "home", "#prijzen");
    if (to === "gidsen") return href(lang, "gids");
    if (to === "vragen") return href(lang, "veelgestelde-vragen");
    return lang === "nl" ? "/gids/pasfoto-eisen" : guideHref(lang, GUIDE_SLUGS[lang][0]);
  };
  const nav = c.nav.map((n) => [navHref(n.to), n.label] as [string, string]);
  const guides: [string, string][] =
    lang === "nl"
      ? NL_GUIDES
      : (() => {
          const spec = getCountry(LANG_COUNTRY[lang]);
          const list = site(lang).guides((n) => String(n), spec);
          return GUIDE_SLUGS[lang].map((slug, i) => [guideHref(lang, slug), list[i].title] as [string, string]);
        })();

  return (
    <>
      <JsonLd data={siteSchemaFor(lang)} />
      <div className="bg-ink py-2 text-center text-sm text-white">{c.banner}</div>
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6" aria-label={c.mainMenuLabel}>
          <Link href={home} className="flex min-h-11 items-center gap-2 text-lg font-bold sm:text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white max-[359px]:hidden">P</span>
            {BRAND.name}
          </Link>
          <div className="hidden gap-8 text-slate-700 md:flex">
            {nav.map(([to, label]) => (
              <Link key={label} href={to} className="underline-offset-8 transition hover:text-accent hover:underline">
                {label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link href={href(lang, "maken")} className="btn-primary min-h-11 whitespace-nowrap px-3 py-2 text-sm sm:px-6 sm:text-base">
              {c.makeCta}
            </Link>
            <details className="group relative md:hidden">
              <summary
                className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-slate-200 bg-white [&::-webkit-details-marker]:hidden"
                aria-label={c.menuLabel}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path className="group-open:hidden" d="M3 6h14M3 10h14M3 14h14" />
                  <path className="hidden group-open:block" d="M5 5l10 10M15 5L5 15" />
                </svg>
              </summary>
              <div className="absolute right-0 top-14 w-64 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-200">
                {nav.map(([to, label]) => (
                  <Link key={label} href={to} className="block rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">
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
            <p className="mt-2">{c.tagline}</p>
          </div>
          <div className="space-y-0">
            <p className="font-semibold text-ink">{c.footer.service}</p>
            <Link href={href(lang, "veelgestelde-vragen")} className="block py-3">{c.footer.faq}</Link>
            <Link href={href(lang, "garantie")} className="block py-3">{c.footer.guarantee}</Link>
            <Link href={href(lang, "verzending")} className="block py-3">{c.footer.shipping}</Link>
            <Link href={href(lang, "contact")} className="block py-3">{c.footer.contact}</Link>
          </div>
          <div className="space-y-0">
            <p className="font-semibold text-ink">{c.footer.guides}</p>
            {guides.map(([to, label]) => (
              <Link key={to} href={to} className="block py-3">{label}</Link>
            ))}
          </div>
          <div className="space-y-0">
            <p className="font-semibold text-ink">{c.footer.legal}</p>
            <Link href={href(lang, "voorwaarden")} className="block py-3">{c.footer.terms}</Link>
            <Link href={href(lang, "privacy")} className="block py-3">{c.footer.privacy}</Link>
            <Link href={href(lang, "cookies")} className="block py-3">{c.footer.cookies}</Link>
          </div>
        </div>
        {internationalEnabled() && (
          <nav aria-label={c.footer.language} className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center gap-x-1 px-6">
            <span className="mr-2 font-semibold text-ink">{c.footer.language}:</span>
            {(["nl", ...enabledLangs()] as Locale[]).map((l) => (
              <Link
                key={l}
                href={href(l, "home")}
                hrefLang={l === "de" ? "de-AT" : l}
                lang={l === "de" ? "de-AT" : l}
                aria-current={l === lang ? "true" : undefined}
                className={`inline-flex min-h-11 items-center px-2 ${l === lang ? "font-semibold text-ink underline" : "hover:underline"}`}
              >
                {NATIVE_NAME[l]}
              </Link>
            ))}
          </nav>
        )}
        <p className="mx-auto mt-10 max-w-6xl px-6 text-xs text-slate-600">
          {c.footer.disclaimer(BRAND.name)} {lang === "nl" ? "Foto's: Daniel Rocha en Korede Adenola via Pexels." : "Pexels: Daniel Rocha, Korede Adenola."}
        </p>
      </footer>
    </>
  );
}
