import Link from "next/link";
import type { Metadata } from "next";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import { DIGITAL_ADDON_CENTS, PACKAGES, euro, priceFor } from "@/lib/packages";
import { LANG_COUNTRY, LOCALE_TAG, guideHref, GUIDE_SLUGS, href } from "@/lib/i18n/config";
import { fmtFor, intlStaticParams, langFrom, maybeLang, metaFor, specFor } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";
import { ui } from "@/lib/i18n/ui";
import { productSchema } from "@/lib/seo";
import { notFound } from "next/navigation";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  if (!lang) return {};
  const m = site(lang).meta;
  return { ...metaFor(lang, "home", m.homeTitle, m.homeDescription), title: { absolute: m.homeTitle } };
}

export default async function IntlHome({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const c = site(lang);
  const h = c.home;
  const t = ui(lang);
  const tag = LOCALE_TAG[lang];
  const spec = specFor(lang);
  const f = fmtFor(lang);
  const country = LANG_COUNTRY[lang];
  const price = (p: (typeof PACKAGES)[number]) => priceFor(p, country);
  const cheapest = PACKAGES.reduce((a, b) => (price(a) <= price(b) ? a : b));
  const from = euro(price(cheapest), tag);
  const guideLink = guideHref(lang, GUIDE_SLUGS[lang][0]);

  return (
    <>
      <JsonLd
        data={productSchema(lang, {
          name: c.meta.productName,
          description: c.meta.productDescription,
          offer: (id) => `${t.order.packages[id as "basis"].name}: ${t.order.packages[id as "basis"].description}`,
        })}
      />
      <section className="bg-gradient-to-b from-white to-slate-50">
        <div className="enter mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-accent">{h.eyebrow}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              <span className="text-accent">{h.h1a}</span>
              <br />
              {h.h1b}
            </h1>
            <p className="mt-6 max-w-xl text-xl text-slate-600">{h.intro(cheapest.photos, from)}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={href(lang, "maken")} className="btn-primary text-lg">
                {h.cta}
              </Link>
              <Link href={href(lang, "home", "#hoe-werkt-het")} className="btn-secondary text-lg">
                {h.ctaHow}
              </Link>
            </div>
            <p className="mt-3 text-sm text-slate-500">{h.note}</p>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-xl ring-1 ring-slate-100 sm:p-8">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" /> {h.reqTitle}
              </span>
              <span>
                {spec.photoMm.value.width} × {spec.photoMm.value.height} mm
              </span>
            </div>
            <ul className="mt-4 space-y-2">
              {h.rules(f, spec).map((r) => (
                <li key={r} className="flex items-start gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-medium">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white" aria-hidden="true">
                    ✓
                  </span>
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              {h.sources}{" "}
              {spec.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && " · "}
                  <a href={s.url} className="underline" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </span>
              ))}
            </p>
            <Link href={guideLink} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">
              {h.reqMore}
            </Link>
          </div>
        </div>
      </section>

      <div className="border-y border-slate-200 bg-white">
        <ul className="mx-auto flex max-w-6xl snap-x gap-4 overflow-x-auto px-6 py-5 [scrollbar-width:none] md:grid md:grid-cols-4 md:overflow-visible [&::-webkit-scrollbar]:hidden">
          {h.trust.map((i) => (
            <li key={i.title} className="w-56 shrink-0 snap-start md:w-auto">
              <p className="flex items-center gap-2 font-semibold">
                <span className="text-brand" aria-hidden="true">✓</span> {i.title}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">{i.text}</p>
            </li>
          ))}
        </ul>
        <p className="mx-auto max-w-6xl px-6 pb-4 text-sm text-slate-600">{h.trustNote}</p>
      </div>

      <section id="hoe-werkt-het" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-14 sm:py-20">
        <p className="eyebrow">{h.howEyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{h.howTitle}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {h.steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-100">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft font-bold text-accent">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="prijzen" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl scroll-mt-20 px-6">
          <p className="eyebrow">{h.priceEyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{h.priceTitle}</h2>
          <p className="mb-8 mt-2 text-slate-600">{h.priceSub}</p>
          <div className="grid gap-6 pt-4 md:grid-cols-3">
            {PACKAGES.map((p) => (
              <div
                key={p.id}
                className={`card-link relative flex flex-col rounded-2xl bg-white p-6 ring-1 ${p.id === "duo" ? "shadow-md ring-2 ring-brand" : "ring-slate-200"}`}
              >
                {(p.id === "duo" || p.id === "gezin") && (
                  <span className="absolute -top-3 left-6 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                    {p.id === "duo" ? h.badgeDuo : h.badgeGezin}
                  </span>
                )}
                <h3 className="text-xl font-bold">{t.order.packages[p.id].name}</h3>
                <p className="text-slate-600">{t.order.packages[p.id].description}</p>
                <p className="mt-4 text-4xl font-extrabold">{euro(price(p), tag)}</p>
                <p className="text-sm text-slate-500">{h.perPhoto(euro(Math.round(price(p) / p.photos), tag))}</p>
                <ul className="mt-4 flex-1 space-y-1 text-sm text-slate-600">
                  <li>✓ {h.sheets(p.sheets)}</li>
                  {h.features.map((x) => (
                    <li key={x}>✓ {x}</li>
                  ))}
                </ul>
                <Link href={href(lang, "maken")} className={`mt-6 w-full justify-center ${p.id === "duo" ? "btn-primary" : "btn-secondary"}`}>
                  {t.chrome.makeCta}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-500">{h.priceNote(euro(DIGITAL_ADDON_CENTS, tag))}</p>

          <div className="mt-12 rounded-2xl bg-amber-50 p-5 text-amber-950 ring-1 ring-amber-200">
            <h2 className="text-lg font-semibold">{h.notesTitle}</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {h.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="vragen" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-14 sm:py-20">
        <p className="eyebrow">{h.faqEyebrow}</p>
        <h2 className="mb-8 mt-2 text-3xl font-bold sm:text-4xl">{h.faqTitle}</h2>
        <div className="max-w-3xl">
          <Faq items={c.faq.slice(0, 6)} lang={lang} />
          <Link href={href(lang, "veelgestelde-vragen")} className="mt-6 inline-flex min-h-11 items-center font-semibold text-accent underline">
            {h.faqAll}
          </Link>
        </div>
      </section>

      <section className="bg-accent text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold">{h.bandTitle}</h2>
            <p className="mt-2 text-white/80">{h.bandText(from, cheapest.photos)}</p>
          </div>
          <Link href={href(lang, "maken")} className="rounded-full bg-white px-6 py-3 font-semibold text-accent shadow-sm transition hover:-translate-y-px hover:shadow-md active:scale-[.98]">
            {h.bandButton}
          </Link>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur md:hidden">
        <Link href={href(lang, "maken")} className="btn-primary w-full justify-center">
          {h.mobileCta}
        </Link>
      </div>
      <div className="h-20 md:hidden" />
    </>
  );
}
