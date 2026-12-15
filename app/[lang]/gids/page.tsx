import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guideHref } from "@/lib/i18n/config";
import { guidesFor, intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "gids", site(lang).meta.gidsTitle, site(lang).meta.gidsDescription) : {};
}

export default async function IntlGidsIndex({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const u = site(lang).guideUi;
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <p className="eyebrow">{u.eyebrow}</p>
      <h1 className="mt-2 text-4xl font-bold">{u.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">{u.sub}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {guidesFor(lang).map((g) => (
          <Link key={g.slug} href={guideHref(lang, g.slug)} className="card-link rounded-2xl bg-white p-6 ring-1 ring-slate-100 hover:ring-accent">
            <h2 className="text-lg font-semibold">{g.title}</h2>
            <p className="mt-2 text-slate-600">{g.description}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-accent">{u.read}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
