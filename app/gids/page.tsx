import Link from "next/link";
import { GUIDES } from "@/lib/content/guides";

export const metadata = {
  title: "Gidsen over pasfoto's",
  description: "Uitleg over pasfoto-eisen en tips voor paspoort, ID-kaart, rijbewijs en baby's.",
};

export default function GidsIndex() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold">Gidsen over pasfoto&apos;s</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/gids/${g.slug}`} className="rounded-2xl bg-white p-6 ring-1 ring-slate-100 hover:ring-accent">
            <h2 className="text-lg font-semibold">{g.title}</h2>
            <p className="mt-2 text-slate-600">{g.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
