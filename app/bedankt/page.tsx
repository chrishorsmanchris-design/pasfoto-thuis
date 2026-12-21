import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import ClearCart from "@/components/ClearCart";
import TrackPaid from "@/components/TrackPaid";
import { Suspense } from "react";
import { reviewUrl } from "@/lib/brand";

export const metadata = { title: "Bedankt", robots: { index: false } };

export default function BedanktPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  return (
    <Suspense fallback={<p className="py-16 text-center text-slate-500">Even kijken...</p>}>
      <Status searchParams={searchParams} />
    </Suspense>
  );
}

async function Status({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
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
          <TrackPaid />
          <h1 className="text-3xl font-bold">Bedankt voor je bestelling!</h1>
          <p className="mt-4 text-slate-600">
            We printen je pasfoto&apos;s en versturen ze binnen 1 werkdag. Je krijgt een e-mail zodra ze onderweg zijn.
          </p>
          {review && (
            <p className="mt-6 text-sm text-slate-500">
              Als je pasfoto&apos;s goed zijn aangekomen, help je ons met een{" "}
              <a href={review} target="_blank" rel="noopener noreferrer" className="underline">
                korte review
              </a>
              .
            </p>
          )}
        </>
      ) : status === "open" ? (
        <>
          <h1 className="text-3xl font-bold">We wachten nog op je betaling</h1>
          <p className="mt-4 text-slate-600">Ververs deze pagina over een paar seconden.</p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold">De betaling is niet gelukt</h1>
          <p className="mt-4 text-slate-600">Er is niets afgeschreven. Je kunt het opnieuw proberen.</p>
          <Link href="/bestellen" className="btn-primary mt-8">
            Terug naar bestellen
          </Link>
        </>
      )}
    </section>
  );
}
