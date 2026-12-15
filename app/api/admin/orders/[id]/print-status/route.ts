import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { applyPrintStatus, COLUMNS } from "@/lib/print/status";

const Body = z.object({
  state: z.enum(["in_behandeling", "vastgehouden", "verzonden", "geannuleerd"]),
  trackingCode: z.string().max(100).optional(),
  trackingUrl: z.string().url().max(500).optional(),
});

/**
 * Status en tracking van een bestelling zetten, voor drukkers zonder API (SFTP, handmatig).
 * Bij "verzonden" gaat eenmalig de verzendmail naar de klant, net als bij een partner met API.
 * Beveiligd via proxy.ts (Basic Auth). Voorbeeld:
 *   curl -u chris:... -X POST .../api/admin/orders/<id>/print-status -H 'content-type: application/json' \
 *     -d '{"state":"verzonden","trackingCode":"3SABC123"}'
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ongeldige invoer" }, { status: 400 });
  const { data: order } = await supabaseAdmin().from("orders").select(COLUMNS).eq("id", id).maybeSingle();
  if (!order) return NextResponse.json({ error: "Bestelling niet gevonden" }, { status: 404 });
  const { state, trackingCode, trackingUrl } = parsed.data;
  await applyPrintStatus(order, { state, raw: "beheer", trackingCode, trackingUrl });
  return NextResponse.json({ ok: true });
}
