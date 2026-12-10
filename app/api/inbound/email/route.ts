import { NextResponse, after } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { handleTicket } from "@/lib/service/agent";

export const maxDuration = 300;

/** Postmark inbound-webhook (https://postmarkapp.com/developer/webhooks/inbound-webhook). Alleen de velden die we gebruiken. */
type PostmarkInbound = {
  MessageID: string;
  From: string;
  FromName?: string;
  FromFull?: { Email: string; Name?: string };
  Subject?: string;
  TextBody?: string;
  StrippedTextReply?: string;
  Headers?: { Name: string; Value: string }[];
};

function tokenOk(request: Request): boolean {
  const expected = process.env.INBOUND_WEBHOOK_TOKEN;
  if (!expected) return false;
  const given = new URL(request.url).searchParams.get("token") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Ontvangt klantmail die naar het servicemailadres is gestuurd (doorgestuurd naar Postmark Inbound).
 * Zet de mail in een ticket en laat de serviceagent het na het antwoord afhandelen.
 * Webhook-URL in Postmark: https://<domein>/api/inbound/email?token=<INBOUND_WEBHOOK_TOKEN>
 */
export async function POST(request: Request) {
  if (!tokenOk(request)) return new NextResponse(null, { status: 401 });
  const mail = (await request.json()) as PostmarkInbound;
  const email = (mail.FromFull?.Email ?? mail.From ?? "").trim().toLowerCase();
  if (!email.includes("@")) return NextResponse.json({ ignored: "geen afzender" });

  // Eigen uitgaande mails, bounces en automatische antwoorden niet beantwoorden (voorkomt mailloops).
  const header = (name: string) => mail.Headers?.find((h) => h.Name.toLowerCase() === name.toLowerCase())?.Value ?? "";
  const auto = header("Auto-Submitted");
  if ((auto && auto !== "no") || /^(mailer-daemon|postmaster|no-?reply)@/.test(email) || header("Precedence").match(/bulk|junk|list/i)) {
    return NextResponse.json({ ignored: "automatische mail" });
  }

  const db = supabaseAdmin();
  const { data: dup } = await db.from("ticket_messages").select("id").eq("provider_message_id", mail.MessageID).maybeSingle();
  if (dup) return NextResponse.json({ ok: true, duplicate: true });

  const subject = (mail.Subject ?? "(geen onderwerp)").slice(0, 300);
  const body = (mail.StrippedTextReply?.trim() || mail.TextBody?.trim() || "(lege mail)").slice(0, 20_000);
  const messageIdHeader = header("Message-ID") || null;

  // Vervolgmail bij een open ticket van dezelfde klant (laatste 30 dagen) hoort bij dat ticket.
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data: open } = await db
    .from("tickets")
    .select("id")
    .eq("customer_email", email)
    .neq("status", "gesloten")
    .gte("updated_at", since)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let ticketId = open?.id as string | undefined;
  if (ticketId) {
    await db.from("tickets").update({ status: "nieuw", last_message_id: messageIdHeader, updated_at: new Date().toISOString() }).eq("id", ticketId);
    // Een nog niet verstuurd concept is achterhaald door de nieuwe mail.
    await db.from("ticket_messages").delete().eq("ticket_id", ticketId).eq("direction", "concept");
  } else {
    const { data: created, error } = await db
      .from("tickets")
      .insert({ customer_email: email, customer_name: mail.FromFull?.Name || mail.FromName || null, subject, last_message_id: messageIdHeader })
      .select("id")
      .single();
    if (error) throw error;
    ticketId = created.id as string;
  }

  const { error: msgErr } = await db.from("ticket_messages").insert({
    ticket_id: ticketId, direction: "in", author: "klant", subject, body, provider_message_id: mail.MessageID,
  });
  if (msgErr?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
  if (msgErr) throw msgErr;

  // Analyse na het antwoord aan Postmark; mislukt het, dan pakt de service-cron het ticket (status 'nieuw') later op.
  const id = ticketId;
  after(async () => {
    try {
      await handleTicket(id);
    } catch (err) {
      console.error("serviceagent: ticket afhandelen mislukt", id, err);
    }
  });
  return NextResponse.json({ ok: true, ticket: ticketId });
}
