import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CtaBand from "@/components/CtaBand";
import FrameTester from "@/components/interactive/FrameTester";
import { GUIDES, getGuide } from "@/lib/content/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  return guide ? { title: guide.title, description: guide.description, alternates: { canonical: `/gids/${guide.slug}` } } : {};
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const updated = new Date(guide.updated).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <article className="mx-auto max-w-3xl px-6 py-16">
        <nav className="text-sm text-slate-500">
          <Link href="/gids" className="underline">
            Gidsen
          </Link>{" "}
          / {guide.title}
        </nav>
        <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">{guide.title}</h1>
        <p className="mt-2 text-sm text-slate-500">Bijgewerkt op {updated}</p>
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
        {guide.slug === "pasfoto-eisen" && (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Probeer de maatvoering zelf</h2>
            <p className="mb-6 mt-3 text-slate-700">
              Schuif een voorbeeld of je eigen foto in het kader en zie of kin en kruin op de goede hoogte staan.
            </p>
            <FrameTester />
          </section>
        )}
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
