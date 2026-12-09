import Link from "next/link";
import { PACKAGES, euro } from "@/lib/packages";

export default function CtaBand() {
  const from = Math.min(...PACKAGES.map((p) => p.priceCents));
  return (
    <section className="bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Maak je pasfoto nu, betaal als hij klopt</h2>
          <p className="mt-2 text-paper/75">Vanaf {euro(from)} voor 6 pasfoto&apos;s, inclusief printen en verzending in Nederland.</p>
        </div>
        <Link href="/maken" className="rounded-md bg-paper px-6 py-3 font-semibold text-ink">
          Maak je pasfoto →
        </Link>
      </div>
    </section>
  );
}
