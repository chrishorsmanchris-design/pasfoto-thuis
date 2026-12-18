import { supabaseAdmin } from "@/lib/supabase";
import { euro, getPackage } from "@/lib/packages";
import AdminActions from "@/components/AdminActions";
import { Suspense } from "react";
import { connection } from "next/server";

export const metadata = { title: "Beheer", robots: { index: false } };

/** Werklijst voor Chris: printen, inpakken, verzenden. Beveiligd via proxy.ts (Basic Auth). */
async function OrdersTable() {
  await connection();
  const { data: orders, error } = await supabaseAdmin()
    .from("orders")
    .select("id, created_at, status, package_id, digital_addon, amount_cents, name, street, house_number, postal_code, city, country, email, sheet_path, print_provider, print_external_id, print_status, tracking_code, tracking_url")
    .in("status", ["betaald", "geprint", "verzonden"])
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;

  return (
      <table className="mt-6 w-full text-left text-sm">
        <thead className="text-slate-500">
          <tr>
            <th className="py-2">Datum</th>
            <th>Pakket</th>
            <th>Adres</th>
            <th>Bedrag</th>
            <th>Status</th>
            <th>Printpartner</th>
            <th>Printvel</th>
            <th />
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders?.map((o) => (
            <tr key={o.id} className={o.status === "verzonden" ? "text-slate-400" : ""}>
              <td className="py-3">{new Date(o.created_at).toLocaleString("nl-NL")}</td>
              <td>
                {getPackage(o.package_id)?.name}
                {o.digital_addon && " + digitaal"}
              </td>
              <td>
                {o.name ?? <span className="text-slate-400">gewist (bewaartermijn)</span>}
                <br />
                {o.street ? `${o.street} ${o.house_number}, ` : ""}{o.postal_code} {o.city ?? ""} ({o.country})
              </td>
              <td>{euro(o.amount_cents)}</td>
              <td>{o.status}</td>
              <td>
                {o.print_provider ?? "–"}
                {o.print_external_id && <span className="block text-xs text-slate-400">{o.print_external_id}</span>}
                {o.print_status && <span className="block text-xs text-slate-500">{o.print_status}</span>}
                {o.tracking_url ? (
                  <a className="block text-xs text-brand underline" href={o.tracking_url} target="_blank" rel="noreferrer">
                    track &amp; trace
                  </a>
                ) : (
                  o.tracking_code && <span className="block text-xs text-slate-500">{o.tracking_code}</span>
                )}
              </td>
              <td>
                {o.sheet_path ? (
                  <a className="text-brand underline" href={`/api/admin/orders/${o.id}/sheet`}>
                    PDF
                  </a>
                ) : (
                  "–"
                )}
              </td>
              <td>
                <AdminActions id={o.id} status={o.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
  );
}

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Bestellingen</h1>
        <a href="/admin/service" className="text-sm text-brand underline">Klantenservice</a>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Print het printvel op 100% (geen schaalaanpassing) op glad fotopapier 10 x 15 cm.
      </p>
      <Suspense fallback={<p className="mt-6 text-slate-500">Laden...</p>}>
        <OrdersTable />
      </Suspense>
    </section>
  );
}
