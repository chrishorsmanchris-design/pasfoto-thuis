import { NextResponse } from "next/server";
import { baseUrl, mollie } from "@/lib/mollie";
import { supabaseAdmin } from "@/lib/supabase";
import { fulfilPaidOrder } from "@/lib/fulfil";
import { notifyOwner } from "@/lib/notify";
import { sendMail } from "@/lib/mail";
import { BRAND } from "@/lib/brand";
import { openIncident } from "@/lib/service/incidents";
import { isDanish, confirmationDa } from "@/lib/mail-da";
import { euro, getPackage } from "@/lib/packages";


/**
 * Mollie stuurt alleen een payment-id; we halen de status altijd zelf op bij Mollie,
 * zodat een vervalst verzoek niets kan doen.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  if (!id.startsWith("tr_")) return new NextResponse(null, { status: 400 });

  const payment = await mollie().payments.get(id);
  const db = supabaseAdmin();
  const { data: order } = await db
    .from("orders")
    .select("id, status, package_id, amount_cents, name, email, digital_addon, country")
    .eq("mollie_payment_id", id)
    .single();
  if (!order) return new NextResponse(null, { status: 200 }); // onbekend: niets doen

  if (payment.status === "paid" && order.status === "open") {
    await db.from("orders").update({ status: "betaald", paid_at: payment.paidAt ?? new Date().toISOString(), payment_method: payment.method ?? null }).eq("id", order.id);
    try {
      await fulfilPaidOrder(order.id);
    } catch (err) {
      // Mollie probeert niet opnieuw (status is al 'betaald'), dus dit moet zichtbaar worden.
      await openIncident({
        type: "systeem",
        title: `Printvel maken mislukt voor bestelling ${order.id.slice(0, 8)}`,
        summary: String(err),
        severity: "hoog",
        source: "detectie",
        orderId: order.id,
        proposedAction: "handmatig",
        needsOwner: true,
        dedupeKey: `printvel:${order.id}`,
      });
    }
    await notifyOwner({
      title: "Nieuwe bestelling",
      message: `${getPackage(order.package_id)?.name ?? order.package_id}, ${euro(order.amount_cents)}, bestelnummer ${order.id.slice(0, 8)}`,
      tags: ["moneybag"],
      click: `${baseUrl()}/admin`,
    });
    // Bevestigingsmail; mislukt dit, dan blokkeert dat de bestelling niet.
    try {
      const first = order.name.trim().split(/\s+/)[0] || order.name;
      const packageName = getPackage(order.package_id)?.name ?? order.package_id;
      if (isDanish(order.country)) {
        await sendMail({
          to: order.email,
          ...confirmationDa({ first, amount: euro(order.amount_cents, "da-DK"), packageName, orderRef: order.id.slice(0, 8), brand: BRAND.name }),
        });
      } else await sendMail({
        to: order.email,
        subject: `Bedankt voor je bestelling (${BRAND.name})`,
        text: `Hoi ${first},\n\nBedankt voor je bestelling. We hebben je betaling van ${euro(order.amount_cents)} ontvangen (pakket ${getPackage(order.package_id)?.name ?? order.package_id}).\n\nWe printen je pasfoto's en versturen ze binnen 1 werkdag. Zodra ze onderweg zijn krijg je nog een mail.\n\nBestelnummer: ${order.id.slice(0, 8)}\nVragen? Antwoord op deze mail.\n\nGroet,\n${BRAND.name}`,
      });
    } catch (err) {
      console.error("[webhook] bevestigingsmail mislukt:", err);
    }
    // TODO: bij digital_addon de JPEG meesturen.
  } else if (["canceled", "expired", "failed"].includes(payment.status) && order.status === "open") {
    await db.from("orders").update({ status: payment.status === "canceled" ? "geannuleerd" : "verlopen" }).eq("id", order.id);
    // Afgebroken of verlopen betalingen zijn normaal; alleen een geweigerde betaling loggen we.
    if (payment.status === "failed") {
      await openIncident({
        type: "betaling_mislukt",
        title: `Betaling geweigerd voor bestelling ${order.id.slice(0, 8)} (${order.name})`,
        severity: "laag",
        source: "detectie",
        orderId: order.id,
        proposedAction: "geen",
        dedupeKey: `betaling:${id}`,
      });
    }
  }
  return new NextResponse(null, { status: 200 });
}
