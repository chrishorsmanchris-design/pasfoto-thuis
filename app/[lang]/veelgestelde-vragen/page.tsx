import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Faq from "@/components/Faq";
import { PACKAGES, euro, priceFor } from "@/lib/packages";
import { LANG_COUNTRY, LOCALE_TAG, href } from "@/lib/i18n/config";
import { intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "veelgestelde-vragen", site(lang).meta.faqTitle, site(lang).meta.faqDescription) : {};
}

export default async function IntlFaq({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const c = site(lang);
  const cheapest = PACKAGES.reduce((a, b) => (priceFor(a, LANG_COUNTRY[lang]) <= priceFor(b, LANG_COUNTRY[lang]) ? a : b));
  return (
    <>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="eyebrow">{c.faqPage.eyebrow}</p>
        <h1 className="mt-2 text-4xl font-bold">{c.faqPage.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{c.faqPage.sub}</p>
        <div className="mt-8">
          <Faq items={c.faq} lang={lang} withSchema searchable />
        </div>
      </section>
      <section className="bg-accent text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold">{c.home.bandTitle}</h2>
            <p className="mt-2 text-white/80">{c.home.bandText(euro(priceFor(cheapest, LANG_COUNTRY[lang]), LOCALE_TAG[lang]), cheapest.photos)}</p>
          </div>
          <Link href={href(lang, "maken")} className="rounded-full bg-white px-6 py-3 font-semibold text-accent shadow-sm transition hover:-translate-y-px hover:shadow-md active:scale-[.98]">
            {c.home.bandButton}
          </Link>
        </div>
      </section>
    </>
  );
}
