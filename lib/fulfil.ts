import "server-only";
import { BUCKET, supabaseAdmin } from "./supabase";
import { getPackage } from "./packages";
import { buildSheetPdf } from "./sheet";

/**
 * Na betaling: maakt de printklare PDF (een pagina per vel) en zet de bestelling op 'betaald'.
 * Vellen worden over de personen verdeeld: vel i krijgt persoon i % aantal.
 */
export async function fulfilPaidOrder(orderId: string) {
  const db = supabaseAdmin();
  const { data: order, error } = await db
    .from("orders")
    .select("id, package_id, sheet_path, order_photos(position, photos(cropped_path))")
    .eq("id", orderId)
    .single();
  if (error) throw error;
  if (order.sheet_path) return; // al gedaan (webhook kan vaker komen)

  const pkg = getPackage(order.package_id)!;
  const rows = [...order.order_photos].sort((a, b) => a.position - b.position);
  const storage = db.storage.from(BUCKET);
  const jpegs: Buffer[] = [];
  for (const row of rows) {
    const photo = row.photos as unknown as { cropped_path: string };
    const { data, error: dlErr } = await storage.download(photo.cropped_path);
    if (dlErr) throw dlErr;
    jpegs.push(Buffer.from(await data.arrayBuffer()));
  }
  const pages = Array.from({ length: pkg.sheets }, (_, i) => jpegs[i % jpegs.length]);
  const pdf = await buildSheetPdf(pages);

  const sheetPath = `orders/${order.id}/printvel.pdf`;
  const { error: upErr } = await storage.upload(sheetPath, pdf, { contentType: "application/pdf", upsert: true });
  if (upErr) throw upErr;
  await db.from("orders").update({ sheet_path: sheetPath }).eq("id", order.id);
}
