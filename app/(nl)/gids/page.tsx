import Link from "next/link";
import { GUIDES } from "@/lib/content/guides";
import { alternatesFor } from "@/lib/i18n/seo";

export const metadata = {
  title: "Gidsen over pasfoto's",
  description: "Uitleg over pasfoto-eisen en tips voor paspoort, ID-kaart, rijbewijs en baby's.",
  ...alternatesFor("nl", "gids"),
};

export default function GidsIndex() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <p className="eyebrow">Uitleg en tips</p>
      <h1 className="mt-2 text-4xl font-bold">Gidsen over pasfoto&apos;s</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">Wat de eisen zijn en hoe je ze haalt, per document.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/gids/${g.slug}`} className="card-link rounded-2xl bg-white p-6 ring-1 ring-slate-100 hover:ring-accent">
            <h2 className="text-lg font-semibold">{g.title}</h2>
            <p className="mt-2 text-slate-600">{g.description}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-accent">Lees de gids →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
