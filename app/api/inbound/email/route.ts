import { NextResponse, after } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { handleTicket } from "@/lib/service/agent";
import { MAX_MAILS_PER_DAY } from "@/lib/service/policy";
import { BRAND } from "@/lib/brand";

export const maxDuration = 300;

/** Postmark inbound-webhook (https://postmarkapp.com/developer/webhooks/inbound-webhook). Alleen de velden die we gebruiken. */
type PostmarkInbound = {
  MessageID: string;
  From: string;
  FromName?: string;
  FromFull?: { Email: string; Name?: string };
  Subject?: string;
  TextBody?: string;
  HtmlBody?: string;
  StrippedTextReply?: string;
  Attachments?: { Name: string }[];
  Headers?: { Name: string; Value: string }[];
};

/** Hele simpele tekstversie van HTML-only mail (Postmark levert meestal al een TextBody). */
function htmlToText(html?: string): string {
  if (!html) return "";
  return html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(p|div|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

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
  if (email === BRAND.email.toLowerCase()) return NextResponse.json({ ignored: "eigen adres" });
  if ((auto && auto !== "no") || /^(mailer-daemon|postmaster|no-?reply)@/.test(email) || header("Precedence").match(/bulk|junk|list/i)) {
    return NextResponse.json({ ignored: "automatische mail" });
  }

  const db = supabaseAdmin();
  const { data: dup } = await db.from("ticket_messages").select("id").eq("provider_message_id", mail.MessageID).maybeSingle();
  if (dup) return NextResponse.json({ ok: true, duplicate: true });

  const subject = (mail.Subject ?? "(geen onderwerp)").slice(0, 300);
  let body = (mail.StrippedTextReply?.trim() || mail.TextBody?.trim() || htmlToText(mail.HtmlBody) || "(lege mail)").slice(0, 20_000);
  // De agent ziet geen bijlagen (bijv. een foto van de afgekeurde pasfoto); zeg dat erbij zodat hij niet gokt.
  const nAttachments = mail.Attachments?.length ?? 0;
  if (nAttachments > 0) body += `\n\n[De klant heeft ${nAttachments} bijlage(n) meegestuurd, die de agent niet kan zien.]`;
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

  // Mailloop- en spambeveiliging: een adres dat in 24 uur veel mailt, wordt niet meer automatisch afgehandeld
  // (kosten voor de Claude API, en een vakantie-antwoord dat op ons antwoord reageert blijft anders eeuwig doorgaan).
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const { data: mine } = await db.from("tickets").select("id").eq("customer_email", email).limit(200);
  const { count } = await db
    .from("ticket_messages")
    .select("id", { count: "exact", head: true })
    .in("ticket_id", (mine ?? []).map((t) => t.id))
    .eq("direction", "in")
    .gte("created_at", dayAgo);
  if ((count ?? 0) > MAX_MAILS_PER_DAY) {
    await db.from("tickets").update({ status: "wacht_op_beheer", summary: "Veel mails in korte tijd: niet automatisch afgehandeld" }).eq("id", ticketId);
    return NextResponse.json({ ok: true, ticket: ticketId, skipped: "te veel mails" });
  }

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
