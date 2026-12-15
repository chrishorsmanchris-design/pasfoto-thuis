import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Prose from "@/components/Prose";
import { BRAND, COMPANY } from "@/lib/brand";
import { intlStaticParams, langFrom, maybeLang, metaFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? metaFor(lang, "contact", site(lang).meta.contactTitle, site(lang).meta.contactDescription) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const p = site(lang).pages;
  return (
    <Prose>
      <h1>{p.contact.title}</h1>
      <p>{p.contact.intro(BRAND.email)}</p>
      <p>{p.contact.langNote}</p>
      <h2>{p.contact.sendTitle}</h2>
      <ul>
        {p.contact.send.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h2>{p.contact.companyTitle}</h2>
      <p>
        {p.contact.company(BRAND.name, COMPANY.legalName)}
        <br />
        {p.contact.kvk}: {COMPANY.kvk}
        <br />
        {p.contact.vat}: {COMPANY.vatId}
        <br />
        {p.contact.email}: <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
      </p>
    </Prose>
  );
}
