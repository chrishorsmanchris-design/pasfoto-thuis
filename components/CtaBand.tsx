import Link from "next/link";
import { PACKAGES, euro } from "@/lib/packages";

export default function CtaBand() {
  const from = Math.min(...PACKAGES.map((p) => p.priceCents));
  return (
    <section className="bg-accent text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Maak je pasfoto nu, betaal als hij klopt</h2>
          <p className="mt-2 text-white/80">Vanaf {euro(from)} voor 6 pasfoto&apos;s, inclusief printen en verzending in Nederland.</p>
        </div>
        <Link href="/maken" className="rounded-full bg-white px-6 py-3 font-semibold text-accent shadow-sm transition hover:-translate-y-px hover:shadow-md active:scale-[.98]">
          Maak je pasfoto →
        </Link>
      </div>
    </section>
  );
}
