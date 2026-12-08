import OrderFormClient from "@/components/OrderFormClient";

export const metadata = { title: "Bestellen" };

export default function BestellenPage() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Bestellen</h1>
      <OrderFormClient />
    </section>
  );
}
