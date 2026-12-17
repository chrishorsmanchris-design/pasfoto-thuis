import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { DIGITAL_ADDON_CENTS, getPackage, priceFor } from "@/lib/packages";
import { baseUrl, mollie } from "@/lib/mollie";
import { openIncident } from "@/lib/service/incidents";
import { ALL_SHIP_COUNTRIES, POSTCODE, shipCountries, type ShipCountry } from "@/lib/shipping";
import { vatFromGross, vatRateFor } from "@/lib/vat";
import { MOLLIE_LOCALE, methodsFor } from "@/lib/payment-methods";
import { apiText, parseLocale } from "@/lib/i18n/api";
import { COUNTRY_LANG, href, type Locale } from "@/lib/i18n/config";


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
  country: z.enum(ALL_SHIP_COUNTRIES),
});

const MAX_PERSONS = { basis: 1, duo: 2, gezin: 4 } as const;

/** Maakt een bestelling aan en geeft de Mollie-betaallink terug. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const locale = parseLocale((body as { lang?: unknown } | null)?.lang);
  try {
    return await createOrder(body, locale);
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
      { error: apiText(locale).orderStart },
      { status: 500 },
    );
  }
}

async function createOrder(body: unknown, locale: Locale) {
  const t = apiText(locale);
  const parsed = OrderInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: t.orderCheck, issues: parsed.error.issues }, { status: 400 });
  }
  const input = parsed.data;
  if (!(shipCountries() as readonly string[]).includes(input.country)) {
    return NextResponse.json({ error: t.orderNoShip }, { status: 400 });
  }
  const country: ShipCountry = input.country;
  if (!POSTCODE[country].test(input.postalCode.trim())) {
    return NextResponse.json({ error: t.orderPostcode }, { status: 400 });
  }
  const pkg = getPackage(input.packageId)!;
  if (input.photoIds.length > MAX_PERSONS[pkg.id]) {
    return NextResponse.json({ error: t.orderPackage(pkg.name, MAX_PERSONS[pkg.id]) }, { status: 400 });
  }

  const db = supabaseAdmin();
  const { data: photos, error: photoErr } = await db
    .from("photos")
    .select("id, approved")
    .in("id", input.photoIds)
    .is("deleted_at", null);
  if (photoErr) throw photoErr;
  if (!photos || photos.length !== input.photoIds.length || photos.some((p) => !p.approved)) {
    return NextResponse.json({ error: t.orderPhotos }, { status: 400 });
  }

  const amount = priceFor(pkg, country) + (input.digital ? DIGITAL_ADDON_CENTS : 0);
  const vatRate = vatRateFor(country);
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
      country,
      vat_rate: vatRate,
      vat_cents: vatFromGross(amount, vatRate),
    })
    .select("id")
    .single();
  if (error) throw error;

  await db.from("order_photos").insert(
    input.photoIds.map((photo_id, position) => ({ order_id: order.id, photo_id, position })),
  );

  const methods = methodsFor(country, await enabledMethods());
  const payment = await mollie().payments.create({
    amount: { currency: "EUR", value: (amount / 100).toFixed(2) },
    description: `Pasfoto's ${pkg.name} (${order.id.slice(0, 8)})`,
    // Per bezorgland de lokale methoden (zie lib/payment-methods.ts); zonder schakelaar alleen iDEAL, ook als er in Mollie andere methoden geactiveerd worden.
    ...(methods ? { method: methods as never } : {}),
    locale: MOLLIE_LOCALE[country] as never,
    redirectUrl: `${baseUrl()}${href(redirectLocale(country, locale), "bedankt")}?order=${order.id}`,
    webhookUrl: `${baseUrl()}/api/mollie/webhook`,
    metadata: { orderId: order.id },
  });
  await db.from("orders").update({ mollie_payment_id: payment.id }).eq("id", order.id);

  return NextResponse.json({ checkoutUrl: payment.getCheckoutUrl() });
}

/** Bij Mollie geactiveerde methoden; null als dat niet op te halen is (dan sturen we onze voorkeurslijst). */
async function enabledMethods(): Promise<string[] | null> {
  try {
    const list = await mollie().methods.list();
    return list.map((m) => String(m.id));
  } catch (err) {
    console.error("[orders] Mollie-methoden ophalen mislukt:", err);
    return null;
  }
}

/** Na betaling terug naar de bedankpagina in de taal van de klant; DK-bestellingen altijd naar /da/tak, ook als het formulier op de Nederlandse site is ingevuld. */
function redirectLocale(country: ShipCountry, locale: Locale): Locale {
  const byCountry = (COUNTRY_LANG as Partial<Record<string, Locale>>)[country];
  return country === "DK" && byCountry ? byCountry : locale;
}
