import "server-only";
import { BUCKET, supabaseAdmin } from "./supabase";
import { getPackage } from "./packages";
import { buildSheetJpeg, buildSheetPdf } from "./sheet";
import { routePrintJob } from "./print/router";
import { openIncident } from "./service/incidents";
import { EXPRESS_ENABLED } from "./express";
import { getCountry, type CountrySpec } from "./countries";
import type { CountryCode, PrintJob } from "./print/types";

/** Partners halen de bestanden zelf op; links blijven 7 dagen geldig. */
const LINK_TTL_SECONDS = 7 * 24 * 3600;

/**
 * Na betaling:
 * 1. printvellen maken (vel i krijgt persoon i % aantal personen), als PDF en JPEG;
 * 2. de opdracht via de router bij de goedkoopste beschikbare printpartner plaatsen.
 * Idempotent: de webhook kan vaker komen.
 */
export async function fulfilPaidOrder(orderId: string) {
  const db = supabaseAdmin();
  const { data: order, error } = await db
    .from("orders")
    .select(
      "id, package_id, sheet_path, print_provider, email, name, street, house_number, postal_code, city, country, order_photos(position, photos(cropped_path, document_country))",
    )
    .eq("id", orderId)
    .single();
  if (error) throw error;
  if (order.print_provider) return;

  const pkg = getPackage(order.package_id)!;
  const storage = db.storage.from(BUCKET);
  const rows = [...order.order_photos].sort((a, b) => a.position - b.position);
  const photos: Buffer[] = [];
  const photoSpecs: CountrySpec[] = [];
  for (const row of rows) {
    const photo = row.photos as unknown as { cropped_path: string; document_country: string | null };
    const { data, error: dlErr } = await storage.download(photo.cropped_path);
    if (dlErr) throw dlErr;
    photos.push(Buffer.from(await data.arrayBuffer()));
    photoSpecs.push(getCountry(photo.document_country ?? undefined));
  }
  const pages = Array.from({ length: pkg.sheets }, (_, i) => photos[i % photos.length]);
  const pageSpecs = Array.from({ length: pkg.sheets }, (_, i) => photoSpecs[i % photoSpecs.length]);

  // Gecombineerde PDF voor de beheerpagina (reserveroute en controle).
  const sheetPath = `orders/${order.id}/printvel.pdf`;
  await storage.upload(sheetPath, await buildSheetPdf(pages, pageSpecs), { contentType: "application/pdf", upsert: true });

  // Losse vellen voor de printpartner.
  const sheets: PrintJob["sheets"] = [];
  for (let i = 0; i < pages.length; i++) {
    const jpegPath = `orders/${order.id}/vel-${i + 1}.jpg`;
    const pdfPath = `orders/${order.id}/vel-${i + 1}.pdf`;
    await storage.upload(jpegPath, await buildSheetJpeg(pages[i], pageSpecs[i]), { contentType: "image/jpeg", upsert: true });
    await storage.upload(pdfPath, await buildSheetPdf([pages[i]], pageSpecs[i]), { contentType: "application/pdf", upsert: true });
    const [{ data: j }, { data: p }] = await Promise.all([
      storage.createSignedUrl(jpegPath, LINK_TTL_SECONDS),
      storage.createSignedUrl(pdfPath, LINK_TTL_SECONDS),
    ]);
    sheets.push({ jpegUrl: j!.signedUrl, pdfUrl: p!.signedUrl });
  }

  // Alleen opvragen als express aanstaat, zodat alles werkt vóór de migratie.
  let express = false;
  if (EXPRESS_ENABLED) {
    const { data } = await db.from("orders").select("express").eq("id", order.id).single();
    express = Boolean(data?.express);
  }

  const result = await routePrintJob({
    orderId: order.id,
    express,
    recipient: {
      name: order.name,
      email: order.email,
      street: order.street,
      houseNumber: order.house_number,
      postalCode: order.postal_code,
      city: order.city,
      country: order.country as CountryCode,
    },
    sheets,
  });

  if (express && result.provider === "handmatig") {
    await openIncident({
      type: "printfout",
      title: `EXPRESS-bestelling ${order.id.slice(0, 8)} moet met de hand worden verwerkt`,
      summary: "Geen printpartner met express beschikbaar. Print en verstuur deze bestelling vandaag zelf (express is betaald).",
      severity: "hoog",
      source: "detectie",
      orderId: order.id,
      needsOwner: true,
      dedupeKey: `express:${order.id}`,
    }).catch(() => {});
  }

  await db
    .from("orders")
    .update({
      sheet_path: sheetPath,
      print_provider: result.provider,
      print_external_id: result.externalId,
      print_attempts: result.attempts,
      print_submitted_at: new Date().toISOString(),
      // Bij een externe partner is printen uitbesteed; handmatig blijft 'betaald' tot iemand print.
      ...(result.provider !== "handmatig" ? { status: "geprint" } : {}),
    })
    .eq("id", order.id);
}
