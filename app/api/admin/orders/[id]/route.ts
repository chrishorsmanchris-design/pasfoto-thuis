import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";


const Patch = z.object({ status: z.enum(["geprint", "verzonden"]) });

/** Zet een bestelling op geprint of verzonden. */
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Patch.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Ongeldige status" }, { status: 400 });
  const update: Record<string, string> = { status: parsed.data.status };
  if (parsed.data.status === "verzonden") update.shipped_at = new Date().toISOString();
  const { error } = await supabaseAdmin().from("orders").update(update).eq("id", id);
  if (error) throw error;
  // TODO: verzendmail naar de klant.
  return NextResponse.json({ ok: true });
}
