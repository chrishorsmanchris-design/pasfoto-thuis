import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { sendMail } from "@/lib/mail";
import { notifyActivity } from "@/lib/notify";
import { handleTicket } from "@/lib/service/agent";

export const maxDuration = 300;

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("versturen"), subject: z.string().min(1).max(300), text: z.string().min(1).max(20_000) }),
  z.object({ action: z.literal("sluiten") }),
  z.object({ action: z.literal("opnieuw") }),
]);

/** Beheer: concept (eventueel aangepast) versturen, ticket sluiten of de agent opnieuw laten kijken. */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = Body.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Ongeldig verzoek" }, { status: 400 });
  const db = supabaseAdmin();
  const { data: ticket } = await db.from("tickets").select("id, customer_email, last_message_id").eq("id", id).single();
  if (!ticket) return NextResponse.json({ error: "Niet gevonden" }, { status: 404 });
  const now = new Date().toISOString();

  if (parsed.data.action === "versturen") {
    const sent = await sendMail({ to: ticket.customer_email, subject: parsed.data.subject, text: parsed.data.text, inReplyTo: ticket.last_message_id });
    if (!sent.sent) return NextResponse.json({ error: "Mail niet verstuurd: POSTMARK_SERVER_TOKEN ontbreekt" }, { status: 503 });
    await db.from("ticket_messages").delete().eq("ticket_id", id).eq("direction", "concept");
    await db.from("ticket_messages").insert({
      ticket_id: id, direction: "uit", author: "beheer", subject: parsed.data.subject, body: parsed.data.text, sent_at: now,
    });
    await db.from("tickets").update({ status: "beantwoord", updated_at: now }).eq("id", id);
    await notifyActivity(`\u2705 Antwoord verstuurd door beheer (ticket ${id.slice(0, 8)}): ${parsed.data.subject}\n${parsed.data.text.slice(0, 600)}`);
  } else if (parsed.data.action === "sluiten") {
    await db.from("tickets").update({ status: "gesloten", updated_at: now }).eq("id", id);
  } else {
    await db.from("ticket_messages").delete().eq("ticket_id", id).eq("direction", "concept");
    await handleTicket(id);
  }
  return NextResponse.json({ ok: true });
}
