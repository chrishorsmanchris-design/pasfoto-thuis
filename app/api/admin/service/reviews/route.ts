import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { handleReview } from "@/lib/service/reviews";

export const maxDuration = 120;

const Body = z.object({
  author: z.string().max(100).optional(),
  rating: z.number().int().min(1).max(5),
  body: z.string().max(5000).optional(),
});

/** Beheer: review handmatig invoeren (bv. van Trustpilot of Kiyoh) en een conceptantwoord laten schrijven. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Ongeldige review" }, { status: 400 });
  const { data, error } = await supabaseAdmin()
    .from("reviews")
    .insert({ source: "handmatig", author_name: parsed.data.author || null, rating: parsed.data.rating, body: parsed.data.body || null })
    .select("id")
    .single();
  if (error) throw error;
  await handleReview(data.id);
  return NextResponse.json({ ok: true, id: data.id });
}
