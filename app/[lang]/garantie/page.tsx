import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Prose from "@/components/Prose";
import { BRAND } from "@/lib/brand";
import { intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "garantie", site(lang).meta.garantieTitle, site(lang).meta.garantieDescription) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const p = site(lang).pages;
  return (
    <Prose>
      <h1>{p.guarantee.title}</h1>
      <p>{p.guarantee.intro}</p>
      <ul>
        {p.guarantee.steps(BRAND.email).map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h2>{p.guarantee.notTitle}</h2>
      <ul>
        {p.guarantee.notItems.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </Prose>
  );
}
