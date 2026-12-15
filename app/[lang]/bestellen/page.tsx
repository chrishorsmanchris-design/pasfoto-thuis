import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderFormClient from "@/components/OrderFormClient";
import { intlStaticParams, langFrom, maybeLang } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";
import { ui } from "@/lib/i18n/ui";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? { title: site(lang).meta.bestellenTitle, robots: { index: false } } : {};
}

export default async function IntlBestellen({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const o = ui(lang).order;
  return (
    <section className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">{o.heading}</h1>
      <p className="mb-8 mt-2 text-slate-600">{o.sub}</p>
      <OrderFormClient lang={lang} />
    </section>
  );
}
