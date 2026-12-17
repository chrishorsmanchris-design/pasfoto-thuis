import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCart from "@/components/ClearCart";
import { reviewUrl } from "@/lib/brand";
import { href, type Lang } from "@/lib/i18n/config";
import { intlStaticParams, langFrom, maybeLang } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";
import { ui } from "@/lib/i18n/ui";
import { supabaseAdmin } from "@/lib/supabase";

export const generateStaticParams = intlStaticParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await maybeLang(params);
  return lang ? { title: site(lang).meta.thanksTitle, robots: { index: false } } : {};
}

export default async function IntlBedankt({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  return (
    <Suspense fallback={<p className="py-16 text-center text-slate-500">{ui(lang).thanks.loading}</p>}>
      <Status lang={lang} searchParams={searchParams} />
    </Suspense>
  );
}

async function Status({ lang, searchParams }: { lang: Lang; searchParams: Promise<{ order?: string }> }) {
  const t = ui(lang).thanks;
  const { order: orderId } = await searchParams;
  let status: string | null = null;
  if (orderId && /^[0-9a-f-]{36}$/.test(orderId)) {
    const { data } = await supabaseAdmin().from("orders").select("status").eq("id", orderId).single();
    status = data?.status ?? null;
  }
  const review = reviewUrl();
  const paid = status && ["betaald", "geprint", "verzonden"].includes(status);

  return (
    <section className="mx-auto max-w-xl px-6 py-16 text-center">
      {paid ? (
        <>
          <ClearCart />
          <h1 className="text-3xl font-bold">{t.paidTitle}</h1>
          <p className="mt-4 text-slate-600">{t.paidText}</p>
          {review && (
            <p className="mt-6 text-sm text-slate-500">
              {t.reviewBefore}
              <a href={review} target="_blank" rel="noopener noreferrer" className="underline">
                {t.reviewLink}
              </a>
              {t.reviewAfter}
            </p>
          )}
        </>
      ) : status === "open" ? (
        <>
          <h1 className="text-3xl font-bold">{t.openTitle}</h1>
          <p className="mt-4 text-slate-600">{t.openText}</p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold">{t.failedTitle}</h1>
          <p className="mt-4 text-slate-600">{t.failedText}</p>
          <Link href={href(lang, "bestellen")} className="btn-primary mt-8">
            {t.back}
          </Link>
        </>
      )}
    </section>
  );
}
