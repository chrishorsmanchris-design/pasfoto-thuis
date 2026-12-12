import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { ingestMail } from "@/lib/service/inbound";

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

  const subject = (mail.Subject ?? "(geen onderwerp)").slice(0, 300);
  const body = (mail.StrippedTextReply?.trim() || mail.TextBody?.trim() || "(lege mail)").slice(0, 20_000);
  return NextResponse.json(
    await ingestMail({
      email,
      name: mail.FromFull?.Name || mail.FromName || null,
      subject,
      body,
      providerMessageId: mail.MessageID,
      messageIdHeader: header("Message-ID") || null,
    }),
  );
}
