import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { handleTicket } from "@/lib/service/agent";
import { detectIncidents } from "@/lib/service/incidents";
import { handleReview, syncGoogleReviews } from "@/lib/service/reviews";
import { sendOrderConfirmationSafe } from "@/lib/orderMail";

export const maxDuration = 300;

/**
 * Service-cron (Vercel Cron, zie vercel.json):
 * - detecteert incidenten (betaald maar na 2 dagen niet verzonden);
 * - pakt tickets op die bleven hangen (analyse mislukt);
 * - stuurt bevestigingsmails opnieuw die niet verzonden zijn (bijv. Postmark tijdelijk onbereikbaar);
 * - haalt nieuwe Google-reviews op en maakt conceptantwoorden.
 */
export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse(null, { status: 401 });
  }
  const db = supabaseAdmin();
  const result: Record<string, unknown> = {};

  result.detectie = await detectIncidents();

  const stale = new Date(Date.now() - 10 * 60_000).toISOString();
  const { data: stuck } = await db.from("tickets").select("id").eq("status", "nieuw").lt("updated_at", stale).limit(20);
  let retried = 0;
  for (const t of stuck ?? []) {
    try {
      await handleTicket(t.id);
      retried++;
    } catch (err) {
      console.error("serviceagent: opnieuw proberen mislukt", t.id, err);
    }
  }
  result.ticketsOpnieuw = retried;

  const waited = new Date(Date.now() - 10 * 60_000).toISOString();
  const week = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const { data: unconfirmed } = await db
    .from("orders")
    .select("id, digital_addon")
    .in("status", ["betaald", "geprint", "verzonden"])
    .is("confirmation_mail_sent_at", null)
    .lt("paid_at", waited)
    .gt("paid_at", week)
    .limit(20);
  for (const o of unconfirmed ?? []) await sendOrderConfirmationSafe(o.id, o.digital_addon);
  result.bevestigingenOpnieuw = unconfirmed?.length ?? 0;

  try {
    const fresh = await syncGoogleReviews();
    const { data: pending } = await db.from("reviews").select("id").eq("status", "nieuw").limit(20);
    const ids = new Set([...fresh, ...(pending ?? []).map((r) => r.id as string)]);
    for (const id of ids) await handleReview(id);
    result.reviews = ids.size;
  } catch (err) {
    console.error("reviews ophalen mislukt", err);
    result.reviews = "fout";
  }

  return NextResponse.json(result);
}
