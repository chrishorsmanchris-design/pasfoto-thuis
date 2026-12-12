import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { DIGITAL_ADDON_CENTS, getPackage } from "@/lib/packages";
import { PaymentMethod } from "@mollie/api-client";
import { baseUrl, mollie } from "@/lib/mollie";
import { openIncident } from "@/lib/service/incidents";


const OrderInput = z.object({
  packageId: z.enum(["basis", "duo", "gezin"]),
  digital: z.boolean(),
  photoIds: z.array(z.uuid()).min(1).max(4),
  email: z.email(),
  name: z.string().min(2).max(100),
  street: z.string().min(2).max(100),
  houseNumber: z.string().min(1).max(10),
  postalCode: z.string().min(4).max(10),
  city: z.string().min(2).max(60),
  country: z.enum(["NL", "BE", "DE"]),
});

const POSTCODE: Record<"NL" | "BE" | "DE", RegExp> = {
  NL: /^[1-9][0-9]{3} ?[A-Za-z]{2}$/,
  BE: /^[1-9][0-9]{3}$/,
  DE: /^[0-9]{5}$/,
};

const MAX_PERSONS = { basis: 1, duo: 2, gezin: 4 } as const;

/** Maakt een bestelling aan en geeft de Mollie-betaallink terug. */
export async function POST(request: Request) {
  try {
    return await createOrder(request);
  } catch (err) {
    // Zonder dit krijgt de klant een lege 500 en blijft de knop hangen; nu komt er een nette melding en de echte oorzaak in de logs en /admin.
    console.error("[orders] bestelling aanmaken mislukt:", err);
    try {
      await openIncident({
        type: "systeem",
        title: "Bestelling aanmaken mislukt (betaling niet gestart)",
        summary: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
        severity: "hoog",
        source: "detectie",
        proposedAction: "handmatig",
        needsOwner: true,
        dedupeKey: `bestelling-aanmaken:${err instanceof Error ? err.message.slice(0, 80) : "onbekend"}`,
      });
    } catch (incidentErr) {
      console.error("[orders] incident openen mislukt:", incidentErr);
    }
    return NextResponse.json(
      { error: "We kunnen de betaling nu niet starten. Probeer het over een paar minuten opnieuw, of mail ons als het blijft mislukken." },
      { status: 500 },
    );
  }
}

async function createOrder(request: Request) {
  const parsed = OrderInput.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Controleer je gegevens.", issues: parsed.error.issues }, { status: 400 });
  }
  const input = parsed.data;
  if (!POSTCODE[input.country].test(input.postalCode.trim())) {
    return NextResponse.json({ error: "Ongeldige postcode voor dit land." }, { status: 400 });
  }
  const pkg = getPackage(input.packageId)!;
  if (input.photoIds.length > MAX_PERSONS[pkg.id]) {
    return NextResponse.json({ error: `Pakket ${pkg.name} is voor maximaal ${MAX_PERSONS[pkg.id]} persoon/personen.` }, { status: 400 });
  }

  const db = supabaseAdmin();
  const { data: photos, error: photoErr } = await db
    .from("photos")
    .select("id, approved")
    .in("id", input.photoIds)
    .is("deleted_at", null);
  if (photoErr) throw photoErr;
  if (!photos || photos.length !== input.photoIds.length || photos.some((p) => !p.approved)) {
    return NextResponse.json({ error: "Een of meer foto's zijn niet (meer) goedgekeurd. Maak ze opnieuw." }, { status: 400 });
  }

  const amount = pkg.priceCents + (input.digital ? DIGITAL_ADDON_CENTS : 0);
  const { data: order, error } = await db
    .from("orders")
    .insert({
      package_id: pkg.id,
      digital_addon: input.digital,
      amount_cents: amount,
      email: input.email,
      name: input.name,
      street: input.street,
      house_number: input.houseNumber,
      postal_code: input.postalCode.toUpperCase().replace(/\s/g, ""),
      city: input.city,
      country: input.country,
    })
    .select("id")
    .single();
  if (error) throw error;

  await db.from("order_photos").insert(
    input.photoIds.map((photo_id, position) => ({ order_id: order.id, photo_id, position })),
  );

  const payment = await mollie().payments.create({
    amount: { currency: "EUR", value: (amount / 100).toFixed(2) },
    description: `Pasfoto's ${pkg.name} (${order.id.slice(0, 8)})`,
    // Alleen iDEAL aanbieden, ook als er in Mollie later andere methoden geactiveerd worden.
    method: PaymentMethod.ideal,
    redirectUrl: `${baseUrl()}/bedankt?order=${order.id}`,
    webhookUrl: `${baseUrl()}/api/mollie/webhook`,
    metadata: { orderId: order.id },
  });
  await db.from("orders").update({ mollie_payment_id: payment.id }).eq("id", order.id);

  return NextResponse.json({ checkoutUrl: payment.getCheckoutUrl() });
}
