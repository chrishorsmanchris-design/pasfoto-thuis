import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Prose from "@/components/Prose";
import { href } from "@/lib/i18n/config";
import { intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "voorwaarden", site(lang).meta.voorwaardenTitle) : {};
}

/** Samenvatting van de Nederlandse tekst. Alleen de Nederlandse versie is bindend (en nog een concept). */
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const l = site(lang).legal;
  return (
    <Prose>
      <h1>{l.terms.title}</h1>
      <p role="note" className="rounded-xl bg-amber-50 p-4 text-amber-950 ring-1 ring-amber-200">
        {l.notice}{" "}
        <Link href={href("nl", "voorwaarden")} hrefLang="nl" className="font-semibold">
          {l.readDutch}
        </Link>
      </p>
      <ul>
        {l.terms.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </Prose>
  );
}
