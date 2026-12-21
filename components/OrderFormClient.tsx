"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

const OrderForm = dynamic(() => import("./OrderForm"), { ssr: false, loading: () => <OrderFallback /> });

/** Server-HTML en laadmoment: geen lege pagina, en ook zonder JavaScript een duidelijke vervolgstap. */
function OrderFallback() {
  return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
      <p className="text-slate-700">Je bestelling wordt geladen.</p>
      <p className="mt-2 text-sm text-slate-600">
        Nog geen foto gemaakt? Maak eerst je pasfoto, bestellen kan daarna. Je betaalt pas na de check.
      </p>
      <Link href="/maken" className="btn-primary mt-6">Pasfoto maken</Link>
    </div>
  );
}

export default function OrderFormClient() {
  return <OrderForm />;
}
