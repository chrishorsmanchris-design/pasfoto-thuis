import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { BRAND } from "@/lib/brand";
import { GUIDE_SLUGS, LANGS, LOCALE_TAG, guideHref, href } from "@/lib/i18n/config";
import { GUIDES_UPDATED, guidesFor, langFrom, maybeLang, specFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";
import { ORGANIZATION_ID } from "@/lib/seo";
import { abs } from "@/lib/site";

export const generateStaticParams = () => LANGS.flatMap((lang) => GUIDE_SLUGS[lang].map((slug) => ({ lang, slug })));

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lang = await maybeLang(params);
  const guide = lang && guidesFor(lang).find((g) => g.slug === slug);
  return lang && guide
    ? { title: guide.title, description: guide.description, alternates: { canonical: guideHref(lang, slug) } }
    : {};
}

export default async function IntlGuide({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const guides = guidesFor(lang);
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  const u = site(lang).guideUi;
  const updated = new Date(GUIDES_UPDATED).toLocaleDateString(LOCALE_TAG[lang], { day: "numeric", month: "long", year: "numeric" });
  const related = guides.filter((g) => g.slug !== slug);
  const path = guideHref(lang, slug);
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: guide.title,
            description: guide.description,
            inLanguage: LOCALE_TAG[lang],
            dateModified: GUIDES_UPDATED,
            mainEntityOfPage: abs(path),
            author: { "@id": ORGANIZATION_ID },
            publisher: { "@id": ORGANIZATION_ID },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: BRAND.name, item: abs(href(lang, "home")) },
              { "@type": "ListItem", position: 2, name: u.breadcrumb, item: abs(href(lang, "gids")) },
              { "@type": "ListItem", position: 3, name: guide.title, item: abs(path) },
            ],
          },
        ]}
      />
      <article className="mx-auto max-w-3xl px-6 py-16">
        <nav className="text-sm text-slate-500">
          <Link href={href(lang, "gids")} className="underline">
            {u.breadcrumb}
          </Link>{" "}
          / {guide.title}
        </nav>
        <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">{guide.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{u.updated(updated)}</p>
        <p className="mt-6 rounded-2xl border-l-4 border-accent bg-white p-5 text-lg leading-relaxed text-slate-700 shadow-sm">{guide.intro}</p>
        {guide.sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="text-2xl font-semibold sm:text-3xl">{s.heading}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p} className="mt-3 text-slate-700">
                {p}
              </p>
            ))}
            {s.bullets && (
              <ul className="mt-3 space-y-2">
                {s.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-dark">✓</span> {b}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <section className="mt-12">
          <h2 className="text-xl font-semibold">{u.related}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={guideHref(lang, g.slug)} className="card-link block h-full rounded-2xl bg-white p-4 text-sm font-semibold ring-1 ring-slate-100 hover:ring-accent">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-slate-700">
            {u.startBefore}
            <Link href={href(lang, "maken")} className="font-semibold text-accent underline">
              {u.startLink}
            </Link>
            {u.startMid}
            <Link href={href(lang, "home", "#prijzen")} className="font-semibold text-accent underline">
              {u.pricesLink}
            </Link>
            {u.startAfter}
          </p>
        </section>
        <section className="mt-12 rounded-2xl bg-white p-5 text-sm ring-1 ring-slate-100">
          <h2 className="font-semibold">{u.sources}</h2>
          <ul className="mt-2 space-y-1">
            {specFor(lang).sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} className="text-accent underline" rel="noopener" target="_blank">
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  );
}
