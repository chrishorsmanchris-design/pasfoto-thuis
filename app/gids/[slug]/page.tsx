import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CtaBand from "@/components/CtaBand";
import FrameTester from "@/components/interactive/FrameTester";
import JsonLd from "@/components/JsonLd";
import RichText from "@/components/RichText";
import { GUIDES, getGuide } from "@/lib/content/guides";
import { BRAND } from "@/lib/brand";
import { abs } from "@/lib/site";
import { ORGANIZATION_ID } from "@/lib/seo";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  return guide
    ? {
        title: guide.title,
        description: guide.description,
        alternates: { canonical: `/gids/${guide.slug}` },
      }
    : {};
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const updated = new Date(guide.updated).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  const index = GUIDES.findIndex((g) => g.slug === guide.slug);
  const related = guide.related
    ? guide.related.map((slug) => getGuide(slug)).filter((g): g is NonNullable<typeof g> => !!g)
    : [1, 2, 3].map((n) => GUIDES[(index + n) % GUIDES.length]);
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: guide.title,
            description: guide.description,
            inLanguage: "nl-NL",
            dateModified: guide.updated,
            mainEntityOfPage: abs(`/gids/${guide.slug}`),
            author: { "@id": ORGANIZATION_ID },
            publisher: { "@id": ORGANIZATION_ID },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: BRAND.name, item: abs("/") },
              { "@type": "ListItem", position: 2, name: "Gidsen", item: abs("/gids") },
              { "@type": "ListItem", position: 3, name: guide.title, item: abs(`/gids/${guide.slug}`) },
            ],
          },
        ]}
      />
      <article className="mx-auto max-w-3xl px-6 py-16">
        <nav className="text-sm text-slate-500">
          <Link href="/gids" className="underline">
            Gidsen
          </Link>{" "}
          / {guide.title}
        </nav>
        <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">{guide.title}</h1>
        <p className="mt-2 text-sm text-slate-500">Bijgewerkt op {updated}</p>
        <p className="mt-6 rounded-2xl border-l-4 border-accent bg-white p-5 text-lg leading-relaxed text-slate-700 shadow-sm"><RichText text={guide.intro} /></p>
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-slate-800">Je foto gratis laten controleren? Je betaalt pas als hij klopt.</p>
          <Link href="/maken" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-accent px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-md active:scale-[.98]">
            Maak je pasfoto →
          </Link>
        </div>
        {guide.sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="text-2xl font-semibold sm:text-3xl">{s.heading}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p} className="mt-3 text-slate-700">
                <RichText text={p} />
              </p>
            ))}
            {s.bullets && (
              <ul className="mt-3 space-y-2">
                {s.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-dark">✓</span> <span><RichText text={b} /></span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        {guide.slug === "pasfoto-eisen" && (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Probeer de maatvoering zelf</h2>
            <p className="mb-6 mt-3 text-slate-700">
              Schuif een voorbeeld of je eigen foto in het kader en zie of kin en kruin op de goede hoogte staan.
            </p>
            <FrameTester />
          </section>
        )}
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Lees ook</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={`/gids/${g.slug}`} className="card-link block h-full rounded-2xl bg-white p-4 text-sm font-semibold ring-1 ring-slate-100 hover:ring-accent">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/maken" className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-md active:scale-[.98]">
              Maak je pasfoto thuis →
            </Link>
            <Link href="/#prijzen" className="font-semibold text-accent underline">
              Bekijk de prijzen
            </Link>
          </div>
        </section>
        <section className="mt-12 rounded-2xl bg-white p-5 text-sm ring-1 ring-slate-100">
          <h2 className="font-semibold">Bronnen</h2>
          <ul className="mt-2 space-y-1">
            {guide.sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} className="text-accent underline" rel="noopener" target="_blank">
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
      <CtaBand />
    </>
  );
}
