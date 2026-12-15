import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Prose from "@/components/Prose";
import { intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "cookies", site(lang).meta.cookiesTitle, undefined) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const p = site(lang).pages;
  return (
    <Prose>
      <h1>{p.cookies.title}</h1>
      <p>{p.cookies.text}</p>
    </Prose>
  );
}
