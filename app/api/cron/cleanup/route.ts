import { NextResponse } from "next/server";
import { BUCKET, supabaseAdmin } from "@/lib/supabase";


/**
 * Dagelijkse AVG-opschoning (Vercel Cron, zie vercel.json):
 * - foto's zonder betaalde bestelling na 24 uur weg;
 * - foto's en printvellen 30 dagen na verzending weg.
 * Bestelgegevens (naam, adres, bedrag) blijven voor de administratie (fiscale bewaarplicht 7 jaar).
 */
export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse(null, { status: 401 });
  }
  const db = supabaseAdmin();
  const storage = db.storage.from(BUCKET);

  const { data: photos, error } = await db.from("photos_to_delete").select("*").limit(500);
  if (error) throw error;
  for (const p of photos ?? []) {
    const paths = [p.original_path, p.cropped_path, p.preview_path].filter(Boolean) as string[];
    if (paths.length) await storage.remove(paths);
    await db
      .from("photos")
      .update({ deleted_at: new Date().toISOString(), original_path: null, cropped_path: null, preview_path: null })
      .eq("id", p.id);
  }

  const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const { data: orders } = await db
    .from("orders")
    .select("id, sheet_path")
    .eq("status", "verzonden")
    .lt("shipped_at", cutoff)
    .not("sheet_path", "is", null);
  for (const o of orders ?? []) {
    const { data: files } = await storage.list(`orders/${o.id}`);
    await storage.remove((files ?? []).map((f) => `orders/${o.id}/${f.name}`));
    await db.from("orders").update({ sheet_path: null }).eq("id", o.id);
  }

  return NextResponse.json({ photosDeleted: photos?.length ?? 0, sheetsDeleted: orders?.length ?? 0 });
}
