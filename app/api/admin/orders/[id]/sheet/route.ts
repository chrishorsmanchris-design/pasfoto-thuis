import { NextResponse } from "next/server";
import { BUCKET, supabaseAdmin } from "@/lib/supabase";


/** Stuurt door naar een kortlevende download-link van het printvel. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select("sheet_path").eq("id", id).single();
  if (!order?.sheet_path) return new NextResponse("Nog geen printvel", { status: 404 });
  const { data, error } = await db.storage.from(BUCKET).createSignedUrl(order.sheet_path, 60);
  if (error) throw error;
  return NextResponse.redirect(data.signedUrl);
}
