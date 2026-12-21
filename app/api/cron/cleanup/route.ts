import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/auth";
import { BUCKET, supabaseAdmin } from "@/lib/supabase";
import { RETENTION } from "@/lib/retention";
import { openIncident } from "@/lib/service/incidents";

/**
 * Dagelijkse AVG-opschoning (Vercel Cron, zie vercel.json). Termijnen: lib/retention.ts.
 * - foto's (alle bestanden in de map van de foto) zonder betaalde bestelling na 24 uur, anders kort na verzending;
 * - printvellen na dezelfde termijn, ook als de fulfilment halverwege mislukte;
 * - naam, adres, e-mail op bestellingen; bedragen en btw blijven voor de administratie;
 * - klantmail (tickets) en afgehandelde incidenten na 12 maanden.
 * Een mislukte verwijdering wordt niet als gelukt gemarkeerd en de volgende run probeert opnieuw.
 */
export const maxDuration = 300;

const DAY = 24 * 3600 * 1000;

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new NextResponse(null, { status: 401 });
  const db = supabaseAdmin();
  const storage = db.storage.from(BUCKET);
  const failures: string[] = [];

  /** Verwijdert elk bestand in een map (ook onbekende, zoals pasfoto-onbewerkt.jpg). */
  async function removeFolder(folder: string): Promise<boolean> {
    for (let guard = 0; guard < 20; guard++) {
      const { data: files, error } = await storage.list(folder, { limit: 100 });
      if (error) return false;
      if (!files?.length) return true;
      const { error: rmErr } = await storage.remove(files.map((f) => `${folder}/${f.name}`));
      if (rmErr) return false;
    }
    return false;
  }

  // 1. Foto's
  const { data: photos, error: photoErr } = await db
    .rpc("photos_to_delete", { unpaid_hours: RETENTION.unpaidPhotoHours, days_after_shipped: RETENTION.photoDaysAfterShipped })
    .limit(500);
  if (photoErr) throw photoErr;
  let photosDeleted = 0;
  for (const p of (photos ?? []) as { id: string }[]) {
    if (!(await removeFolder(p.id))) {
      failures.push(`foto ${p.id.slice(0, 8)}`);
      continue;
    }
    // De controle-uitslag (bril, hoofdbedekking, ...) is afgeleid van de foto en gaat mee; consent_at blijft als bewijs.
    await db
      .from("photos")
      .update({ deleted_at: new Date().toISOString(), original_path: null, cropped_path: null, preview_path: null, check_result: null })
      .eq("id", p.id);
    photosDeleted++;
  }

  // 2. Printvellen en andere bestanden van een bestelling (ook zonder sheet_path)
  const shippedCutoff = new Date(Date.now() - RETENTION.photoDaysAfterShipped * DAY).toISOString();
  const { data: shipped } = await db
    .from("orders")
    .select("id, sheet_path")
    .eq("status", "verzonden")
    .lt("shipped_at", shippedCutoff)
    .limit(500);
  let sheetsDeleted = 0;
  for (const o of shipped ?? []) {
    if (!(await removeFolder(`orders/${o.id}`))) {
      failures.push(`printvel ${o.id.slice(0, 8)}`);
      continue;
    }
    if (o.sheet_path) await db.from("orders").update({ sheet_path: null }).eq("id", o.id);
    sheetsDeleted++;
  }
  // Niet-betaalde bestellingen kunnen printvel-resten hebben als fulfilment halverwege stopte: alleen verlopen/geannuleerd.
  const { data: dead } = await db
    .from("orders")
    .select("id")
    .in("status", ["verlopen", "geannuleerd"])
    .lt("created_at", new Date(Date.now() - RETENTION.closedOrderDays * DAY).toISOString())
    .not("sheet_path", "is", null)
    .limit(200);
  for (const o of dead ?? []) {
    if (await removeFolder(`orders/${o.id}`)) await db.from("orders").update({ sheet_path: null }).eq("id", o.id);
    else failures.push(`printvel ${o.id.slice(0, 8)}`);
  }

  // 3. Persoonsgegevens op bestellingen (boekhoudgegevens blijven)
  const { data: due, error: dueErr } = await db.rpc("orders_due_erasure", {
    address_days: RETENTION.addressDaysAfterShipped,
    email_days: RETENTION.emailDaysAfterShipped,
    open_days: RETENTION.openOrderDays,
    closed_days: RETENTION.closedOrderDays,
  });
  if (dueErr) throw dueErr;
  let ordersErased = 0;
  for (const o of (due ?? []) as { id: string; wipe_address: boolean; wipe_email: boolean }[]) {
    const update: Record<string, unknown> = { personal_data_erased_at: new Date().toISOString() };
    if (o.wipe_address) Object.assign(update, { name: null, street: null, house_number: null, city: null, print_attempts: null });
    if (o.wipe_email) update.email = null;
    const { error } = await db.from("orders").update(update).eq("id", o.id);
    if (error) failures.push(`bestelling ${o.id.slice(0, 8)}`);
    else ordersErased++;
  }

  // 4. Klantmail en afgehandelde incidenten (berichten en gebeurtenissen gaan mee via cascade)
  const monthsAgo = new Date();
  monthsAgo.setMonth(monthsAgo.getMonth() - RETENTION.ticketMonths);
  const ticketCutoff = monthsAgo.toISOString();
  const { count: ticketsDeleted, error: tErr } = await db
    .from("tickets")
    .delete({ count: "exact" })
    .lt("updated_at", ticketCutoff);
  if (tErr) failures.push("tickets");
  const { count: incidentsDeleted, error: iErr } = await db
    .from("incidents")
    .delete({ count: "exact" })
    .in("status", ["opgelost", "gesloten"])
    .lt("updated_at", ticketCutoff);
  if (iErr) failures.push("incidenten");

  if (failures.length) {
    await openIncident({
      type: "systeem",
      title: `Opschoning (AVG) mislukt voor ${failures.length} item(s)`,
      summary: failures.slice(0, 20).join(", "),
      severity: "hoog",
      source: "detectie",
      proposedAction: "handmatig",
      needsOwner: true,
      dedupeKey: `cleanup:${new Date().toISOString().slice(0, 10)}`,
    });
  }

  return NextResponse.json({ photosDeleted, sheetsDeleted, ordersErased, ticketsDeleted, incidentsDeleted, failures: failures.length });
}
