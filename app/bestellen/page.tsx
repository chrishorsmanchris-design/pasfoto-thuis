import OrderFormClient from "@/components/OrderFormClient";

export const metadata = { title: "Bestellen" };

export default function BestellenPage() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Bestellen</h1>
      <p className="mb-8 mt-2 text-slate-600">Controleer je gegevens. Betalen kan met iDEAL, creditcard of Apple Pay.</p>
      <OrderFormClient />
    </section>
  );
}
