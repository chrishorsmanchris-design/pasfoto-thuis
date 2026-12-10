import Link from "next/link";
import { PACKAGES, euro } from "@/lib/packages";

export default function CtaBand() {
  const from = Math.min(...PACKAGES.map((p) => p.priceCents));
  return (
    <section className="bg-accent text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Klaar om je pasfoto te maken?</h2>
          <p className="mt-2 text-white/80">Gratis proberen, pas betalen als hij goed is. Vanaf {euro(from)} inclusief verzending.</p>
        </div>
        <Link href="/maken" className="rounded-full bg-white px-6 py-3 font-semibold text-accent shadow-sm">
          Gratis proberen →
        </Link>
      </div>
    </section>
  );
}
