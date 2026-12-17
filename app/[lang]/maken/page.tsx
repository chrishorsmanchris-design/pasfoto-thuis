import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PhotoMaker from "@/components/PhotoMaker";
import { intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "maken", site(lang).meta.makenTitle, site(lang).meta.makenDescription) : {};
}

export default async function IntlMaken({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  return (
    <section className="px-6 py-12 sm:py-16">
      <PhotoMaker lang={lang} />
    </section>
  );
}
