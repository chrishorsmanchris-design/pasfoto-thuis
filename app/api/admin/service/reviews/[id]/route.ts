import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { postGoogleReply } from "@/lib/service/reviews";

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("plaatsen"), text: z.string().min(1).max(4000) }),
  z.object({ action: z.literal("overslaan") }),
]);

/**
 * Beheer: antwoord plaatsen (Google: via de API; handmatig: alleen markeren, jij plakt het zelf) of overslaan.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Ongeldig verzoek" }, { status: 400 });
  const db = supabaseAdmin();
  const { data: review } = await db.from("reviews").select("id, source, external_id").eq("id", id).single();
  if (!review) return NextResponse.json({ error: "Niet gevonden" }, { status: 404 });

  if (parsed.data.action === "overslaan") {
    await db.from("reviews").update({ status: "overgeslagen" }).eq("id", id);
  } else {
    if (review.source === "google" && review.external_id) await postGoogleReply(review.external_id, parsed.data.text);
    await db
      .from("reviews")
      .update({ status: "geplaatst", reply_posted: parsed.data.text, replied_at: new Date().toISOString() })
      .eq("id", id);
  }
  return NextResponse.json({ ok: true });
}
