import Link from "next/link";

export const metadata = { title: "Pagina niet gevonden", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="text-3xl font-bold sm:text-4xl">Deze pagina bestaat niet</h1>
      <p className="mt-3 text-slate-600">Misschien is het adres veranderd. Dit zijn de meest gebruikte pagina&apos;s:</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/maken" className="btn-primary">Pasfoto maken</Link>
        <Link href="/gids/pasfoto-eisen" className="btn-secondary">Pasfoto-eisen</Link>
        <Link href="/veelgestelde-vragen" className="btn-secondary">Veelgestelde vragen</Link>
        <Link href="/contact" className="btn-secondary">Contact</Link>
      </div>
    </section>
  );
}
